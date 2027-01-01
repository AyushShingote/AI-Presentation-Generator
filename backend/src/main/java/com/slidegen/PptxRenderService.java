package com.slidegen;

import org.apache.poi.sl.usermodel.Placeholder;
import org.apache.poi.sl.usermodel.ShapeType;
import org.apache.poi.sl.usermodel.TextShape.TextAutofit;
import org.apache.poi.sl.usermodel.VerticalAlignment;
import org.apache.poi.xslf.usermodel.XMLSlideShow;
import org.apache.poi.xslf.usermodel.XSLFAutoShape;
import org.apache.poi.xslf.usermodel.XSLFSlide;
import org.apache.poi.xslf.usermodel.XSLFSlideLayout;
import org.apache.poi.xslf.usermodel.XSLFTextParagraph;
import org.apache.poi.xslf.usermodel.XSLFTextRun;
import org.apache.poi.xslf.usermodel.XSLFTextShape;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.awt.Dimension;
import java.awt.geom.Rectangle2D;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.List;

@Service
public class PptxRenderService {
    public byte[] render(Presentation presentation) throws IOException {
        try (InputStream input = getClass().getResourceAsStream("/template.pptx");
             XMLSlideShow ppt = new XMLSlideShow(input);
             ByteArrayOutputStream output = new ByteArrayOutputStream()) {
            while (!ppt.getSlides().isEmpty()) ppt.removeSlide(0);

            PresentationTheme theme = PresentationTheme.fromId(presentation.templateId);
            Dimension pageSize = ppt.getPageSize();
            int slideCount = presentation.slides.size();
            for (int index = 0; index < slideCount; index++) {
                Slide source = presentation.slides.get(index);
                XSLFSlide slide = createStyledSlide(ppt);
                if (index == 0) {
                    renderCover(slide, presentation, source, theme, pageSize);
                } else if ("section".equalsIgnoreCase(source.layout)) {
                    renderSection(slide, source, theme, pageSize, index);
                } else if (index == slideCount - 1 || "closing".equalsIgnoreCase(source.layout)) {
                    renderClosing(slide, source, theme, pageSize, index, slideCount);
                } else {
                    renderContent(slide, source, theme, pageSize, index, slideCount);
                }
                addSpeakerNotes(ppt, slide, source.speakerNote);
            }
            ppt.write(output);
            return output.toByteArray();
        }
    }

    private XSLFSlide createStyledSlide(XMLSlideShow ppt) {
        XSLFSlideLayout[] layouts = ppt.getSlideMasters().get(0).getSlideLayouts();
        XSLFSlide slide = layouts.length == 0 ? ppt.createSlide() : ppt.createSlide(layouts[0]);
        slide.setFollowMasterGraphics(false);
        slide.setFollowMasterObjects(false);
        for (XSLFTextShape placeholder : slide.getPlaceholders()) {
            slide.removeShape(placeholder);
        }
        return slide;
    }

    private void renderCover(
        XSLFSlide slide,
        Presentation presentation,
        Slide source,
        PresentationTheme theme,
        Dimension pageSize
    ) {
        double width = pageSize.getWidth();
        double height = pageSize.getHeight();
        Color primary = color(theme.primary());
        Color accent = color(theme.accent());
        Color highlight = color(theme.highlight());
        slide.getBackground().setFillColor(primary);

        addShape(slide, ShapeType.ELLIPSE, width * 0.69, -height * 0.16, width * 0.48, height * 0.86, accent);
        addShape(slide, ShapeType.ELLIPSE, width * 0.75, height * 0.28, width * 0.28, height * 0.5, highlight);
        addShape(slide, ShapeType.RECT, 0, 0, width * 0.018, height, highlight);

        addText(slide, "SLIDEGEN  /  PRESENTATION", width * 0.09, height * 0.12, width * 0.56, 22,
            theme.bodyFont(), 9, highlight, true);
        addText(slide, safe(source.title, presentation.title), width * 0.09, height * 0.28,
            width * 0.67, height * 0.31, theme.headingFont(), 36, Color.WHITE, true);
        addShape(slide, ShapeType.RECT, width * 0.09, height * 0.63, width * 0.08, 3, highlight);
        addText(slide, safe(presentation.topic, presentation.title), width * 0.09, height * 0.68,
            width * 0.61, 30, theme.bodyFont(), 15, new Color(236, 241, 238), false);
        if (presentation.audience != null && !presentation.audience.isBlank()) {
            addText(slide, "PREPARED FOR  " + presentation.audience.toUpperCase(),
                width * 0.09, height * 0.79, width * 0.61, 20, theme.bodyFont(), 9, highlight, true);
        }

        List<String> bullets = safeBullets(source.bullets);
        if (!bullets.isEmpty()) {
            double right = width * 0.75;
            double firstY = height * 0.38;
            double rowHeight = Math.min(36, height * 0.42 / bullets.size());
            for (int i = 0; i < bullets.size(); i++) {
                double y = firstY + i * rowHeight;
                addShape(slide, ShapeType.ELLIPSE, right, y + 6, 8, 8, highlight);
                addText(slide, bullets.get(i), right + 18, y, width * 0.2, rowHeight - 2,
                    theme.bodyFont(), 10, Color.WHITE, false);
            }
        }
        addFooter(slide, width, height, 1, presentation.slides.size(), highlight, Color.WHITE);
    }

