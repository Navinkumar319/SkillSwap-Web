package com.skillswap.repository;

import com.skillswap.model.SavedAiChat;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface SavedAiChatRepository extends MongoRepository<SavedAiChat, String> {

    List<SavedAiChat> findByUserIdOrderByCreatedAtDesc(String userId);
}
