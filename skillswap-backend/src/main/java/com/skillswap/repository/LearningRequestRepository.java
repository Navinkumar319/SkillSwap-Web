package com.skillswap.repository;

import com.skillswap.model.LearningRequest;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface LearningRequestRepository extends MongoRepository<LearningRequest, String> {

    List<LearningRequest> findByToUserIdOrderByCreatedAtDesc(String toUserId);

    List<LearningRequest> findByFromUserIdOrderByCreatedAtDesc(String fromUserId);

    Optional<LearningRequest> findByFromUserIdAndToUserIdAndStatus(String fromUserId, String toUserId, String status);

    boolean existsByFromUserIdAndToUserIdAndStatus(String fromUserId, String toUserId, String status);
}
