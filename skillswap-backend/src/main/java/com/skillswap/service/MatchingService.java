package com.skillswap.service;

import com.skillswap.dto.response.MatchResponse;
import com.skillswap.model.LearningRequest;
import com.skillswap.model.User;
import com.skillswap.repository.ConnectionRepository;
import com.skillswap.repository.LearningRequestRepository;
import com.skillswap.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

/**
 * AI-powered skill matching engine.
 *
 * Compatibility Score = Skill Match (50%) + Mutual Exchange (25%) + Availability (15%) + Level Fit (10%)
 *
 * Designed to plug in an external AI/ML model: replace computeScore() with an API call.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class MatchingService {

    private final UserRepository userRepository;
    private final ConnectionRepository connectionRepository;
    private final LearningRequestRepository requestRepository;
    private final GroqAiService groqAiService;

    private record RelationshipLookup(
            Set<String> connectedIds,
            Set<String> sentPendingIds,
            Set<String> receivedPendingIds
    ) {
        String statusFor(String targetUserId) {
            if (connectedIds.contains(targetUserId)) return "CONNECTED";
            if (sentPendingIds.contains(targetUserId)) return "PENDING_SENT";
            if (receivedPendingIds.contains(targetUserId)) return "PENDING_RECEIVED";
            return "NONE";
        }
    }

    // Level weights for experience comparison
    private static final Map<String, Integer> LEVEL_WEIGHTS = Map.of(
            "Beginner", 1, "Intermediate", 2, "Advanced", 3, "Expert", 4
    );

    public Page<MatchResponse> getRecommendations(User currentUser, Pageable pageable) {
        return getRecommendations(currentUser, pageable, false);
    }

    public Page<MatchResponse> getRecommendations(User currentUser, Pageable pageable, boolean useAi) {
        RelationshipLookup relationships = buildRelationshipLookup(currentUser.getId());
        List<User> activeUsers = userRepository.findByIdNot(currentUser.getId())
                .stream()
                .filter(User::isActive)
                .collect(Collectors.toList());

        List<User> withSkills = activeUsers.stream()
                .filter(u -> !u.getTeachSkills().isEmpty() || !u.getLearnSkills().isEmpty())
                .collect(Collectors.toList());
        List<User> candidates = withSkills.isEmpty() ? activeUsers : withSkills;

        Map<String, GroqAiService.AiMatchEvaluation> aiEvaluations = useAi && groqAiService.isConfigured()
                ? groqAiService.rankMatchesWithAi(currentUser, candidates)
                : Collections.emptyMap();

        List<MatchResponse> scored = candidates.stream()
                .map(candidate -> scoreMatch(currentUser, candidate, relationships, aiEvaluations.get(candidate.getId())))
                .sorted(Comparator.comparingDouble(MatchResponse::getCompatibilityScore).reversed())
                .collect(Collectors.toList());

        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), scored.size());

        if (start >= scored.size()) {
            return new PageImpl<>(Collections.emptyList(), pageable, scored.size());
        }

        return new PageImpl<>(scored.subList(start, end), pageable, scored.size());
    }

    public Page<MatchResponse> discoverPeople(User currentUser, Map<String, Object> filters, Pageable pageable) {
        RelationshipLookup relationships = buildRelationshipLookup(currentUser.getId());
        String query = filters != null && filters.get("query") != null
                ? filters.get("query").toString().trim().toLowerCase() : "";
        String category = filters != null && filters.get("category") != null
                ? filters.get("category").toString().trim().toLowerCase() : "";
        boolean onlineOnly = filters != null && Boolean.TRUE.equals(filters.get("onlineOnly"));

        List<User> candidates = userRepository.findByIdNot(currentUser.getId())
                .stream()
                .filter(User::isActive)
                .filter(u -> !onlineOnly || u.isOnline())
                .filter(u -> {
                    if (query.isEmpty()) return true;
                    boolean nameMatch = u.getFullName() != null && u.getFullName().toLowerCase().contains(query);
                    boolean bioMatch = u.getBio() != null && u.getBio().toLowerCase().contains(query);
                    boolean locMatch = u.getLocation() != null && u.getLocation().toLowerCase().contains(query);
                    boolean teachMatch = u.getTeachSkills().stream().anyMatch(s -> s.getName() != null && s.getName().toLowerCase().contains(query));
                    boolean learnMatch = u.getLearnSkills().stream().anyMatch(s -> s.getName() != null && s.getName().toLowerCase().contains(query));
                    return nameMatch || bioMatch || locMatch || teachMatch || learnMatch;
                })
                .filter(u -> {
                    if (category.isEmpty() || "all".equals(category)) return true;
                    return u.getTeachSkills().stream().anyMatch(s -> s.getCategory() != null && s.getCategory().toLowerCase().equals(category));
                })
                .collect(Collectors.toList());

        List<MatchResponse> results = candidates.stream()
                .map(candidate -> scoreMatch(currentUser, candidate, relationships, null))
                .sorted(Comparator.comparingDouble(MatchResponse::getCompatibilityScore).reversed())
                .collect(Collectors.toList());

        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), results.size());
        if (start >= results.size()) {
            return new PageImpl<>(Collections.emptyList(), pageable, results.size());
        }
        return new PageImpl<>(results.subList(start, end), pageable, results.size());
    }

    public MatchResponse getMatchScore(User currentUser, User targetUser) {
        RelationshipLookup relationships = buildRelationshipLookup(currentUser.getId());
        return scoreMatch(currentUser, targetUser, relationships, null);
    }

    private RelationshipLookup buildRelationshipLookup(String currentUserId) {
        Set<String> connectedIds = connectionRepository.findByUserId(currentUserId).stream()
                .map(conn -> conn.getUserId1().equals(currentUserId) ? conn.getUserId2() : conn.getUserId1())
                .collect(Collectors.toSet());

        Set<String> sentPendingIds = requestRepository.findByFromUserIdOrderByCreatedAtDesc(currentUserId).stream()
                .filter(r -> "PENDING".equalsIgnoreCase(r.getStatus()))
                .map(LearningRequest::getToUserId)
                .collect(Collectors.toSet());

        Set<String> receivedPendingIds = requestRepository.findByToUserIdOrderByCreatedAtDesc(currentUserId).stream()
                .filter(r -> "PENDING".equalsIgnoreCase(r.getStatus()))
                .map(LearningRequest::getFromUserId)
                .collect(Collectors.toSet());

        return new RelationshipLookup(connectedIds, sentPendingIds, receivedPendingIds);
    }

    /**
     * Core matching algorithm — returns a MatchResponse with detailed compatibility breakdown.
     * To integrate an AI model: serialize both user profiles, call external API, parse response.
     */
    private MatchResponse scoreMatch(
            User current,
            User candidate,
            RelationshipLookup relationships,
            GroqAiService.AiMatchEvaluation aiEval
    ) {
        int skillScore;
        int mutualScore;
        int availabilityScore;
        int levelScore;
        int finalScore;
        String explanation;
        boolean aiPowered = aiEval != null;

        if (aiEval != null) {
            skillScore = aiEval.skillScore();
            mutualScore = aiEval.mutualScore();
            availabilityScore = aiEval.availabilityScore();
            levelScore = aiEval.levelScore();
            finalScore = aiEval.compatibilityScore();
            explanation = aiEval.explanation() != null && !aiEval.explanation().isBlank()
                    ? aiEval.explanation()
                    : buildExplanation(current, candidate, finalScore);
        } else {
            double rawSkill = computeSkillCompatibility(current, candidate);
            double rawMutual = computeMutualExchangeScore(current, candidate);
            double rawAvailability = computeAvailabilityScore(current, candidate);
            double rawLevel = computeLevelCompatibility(current, candidate);

            skillScore = (int) Math.round(rawSkill);
            mutualScore = (int) Math.round(rawMutual);
            availabilityScore = (int) Math.round(rawAvailability);
            levelScore = (int) Math.round(rawLevel);
            finalScore = (int) Math.round(
                    (rawSkill * 0.50) + (rawMutual * 0.25) + (rawAvailability * 0.15) + (rawLevel * 0.10)
            );
            explanation = buildExplanation(current, candidate, finalScore);
        }

        List<String> teachNames = candidate.getTeachSkills().stream()
                .map(User.Skill::getName).limit(3).collect(Collectors.toList());
        List<String> wantNames = candidate.getLearnSkills().stream()
                .map(User.Skill::getName).limit(3).collect(Collectors.toList());

        String status = relationships.statusFor(candidate.getId());

        return MatchResponse.builder()
                .userId(candidate.getId())
                .fullName(candidate.getFullName())
                .avatarUrl(candidate.getAvatarUrl())
                .location(candidate.getLocation())
                .bio(candidate.getBio())
                .xp(candidate.getXp())
                .rating(candidate.getRating())
                .reviewCount(candidate.getReviewCount())
                .completedSessions(candidate.getCompletedSessions())
                .skillsCount(candidate.getTeachSkills().size() + candidate.getLearnSkills().size())
                .isOnline(candidate.isOnline())
                .teachSkills(teachNames)
                .wantToLearn(wantNames)
                .compatibilityScore(finalScore)
                .skillScore(skillScore)
                .mutualScore(mutualScore)
                .availabilityScore(availabilityScore)
                .levelScore(levelScore)
                .matchExplanation(explanation)
                .saved(current.getSavedProfiles().contains(candidate.getId()))
                .connected("CONNECTED".equals(status))
                .connectionStatus(status)
                .aiPowered(aiPowered)
                .build();
    }

    /**
     * Skill compatibility: how many of candidate's teach skills overlap with current user's learn skills
     */
    private double computeSkillCompatibility(User current, User candidate) {
        if (current.getLearnSkills().isEmpty() || candidate.getTeachSkills().isEmpty()) return 0;

        Set<String> currentWants = current.getLearnSkills().stream()
                .map(s -> s.getName().toLowerCase())
                .collect(Collectors.toSet());

        long matches = candidate.getTeachSkills().stream()
                .filter(s -> fuzzyMatch(s.getName().toLowerCase(), currentWants))
                .count();

        double ratio = (double) matches / Math.max(currentWants.size(), 1);
        return Math.min(100, ratio * 100 + (matches > 0 ? 20 : 0));
    }

    /**
     * Mutual exchange: does current user teach something the candidate wants to learn?
     */
    private double computeMutualExchangeScore(User current, User candidate) {
        if (current.getTeachSkills().isEmpty() || candidate.getLearnSkills().isEmpty()) return 0;

        Set<String> candidateWants = candidate.getLearnSkills().stream()
                .map(s -> s.getName().toLowerCase())
                .collect(Collectors.toSet());

        long matches = current.getTeachSkills().stream()
                .filter(s -> fuzzyMatch(s.getName().toLowerCase(), candidateWants))
                .count();

        return matches > 0 ? Math.min(100, 60 + (matches * 20)) : 0;
    }

    /**
     * Availability: compare weekly hours and time zones
     */
    private double computeAvailabilityScore(User current, User candidate) {
        if (current.getPreferences() == null || candidate.getPreferences() == null) return 60;

        double score = 60;

        // Both available online
        if (current.getPreferences().isOnlineAvailability() && candidate.getPreferences().isOnlineAvailability()) {
            score += 20;
        }

        // Weekly hours overlap
        int currentHours = current.getPreferences().getWeeklyHours();
        int candidateHours = candidate.getPreferences().getWeeklyHours();
        int diff = Math.abs(currentHours - candidateHours);
        if (diff <= 2) score += 15;
        else if (diff <= 5) score += 8;

        // Time zone
        String tz1 = current.getPreferences().getTimeZone();
        String tz2 = candidate.getPreferences().getTimeZone();
        if (tz1 != null && tz1.equals(tz2)) score += 5;

        return Math.min(100, score);
    }

    /**
     * Level compatibility: learner level matches teacher capability
     */
    private double computeLevelCompatibility(User current, User candidate) {
        if (current.getLearnSkills().isEmpty() || candidate.getTeachSkills().isEmpty()) return 70;

        List<Integer> levelDiffs = new ArrayList<>();

        for (User.Skill wanted : current.getLearnSkills()) {
            candidate.getTeachSkills().stream()
                    .filter(ts -> fuzzyMatch(ts.getName().toLowerCase(),
                            Set.of(wanted.getName().toLowerCase())))
                    .findFirst()
                    .ifPresent(ts -> {
                        int teachLevel = LEVEL_WEIGHTS.getOrDefault(ts.getLevel(), 2);
                        int learnLevel = LEVEL_WEIGHTS.getOrDefault(wanted.getLevel(), 1);
                        levelDiffs.add(Math.abs(teachLevel - learnLevel));
                    });
        }

        if (levelDiffs.isEmpty()) return 70;

        double avgDiff = levelDiffs.stream().mapToInt(Integer::intValue).average().orElse(1);
        return Math.max(0, 100 - (avgDiff * 25));
    }

    private boolean fuzzyMatch(String skill, Set<String> targets) {
        // Exact match first
        if (targets.contains(skill)) return true;
        // Partial match (contains)
        for (String target : targets) {
            if (skill.contains(target) || target.contains(skill)) return true;
            // Category match (e.g., "java" matches "java development")
            String[] skillWords = skill.split("\\s+");
            for (String word : skillWords) {
                if (word.length() > 3 && target.contains(word)) return true;
            }
        }
        return false;
    }

    private String buildExplanation(User current, User candidate, int score) {
        List<String> teachNames = current.getTeachSkills().stream()
                .map(User.Skill::getName).limit(2).collect(Collectors.toList());
        List<String> wantNames = current.getLearnSkills().stream()
                .map(User.Skill::getName).limit(2).collect(Collectors.toList());

        if (!teachNames.isEmpty() && !wantNames.isEmpty()) {
            return String.format("You can teach %s, while %s can teach %s. %s",
                    String.join(", ", teachNames),
                    candidate.getFullName().split(" ")[0],
                    candidate.getTeachSkills().stream().map(User.Skill::getName).limit(2).collect(Collectors.joining(", ")),
                    score >= 80 ? "Excellent mutual exchange opportunity!" :
                    score >= 60 ? "Good skill compatibility." : "Some compatible skills found.");
        }

        return String.format("%s has %d matching skills with your learning goals.",
                candidate.getFullName().split(" ")[0], score / 20);
    }
}
