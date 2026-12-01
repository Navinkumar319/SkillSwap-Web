package com.skillswap.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "learning_requests")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LearningRequest {

    @Id
    private String id;

    private String fromUserId;
    private String toUserId;
    private String message;

    @Builder.Default
    private String status = "PENDING"; // PENDING, ACCEPTED, DECLINED, CANCELLED

    @CreatedDate
    private Instant createdAt;

    private Instant respondedAt;
}
