package com.skillswap.controller;

import com.skillswap.dto.response.MatchResponse;
import com.skillswap.exception.AppException;
import com.skillswap.model.User;
import com.skillswap.repository.UserRepository;
import com.skillswap.service.MatchingService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/matching")
@RequiredArgsConstructor
public class MatchingController {

    private final MatchingService matchingService;
    private final UserRepository userRepository;

    @GetMapping("/recommendations")
    public ResponseEntity<Page<MatchResponse>> getRecommendations(
            @AuthenticationPrincipal User user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<MatchResponse> results = matchingService.getRecommendations(user, PageRequest.of(page, size), true);
        return ResponseEntity.ok(results);
    }

    @GetMapping("/score/{targetUserId}")
    public ResponseEntity<MatchResponse> getMatchScore(
            @AuthenticationPrincipal User user,
            @PathVariable String targetUserId) {
        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new AppException("User not found", HttpStatus.NOT_FOUND));
        return ResponseEntity.ok(matchingService.getMatchScore(user, target));
    }

    @PostMapping("/save/{targetUserId}")
    public ResponseEntity<Map<String, String>> saveProfile(
            @AuthenticationPrincipal User user,
            @PathVariable String targetUserId) {
        if (!user.getSavedProfiles().contains(targetUserId)) {
            user.getSavedProfiles().add(targetUserId);
            userRepository.save(user);
        }
        return ResponseEntity.ok(Map.of("message", "Profile saved"));
    }

    @DeleteMapping("/save/{targetUserId}")
    public ResponseEntity<Map<String, String>> unsaveProfile(
            @AuthenticationPrincipal User user,
            @PathVariable String targetUserId) {
        user.getSavedProfiles().remove(targetUserId);
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "Profile unsaved"));
    }

    @GetMapping("/saved")
    public ResponseEntity<?> getSavedProfiles(@AuthenticationPrincipal User user) {
        var saved = userRepository.findByIdIn(user.getSavedProfiles()).stream()
                .map(u -> matchingService.getMatchScore(user, u))
                .toList();
        return ResponseEntity.ok(saved);
    }

    @PostMapping("/discover")
    public ResponseEntity<?> discover(
            @AuthenticationPrincipal User user,
            @RequestBody(required = false) Map<String, Object> filters) {
        return ResponseEntity.ok(matchingService.discoverPeople(user, filters, PageRequest.of(0, 30)));
    }
}
