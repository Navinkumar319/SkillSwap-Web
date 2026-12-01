package com.skillswap.controller;

import com.skillswap.model.User;
import com.skillswap.service.RequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/requests")
@RequiredArgsConstructor
public class RequestController {

    private final RequestService requestService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> sendRequest(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, String> body) {
        Map<String, Object> request = requestService.sendRequest(user, body.get("toUserId"), body.get("message"));
        return ResponseEntity.status(HttpStatus.CREATED).body(request);
    }

    @GetMapping("/incoming")
    public ResponseEntity<List<Map<String, Object>>> getIncoming(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(requestService.getIncoming(user));
    }

    @GetMapping("/outgoing")
    public ResponseEntity<List<Map<String, Object>>> getOutgoing(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(requestService.getOutgoing(user));
    }

    @PutMapping("/{requestId}/accept")
    public ResponseEntity<Map<String, Object>> accept(
            @AuthenticationPrincipal User user, @PathVariable String requestId) {
        return ResponseEntity.ok(requestService.acceptRequest(user, requestId));
    }

    @PutMapping("/{requestId}/decline")
    public ResponseEntity<Map<String, Object>> decline(
            @AuthenticationPrincipal User user, @PathVariable String requestId) {
        return ResponseEntity.ok(requestService.declineRequest(user, requestId));
    }

    @DeleteMapping("/{requestId}")
    public ResponseEntity<Map<String, String>> cancel(
            @AuthenticationPrincipal User user, @PathVariable String requestId) {
        requestService.cancelRequest(user, requestId);
        return ResponseEntity.ok(Map.of("message", "Request cancelled"));
    }
}
