package com.skillswap.repository;

import com.skillswap.model.ChatMessage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;

public interface ChatMessageRepository extends MongoRepository<ChatMessage, String> {

    Page<ChatMessage> findByConversationIdOrderBySentAtAsc(String conversationId, Pageable pageable);

    @Query("{ $or: [ { 'senderId': ?0 }, { 'recipientId': ?0 } ] }")
    List<ChatMessage> findConversationUsers(String userId);

    List<ChatMessage> findByConversationIdAndRecipientIdAndReadFalse(String conversationId, String recipientId);

    @Query("{ 'recipientId': ?0, 'read': false }")
    List<ChatMessage> findUnreadByUserId(String userId);

    ChatMessage findTopByConversationIdOrderBySentAtDesc(String conversationId);
}
