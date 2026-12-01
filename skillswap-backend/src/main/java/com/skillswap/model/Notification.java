package com.skillswap.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "notifications")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Notification {

    @Id
    private String id;

    private String userId;
    private String type; // REQUEST, SESSION, XP, MATCH, CONNECTION, MESSAGE
    private String title;
    private String message;
    private String actionUrl;

    @Builder.Default
    private boolean read = false;

    @CreatedDate
    private Instant createdAt;
}
