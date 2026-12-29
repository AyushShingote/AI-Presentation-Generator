package com.slidegen;
import com.slidegen.Dtos.*;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
public class GroqDeckService {
    private final ChatClient chatClient;
    public GroqDeckService(ChatClient.Builder builder) { this.chatClient = builder.build(); }

    public DeckSpec generateDeck(GenReq req) {
        String language = req.language() == null || req.language().isBlank()
            ? "English"
            : req.language().equalsIgnoreCase("hindi") ? "Hindi" : "English";
        String languageRules = language.equals("Hindi")
            ? "Write the deck title, every slide title, every bullet, and every speaker note in natural Hindi using Devanagari. Do not write English phrases or sentences. Use Hindi words for common English terms. Keep only proper names and unavoidable official acronyms in their original form."
            : "Write all presentation content in English.";
        String bulletRequirement = language.equals("Hindi")
            ? "Every slide must have exactly 6 useful, concise bullet points. Do not return fewer bullets."
            : "Each slide has 3-5 short bullets.";
        String prompt = """
            Create a %d-slide presentation.
            Topic: %s
            Description / requirements: %s
            Audience: %s
            Tone: %s
            Required content language: %s
            Language rules: %s
            Every point in the description must be covered.
            Each slide has a title, bullets, a speakerNote and a layout.
            Bullet count: %s
            Keep each bullet concise so all bullets fit on the slide.
            layout must be one of: title, bullets, section, closing
            """.formatted(req.slideCount(), req.topic(), or(req.description(), req.topic()),
                          or(req.audience(), "general"), or(req.tone(), "professional"),
                          language, languageRules, bulletRequirement);
        DeckSpec spec = chatClient.prompt().user(prompt).call().entity(DeckSpec.class);
        if (language.equals("Hindi") && !hasSixBulletsPerSlide(spec)) {
            String correction = prompt + """

                The previous response did not follow the required bullet count.
                Regenerate the complete deck. Return exactly 6 non-empty bullet points for every slide.
                Keep all presentation text in Hindi written in Devanagari, following the language rules above.
                """;
            spec = chatClient.prompt().user(correction).call().entity(DeckSpec.class);
            if (!hasSixBulletsPerSlide(spec)) {
                throw new IllegalStateException("AI did not return six non-empty bullets for every Hindi slide.");
            }
        }
        return spec;
    }

    private static boolean hasSixBulletsPerSlide(DeckSpec spec) {
        return spec != null && spec.slides() != null && !spec.slides().isEmpty()
            && spec.slides().stream().allMatch(slide -> slide != null && slide.bullets() != null
                && slide.bullets().stream().filter(bullet -> bullet != null && !bullet.isBlank()).count() == 6);
    }

    private static String or(String v, String d) { return v == null || v.isBlank() ? d : v; }
}
