package com.skillswap.controller;

import com.skillswap.dto.response.UserResponse;
import com.skillswap.model.User;
import com.skillswap.repository.UserRepository;
import com.skillswap.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;

    @GetMapping("/{userId}/public")
    public ResponseEntity<UserResponse> getPublicProfile(@PathVariable String userId) {
        return userRepository.findById(userId)
                .map(UserResponse::from)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> updates) {
        User updated = userService.updateProfile(user, updates);
        return ResponseEntity.ok(UserResponse.from(updated));
    }

    @PostMapping("/avatar")
    public ResponseEntity<Map<String, String>> uploadAvatar(
            @AuthenticationPrincipal User user,
            @RequestParam("avatar") MultipartFile file) throws IOException {
        String avatarUrl = userService.uploadAvatar(user, file);
        return ResponseEntity.ok(Map.of("avatarUrl", avatarUrl));
    }

    @GetMapping("/dashboard-stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(userService.getDashboardStats(user));
    }

    @PostMapping("/onboarding")
    public ResponseEntity<UserResponse> completeOnboarding(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> data) {
        userService.completeOnboarding(user, data);
        User updated = userRepository.findById(user.getId()).orElse(user);
        return ResponseEntity.ok(UserResponse.from(updated));
    }

    @GetMapping("/activity")
    public ResponseEntity<?> getActivity(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(java.util.Collections.emptyList());
    }
}
