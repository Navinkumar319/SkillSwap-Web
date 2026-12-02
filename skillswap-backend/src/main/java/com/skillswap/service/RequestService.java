package com.skillswap.service;

import com.skillswap.exception.AppException;
import com.skillswap.model.Connection;
import com.skillswap.model.LearningRequest;
import com.skillswap.model.Notification;
import com.skillswap.model.User;
import com.skillswap.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RequestService {

    private final LearningRequestRepository requestRepository;
    private final ConnectionRepository connectionRepository;
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public Map<String, Object> sendRequest(User from, String toUserId, String message) {
        if (toUserId == null || toUserId.isBlank()) {
            throw new AppException("Recipient user is required", HttpStatus.BAD_REQUEST);
        }
        if (from.getId().equals(toUserId)) {
            throw new AppException("Cannot send request to yourself", HttpStatus.BAD_REQUEST);
        }

        if (requestRepository.existsByFromUserIdAndToUserIdAndStatus(from.getId(), toUserId, "PENDING")) {
            throw new AppException("You already have a pending request to this user", HttpStatus.CONFLICT);
        }

        if (requestRepository.existsByFromUserIdAndToUserIdAndStatus(toUserId, from.getId(), "PENDING")) {
            throw new AppException("This user already sent you a pending request. Accept it in Learning Requests.", HttpStatus.CONFLICT);
        }

        if (connectionRepository.findByUserIds(from.getId(), toUserId).isPresent()) {
            throw new AppException("You are already connected with this user", HttpStatus.CONFLICT);
        }

        LearningRequest request = LearningRequest.builder()
                .fromUserId(from.getId())
                .toUserId(toUserId)
                .message(message)
                .status("PENDING")
                .build();

        LearningRequest saved = requestRepository.save(request);

        userRepository.findById(toUserId).ifPresent(toUser -> {
            Notification notif = Notification.builder()
                    .userId(toUserId)
                    .type("request")
                    .title("New Learning Request")
                    .message(from.getFullName() + " sent you a skill exchange request.")
                    .actionUrl("/dashboard/requests")
                    .build();
            notificationRepository.save(notif);
        });

        return enrichRequest(saved);
    }

    public Map<String, Object> acceptRequest(User user, String requestId) {
        LearningRequest request = getRequestForUser(requestId, user.getId(), "toUserId");
        validatePending(request);

        request.setStatus("ACCEPTED");
        request.setRespondedAt(Instant.now());
        requestRepository.save(request);

        if (connectionRepository.findByUserIds(request.getFromUserId(), request.getToUserId()).isEmpty()) {
            Connection connection = Connection.builder()
                    .userId1(request.getFromUserId())
                    .userId2(request.getToUserId())
                    .build();
            connectionRepository.save(connection);
        }

        userRepository.findById(request.getFromUserId()).ifPresent(sender -> {
            Notification notif = Notification.builder()
                    .userId(request.getFromUserId())
                    .type("connection")
                    .title("Request Accepted!")
                    .message(user.getFullName() + " accepted your learning request! You are now connected.")
                    .actionUrl("/dashboard/connections")
                    .build();
            notificationRepository.save(notif);
        });

        return enrichRequest(request);
    }

    public Map<String, Object> declineRequest(User user, String requestId) {
        LearningRequest request = getRequestForUser(requestId, user.getId(), "toUserId");
        validatePending(request);
        request.setStatus("DECLINED");
        request.setRespondedAt(Instant.now());
        return enrichRequest(requestRepository.save(request));
    }

    public void cancelRequest(User user, String requestId) {
        LearningRequest request = getRequestForUser(requestId, user.getId(), "fromUserId");
        validatePending(request);
        requestRepository.deleteById(requestId);
    }

    public List<Map<String, Object>> getIncoming(User user) {
        return requestRepository.findByToUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::enrichRequest)
                .collect(Collectors.toList());
    }

    public List<Map<String, Object>> getOutgoing(User user) {
        return requestRepository.findByFromUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::enrichRequest)
                .collect(Collectors.toList());
    }

    private Map<String, Object> enrichRequest(LearningRequest req) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", req.getId());
        map.put("fromUserId", req.getFromUserId());
        map.put("toUserId", req.getToUserId());
        map.put("message", req.getMessage());
        map.put("status", req.getStatus() != null ? req.getStatus().toLowerCase() : "pending");
        map.put("createdAt", req.getCreatedAt());
        map.put("respondedAt", req.getRespondedAt());
        map.put("from", userSummary(req.getFromUserId()));
        map.put("to", userSummary(req.getToUserId()));
        return map;
    }

    private Map<String, Object> userSummary(String userId) {
        Map<String, Object> summary = new HashMap<>();
        summary.put("id", userId);
        if (userId != null) {
            userRepository.findById(userId).ifPresentOrElse(u -> {
                summary.put("fullName", u.getFullName());
                summary.put("location", u.getLocation());
                summary.put("avatarUrl", u.getAvatarUrl());
            }, () -> {
                summary.put("fullName", "SkillSwap User");
                summary.put("location", "Remote");
                summary.put("avatarUrl", null);
            });
        }
        return summary;
    }

    private LearningRequest getRequestForUser(String requestId, String userId, String field) {
        LearningRequest request = requestRepository.findById(requestId)
                .orElseThrow(() -> new AppException("Request not found", HttpStatus.NOT_FOUND));

        boolean authorized = "toUserId".equals(field)
                ? userId.equals(request.getToUserId())
                : userId.equals(request.getFromUserId());

        if (!authorized) throw new AppException("Access denied", HttpStatus.FORBIDDEN);
        return request;
    }

    private void validatePending(LearningRequest request) {
        if (!"PENDING".equalsIgnoreCase(request.getStatus())) {
            throw new AppException("Request is no longer pending", HttpStatus.BAD_REQUEST);
        }
    }
}
