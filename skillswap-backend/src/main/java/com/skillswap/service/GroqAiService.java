package com.skillswap.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillswap.exception.AppException;
import com.skillswap.model.User;
import com.skillswap.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Integration with Groq Cloud OpenAI-compatible Chat Completions API
 * for semantic AI skill matching and the SkillSwap AI Coach chat assistant.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class GroqAiService {

    private static final String GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
    private static final List<String> FALLBACK_MODELS = List.of(
            "qwen/qwen3.8-27b",
            "openai/gpt-oss-120b",
            "allam-2-7b"
    );

    private final ObjectMapper objectMapper;
    private final UserRepository userRepository;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    @Value("${app.groq.api-key:}")
    private String apiKey;

    @Value("${app.groq.model:qwen/qwen3.8-27b}")
    private String model;

    public record AiMatchEvaluation(
            int compatibilityScore,
            int skillScore,
            int mutualScore,
            int availabilityScore,
            int levelScore,
            String explanation
    ) {}

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    public String getModel() {
        return model;
    }

    /**
     * Uses Groq LLM to evaluate and explain compatibility between the current user
     * and candidate SkillSwap members retrieved from MongoDB.
     */
    public Map<String, AiMatchEvaluation> rankMatchesWithAi(User currentUser, List<User> candidates) {
        if (!isConfigured() || candidates == null || candidates.isEmpty()) {
            return Collections.emptyMap();
        }

        try {
            List<Map<String, Object>> candidatePayloads = candidates.stream()
                    .limit(20)
                    .map(this::toCompactProfile)
                    .collect(Collectors.toList());

            Map<String, Object> promptData = new LinkedHashMap<>();
            promptData.put("currentUser", toCompactProfile(currentUser));
            promptData.put("candidates", candidatePayloads);

            String systemPrompt = """
                    You are SkillSwap's AI skill-matching engine.
                    Given the current user and candidate learners/mentors from MongoDB, evaluate skill compatibility semantically
                    (for example, "React" relates to "Web Development" or "JavaScript", "UI/UX" relates to "Figma" or "Design").
                    Return ONLY a valid JSON object with this exact shape:
                    {
                      "matches": [
                        {
                          "userId": "<candidate userId>",
                          "compatibilityScore": 85,
                          "skillScore": 90,
                          "mutualScore": 80,
                          "availabilityScore": 75,
                          "levelScore": 85,
                          "explanation": "1-2 short personalized sentences explaining what skills they can exchange."
                        }
                      ]
                    }
                    Include every candidate userId from the input, with integer scores from 0 to 100.
                    """;

            String content = callGroq(
                    List.of(
                            Map.of("role", "system", "content", systemPrompt),
                            Map.of("role", "user", "content", objectMapper.writeValueAsString(promptData))
                    ),
                    true,
                    0.2,
                    1400
            );

            JsonNode root = objectMapper.readTree(content);
            JsonNode matchesNode = root.path("matches");
            if (!matchesNode.isArray()) {
                return Collections.emptyMap();
            }

            Map<String, AiMatchEvaluation> results = new HashMap<>();
            for (JsonNode item : matchesNode) {
                String userId = item.path("userId").asText("");
                if (userId.isBlank()) continue;

                int compat = clampScore(item.path("compatibilityScore").asInt(50));
                int skill = clampScore(item.path("skillScore").asInt(compat));
                int mutual = clampScore(item.path("mutualScore").asInt(compat));
                int avail = clampScore(item.path("availabilityScore").asInt(70));
                int level = clampScore(item.path("levelScore").asInt(70));
                String explanation = item.path("explanation").asText("").trim();

                results.put(userId, new AiMatchEvaluation(compat, skill, mutual, avail, level, explanation));
            }
            return results;
        } catch (Exception ex) {
            log.warn("Groq AI matching fell back to rule-based scoring: {}", ex.getMessage());
            return Collections.emptyMap();
        }
    }

    /**
     * Powers the dedicated SkillSwap AI Chat Assistant page using live user and community context from MongoDB.
     */
    public Map<String, Object> chatWithAssistant(User currentUser, String userMessage, List<Map<String, String>> history) {
        if (!isConfigured()) {
            throw new AppException(
                    "Groq API key is not configured on the backend. Add GROQ_API_KEY in Render Environment Variables.",
                    HttpStatus.SERVICE_UNAVAILABLE
            );
        }
        if (userMessage == null || userMessage.isBlank()) {
            throw new AppException("Message cannot be empty", HttpStatus.BAD_REQUEST);
        }

        List<Map<String, Object>> communityMembers = userRepository.findByIdNot(currentUser.getId())
                .stream()
                .filter(User::isActive)
                .limit(25)
                .map(this::toCompactProfile)
                .collect(Collectors.toList());

        String currentProfileJson;
        String communityJson;
        try {
            currentProfileJson = objectMapper.writeValueAsString(toCompactProfile(currentUser));
            communityJson = objectMapper.writeValueAsString(communityMembers);
        } catch (Exception ex) {
            currentProfileJson = "{}";
            communityJson = "[]";
        }

        String systemPrompt = """
                You are SkillSwap AI Coach — a friendly, practical peer-learning assistant embedded inside the SkillSwap platform.
                You help users:
                1. Build structured learning plans, practice projects, and 1-on-1 skill exchange session agendas.
                2. Discover the best peer mentors/learners from the real SkillSwap members listed below.
                3. Answer technical or learning questions clearly and concisely.

                Current logged-in user profile:
                %s

                Active SkillSwap community members in database:
                %s

                Guidelines:
                - When recommending partners on SkillSwap, refer only to real members listed above and explain why their teach/learn skills fit.
                - Keep answers well-structured with short headings or bullet points when helpful.
                """.formatted(currentProfileJson, communityJson);

        List<Map<String, String>> messages = new ArrayList<>();
        messages.add(Map.of("role", "system", "content", systemPrompt));

        if (history != null && !history.isEmpty()) {
            int start = Math.max(0, history.size() - 10);
            for (int i = start; i < history.size(); i++) {
                Map<String, String> turn = history.get(i);
                if (turn == null) continue;
                String role = turn.get("role");
                String content = turn.get("content");
                if (("user".equals(role) || "assistant".equals(role)) && content != null && !content.isBlank()) {
                    messages.add(Map.of("role", role, "content", content.trim()));
                }
            }
        }
        messages.add(Map.of("role", "user", "content", userMessage.trim()));

        String reply = callGroq(messages, false, 0.6, 1024);
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("reply", reply);
        response.put("model", model);
        response.put("configured", true);
        return response;
    }

    private String callGroq(
            List<Map<String, String>> messages,
            boolean jsonMode,
            double temperature,
            int maxTokens
    ) {
        List<String> candidatesToTry = new ArrayList<>();
        if (model != null && !model.isBlank()) {
            candidatesToTry.add(model.trim());
        }
        for (String fallback : FALLBACK_MODELS) {
            if (!candidatesToTry.contains(fallback)) {
                candidatesToTry.add(fallback);
            }
        }

        AppException lastError = null;
        for (String candidateModel : candidatesToTry) {
            try {
                return callGroqSingleModel(candidateModel, messages, jsonMode, temperature, maxTokens);
            } catch (ModelNotFoundException ex) {
                log.warn("Groq model '{}' returned 404, trying next fallback model", candidateModel);
                lastError = new AppException("Groq model not available: " + candidateModel, HttpStatus.BAD_GATEWAY);
            }
        }
        throw lastError != null ? lastError : new AppException("No active Groq model available.", HttpStatus.BAD_GATEWAY);
    }

    private static class ModelNotFoundException extends RuntimeException {}

    private String callGroqSingleModel(
            String candidateModel,
            List<Map<String, String>> messages,
            boolean jsonMode,
            double temperature,
            int maxTokens
    ) {
        try {
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("model", candidateModel);
            payload.put("messages", messages);
            payload.put("temperature", temperature);
            payload.put("max_tokens", maxTokens);
            if (jsonMode) {
                payload.put("response_format", Map.of("type", "json_object"));
            }

            String requestBody = objectMapper.writeValueAsString(payload);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(GROQ_API_URL))
                    .timeout(Duration.ofSeconds(30))
                    .header("Authorization", "Bearer " + apiKey.trim())
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() == 401) {
                throw new AppException("Invalid GROQ_API_KEY. Please verify your Groq API key.", HttpStatus.BAD_GATEWAY);
            }
            if (response.statusCode() == 404) {
                throw new ModelNotFoundException();
            }
            if (response.statusCode() == 429) {
                throw new AppException("Groq API rate limit reached. Please wait a moment and try again.", HttpStatus.TOO_MANY_REQUESTS);
            }
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.error("Groq API returned {} for model {}: {}", response.statusCode(), candidateModel, response.body());
                throw new AppException("Groq AI service returned an error (" + response.statusCode() + ").", HttpStatus.BAD_GATEWAY);
            }

            JsonNode root = objectMapper.readTree(response.body());
            String content = root.path("choices").path(0).path("message").path("content").asText("")
                    .replaceAll("(?s)<think>.*?</think>", "")
                    .trim();
            if (content.isBlank()) {
                throw new AppException("Empty response from Groq AI.", HttpStatus.BAD_GATEWAY);
            }
            return content;
        } catch (ModelNotFoundException | AppException ex) {
            throw ex;
        } catch (Exception ex) {
            log.error("Groq API request failed", ex);
            throw new AppException("Could not reach Groq AI service: " + ex.getMessage(), HttpStatus.BAD_GATEWAY);
        }
    }

    private Map<String, Object> toCompactProfile(User user) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("userId", user.getId());
        map.put("name", user.getFullName());
        map.put("location", user.getLocation() != null ? user.getLocation() : "Remote");
        if (user.getBio() != null && !user.getBio().isBlank()) {
            map.put("bio", user.getBio());
        }
        List<User.Skill> teachSkills = user.getTeachSkills() != null ? user.getTeachSkills() : List.of();
        List<User.Skill> learnSkills = user.getLearnSkills() != null ? user.getLearnSkills() : List.of();
        map.put("teachSkills", teachSkills.stream()
                .map(s -> s.getName() + " (" + s.getLevel() + ")")
                .collect(Collectors.toList()));
        map.put("learnSkills", learnSkills.stream()
                .map(s -> s.getName() + " (" + s.getLevel() + ")")
                .collect(Collectors.toList()));
        if (user.getPreferences() != null) {
            map.put("weeklyHours", user.getPreferences().getWeeklyHours());
        }
        return map;
    }

    private int clampScore(int score) {
        return Math.max(0, Math.min(100, score));
    }
}
