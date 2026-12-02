package com.skillswap.repository;

import com.skillswap.model.StudyMaterial;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface StudyMaterialRepository extends MongoRepository<StudyMaterial, String> {

    List<StudyMaterial> findAllByOrderByCreatedAtDesc();

    List<StudyMaterial> findByAuthorIdOrderByCreatedAtDesc(String authorId);
}
