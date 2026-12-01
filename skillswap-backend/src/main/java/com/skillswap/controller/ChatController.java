package com.skillswap.controller;

import com.skillswap.model.ChatMessage;
import com.skillswap.model.User;
import com.skillswap.repository.UserRepository;
import com.skillswap.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;
    private final SimpMessagingTemplate messagingTemplate;
    private final UserRepository userRepository;

    @GetMapping("/conversations")
    public ResponseEntity<?> getConversations(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(chatService.getConversations(user));
    }

    @GetMapping("/messages/{conversationId}")
    public ResponseEntity<?> getMessages(
            @PathVariable String conversationId,
            @RequestParam(defaultValue = "0") int page) {
        return ResponseEntity.ok(chatService.getMessages(conversationId, page));
    }

    @PostMapping("/messages")
    public ResponseEntity<ChatMessage> sendMessage(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, String> data) {
        ChatMessage message = chatService.sendMessage(user, data);

        String recipientId = data.get("recipientId");
        if (recipientId != null && !recipientId.isBlank()) {
            messagingTemplate.convertAndSendToUser(
                    recipientId,
                    "/queue/messages",
                    message
            );
        }

        return ResponseEntity.ok(message);
    }

    @PutMapping("/conversations/{conversationId}/read")
    public ResponseEntity<Map<String, String>> markRead(
            @AuthenticationPrincipal User user,
            @PathVariable String conversationId) {
        chatService.markRead(conversationId, user.getId());
        return ResponseEntity.ok(Map.of("message", "Messages marked as read"));
    }

    @MessageMapping("/chat.send")
    public void handleWebSocketMessage(@Payload Map<String, String> data, Principal principal) {
        if (principal == null) return;
        userRepository.findById(principal.getName()).ifPresent(sender -> {
            ChatMessage message = chatService.sendMessage(sender, data);
            String recipientId = data.get("recipientId");
            if (recipientId != null && !recipientId.isBlank()) {
                messagingTemplate.convertAndSendToUser(
                        recipientId,
                        "/queue/messages",
                        message
                );
            }
        });
    }
}
