package com.slidegen;
import org.apache.poi.sl.usermodel.Placeholder;
import org.apache.poi.xslf.usermodel.*;
import org.springframework.stereotype.Service;
import java.io.*;
import java.util.*;

@Service
public class PptxRenderService {
    public byte[] render(Presentation p) throws IOException {
        try (InputStream in = getClass().getResourceAsStream("/template.pptx");
             XMLSlideShow ppt = new XMLSlideShow(in);
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            for (Slide s : p.slides) {
                XSLFSlide slide = ppt.createSlide(findLayout(ppt, s.layout));
                fill(slide, s);
                if (s.speakerNote != null && !s.speakerNote.isBlank()) {
                    for (XSLFTextShape shape : ppt.getNotesSlide(slide).getPlaceholders()) {
                        if (shape.getTextType() == Placeholder.BODY) shape.setText(s.speakerNote);
                    }
                }
            }
            ppt.write(out);
            return out.toByteArray();
        }
    }

    private XSLFSlideLayout findLayout(XMLSlideShow ppt, String name) {
        return ppt.getSlideMasters().stream()
            .flatMap(m -> Arrays.stream(m.getSlideLayouts()))
            .filter(l -> l.getName().equalsIgnoreCase(name))
            .findFirst()
            .orElseThrow(() -> new IllegalStateException("No layout: " + name));
    }

    private void fill(XSLFSlide slide, Slide s) {
        boolean bodyDone = false;
        for (XSLFTextShape shape : slide.getPlaceholders()) {
            Placeholder type = shape.getTextType();
            if (type == Placeholder.TITLE || type == Placeholder.CENTERED_TITLE) {
                shape.setText(s.title == null ? "" : s.title);
            } else if (!bodyDone && type != Placeholder.DATETIME && type != Placeholder.FOOTER
                       && type != Placeholder.SLIDE_NUMBER) {
                bodyDone = true;
                shape.clearText();
                for (String b : s.bullets) shape.addNewTextParagraph().addNewTextRun().setText(b);
                shape.setTextAutofit(org.apache.poi.sl.usermodel.TextShape.TextAutofit.NORMAL);
            }
        }
    }
}
