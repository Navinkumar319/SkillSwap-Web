package com.skillswap.controller;

import com.skillswap.exception.AppException;
import com.skillswap.model.Connection;
import com.skillswap.model.StudyMaterial;
import com.skillswap.model.User;
import com.skillswap.repository.ConnectionRepository;
import com.skillswap.repository.StudyMaterialRepository;
import com.skillswap.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/materials")
@RequiredArgsConstructor
public class MaterialController {

    private static final long MAX_FILE_BYTES = 3L * 1024L * 1024L;

    private final StudyMaterialRepository materialRepository;
    private final UserRepository userRepository;
    private final ConnectionRepository connectionRepository;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getMaterials(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false, defaultValue = "") String query,
            @RequestParam(required = false, defaultValue = "") String category,
            @RequestParam(required = false, defaultValue = "false") boolean mine) {

        List<StudyMaterial> materials = mine
                ? materialRepository.findByAuthorIdOrderByCreatedAtDesc(user.getId())
                : materialRepository.findAllByOrderByCreatedAtDesc();

        Set<String> connectedIds = mine ? Collections.emptySet() : getConnectedUserIds(user.getId());

        String q = query.trim().toLowerCase();
        String cat = category.trim().toLowerCase();

        List<Map<String, Object>> result = materials.stream()
                .filter(m -> canView(m, user.getId(), connectedIds))
                .filter(m -> q.isEmpty()
                        || containsIgnoreCase(m.getTitle(), q)
                        || containsIgnoreCase(m.getSkillName(), q)
                        || containsIgnoreCase(m.getDescription(), q)
                        || containsIgnoreCase(m.getAuthorName(), q))
                .filter(m -> cat.isEmpty() || "all".equals(cat)
                        || (m.getCategory() != null && m.getCategory().equalsIgnoreCase(cat)))
                .map(m -> toMap(m, false))
                .collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> createMaterial(
            @AuthenticationPrincipal User user,
            @RequestParam String title,
            @RequestParam(required = false, defaultValue = "") String description,
            @RequestParam(required = false, defaultValue = "") String skillName,
            @RequestParam(required = false, defaultValue = "Programming") String category,
            @RequestParam(required = false, defaultValue = "Notes") String materialType,
            @RequestParam(required = false, defaultValue = "EVERYONE") String visibility,
            @RequestParam(required = false, defaultValue = "") String resourceUrl,
            @RequestParam(required = false, defaultValue = "") String notesContent,
            @RequestPart(value = "file", required = false) MultipartFile file) throws IOException {

        if (title == null || title.isBlank()) {
            throw new AppException("Material title is required", HttpStatus.BAD_REQUEST);
        }

        String cleanUrl = sanitizeUrl(resourceUrl);
        String cleanNotes = notesContent != null ? notesContent.trim() : "";

        boolean hasUploadedFile = file != null && !file.isEmpty();
        if (!hasUploadedFile && cleanUrl.isEmpty() && cleanNotes.isEmpty()) {
            throw new AppException("Add a file, resource link, or study notes", HttpStatus.BAD_REQUEST);
        }

        String fileName = null;
        String fileType = null;
        String fileData = null;

        if (hasUploadedFile) {
            if (file.getSize() > MAX_FILE_BYTES) {
                throw new AppException("File size must be 3 MB or less", HttpStatus.BAD_REQUEST);
            }
            fileName = file.getOriginalFilename() != null ? file.getOriginalFilename() : "material";
            fileType = file.getContentType() != null ? file.getContentType() : "application/octet-stream";
            fileData = "data:" + fileType + ";base64," + Base64.getEncoder().encodeToString(file.getBytes());
        }

        StudyMaterial saved = materialRepository.save(StudyMaterial.builder()
                .authorId(user.getId())
                .authorName(user.getFullName())
                .authorAvatarUrl(user.getAvatarUrl())
                .title(title.trim())
                .description(description != null ? description.trim() : "")
                .skillName(skillName != null ? skillName.trim() : "")
                .category(category != null && !category.isBlank() ? category.trim() : "Programming")
                .materialType(materialType != null && !materialType.isBlank() ? materialType.trim() : "Notes")
                .visibility(normalizeVisibility(visibility))
                .resourceUrl(cleanUrl)
                .notesContent(cleanNotes)
                .fileName(fileName)
                .fileType(fileType)
                .fileData(fileData)
                .build());

        user.setXp(user.getXp() + 15);
        userRepository.save(user);

        return ResponseEntity.status(HttpStatus.CREATED).body(toMap(saved, false));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getMaterialDetail(
            @AuthenticationPrincipal User user,
            @PathVariable String id) {
        StudyMaterial material = materialRepository.findById(id)
                .orElseThrow(() -> new AppException("Material not found", HttpStatus.NOT_FOUND));

        if ("CONNECTIONS".equalsIgnoreCase(material.getVisibility())
                && !user.getId().equals(material.getAuthorId())
                && !connectionRepository.existsByUserIds(user.getId(), material.getAuthorId())) {
            throw new AppException("This material is visible to connections only", HttpStatus.FORBIDDEN);
        }

        material.setDownloads(material.getDownloads() + 1);
        materialRepository.save(material);

        return ResponseEntity.ok(toMap(material, true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteMaterial(
            @AuthenticationPrincipal User user,
            @PathVariable String id) {
        StudyMaterial material = materialRepository.findById(id)
                .orElseThrow(() -> new AppException("Material not found", HttpStatus.NOT_FOUND));

        if (!user.getId().equals(material.getAuthorId())) {
            throw new AppException("You can only delete your own materials", HttpStatus.FORBIDDEN);
        }

        materialRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "Material deleted"));
    }

    private Map<String, Object> toMap(StudyMaterial m, boolean includeFileData) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", m.getId());
        map.put("authorId", m.getAuthorId());
        map.put("authorName", m.getAuthorName());
        map.put("authorAvatarUrl", m.getAuthorAvatarUrl());
        map.put("title", m.getTitle());
        map.put("description", m.getDescription());
        map.put("skillName", m.getSkillName());
        map.put("category", m.getCategory());
        map.put("materialType", m.getMaterialType());
        map.put("visibility", normalizeVisibility(m.getVisibility()));
        map.put("resourceUrl", m.getResourceUrl());
        map.put("notesContent", m.getNotesContent());
        map.put("fileName", m.getFileName());
        map.put("fileType", m.getFileType());
        map.put("hasFile", m.getFileData() != null && !m.getFileData().isBlank());
        if (includeFileData) {
            map.put("fileData", m.getFileData());
        }
        map.put("downloads", m.getDownloads());
        map.put("createdAt", m.getCreatedAt());
        return map;
    }

    private Set<String> getConnectedUserIds(String userId) {
        List<Connection> connections = connectionRepository.findByUserId(userId);
        return connections.stream()
                .map(conn -> conn.getUserId1().equals(userId) ? conn.getUserId2() : conn.getUserId1())
                .collect(Collectors.toSet());
    }

    private boolean canView(StudyMaterial m, String viewerId, Set<String> connectedIds) {
        if (!"CONNECTIONS".equalsIgnoreCase(m.getVisibility())) {
            return true;
        }
        return viewerId.equals(m.getAuthorId()) || connectedIds.contains(m.getAuthorId());
    }

    private String normalizeVisibility(String raw) {
        if (raw != null && "CONNECTIONS".equalsIgnoreCase(raw.trim())) {
            return "CONNECTIONS";
        }
        return "EVERYONE";
    }

    private boolean containsIgnoreCase(String value, String q) {
        return value != null && value.toLowerCase().contains(q);
    }

    private String sanitizeUrl(String rawUrl) {
        if (rawUrl == null) return "";
        String trimmed = rawUrl.trim();
        if (trimmed.isEmpty()) return "";
        if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
            return "https://" + trimmed;
        }
        return trimmed;
    }
}
