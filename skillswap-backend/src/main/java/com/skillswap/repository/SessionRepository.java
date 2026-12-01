package com.skillswap.repository;

import com.skillswap.model.Session;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.time.Instant;
import java.util.List;

public interface SessionRepository extends MongoRepository<Session, String> {

    @Query("{ $or: [ { 'organizerId': ?0 }, { 'participantId': ?0 } ] }")
    List<Session> findByUserId(String userId);

    @Query("{ $or: [ { 'organizerId': ?0 }, { 'participantId': ?0 } ], 'status': 'SCHEDULED', 'scheduledAt': { $gte: ?1 } }")
    List<Session> findUpcomingByUserId(String userId, Instant now);

    @Query("{ $or: [ { 'organizerId': ?0 }, { 'participantId': ?0 } ], 'status': 'COMPLETED' }")
    List<Session> findCompletedByUserId(String userId);
}
