package com.skillswap.controller;

import com.skillswap.model.Review;
import com.skillswap.model.User;
import com.skillswap.repository.ReviewRepository;
import com.skillswap.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<Map<String, Object>> submitReview(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> data) {

        String toUserId = (String) data.get("recipientId");

        Review review = Review.builder()
                .fromUserId(user.getId())
                .toUserId(toUserId)
                .rating(((Number) data.getOrDefault("rating", 5)).intValue())
                .comment((String) data.getOrDefault("comment", ""))
                .skill((String) data.getOrDefault("skill", ""))
                .build();

        Review saved = reviewRepository.save(review);

        if (toUserId != null && !toUserId.isBlank()) {
            userRepository.findById(toUserId).ifPresent(toUser -> {
                List<Review> reviews = reviewRepository.findByToUserIdOrderByCreatedAtDesc(toUserId);
                OptionalDouble avg = reviews.stream().mapToInt(Review::getRating).average();
                toUser.setRating(avg.orElse(5.0));
                toUser.setReviewCount(reviews.size());
                userRepository.save(toUser);
            });
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(enrichReview(saved));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<List<Map<String, Object>>> getReviews(@PathVariable String userId) {
        List<Map<String, Object>> list = reviewRepository.findByToUserIdOrderByCreatedAtDesc(userId)
                .stream().map(this::enrichReview).collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/mine")
    public ResponseEntity<List<Map<String, Object>>> getMyReviews(@AuthenticationPrincipal User user) {
        List<Map<String, Object>> list = reviewRepository.findByToUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(this::enrichReview).collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    private Map<String, Object> enrichReview(Review r) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", r.getId());
        map.put("fromUserId", r.getFromUserId());
        map.put("toUserId", r.getToUserId());
        map.put("rating", r.getRating());
        map.put("comment", r.getComment());
        map.put("skill", r.getSkill());
        map.put("createdAt", r.getCreatedAt());

        Map<String, Object> fromUser = new HashMap<>();
        fromUser.put("id", r.getFromUserId());
        if (r.getFromUserId() != null) {
            userRepository.findById(r.getFromUserId()).ifPresentOrElse(u -> {
                fromUser.put("fullName", u.getFullName());
                fromUser.put("avatarUrl", u.getAvatarUrl());
            }, () -> fromUser.put("fullName", "SkillSwap User"));
        } else {
            fromUser.put("fullName", "SkillSwap User");
        }
        map.put("from", fromUser);
        return map;
    }
}