    private void renderSection(XSLFSlide slide, Slide source, PresentationTheme theme, Dimension pageSize, int index) {
        double width = pageSize.getWidth();
        double height = pageSize.getHeight();
        Color primary = color(theme.primary());
        Color highlight = color(theme.highlight());
        slide.getBackground().setFillColor(primary);
        addShape(slide, ShapeType.RECT, 0, height * 0.76, width, height * 0.24, color(theme.accent()));
        addShape(slide, ShapeType.RECT, width * 0.08, height * 0.24, 5, height * 0.48, highlight);
        addText(slide, String.format("SECTION  %02d", index + 1), width * 0.12, height * 0.25,
            width * 0.45, 22, theme.bodyFont(), 9, highlight, true);
        addText(slide, source.title, width * 0.12, height * 0.34, width * 0.76, height * 0.22,
            theme.headingFont(), 34, Color.WHITE, true);
        drawSectionBullets(slide, safeBullets(source.bullets), theme, width, height, highlight);
        addFooter(slide, width, height, index + 1, 0, highlight, Color.WHITE);
    }

    private void renderContent(
        XSLFSlide slide,
        Slide source,
        PresentationTheme theme,
        Dimension pageSize,
        int index,
        int slideCount
    ) {
        double width = pageSize.getWidth();
        double height = pageSize.getHeight();
        boolean dark = isDarkTreatment(theme.layout());
        Color background = dark ? color(theme.primary()) : color(theme.background());
        Color foreground = dark ? Color.WHITE : color(theme.primary());
        Color accent = color(theme.accent());
        Color highlight = color(theme.highlight());
        slide.getBackground().setFillColor(background);

        drawContentMotif(slide, theme, width, height, dark);
        addText(slide, String.format("IDEAS  /  %02d", index + 1), width * 0.075, height * 0.075,
            width * 0.68, 18, theme.bodyFont(), 8, accent, true);
        addText(slide, source.title, width * 0.075, height * 0.13, width * 0.82, height * 0.17,
            theme.headingFont(), titleSize(source.title), foreground, true);
        addShape(slide, ShapeType.RECT, width * 0.075, height * 0.315, width * 0.075, 3, highlight);

        List<String> bullets = safeBullets(source.bullets);
        drawBullets(slide, bullets, theme, width, height, dark, index);
        addFooter(slide, width, height, index + 1, slideCount, accent, foreground);
    }

