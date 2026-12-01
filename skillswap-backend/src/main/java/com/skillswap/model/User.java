package com.skillswap.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "users")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    private String id;

    @Indexed(unique = true)
    private String email;

    private String passwordHash;
    private String fullName;
    private String location;
    private String bio;
    private String education;
    private String avatarUrl;

    @Builder.Default
    private List<Skill> teachSkills = new ArrayList<>();

    @Builder.Default
    private List<Skill> learnSkills = new ArrayList<>();

    private LearningPreferences preferences;

    @Builder.Default
    private boolean emailVerified = false;

    @Builder.Default
    private boolean onboardingCompleted = false;

    @Builder.Default
    private boolean active = true;

    @Builder.Default
    private long xp = 0;

    @Builder.Default
    private int completedSessions = 0;

    private Double rating;

    @Builder.Default
    private int reviewCount = 0;

    @Builder.Default
    private int profileCompletion = 0;

    @Builder.Default
    private List<String> interests = new ArrayList<>();

    @Builder.Default
    private List<String> savedProfiles = new ArrayList<>();

    @Builder.Default
    private boolean isOnline = false;

    @CreatedDate
    private Instant createdAt;

    @LastModifiedDate
    private Instant updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Skill {
        private String id;
        private String name;
        private String category;
        private String level; // Beginner, Intermediate, Advanced, Expert
        private String description;
        private int experienceYears;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LearningPreferences {
        private boolean onlineAvailability;
        private String sessionDuration;
        private String communicationMethod;
        private int weeklyHours;
        private String timeZone;
    }
}
