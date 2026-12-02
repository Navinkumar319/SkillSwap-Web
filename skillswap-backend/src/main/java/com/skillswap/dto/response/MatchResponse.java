package com.skillswap.dto.response;

import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
public class MatchResponse {

    private String userId;
    private String fullName;
    private String avatarUrl;
    private String location;
    private String bio;
    private long xp;
    private Double rating;
    private int reviewCount;
    private int completedSessions;
    private int skillsCount;
    private boolean isOnline;

    private List<String> teachSkills;
    private List<String> wantToLearn;

    private int compatibilityScore;
    private int skillScore;
    private int mutualScore;
    private int availabilityScore;
    private int levelScore;

    private String matchExplanation;
    private boolean saved;
    private boolean connected;
    private String connectionStatus;
    private boolean aiPowered;
}
