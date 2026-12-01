package com.skillswap.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "chat_messages")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessage {

    @Id
    private String id;

    private String conversationId;
    private String senderId;
    private String recipientId;
    private String text;
    private String type; // TEXT, IMAGE, FILE

    @Builder.Default
    private boolean read = false;

    @CreatedDate
    private Instant sentAt;
}
