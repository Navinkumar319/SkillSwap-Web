package com.skillswap.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "saved_ai_chats")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SavedAiChat {

    @Id
    private String id;

    private String userId;
    private String title;

    @Builder.Default
    private List<ChatTurn> messages = new ArrayList<>();

    @CreatedDate
    private Instant createdAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ChatTurn {
        private String role;
        private String content;
        private String time;
    }
}
