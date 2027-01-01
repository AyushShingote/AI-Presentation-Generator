package com.slidegen;

import java.util.Map;

record PresentationTheme(
    String id,
    String primary,
    String accent,
    String background,
    String highlight,
    String headingFont,
    String bodyFont,
    String layout
) {
    private static final Map<String, PresentationTheme> THEMES = Map.ofEntries(
        entry("executive-blue", "#142C4C", "#2F6F9F", "#E7F2F6", "#F4AD62", "Georgia", "Arial", "executive"),
        entry("business-pro", "#233D35", "#698C78", "#EDF1E9", "#D2A24C", "Arial", "Arial", "columns"),
        entry("finance-strategy", "#1C2946", "#4B63A6", "#EEF0FA", "#74B7A0", "Georgia", "Arial", "data"),
        entry("creative-flow", "#40245D", "#A65383", "#F7E9D8", "#E9A94F", "Georgia", "Arial", "organic"),
        entry("gradient-vision", "#272354", "#5949B9", "#E9689B", "#F5BC76", "Arial", "Arial", "gradient"),
        entry("bold-ideas", "#E84B32", "#25211F", "#F5EADC", "#F0B73E", "Arial Black", "Arial", "bold"),
        entry("pure-minimal", "#262B2C", "#788182", "#F4F3EF", "#B5C3B9", "Georgia", "Arial", "minimal"),
        entry("soft-editorial", "#573E39", "#A47768", "#F2E9DC", "#C4B8A5", "Georgia", "Arial", "editorial"),
        entry("modern-elegance", "#202C34", "#6F8B8B", "#F4F0E9", "#B18B5D", "Georgia", "Arial", "elegant"),
        entry("future-tech", "#111C31", "#287E9B", "#D9F3F0", "#77E0BD", "Arial", "Arial", "tech"),
        entry("ai-innovation", "#35295A", "#7566BB", "#F1ECFF", "#72C7C0", "Arial", "Arial", "network"),
        entry("digital-world", "#173F54", "#328C92", "#E0F0EB", "#E0A65E", "Arial", "Arial", "digital"),
        entry("academic-plus", "#273D64", "#5278A5", "#EDF3FA", "#E2B65D", "Georgia", "Arial", "academic"),
        entry("knowledge-hub", "#31544A", "#6F9884", "#EEF4E9", "#D28F62", "Arial", "Arial", "knowledge"),
        entry("research-pro", "#3E3852", "#817598", "#F1EFF5", "#91B9AF", "Georgia", "Arial", "research")
    );

    static boolean supports(String id) {
        return id == null || id.isBlank() || THEMES.containsKey(id);
    }

    static PresentationTheme fromId(String id) {
        if (id == null || id.isBlank()) return THEMES.get("business-pro");
        PresentationTheme theme = THEMES.get(id);
        if (theme == null) throw new IllegalArgumentException("Unknown presentation template: " + id);
        return theme;
    }

    private static Map.Entry<String, PresentationTheme> entry(
        String id,
        String primary,
        String accent,
        String background,
        String highlight,
        String headingFont,
        String bodyFont,
        String layout
    ) {
        return Map.entry(
            id,
            new PresentationTheme(id, primary, accent, background, highlight, headingFont, bodyFont, layout)
        );
    }
}
