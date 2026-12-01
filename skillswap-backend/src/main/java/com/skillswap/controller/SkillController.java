package com.skillswap.controller;

import com.skillswap.model.User;
import com.skillswap.service.SkillService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/skills")
@RequiredArgsConstructor
public class SkillController {

    private final SkillService skillService;

    @GetMapping("/mine")
    public ResponseEntity<?> getMySkills(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(skillService.getMySkills(user));
    }

    @PostMapping("/teach")
    public ResponseEntity<?> addTeachSkill(@AuthenticationPrincipal User user, @RequestBody Map<String, Object> data) {
        return ResponseEntity.ok(skillService.addTeachSkill(user, data));
    }

    @PostMapping("/learn")
    public ResponseEntity<?> addLearnSkill(@AuthenticationPrincipal User user, @RequestBody Map<String, Object> data) {
        return ResponseEntity.ok(skillService.addLearnSkill(user, data));
    }

    @PutMapping("/{skillId}")
    public ResponseEntity<?> updateSkill(@AuthenticationPrincipal User user, @PathVariable String skillId, @RequestBody Map<String, Object> data) {
        return ResponseEntity.ok(skillService.updateSkill(user, skillId, data));
    }

    @DeleteMapping("/{skillId}")
    public ResponseEntity<?> deleteSkill(@AuthenticationPrincipal User user, @PathVariable String skillId) {
        skillService.deleteSkill(user, skillId);
        return ResponseEntity.ok(Map.of("message", "Skill removed"));
    }

    @GetMapping("/categories")
    public ResponseEntity<?> getCategories() {
        return ResponseEntity.ok(skillService.getCategories());
    }

    @GetMapping("/search")
    public ResponseEntity<?> searchSkills(@RequestParam(value = "q", defaultValue = "") String query) {
        return ResponseEntity.ok(skillService.searchSkills(query));
    }

    @GetMapping("/popular")
    public ResponseEntity<?> getPopularSkills() {
        return ResponseEntity.ok(java.util.List.of(
                Map.of("name", "Java Development", "learners", 8200),
                Map.of("name", "Web Development", "learners", 12100),
                Map.of("name", "UI/UX Design", "learners", 9400),
                Map.of("name", "Python", "learners", 11700),
                Map.of("name", "Data Science", "learners", 7300)
        ));
    }
}
