function TemplateArtwork({ template, large = false }) {
  const [ink, accent, paper, highlight] = template.colors;

  return (
    <div
      className={`template-artwork template-artwork--${template.layout}${large ? ' template-artwork--large' : ''}`}
      style={{
        '--template-ink': ink,
        '--template-accent': accent,
        '--template-paper': paper,
        '--template-highlight': highlight,
        '--template-heading-font': template.fonts.heading,
      }}
      aria-label={`${template.name} slide design preview`}
    >
      <div className="artwork-topline">
        <span className="artwork-mark" />
        <span>{template.category}</span>
        <span className="artwork-page">01 / 12</span>
      </div>
      <div className="artwork-copy">
        <span className="artwork-kicker">A PRESENTATION TEMPLATE</span>
        <strong>{template.name}</strong>
        <span className="artwork-subtitle">{template.mood.split(' · ')[0]} ideas, beautifully told.</span>
      </div>
      <div className="artwork-visual" aria-hidden="true">
        <span className="artwork-orb artwork-orb--one" />
        <span className="artwork-orb artwork-orb--two" />
        <span className="artwork-bar artwork-bar--one" />
        <span className="artwork-bar artwork-bar--two" />
        <span className="artwork-bar artwork-bar--three" />
        <span className="artwork-card artwork-card--one" />
        <span className="artwork-card artwork-card--two" />
        <span className="artwork-card artwork-card--three" />
        <span className="artwork-line" />
      </div>
      <div className="artwork-footer">
        <span>SLIDEGEN STUDIO</span>
        <span className="artwork-footer-rule" />
      </div>
    </div>
  );
}

export default TemplateArtwork;
