package com.slidegen;
import com.slidegen.Dtos.*;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
public class GroqDeckService {
    private final ChatClient chatClient;
    public GroqDeckService(ChatClient.Builder builder) { this.chatClient = builder.build(); }

    public DeckSpec generateDeck(GenReq req) {
        String prompt = """
            Create a %d-slide presentation.
            Topic: %s
            Description / requirements: %s
            Audience: %s
            Tone: %s
            Every point in the description must be covered.
            Each slide has a title, 3-5 short bullets, a speakerNote and a layout.
            layout must be one of: title, bullets, section, closing
            """.formatted(req.slideCount(), req.topic(), or(req.description(), req.topic()),
                          or(req.audience(), "general"), or(req.tone(), "professional"));
        return chatClient.prompt().user(prompt).call().entity(DeckSpec.class);
    }
    private static String or(String v, String d) { return v == null || v.isBlank() ? d : v; }
}
