package com.skillswap.controller;

import com.skillswap.model.Connection;
import com.skillswap.model.User;
import com.skillswap.repository.ConnectionRepository;
import com.skillswap.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/connections")
@RequiredArgsConstructor
public class ConnectionController {

    private final ConnectionRepository connectionRepository;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getConnections(@AuthenticationPrincipal User user) {
        List<Connection> connections = connectionRepository.findByUserId(user.getId());

        List<Map<String, Object>> result = connections.stream().map(conn -> {
            String otherUserId = conn.getUserId1().equals(user.getId())
                    ? conn.getUserId2() : conn.getUserId1();

            Map<String, Object> response = new HashMap<>();
            response.put("id", conn.getId());
            response.put("connectedAt", conn.getConnectedAt());

            userRepository.findById(otherUserId).ifPresent(otherUser -> {
                Map<String, Object> userMap = new HashMap<>();
                userMap.put("id", otherUser.getId());
                userMap.put("fullName", otherUser.getFullName());
                userMap.put("location", otherUser.getLocation());
                userMap.put("avatarUrl", otherUser.getAvatarUrl());
                userMap.put("rating", otherUser.getRating());
                userMap.put("xp", otherUser.getXp());
                userMap.put("isOnline", otherUser.isOnline());
                userMap.put("teachSkills", otherUser.getTeachSkills().stream()
                        .map(User.Skill::getName).limit(3).collect(Collectors.toList()));
                response.put("connectedUser", userMap);
            });

            return response;
        }).filter(m -> m.containsKey("connectedUser")).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @DeleteMapping("/{connectionId}")
    public ResponseEntity<Map<String, String>> removeConnection(
            @AuthenticationPrincipal User user,
            @PathVariable String connectionId) {
        connectionRepository.findById(connectionId).ifPresent(conn -> {
            if (conn.getUserId1().equals(user.getId()) || conn.getUserId2().equals(user.getId())) {
                conn.setActive(false);
                connectionRepository.save(conn);
            }
        });
        return ResponseEntity.ok(Map.of("message", "Connection removed"));
    }
}
