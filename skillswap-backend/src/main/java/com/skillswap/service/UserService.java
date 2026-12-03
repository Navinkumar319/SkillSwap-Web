package com.skillswap.service;

import com.skillswap.dto.response.MatchResponse;
import com.skillswap.exception.AppException;
import com.skillswap.model.Connection;
import com.skillswap.model.Notification;
import com.skillswap.model.Session;
import com.skillswap.model.User;
import com.skillswap.repository.ConnectionRepository;
import com.skillswap.repository.LearningRequestRepository;
import com.skillswap.repository.NotificationRepository;
import com.skillswap.repository.SessionRepository;
import com.skillswap.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final ConnectionRepository connectionRepository;
    private final SessionRepository sessionRepository;
    private final LearningRequestRepository requestRepository;
    private final NotificationRepository notificationRepository;
    private final MatchingService matchingService;

    public User updateProfile(User user, Map<String, Object> updates) {
        if (updates.containsKey("fullName")) user.setFullName((String) updates.get("fullName"));
        if (updates.containsKey("bio")) user.setBio((String) updates.get("bio"));
        if (updates.containsKey("location")) user.setLocation((String) updates.get("location"));
        if (updates.containsKey("education")) user.setEducation((String) updates.get("education"));
        return userRepository.save(user);
    }

    public String uploadAvatar(User user, MultipartFile file) throws IOException {
        if (file.isEmpty()) throw new AppException("File is empty", HttpStatus.BAD_REQUEST);
        if (file.getSize() > 2 * 1024 * 1024) throw new AppException("File too large (max 2MB)", HttpStatus.BAD_REQUEST);

        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new AppException("Only images are allowed", HttpStatus.BAD_REQUEST);
        }

        String base64 = Base64.getEncoder().encodeToString(file.getBytes());
        String avatarUrl = "data:" + contentType + ";base64," + base64;
        user.setAvatarUrl(avatarUrl);
        userRepository.save(user);
        return avatarUrl;
    }

    public Map<String, Object> getDashboardStats(User user) {
        List<Connection> connections = connectionRepository.findByUserId(user.getId());
        List<Session> upcoming = sessionRepository.findUpcomingByUserId(user.getId(), Instant.now());
        long pendingRequests = requestRepository.findByToUserIdOrderByCreatedAtDesc(user.getId())
                .stream().filter(r -> "PENDING".equalsIgnoreCase(r.getStatus())).count();

        List<MatchResponse> topMatches = matchingService.getRecommendations(user, PageRequest.of(0, 3)).getContent();
        List<Map<String, Object>> recommendations = topMatches.stream().map(m -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", m.getUserId());
            map.put("userId", m.getUserId());
            map.put("fullName", m.getFullName());
            map.put("location", m.getLocation());
            map.put("avatarUrl", m.getAvatarUrl());
            map.put("matchScore", m.getCompatibilityScore());
            map.put("compatibilityScore", m.getCompatibilityScore());
            map.put("teachSkills", m.getTeachSkills());
            return map;
        }).collect(Collectors.toList());

        List<Notification> recentNotifs = notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().limit(5).collect(Collectors.toList());
        List<Map<String, Object>> recentActivity = recentNotifs.stream().map(n -> {
            Map<String, Object> act = new HashMap<>();
            String type = n.getType() != null ? n.getType().toLowerCase() : "xp";
            act.put("type", type);
            act.put("text", n.getMessage() != null ? n.getMessage() : n.getTitle());
            act.put("time", formatRelativeTime(n.getCreatedAt()));
            act.put("icon", switch (type) {
                case "session" -> "Video";
                case "request" -> "Inbox";
                case "match" -> "Sparkles";
                default -> "Zap";
            });
            return act;
        }).collect(Collectors.toList());

        Map<String, Object> stats = new HashMap<>();
        stats.put("totalConnections", connections.size());
        stats.put("upcomingSessions", upcoming.size());
        stats.put("pendingRequests", pendingRequests);
        stats.put("skillsOffered", user.getTeachSkills().size());
        stats.put("skillsLearning", user.getLearnSkills().size());
        stats.put("completedSessions", user.getCompletedSessions());
        stats.put("recommendations", recommendations);
        stats.put("recentActivity", recentActivity);
        return stats;
    }

    private String formatRelativeTime(Instant instant) {
        if (instant == null) return "Recently";
        Duration diff = Duration.between(instant, Instant.now());
        long mins = diff.toMinutes();
        if (mins < 1) return "Just now";
        if (mins < 60) return mins + "m ago";
        long hours = diff.toHours();
        if (hours < 24) return hours + "h ago";
        return diff.toDays() + "d ago";
    }

    public void completeOnboarding(User user, Map<String, Object> data) {
        @SuppressWarnings("unchecked")
        Map<String, Object> personal = (Map<String, Object>) data.get("personal");
        if (personal != null) {
            if (personal.containsKey("fullName")) user.setFullName((String) personal.get("fullName"));
            if (personal.containsKey("bio")) user.setBio((String) personal.get("bio"));
            if (personal.containsKey("location")) user.setLocation((String) personal.get("location"));
            if (personal.containsKey("education")) user.setEducation((String) personal.get("education"));
        }

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> teachSkills = (List<Map<String, Object>>) data.get("teachSkills");
        if (teachSkills != null) {
            user.setTeachSkills(convertSkills(teachSkills));
        }

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> learnSkills = (List<Map<String, Object>>) data.get("learnSkills");
        if (learnSkills != null) {
            user.setLearnSkills(convertSkills(learnSkills));
        }

        @SuppressWarnings("unchecked")
        Map<String, Object> prefs = (Map<String, Object>) data.get("preferences");
        if (prefs != null) {
            User.LearningPreferences preferences = User.LearningPreferences.builder()
                    .onlineAvailability(Boolean.TRUE.equals(prefs.get("onlineAvailability")))
                    .sessionDuration((String) prefs.getOrDefault("sessionDuration", "1 hour"))
                    .communicationMethod((String) prefs.getOrDefault("communicationMethod", "Both"))
                    .weeklyHours(((Number) prefs.getOrDefault("weeklyHours", 5)).intValue())
                    .timeZone((String) prefs.getOrDefault("timeZone", "UTC+0 (GMT)"))
                    .build();
            user.setPreferences(preferences);
        }

        if (!user.isOnboardingCompleted()) {
            user.setXp(user.getXp() + 100);
        }
        user.setOnboardingCompleted(true);
        userRepository.save(user);
    }

    private List<User.Skill> convertSkills(List<Map<String, Object>> skillMaps) {
        List<User.Skill> skills = new ArrayList<>();
        for (Map<String, Object> sm : skillMaps) {
            String name = sm.get("name") != null ? String.valueOf(sm.get("name")).trim() : "";
            if (name.isEmpty()) continue;
            String category = sm.get("category") != null ? String.valueOf(sm.get("category")).trim() : "";
            String level = sm.get("level") != null ? String.valueOf(sm.get("level")).trim() : "Intermediate";
            String description = sm.get("description") != null ? String.valueOf(sm.get("description")).trim() : "";
            skills.add(User.Skill.builder()
                    .id(UUID.randomUUID().toString())
                    .name(name)
                    .category(category)
                    .level(level.isEmpty() ? "Intermediate" : level)
                    .description(description)
                    .build());
        }
        return skills;
    }

    public void awardXp(String userId, int amount) {
        userRepository.findById(userId).ifPresent(user -> {
            user.setXp(user.getXp() + amount);
            userRepository.save(user);
        });
    }
}
