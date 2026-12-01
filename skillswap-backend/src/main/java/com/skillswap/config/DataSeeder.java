package com.skillswap.config;

import com.skillswap.model.Notification;
import com.skillswap.model.User;
import com.skillswap.repository.NotificationRepository;
import com.skillswap.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        try {
            if (userRepository.count() > 0) {
                return;
            }

            User demo = userRepository.save(User.builder()
                    .email("demo@skillswap.io")
                    .passwordHash(passwordEncoder.encode("Demo@1234"))
                    .fullName("Alex Morgan")
                    .location("Austin, TX")
                    .bio("Full-stack Java & Spring Boot engineer learning UI/UX design and Python.")
                    .education("B.S. Computer Science")
                    .emailVerified(true)
                    .onboardingCompleted(true)
                    .xp(200)
                    .completedSessions(0)
                    .isOnline(true)
                    .teachSkills(List.of(
                            skill("Java", "Programming", "Expert", "Backend systems & OOP"),
                            skill("Spring Boot", "Programming", "Advanced", "REST APIs & Microservices"),
                            skill("MongoDB", "Data Science", "Intermediate", "NoSQL schema & queries")
                    ))
                    .learnSkills(List.of(
                            skill("UI/UX Design", "Design", "Beginner", "Wireframing & design systems"),
                            skill("Python", "Programming", "Intermediate", "Data analysis & automation")
                    ))
                    .preferences(User.LearningPreferences.builder()
                            .onlineAvailability(true)
                            .sessionDuration("1 hour")
                            .communicationMethod("Both")
                            .weeklyHours(6)
                            .timeZone("UTC-5 (EST)")
                            .build())
                    .build());

            notificationRepository.save(Notification.builder()
                    .userId(demo.getId())
                    .type("xp")
                    .title("Welcome to SkillSwap!")
                    .message("Your profile is ready. Connect with learners and earn XP!")
                    .actionUrl("/dashboard/discover")
                    .read(false)
                    .build());

            log.info("Seeded single demo account: demo@skillswap.io / Demo@1234");
        } catch (Exception ex) {
            log.error("Could not connect to MongoDB during startup seeding (check MONGODB_URI and Atlas Network Access): {}", ex.getMessage());
        }
    }

    private User.Skill skill(String name, String category, String level, String description) {
        return User.Skill.builder()
                .id(UUID.randomUUID().toString())
                .name(name)
                .category(category)
                .level(level)
                .description(description)
                .build();
    }
}
