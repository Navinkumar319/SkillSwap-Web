package com.skillswap.controller;

import com.skillswap.exception.AppException;
import com.skillswap.model.SavedAiChat;
import com.skillswap.model.User;
import com.skillswap.repository.SavedAiChatRepository;
import com.skillswap.service.GroqAiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/ai")
@RequiredArgsConstructor
public class AiController {

    private final GroqAiService groqAiService;
    private final SavedAiChatRepository savedAiChatRepository;

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getStatus() {
        return ResponseEntity.ok(Map.of(
                "configured", groqAiService.isConfigured(),
                "model", groqAiService.getModel()
        ));
    }

    @PostMapping("/chat")
    @SuppressWarnings("unchecked")
    public ResponseEntity<Map<String, Object>> chat(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> body) {
        String message = body != null && body.get("message") != null ? body.get("message").toString() : "";
        List<Map<String, String>> history = body != null && body.get("history") instanceof List<?> list
                ? (List<Map<String, String>>) list
                : List.of();
        return ResponseEntity.ok(groqAiService.chatWithAssistant(user, message, history));
    }

    @GetMapping("/saved")
    public ResponseEntity<List<SavedAiChat>> getSavedChats(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(savedAiChatRepository.findByUserIdOrderByCreatedAtDesc(user.getId()));
    }

    @PostMapping("/saved")
    @SuppressWarnings("unchecked")
    public ResponseEntity<SavedAiChat> saveChat(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> body) {
        List<?> rawMessages = body != null && body.get("messages") instanceof List<?> list ? list : List.of();
        List<SavedAiChat.ChatTurn> turns = rawMessages.stream()
                .filter(Map.class::isInstance)
                .map(obj -> (Map<String, Object>) obj)
                .map(m -> SavedAiChat.ChatTurn.builder()
                        .role(m.get("role") != null ? m.get("role").toString() : "assistant")
                        .content(m.get("content") != null ? m.get("content").toString() : "")
                        .time(m.get("time") != null ? m.get("time").toString() : "")
                        .build())
                .filter(t -> !t.getContent().isBlank())
                .collect(Collectors.toList());

        if (turns.isEmpty()) {
            throw new AppException("No chat messages to save", HttpStatus.BAD_REQUEST);
        }

        String rawTitle = body.get("title") != null ? body.get("title").toString().trim() : "";
        String defaultTitle = turns.stream()
                .filter(t -> "user".equals(t.getRole()))
                .map(SavedAiChat.ChatTurn::getContent)
                .findFirst()
                .orElse(turns.get(0).getContent());
        String finalTitle = !rawTitle.isBlank()
                ? rawTitle
                : (defaultTitle.length() > 60 ? defaultTitle.substring(0, 60) + "..." : defaultTitle);

        SavedAiChat saved = savedAiChatRepository.save(SavedAiChat.builder()
                .userId(user.getId())
                .title(finalTitle)
                .messages(turns)
                .build());

        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @DeleteMapping("/saved/{id}")
    public ResponseEntity<Map<String, String>> deleteSavedChat(
            @AuthenticationPrincipal User user,
            @PathVariable String id) {
        SavedAiChat chat = savedAiChatRepository.findById(id)
                .orElseThrow(() -> new AppException("Saved chat not found", HttpStatus.NOT_FOUND));
        if (!user.getId().equals(chat.getUserId())) {
            throw new AppException("Not authorized to delete this saved chat", HttpStatus.FORBIDDEN);
        }
        savedAiChatRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Saved chat removed"));
    }
}
