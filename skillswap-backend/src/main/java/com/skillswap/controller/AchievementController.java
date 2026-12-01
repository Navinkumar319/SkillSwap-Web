package com.skillswap.controller;

import com.skillswap.model.User;
import com.skillswap.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/achievements")
@RequiredArgsConstructor
public class AchievementController {

    private final UserRepository userRepository;
    private final ConnectionRepository connectionRepository;
    private final SessionRepository sessionRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final ReviewRepository reviewRepository;

    @GetMapping
    public ResponseEntity<?> getMyAchievements(@AuthenticationPrincipal User user) {
        int connections = connectionRepository.findByUserId(user.getId()).size();
        int sessions = user.getCompletedSessions();
        long messages = chatMessageRepository.findConversationUsers(user.getId()).stream()
                .filter(m -> user.getId().equals(m.getSenderId())).count();
        long fiveStarReviews = reviewRepository.findByToUserIdOrderByCreatedAtDesc(user.getId()).stream()
                .filter(r -> r.getRating() == 5).count();
        int totalSkills = user.getTeachSkills().size() + user.getLearnSkills().size();

        List<User> ranked = userRepository.findAll().stream()
                .filter(u -> u.isActive() && u.isOnboardingCompleted())
                .sorted(Comparator.comparingLong(User::getXp).reversed())
                .limit(10)
                .toList();
        boolean inTop10 = ranked.stream().anyMatch(u -> u.getId().equals(user.getId()));

        String joinedDate = user.getCreatedAt() != null
                ? DateTimeFormatter.ISO_LOCAL_DATE.withZone(ZoneId.systemDefault()).format(user.getCreatedAt())
                : "2026-01-01";

        List<Map<String, Object>> badges = List.of(
                badge("first_session", "Video", "First Session", "Complete your first learning session", 100, sessions >= 1, Math.min(sessions, 1), 1, joinedDate),
                badge("skill_sharer", "BookOpen", "Skill Sharer", "Add at least 3 skills to teach", 200, user.getTeachSkills().size() >= 3, Math.min(user.getTeachSkills().size(), 3), 3, joinedDate),
                badge("connector", "Users", "Connector", "Make 5 successful connections", 300, connections >= 5, Math.min(connections, 5), 5, joinedDate),
                badge("chatty", "MessageSquare", "Chatty Learner", "Send 25 messages on the platform", 150, messages >= 25, (int) Math.min(messages, 25), 25, joinedDate),
                badge("star_teacher", "Star", "Star Teacher", "Receive 3 five-star reviews", 400, fiveStarReviews >= 3, (int) Math.min(fiveStarReviews, 3), 3, joinedDate),
                badge("skill_collector", "Zap", "Polymath", "List 6 total teach & learn skills", 250, totalSkills >= 6, Math.min(totalSkills, 6), 6, joinedDate),
                badge("top10", "Trophy", "Top 10", "Reach the top 10 on the leaderboard", 1000, inTop10, inTop10 ? 1 : 0, 1, joinedDate),
                badge("mentor", "Award", "Master Mentor", "Complete 20 learning sessions", 2000, sessions >= 20, Math.min(sessions, 20), 20, joinedDate)
        );

        return ResponseEntity.ok(badges);
    }

    private Map<String, Object> badge(String id, String icon, String title, String desc, int xp, boolean earned, int progress, int total, String earnedAt) {
        Map<String, Object> b = new HashMap<>();
        b.put("id", id);
        b.put("icon", icon);
        b.put("title", title);
        b.put("desc", desc);
        b.put("xp", xp);
        b.put("earned", earned);
        b.put("progress", progress);
        b.put("total", total);
        if (earned) b.put("earnedAt", earnedAt);
        return b;
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<?> getLeaderboard(
            @RequestParam(defaultValue = "weekly") String period) {

        List<User> allUsers = userRepository.findAll();

        List<Map<String, Object>> leaderboard = allUsers.stream()
                .filter(u -> u.isActive() && u.isOnboardingCompleted())
                .sorted(Comparator.comparingLong(User::getXp).reversed())
                .limit(50)
                .map((User u) -> {
                    Map<String, Object> entry = new HashMap<>();
                    entry.put("userId", u.getId());
                    entry.put("fullName", u.getFullName());
                    entry.put("avatarUrl", u.getAvatarUrl());
                    entry.put("xp", u.getXp());
                    entry.put("level", (u.getXp() / 500) + 1);
                    entry.put("completedSessions", u.getCompletedSessions());
                    entry.put("rating", u.getRating());
                    entry.put("badge", u.getXp() >= 2000 ? "Expert Mentor" : u.getXp() >= 1000 ? "Learning Star" : null);
                    return entry;
                })
                .collect(Collectors.toList());

        for (int i = 0; i < leaderboard.size(); i++) {
            leaderboard.get(i).put("rank", i + 1);
        }

        return ResponseEntity.ok(leaderboard);
    }

    @GetMapping("/xp-history")
    public ResponseEntity<?> getXpHistory(@AuthenticationPrincipal User user) {
        List<Map<String, Object>> history = new ArrayList<>();
        history.add(Map.of("source", "Welcome Bonus", "xp", 100));
        if (user.isOnboardingCompleted()) {
            history.add(Map.of("source", "Profile Onboarding Completed", "xp", 100));
        }
        sessionRepository.findCompletedByUserId(user.getId()).forEach(s ->
                history.add(Map.of("source", "Completed session: " + s.getTitle(), "xp", s.getXpAwarded() > 0 ? s.getXpAwarded() : 150))
        );
        return ResponseEntity.ok(history);
    }
}
