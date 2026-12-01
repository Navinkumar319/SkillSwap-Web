package com.skillswap.repository;

import com.skillswap.model.Review;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ReviewRepository extends MongoRepository<Review, String> {

    List<Review> findByToUserIdOrderByCreatedAtDesc(String toUserId);

    List<Review> findByFromUserId(String fromUserId);

    boolean existsByFromUserIdAndSessionId(String fromUserId, String sessionId);
}
