package com.skillswap.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "sessions")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Session {

    @Id
    private String id;

    private String organizerId;
    private String participantId;
    private String title;
    private String skill;
    private Instant scheduledAt;
    private int durationMinutes;
    private String meetLink;

    @Builder.Default
    private String status = "SCHEDULED"; // SCHEDULED, COMPLETED, CANCELLED

    @Builder.Default
    private int xpAwarded = 0;

    private String notes;

    @CreatedDate
    private Instant createdAt;

    private Instant completedAt;
}
