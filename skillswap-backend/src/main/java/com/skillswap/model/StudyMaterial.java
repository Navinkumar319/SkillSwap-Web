package com.skillswap.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Document(collection = "materials")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudyMaterial {

    @Id
    private String id;

    private String authorId;
    private String authorName;
    private String authorAvatarUrl;

    private String title;
    private String description;
    private String skillName;
    private String category;
    private String materialType; // Notes, PDF, Video, Link, Slides, Code

    @Builder.Default
    private String visibility = "EVERYONE"; // EVERYONE, CONNECTIONS

    private String resourceUrl;
    private String notesContent;

    private String fileName;
    private String fileType;
    private String fileData; // Base64 data URL (capped at 3 MB)

    @Builder.Default
    private int downloads = 0;

    @CreatedDate
    private Instant createdAt;
}
