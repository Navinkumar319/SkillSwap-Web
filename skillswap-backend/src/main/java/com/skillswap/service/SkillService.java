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

    private static final List<String> CATEGORIES = List.of(
            "Programming", "Design", "Business", "Marketing",
            "Data Science", "Communication", "Languages", "Music", "Arts", "Other"
    );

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
        return CATEGORIES;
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
        return User.Skill.builder()
                .id(UUID.randomUUID().toString())
                .name((String) data.getOrDefault("name", ""))
                .category((String) data.getOrDefault("category", "Other"))
                .level((String) data.getOrDefault("level", "Intermediate"))
                .description((String) data.getOrDefault("description", ""))
                .build();
    }
}
