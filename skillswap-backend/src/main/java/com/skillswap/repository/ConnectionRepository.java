package com.skillswap.repository;

import com.skillswap.model.Connection;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ConnectionRepository extends MongoRepository<Connection, String> {

    @Query("{ $or: [ { 'userId1': ?0 }, { 'userId2': ?0 } ], 'active': true }")
    List<Connection> findByUserId(String userId);

    @Query("{ $or: [ { 'userId1': ?0, 'userId2': ?1 }, { 'userId1': ?1, 'userId2': ?0 } ], 'active': true }")
    Optional<Connection> findByUserIds(String userId1, String userId2);

    @Query("{ $or: [ { 'userId1': ?0, 'userId2': ?1 }, { 'userId1': ?1, 'userId2': ?0 } ], 'active': true }")
    boolean existsByUserIds(String userId1, String userId2);
}
