package com.skillswap.controller;

import com.skillswap.model.User;
import com.skillswap.service.GroqAiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/ai")
@RequiredArgsConstructor
public class AiController {

    private final GroqAiService groqAiService;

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
}
