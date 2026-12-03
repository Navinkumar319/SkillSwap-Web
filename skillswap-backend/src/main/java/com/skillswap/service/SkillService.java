package com.skillswap.service;

import com.skillswap.exception.AppException;
import com.skillswap.model.User;
import com.skillswap.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
public class SkillService {

    private final UserRepository userRepository;

    public User.Skill addTeachSkill(User user, Map<String, Object> data) {
        User.Skill skill = buildSkill(data);
        user.getTeachSkills().add(skill);
        userRepository.save(user);
        return skill;
    }

    public User.Skill addLearnSkill(User user, Map<String, Object> data) {
        User.Skill skill = buildSkill(data);
        user.getLearnSkills().add(skill);
        userRepository.save(user);
        return skill;
    }

    public void deleteSkill(User user, String skillId) {
        boolean removed = user.getTeachSkills().removeIf(s -> skillId.equals(s.getId()));
        if (!removed) {
            removed = user.getLearnSkills().removeIf(s -> skillId.equals(s.getId()));
        }
        if (!removed) throw new AppException("Skill not found", HttpStatus.NOT_FOUND);
        userRepository.save(user);
    }

    public User.Skill updateSkill(User user, String skillId, Map<String, Object> data) {
        Optional<User.Skill> skillOpt = user.getTeachSkills().stream()
                .filter(s -> skillId.equals(s.getId())).findFirst();

        if (skillOpt.isEmpty()) {
            skillOpt = user.getLearnSkills().stream()
                    .filter(s -> skillId.equals(s.getId())).findFirst();
        }

        User.Skill skill = skillOpt.orElseThrow(() ->
                new AppException("Skill not found", HttpStatus.NOT_FOUND));

        if (data.containsKey("name")) skill.setName((String) data.get("name"));
        if (data.containsKey("level")) skill.setLevel((String) data.get("level"));
        if (data.containsKey("category")) skill.setCategory((String) data.get("category"));
        if (data.containsKey("description")) skill.setDescription((String) data.get("description"));

        userRepository.save(user);
        return skill;
    }

    public Map<String, Object> getMySkills(User user) {
        return Map.of(
                "teachSkills", user.getTeachSkills(),
                "learnSkills", user.getLearnSkills()
        );
    }

    public List<String> getCategories() {
        Map<String, String> unique = new LinkedHashMap<>();
        for (User u : userRepository.findAll()) {
            if (!u.isActive()) continue;
            collectCategories(u.getTeachSkills(), unique);
            collectCategories(u.getLearnSkills(), unique);
        }
        List<String> result = new ArrayList<>(unique.values());
        result.sort(String.CASE_INSENSITIVE_ORDER);
        return result;
    }

    public List<Map<String, Object>> getCommunitySkills(String query, String category) {
        String q = query != null ? query.trim().toLowerCase() : "";
        String cat = category != null ? category.trim().toLowerCase() : "";

        Map<String, SkillAggregate> aggregated = new LinkedHashMap<>();
        for (User u : userRepository.findAll()) {
            if (!u.isActive() || u.getId() == null) continue;

            Set<String> userTeachKeys = new HashSet<>();
            if (u.getTeachSkills() != null) {
                for (User.Skill s : u.getTeachSkills()) {
                    if (s.getName() == null || s.getName().isBlank()) continue;
                    String key = s.getName().trim().toLowerCase();
                    SkillAggregate agg = aggregated.computeIfAbsent(key, k -> new SkillAggregate(s.getName().trim()));
                    agg.updateCategory(s.getCategory());
                    if (userTeachKeys.add(key)) {
                        agg.teachers++;
                    }
                    agg.userIds.add(u.getId());
                }
            }

            Set<String> userLearnKeys = new HashSet<>();
            if (u.getLearnSkills() != null) {
                for (User.Skill s : u.getLearnSkills()) {
                    if (s.getName() == null || s.getName().isBlank()) continue;
                    String key = s.getName().trim().toLowerCase();
                    SkillAggregate agg = aggregated.computeIfAbsent(key, k -> new SkillAggregate(s.getName().trim()));
                    agg.updateCategory(s.getCategory());
                    if (userLearnKeys.add(key)) {
                        agg.learners++;
                    }
                    agg.userIds.add(u.getId());
                }
            }
        }

        return aggregated.values().stream()
                .filter(agg -> q.isEmpty()
                        || agg.name.toLowerCase().contains(q)
                        || agg.category.toLowerCase().contains(q))
                .filter(agg -> cat.isEmpty() || "all".equals(cat)
                        || agg.category.equalsIgnoreCase(cat))
                .sorted(Comparator
                        .<SkillAggregate>comparingInt(a -> a.userIds.size()).reversed()
                        .thenComparing(Comparator.<SkillAggregate>comparingInt(a -> a.teachers + a.learners).reversed())
                        .thenComparing(a -> a.name, String.CASE_INSENSITIVE_ORDER))
                .map(agg -> {
                    Map<String, Object> map = new LinkedHashMap<>();
                    map.put("name", agg.name);
                    map.put("category", agg.category);
                    map.put("teachers", agg.teachers);
                    map.put("learners", agg.learners);
                    map.put("totalUsers", agg.userIds.size());
                    return map;
                })
                .toList();
    }

    private void collectCategories(List<User.Skill> skills, Map<String, String> unique) {
        if (skills == null) return;
        for (User.Skill s : skills) {
            if (s.getCategory() == null) continue;
            String trimmed = s.getCategory().trim();
            if (!trimmed.isEmpty()) {
                unique.putIfAbsent(trimmed.toLowerCase(), trimmed);
            }
        }
    }

    private static class SkillAggregate {
        final String name;
        String category = "";
        int teachers = 0;
        int learners = 0;
        final Set<String> userIds = new HashSet<>();

        SkillAggregate(String name) {
            this.name = name;
        }

        void updateCategory(String candidate) {
            if (this.category.isEmpty() && candidate != null && !candidate.trim().isEmpty()) {
                this.category = candidate.trim();
            }
        }
    }

    public List<User.Skill> searchSkills(String query) {
        if (query == null || query.trim().isEmpty()) {
            return Collections.emptyList();
        }
        String q = query.trim().toLowerCase();
        Map<String, User.Skill> uniqueSkills = new LinkedHashMap<>();
        userRepository.findByTeachSkillName(query.trim()).forEach(u ->
                u.getTeachSkills().stream()
                        .filter(s -> s.getName() != null && s.getName().toLowerCase().contains(q))
                        .forEach(s -> uniqueSkills.putIfAbsent(s.getName().toLowerCase(), s))
        );
        return new ArrayList<>(uniqueSkills.values());
    }

    private User.Skill buildSkill(Map<String, Object> data) {
        String rawName = String.valueOf(data.getOrDefault("name", "")).trim();
        if (rawName.isEmpty()) {
            throw new AppException("Skill name is required", HttpStatus.BAD_REQUEST);
        }
        String rawCategory = data.get("category") != null ? String.valueOf(data.get("category")).trim() : "";
        String rawLevel = data.get("level") != null ? String.valueOf(data.get("level")).trim() : "Intermediate";
        String rawDescription = data.get("description") != null ? String.valueOf(data.get("description")).trim() : "";

        return User.Skill.builder()
                .id(UUID.randomUUID().toString())
                .name(rawName)
                .category(rawCategory)
                .level(rawLevel.isEmpty() ? "Intermediate" : rawLevel)
                .description(rawDescription)
                .build();
    }
}
