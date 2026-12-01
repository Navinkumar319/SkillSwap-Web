package com.skillswap.controller;

import com.skillswap.model.User;
import com.skillswap.service.SessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/sessions")
@RequiredArgsConstructor
public class SessionController {

    private final SessionService sessionService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> createSession(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> data) {
        return ResponseEntity.status(HttpStatus.CREATED).body(sessionService.createSession(user, data));
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getSessions(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(sessionService.getSessions(user));
    }

    @GetMapping("/upcoming")
    public ResponseEntity<List<Map<String, Object>>> getUpcoming(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(sessionService.getUpcoming(user));
    }

    @PutMapping("/{sessionId}")
    public ResponseEntity<Map<String, Object>> updateSession(
            @AuthenticationPrincipal User user,
            @PathVariable String sessionId,
            @RequestBody Map<String, Object> data) {
        return ResponseEntity.ok(sessionService.updateSession(user, sessionId, data));
    }

    @PutMapping("/{sessionId}/complete")
    public ResponseEntity<Map<String, Object>> complete(
            @AuthenticationPrincipal User user,
            @PathVariable String sessionId) {
        return ResponseEntity.ok(sessionService.completeSession(user, sessionId));
    }

    @DeleteMapping("/{sessionId}")
    public ResponseEntity<Map<String, String>> cancel(
            @AuthenticationPrincipal User user,
            @PathVariable String sessionId) {
        sessionService.cancelSession(user, sessionId);
        return ResponseEntity.ok(Map.of("message", "Session cancelled"));
    }
}