    private void renderClosing(
        XSLFSlide slide,
        Slide source,
        PresentationTheme theme,
        Dimension pageSize,
        int index,
        int slideCount
    ) {
        double width = pageSize.getWidth();
        double height = pageSize.getHeight();
        Color primary = color(theme.primary());
        Color accent = color(theme.accent());
        Color highlight = color(theme.highlight());
        slide.getBackground().setFillColor(primary);
        addShape(slide, ShapeType.ELLIPSE, width * 0.75, -height * 0.2, width * 0.43, height * 0.75, accent);
        addShape(slide, ShapeType.ELLIPSE, width * 0.84, height * 0.35, width * 0.2, height * 0.35, highlight);
        addText(slide, "THE WAY FORWARD", width * 0.08, height * 0.1, width * 0.7, 18,
            theme.bodyFont(), 8, highlight, true);
        addText(slide, source.title, width * 0.08, height * 0.19, width * 0.77, height * 0.19,
            theme.headingFont(), titleSize(source.title), Color.WHITE, true);
        addShape(slide, ShapeType.RECT, width * 0.08, height * 0.41, width * 0.09, 3, highlight);

        List<String> bullets = safeBullets(source.bullets);
        double rowHeight = bullets.isEmpty() ? 0 : Math.min(35, height * 0.4 / bullets.size());
        for (int i = 0; i < bullets.size(); i++) {
            double y = height * 0.49 + i * rowHeight;
            addShape(slide, ShapeType.ELLIPSE, width * 0.08, y + 5, 7, 7, highlight);
            addText(slide, bullets.get(i), width * 0.105, y, width * 0.7, rowHeight,
                theme.bodyFont(), 11, Color.WHITE, false);
        }
        addFooter(slide, width, height, index + 1, slideCount, highlight, Color.WHITE);
    }

    private void drawBullets(
        XSLFSlide slide,
        List<String> bullets,
        PresentationTheme theme,
        double width,
        double height,
        boolean dark,
        int slideIndex
    ) {
        if (bullets.isEmpty()) return;

        Color accent = color(theme.accent());
        Color highlight = color(theme.highlight());
        Color foreground = dark ? Color.WHITE : color(theme.primary());
        Color cardFill = dark ? new Color(255, 255, 255, 24) : Color.WHITE;
        String layout = theme.layout();
        boolean grid = "columns".equals(layout) || "academic".equals(layout) || "knowledge".equals(layout);
        boolean minimal = "minimal".equals(layout) || "editorial".equals(layout) || "elegant".equals(layout);
        boolean data = "data".equals(layout);
        int columns = grid && bullets.size() > 1 ? 2 : 1;
        int rows = (int) Math.ceil(bullets.size() / (double) columns);
        double left = width * 0.075;
        double right = width * (data ? 0.34 : 0.075);
        double top = height * 0.39;
        double bottom = height * 0.88;
        double gapX = width * 0.025;
        double gapY = Math.min(11, height * 0.025);
        double cardWidth = (width - left - right - gapX * (columns - 1)) / columns;
        double cardHeight = Math.min(56, (bottom - top - gapY * (rows - 1)) / rows);

        for (int i = 0; i < bullets.size(); i++) {
            int column = i % columns;
            int row = i / columns;
            double x = left + column * (cardWidth + gapX);
            double y = top + row * (cardHeight + gapY);
            Color marker = (i + slideIndex) % 2 == 0 ? highlight : accent;

            if (minimal) {
                addShape(slide, ShapeType.RECT, x, y + cardHeight - 2, cardWidth, 1, new Color(
                    marker.getRed(), marker.getGreen(), marker.getBlue(), 120));
                addShape(slide, ShapeType.ELLIPSE, x, y + 8, 7, 7, marker);
                addText(slide, bullets.get(i), x + 17, y, cardWidth - 18, cardHeight - 4,
                    theme.bodyFont(), 12, foreground, false);
            } else {
                addShape(slide, ShapeType.ROUND_RECT, x, y, cardWidth, cardHeight, cardFill);
                addShape(slide, ShapeType.RECT, x, y, 4, cardHeight, marker);
                addText(slide, String.format("%02d", i + 1), x + 13, y + 3, 27, cardHeight - 6,
                    theme.bodyFont(), 9, marker, true);
                addText(slide, bullets.get(i), x + 42, y + 3, cardWidth - 52, cardHeight - 6,
                    theme.bodyFont(), 11, foreground, false);
            }
        }

        if (data) drawDataBars(slide, theme, width, height, bullets.size());
    }

