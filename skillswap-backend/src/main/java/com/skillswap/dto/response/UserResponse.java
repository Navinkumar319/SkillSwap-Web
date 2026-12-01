package com.skillswap.dto.response;

import com.skillswap.model.User;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class UserResponse {

    private String id;
    private String email;
    private String fullName;
    private String location;
    private String bio;
    private String education;
    private String avatarUrl;
    private boolean emailVerified;
    private boolean onboardingCompleted;
    private long xp;
    private int completedSessions;
    private Double rating;
    private int reviewCount;
    private int profileCompletion;
    private boolean isOnline;
    private List<User.Skill> teachSkills;
    private List<User.Skill> learnSkills;
    private User.LearningPreferences preferences;

    public static UserResponse from(User user) {
        int completion = calculateCompletion(user);
        return UserResponse.builder()
                .id(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .location(user.getLocation())
                .bio(user.getBio())
                .education(user.getEducation())
                .avatarUrl(user.getAvatarUrl())
                .emailVerified(user.isEmailVerified())
                .onboardingCompleted(user.isOnboardingCompleted())
                .xp(user.getXp())
                .completedSessions(user.getCompletedSessions())
                .rating(user.getRating())
                .reviewCount(user.getReviewCount())
                .profileCompletion(completion)
                .isOnline(user.isOnline())
                .teachSkills(user.getTeachSkills())
                .learnSkills(user.getLearnSkills())
                .preferences(user.getPreferences())
                .build();
    }

    private static int calculateCompletion(User user) {
        int score = 0;
        if (user.getFullName() != null && !user.getFullName().isEmpty()) score += 15;
        if (user.getBio() != null && !user.getBio().isEmpty()) score += 15;
        if (user.getLocation() != null && !user.getLocation().isEmpty()) score += 10;
        if (user.getEducation() != null && !user.getEducation().isEmpty()) score += 10;
        if (user.getAvatarUrl() != null && !user.getAvatarUrl().isEmpty()) score += 15;
        if (!user.getTeachSkills().isEmpty()) score += 20;
        if (!user.getLearnSkills().isEmpty()) score += 15;
        return score;
    }
}
