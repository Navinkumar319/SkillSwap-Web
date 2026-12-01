package com.skillswap.service;

import com.skillswap.model.ChatMessage;
import com.skillswap.model.User;
import com.skillswap.repository.ChatMessageRepository;
import com.skillswap.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatMessageRepository chatMessageRepository;
    private final UserRepository userRepository;

    public ChatMessage sendMessage(User sender, Map<String, String> data) {
        String recipientId = data.get("recipientId");
        String rawConvId = data.get("conversationId");
        String conversationId = (rawConvId != null && !rawConvId.isBlank())
                ? rawConvId
                : generateConversationId(sender.getId(), recipientId);

        ChatMessage message = ChatMessage.builder()
                .conversationId(conversationId)
                .senderId(sender.getId())
                .recipientId(recipientId)
                .text(data.get("text"))
                .type("TEXT")
                .build();

        return chatMessageRepository.save(message);
    }

    public Page<ChatMessage> getMessages(String conversationId, int page) {
        return chatMessageRepository.findByConversationIdOrderBySentAtAsc(
                conversationId,
                PageRequest.of(page, 50, Sort.by(Sort.Direction.ASC, "sentAt"))
        );
    }

    public List<Map<String, Object>> getConversations(User user) {
        List<ChatMessage> allMessages = chatMessageRepository.findConversationUsers(user.getId());

        Map<String, ChatMessage> latestPerConvo = new LinkedHashMap<>();
        for (ChatMessage msg : allMessages) {
            if (msg.getConversationId() == null || msg.getSentAt() == null) continue;
            latestPerConvo.merge(msg.getConversationId(), msg,
                    (existing, newMsg) -> newMsg.getSentAt().isAfter(existing.getSentAt()) ? newMsg : existing);
        }

        return latestPerConvo.entrySet().stream()
                .sorted((a, b) -> b.getValue().getSentAt().compareTo(a.getValue().getSentAt()))
                .map(entry -> {
                    ChatMessage latest = entry.getValue();
                    String otherUserId = latest.getSenderId().equals(user.getId())
                            ? latest.getRecipientId() : latest.getSenderId();

                    User otherUser = otherUserId != null
                            ? userRepository.findById(otherUserId).orElse(null)
                            : null;

                    Map<String, Object> participant = new HashMap<>();
                    participant.put("id", otherUserId);
                    participant.put("fullName", otherUser != null ? otherUser.getFullName() : "SkillSwap User");
                    participant.put("avatarUrl", otherUser != null ? otherUser.getAvatarUrl() : null);

                    Map<String, Object> conv = new HashMap<>();
                    conv.put("id", entry.getKey());
                    conv.put("lastMessage", latest.getText());
                    conv.put("lastMessageTime", latest.getSentAt());
                    conv.put("participantId", otherUserId);
                    conv.put("participant", participant);
                    conv.put("online", otherUser != null && otherUser.isOnline());
                    long unread = chatMessageRepository
                            .findByConversationIdAndRecipientIdAndReadFalse(entry.getKey(), user.getId()).size();
                    conv.put("unreadCount", unread);
                    return conv;
                })
                .collect(Collectors.toList());
    }

    public void markRead(String conversationId, String userId) {
        List<ChatMessage> unread = chatMessageRepository
                .findByConversationIdAndRecipientIdAndReadFalse(conversationId, userId);
        unread.forEach(msg -> msg.setRead(true));
        chatMessageRepository.saveAll(unread);
    }

    public static String generateConversationId(String userId1, String userId2) {
        List<String> ids = Arrays.asList(userId1, userId2);
        Collections.sort(ids);
        return ids.get(0) + "_" + ids.get(1);
    }
}
