package com.slidegen;
import jakarta.validation.constraints.*;
import java.util.List;

public final class Dtos {
    private Dtos() {}
    public record GenReq(@NotBlank String topic, String description, String audience, String tone,
                         @Pattern(regexp = "(?i)English|Hindi") String language,
                         @Min(3) @Max(30) int slideCount, String templateId) {}
    public record SlideSpec(String title, List<String> bullets, String speakerNote, String layout) {}
    public record DeckSpec(String deckTitle, List<SlideSpec> slides) {}
    public record SlideDto(Long id, int slideNumber, String title, List<String> bullets,
                           String speakerNotes, String layout) {}
    public record DeckDto(Long id, String title, String topic, String audience, String tone,
                          String language, String templateId, List<SlideDto> slides) {}
    public record SlideUpdate(String title, List<String> bullets, String speakerNotes) {}
}