    private void drawContentMotif(XSLFSlide slide, PresentationTheme theme, double width, double height, boolean dark) {
        Color accent = color(theme.accent());
        Color highlight = color(theme.highlight());
        String layout = theme.layout();
        double x = width * 0.86;
        double y = height * 0.43;

        switch (layout) {
            case "executive" -> {
                addShape(slide, ShapeType.RECT, width * 0.94, 0, width * 0.06, height, color(theme.primary()));
                addShape(slide, ShapeType.RECT, width * 0.94, height * 0.13, width * 0.06, height * 0.2, highlight);
            }
            case "organic" -> {
                addShape(slide, ShapeType.ELLIPSE, x, y, width * 0.2, width * 0.2, accent);
                addShape(slide, ShapeType.ELLIPSE, x + width * 0.04, y + width * 0.07, width * 0.12, width * 0.12, highlight);
            }
            case "gradient" -> {
                addShape(slide, ShapeType.ELLIPSE, x - 15, y - 10, width * 0.26, width * 0.26, accent);
                addShape(slide, ShapeType.ELLIPSE, x + 12, y + 30, width * 0.15, width * 0.15, highlight);
                addShape(slide, ShapeType.RECT, x - 5, y + height * 0.33, width * 0.2, 5, highlight);
            }
            case "bold" -> {
                addShape(slide, ShapeType.RECT, x, y, width * 0.12, height * 0.4, accent);
                addShape(slide, ShapeType.RECT, x + width * 0.13, y + height * 0.12, width * 0.06, height * 0.28, highlight);
            }
            case "tech", "network" -> drawNetwork(slide, x, y, width, height, accent, highlight, dark);
            case "digital" -> {
                addShape(slide, ShapeType.RECT, x, y, width * 0.14, height * 0.12, accent);
                addShape(slide, ShapeType.RECT, x + width * 0.03, y + height * 0.14, width * 0.11, height * 0.09, highlight);
                addShape(slide, ShapeType.RECT, x + width * 0.06, y + height * 0.25, width * 0.08, height * 0.07, accent);
            }
            case "academic", "knowledge" -> {
                addShape(slide, ShapeType.ROUND_RECT, x, y, width * 0.15, height * 0.35, accent);
                addShape(slide, ShapeType.ROUND_RECT, x + width * 0.035, y + height * 0.1, width * 0.15, height * 0.35, highlight);
            }
            case "research" -> drawDataBars(slide, theme, width, height, 4);
            case "data" -> {
                addShape(slide, ShapeType.RECT, width * 0.94, height * 0.38, width * 0.035, height * 0.46, accent);
                addShape(slide, ShapeType.RECT, width * 0.94, height * 0.38, width * 0.035, 3, highlight);
            }
            case "elegant" -> addShape(slide, ShapeType.RECT, x, y - 10, 2, height * 0.43, highlight);
            case "editorial" -> {
                addShape(slide, ShapeType.ELLIPSE, x, y, width * 0.19, height * 0.34, accent);
                addShape(slide, ShapeType.RECT, x + width * 0.04, y + height * 0.32, width * 0.15, 3, highlight);
            }
            default -> {
                addShape(slide, ShapeType.RECT, x, y, width * 0.12, 4, accent);
                addShape(slide, ShapeType.RECT, x, y + 12, width * 0.09, 4, highlight);
            }
        }
    }

    private void drawNetwork(
        XSLFSlide slide,
        double x,
        double y,
        double width,
        double height,
        Color accent,
        Color highlight,
        boolean dark
    ) {
        Color line = dark ? new Color(150, 210, 204) : accent;
        double size = width * 0.035;
        addShape(slide, ShapeType.RECT, x + size / 2, y + height * 0.12, 2, height * 0.22, line);
        addShape(slide, ShapeType.RECT, x - size * 0.9, y + height * 0.22, size * 2.8, 2, line);
        addShape(slide, ShapeType.ELLIPSE, x - size, y, size * 2, size * 2, accent);
        addShape(slide, ShapeType.ELLIPSE, x - size * 2, y + height * 0.22, size * 2, size * 2, highlight);
        addShape(slide, ShapeType.ELLIPSE, x + size, y + height * 0.22, size * 2, size * 2, accent);
        addShape(slide, ShapeType.ELLIPSE, x - size, y + height * 0.4, size * 2, size * 2, highlight);
    }

