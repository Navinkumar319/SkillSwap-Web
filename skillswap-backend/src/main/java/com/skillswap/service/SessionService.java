package com.skillswap.service;

import com.skillswap.exception.AppException;
import com.skillswap.model.Notification;
import com.skillswap.model.Session;
import com.skillswap.model.User;
import com.skillswap.repository.NotificationRepository;
import com.skillswap.repository.SessionRepository;
import com.skillswap.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SessionService {

    private final SessionRepository sessionRepository;
    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final UserService userService;

    public Map<String, Object> createSession(User organizer, Map<String, Object> data) {
        Instant scheduledAt = parseInstant((String) data.get("scheduledAt"));

        String participantId = data.get("participantId") != null && !data.get("participantId").toString().isBlank()
                ? data.get("participantId").toString()
                : null;

        String rawMeetLink = data.get("meetLink") != null ? data.get("meetLink").toString().trim() : "";
        String meetLink = rawMeetLink.isEmpty() ? null : rawMeetLink;

        Session session = Session.builder()
                .organizerId(organizer.getId())
                .participantId(participantId)
                .title((String) data.getOrDefault("title", "Learning Session"))
                .skill((String) data.getOrDefault("skill", ""))
                .scheduledAt(scheduledAt)
                .durationMinutes(((Number) data.getOrDefault("duration", 60)).intValue())
                .meetLink(meetLink)
                .status("SCHEDULED")
                .build();

        Session saved = sessionRepository.save(session);

        if (participantId != null) {
            Notification notif = Notification.builder()
                    .userId(participantId)
                    .type("session")
                    .title("New Session Scheduled")
                    .message(organizer.getFullName() + " scheduled a session: " + session.getTitle())
                    .actionUrl("/dashboard/sessions")
                    .build();
            notificationRepository.save(notif);
        }

        return enrichSession(saved, organizer.getId());
    }

    public List<Map<String, Object>> getSessions(User user) {
        return sessionRepository.findByUserId(user.getId()).stream()
                .sorted(Comparator.comparing(Session::getScheduledAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(s -> enrichSession(s, user.getId()))
                .collect(Collectors.toList());
    }

    public List<Map<String, Object>> getUpcoming(User user) {
        return sessionRepository.findUpcomingByUserId(user.getId(), Instant.now()).stream()
                .sorted(Comparator.comparing(Session::getScheduledAt, Comparator.nullsLast(Comparator.naturalOrder())))
                .map(s -> enrichSession(s, user.getId()))
                .collect(Collectors.toList());
    }

    public Map<String, Object> updateSession(User user, String sessionId, Map<String, Object> data) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new AppException("Session not found", HttpStatus.NOT_FOUND));

        if (!user.getId().equals(session.getOrganizerId()) && !user.getId().equals(session.getParticipantId())) {
            throw new AppException("Access denied", HttpStatus.FORBIDDEN);
        }

        if (data.containsKey("title")) session.setTitle((String) data.get("title"));
        if (data.containsKey("skill")) session.setSkill((String) data.get("skill"));
        if (data.containsKey("scheduledAt")) session.setScheduledAt(parseInstant((String) data.get("scheduledAt")));
        if (data.containsKey("duration")) session.setDurationMinutes(((Number) data.get("duration")).intValue());
        if (data.containsKey("meetLink")) {
            String link = data.get("meetLink") != null ? data.get("meetLink").toString().trim() : "";
            session.setMeetLink(link.isEmpty() ? null : link);
        }

        return enrichSession(sessionRepository.save(session), user.getId());
    }

    public Map<String, Object> completeSession(User user, String sessionId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new AppException("Session not found", HttpStatus.NOT_FOUND));

        if (!user.getId().equals(session.getOrganizerId()) && !user.getId().equals(session.getParticipantId())) {
            throw new AppException("Access denied", HttpStatus.FORBIDDEN);
        }

        if ("COMPLETED".equalsIgnoreCase(session.getStatus())) {
            return enrichSession(session, user.getId());
        }

        session.setStatus("COMPLETED");
        session.setCompletedAt(Instant.now());
        session.setXpAwarded(150);
        sessionRepository.save(session);

        awardCompletion(session.getOrganizerId());
        if (session.getParticipantId() != null && !session.getParticipantId().equals(session.getOrganizerId())) {
            awardCompletion(session.getParticipantId());
        }

        Notification notif = Notification.builder()
                .userId(user.getId())
                .type("xp")
                .title("Session Complete! +150 XP")
                .message("Great work! You earned 150 XP for completing \"" + session.getTitle() + "\".")
                .actionUrl("/dashboard/achievements")
                .build();
        notificationRepository.save(notif);

        return enrichSession(session, user.getId());
    }

    public Map<String, Object> cancelSession(User user, String sessionId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new AppException("Session not found", HttpStatus.NOT_FOUND));

        if (!user.getId().equals(session.getOrganizerId()) && !user.getId().equals(session.getParticipantId())) {
            throw new AppException("Access denied", HttpStatus.FORBIDDEN);
        }

        session.setStatus("CANCELLED");
        return enrichSession(sessionRepository.save(session), user.getId());
    }

    private void awardCompletion(String userId) {
        if (userId == null) return;
        userService.awardXp(userId, 150);
        userRepository.findById(userId).ifPresent(u -> {
            u.setCompletedSessions(u.getCompletedSessions() + 1);
            userRepository.save(u);
        });
    }

    private Instant parseInstant(String str) {
        if (str == null || str.isBlank()) return Instant.now();
        try {
            return Instant.parse(str);
        } catch (Exception e) {
            try {
                return LocalDateTime.parse(str).toInstant(ZoneOffset.UTC);
            } catch (Exception e2) {
                return Instant.now();
            }
        }
    }

    private Map<String, Object> enrichSession(Session session, String currentUserId) {
        String otherUserId = currentUserId.equals(session.getOrganizerId())
                ? session.getParticipantId()
                : session.getOrganizerId();

        Map<String, Object> participant = new HashMap<>();
        if (otherUserId != null) {
            userRepository.findById(otherUserId).ifPresentOrElse(u -> {
                participant.put("id", u.getId());
                participant.put("fullName", u.getFullName());
                participant.put("avatarUrl", u.getAvatarUrl());
                participant.put("location", u.getLocation());
            }, () -> {
                participant.put("id", otherUserId);
                participant.put("fullName", "Learning Partner");
            });
        } else {
            participant.put("fullName", "Self Study / Open Session");
        }

        Map<String, Object> map = new HashMap<>();
        map.put("id", session.getId());
        map.put("organizerId", session.getOrganizerId());
        map.put("participantId", session.getParticipantId());
        map.put("participant", participant);
        map.put("title", session.getTitle());
        map.put("skill", session.getSkill());
        map.put("scheduledAt", session.getScheduledAt());
        map.put("duration", session.getDurationMinutes());
        map.put("durationMinutes", session.getDurationMinutes());
        map.put("meetLink", session.getMeetLink());
        map.put("status", session.getStatus() != null ? session.getStatus().toLowerCase() : "scheduled");
        map.put("xpAwarded", session.getXpAwarded());
        map.put("createdAt", session.getCreatedAt());
        map.put("completedAt", session.getCompletedAt());
        return map;
    }
}
