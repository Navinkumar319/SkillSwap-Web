package com.skillswap.repository;

import com.skillswap.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    @Query("{ 'teachSkills.name': { $regex: ?0, $options: 'i' } }")
    List<User> findByTeachSkillName(String skillName);

    @Query("{ 'learnSkills.name': { $regex: ?0, $options: 'i' } }")
    List<User> findByLearnSkillName(String skillName);

    List<User> findByIdNot(String id);

    @Query("{ '_id': { $in: ?0 } }")
    List<User> findByIdIn(List<String> ids);
}