    private void drawDataBars(XSLFSlide slide, PresentationTheme theme, double width, double height, int count) {
        double x = width * 0.76;
        double base = height * 0.84;
        double maxHeight = height * 0.32;
        double barWidth = width * 0.032;
        Color accent = color(theme.accent());
        Color highlight = color(theme.highlight());
        int bars = Math.max(3, Math.min(5, count));
        for (int i = 0; i < bars; i++) {
            double barHeight = maxHeight * (0.34 + ((i * 37 + 19) % 62) / 100.0);
            addShape(slide, ShapeType.ROUND_RECT, x + i * barWidth * 1.55, base - barHeight,
                barWidth, barHeight, i % 2 == 0 ? accent : highlight);
        }
    }

    private void drawSectionBullets(
        XSLFSlide slide,
        List<String> bullets,
        PresentationTheme theme,
        double width,
        double height,
        Color highlight
    ) {
        if (bullets.isEmpty()) return;
        double rowHeight = Math.min(32, height * 0.34 / bullets.size());
        for (int index = 0; index < bullets.size(); index++) {
            double y = height * 0.49 + index * rowHeight;
            addShape(slide, ShapeType.ELLIPSE, width * 0.12, y + 7, 7, 7, highlight);
            addText(slide, bullets.get(index), width * 0.15, y, width * 0.72, rowHeight,
                theme.bodyFont(), 11, Color.WHITE, false);
        }
    }

    private void addFooter(XSLFSlide slide, double width, double height, int current, int total, Color accent, Color text) {
        addShape(slide, ShapeType.RECT, width * 0.075, height * 0.93, width * 0.85, 1, accent);
        addText(slide, "SLIDEGEN  /  STUDIO", width * 0.075, height * 0.945, width * 0.55, 14,
            "Arial", 7, text, true);
        String page = total > 0 ? String.format("%02d  /  %02d", current, total) : String.format("%02d", current);
        addText(slide, page, width * 0.79, height * 0.945, width * 0.135, 14, "Arial", 7, text, true);
    }

    private XSLFAutoShape addShape(
        XSLFSlide slide,
        ShapeType type,
        double x,
        double y,
        double width,
        double height,
        Color fill
    ) {
        XSLFAutoShape shape = slide.createAutoShape();
        shape.setShapeType(type);
        shape.setAnchor(new Rectangle2D.Double(x, y, width, height));
        shape.setFillColor(fill);
        shape.setLineColor(fill);
        return shape;
    }

    private XSLFTextShape addText(
        XSLFSlide slide,
        String value,
        double x,
        double y,
        double width,
        double height,
        String font,
        double fontSize,
        Color color,
        boolean bold
    ) {
        XSLFTextShape shape = slide.createTextBox();
        shape.setAnchor(new Rectangle2D.Double(x, y, width, height));
        shape.setText(value == null ? "" : value);
        shape.setTextAutofit(TextAutofit.NORMAL);
        shape.setVerticalAlignment(VerticalAlignment.MIDDLE);
        for (XSLFTextParagraph paragraph : shape.getTextParagraphs()) {
            for (XSLFTextRun run : paragraph.getTextRuns()) {
                run.setFontFamily(font);
                run.setFontSize(fontSize);
                run.setFontColor(color);
                run.setBold(bold);
            }
        }
        return shape;
    }

    private void addSpeakerNotes(XMLSlideShow ppt, XSLFSlide slide, String notes) {
        if (notes == null || notes.isBlank()) return;
        for (XSLFTextShape shape : ppt.getNotesSlide(slide).getPlaceholders()) {
            if (shape.getTextType() == Placeholder.BODY) {
                shape.setText(notes);
                return;
            }
        }
    }

    private boolean isDarkTreatment(String layout) {
        return "tech".equals(layout) || "gradient".equals(layout);
    }

    private double titleSize(String title) {
        if (title == null) return 26;
        return title.length() > 52 ? 24 : title.length() > 34 ? 28 : 32;
    }

    private List<String> safeBullets(List<String> bullets) {
        if (bullets == null) return List.of();
        return bullets.stream().filter(bullet -> bullet != null && !bullet.isBlank()).toList();
    }

    private String safe(String value, String fallback) {
        return value == null || value.isBlank() ? fallback : value;
    }

    private Color color(String hex) {
        return Color.decode(hex);
    }
}
