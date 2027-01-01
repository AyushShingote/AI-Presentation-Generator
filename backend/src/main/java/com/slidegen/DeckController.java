package com.slidegen;
import com.slidegen.Dtos.*;
import jakarta.validation.Valid;
import org.slf4j.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.io.IOException;
import java.util.*;

@RestController
@RequestMapping("/api/decks")
public class DeckController {
    private static final Logger log = LoggerFactory.getLogger(DeckController.class);
    private static final Set<String> LAYOUTS = Set.of("title", "bullets", "section", "closing");
    private final GroqDeckService groq;
    private final PptxRenderService pptx;
    private final PresentationRepository repo;

    public DeckController(GroqDeckService groq, PptxRenderService pptx, PresentationRepository repo) {
        this.groq = groq; this.pptx = pptx; this.repo = repo;
    }

    @PostMapping("/generate")
    public DeckDto generate(@Valid @RequestBody GenReq req, @RequestAttribute Long userId) {
        if (!PresentationTheme.supports(req.templateId()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unknown presentation template.");

        DeckSpec spec;
        try { spec = groq.generateDeck(req); }
        catch (Exception e) {
            log.error("Groq call failed", e);
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI generation failed. Try again.");
        }
        if (spec == null || spec.slides() == null || spec.slides().isEmpty())
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI returned no slides.");

        Presentation p = new Presentation();
        p.ownerId = userId;
        p.title = spec.deckTitle() == null ? req.topic() : spec.deckTitle();
        p.topic = req.topic(); p.description = req.description();
        p.audience = req.audience(); p.tone = req.tone(); p.slideCount = req.slideCount();
        p.templateId = req.templateId();
        p.language = req.language() == null || req.language().isBlank()
            ? "English"
            : req.language().equalsIgnoreCase("hindi") ? "Hindi" : "English";
        for (SlideSpec s : spec.slides()) {
            Slide slide = new Slide();
            slide.presentation = p;
            slide.slideOrder = p.slides.size() + 1;
            slide.title = s.title();
            slide.bullets = s.bullets() == null ? List.of() : s.bullets();
            slide.speakerNote = s.speakerNote();
            String layout = s.layout() == null ? "" : s.layout().toLowerCase(Locale.ROOT);
            slide.layout = LAYOUTS.contains(layout) ? layout : "bullets";
            p.slides.add(slide);
        }
        return toDto(repo.save(p));
    }

    @GetMapping("/{id}")
    public DeckDto get(@PathVariable Long id, @RequestAttribute Long userId) { return toDto(find(id, userId)); }

    @PutMapping("/{id}/slides/{slideId}")
    public SlideDto update(@PathVariable Long id, @PathVariable Long slideId, @RequestBody SlideUpdate u, @RequestAttribute Long userId) {
        Presentation p = find(id, userId);
        Slide s = p.slides.stream().filter(x -> x.id.equals(slideId)).findFirst()
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Slide not found"));
        s.title = u.title();
        s.bullets = u.bullets() == null ? List.of() : u.bullets();
        s.speakerNote = u.speakerNotes();
        repo.save(p);
        return toDto(s);
    }

    @GetMapping("/{id}/export")
    public ResponseEntity<byte[]> export(@PathVariable Long id, @RequestAttribute Long userId) throws IOException {
        Presentation p = find(id, userId);
        String name = p.title.replaceAll("[^\\p{L}\\p{M}\\p{N} _-]", "").trim();
        ContentDisposition cd = ContentDisposition.attachment()
            .filename((name.isEmpty() ? "presentation" : name) + ".pptx", java.nio.charset.StandardCharsets.UTF_8).build();
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, cd.toString())
            .contentType(MediaType.APPLICATION_OCTET_STREAM)
            .body(pptx.render(p));
    }

    private Presentation find(Long id, Long userId) {
        return repo.findById(id).filter(p -> userId.equals(p.ownerId)).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Presentation not found"));
    }
    private SlideDto toDto(Slide s) {
        return new SlideDto(s.id, s.slideOrder, s.title, s.bullets, s.speakerNote, s.layout);
    }
    private DeckDto toDto(Presentation p) {
        return new DeckDto(p.id, p.title, p.topic, p.audience, p.tone,
            p.language == null ? "English" : p.language, p.templateId, p.slides.stream().map(this::toDto).toList());
    }
}
