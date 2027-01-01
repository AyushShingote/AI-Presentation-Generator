import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Check, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import TemplateArtwork from './TemplateArtwork';
import './template-gallery.css';
import {
  PRESENTATION_TEMPLATES,
  TEMPLATE_CATEGORIES,
  getSelectedTemplate,
  setSelectedTemplate,
} from './templates';

function TemplateGallery() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(TEMPLATE_CATEGORIES[0]);
  const [selectedTemplate, setSelectedTemplateState] = useState(getSelectedTemplate);
  const [previewTemplate, setPreviewTemplate] = useState(null);

  useEffect(() => {
    if (!previewTemplate) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setPreviewTemplate(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [previewTemplate]);

  const visibleTemplates = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return PRESENTATION_TEMPLATES.filter((template) => {
      const matchesName = template.name.toLocaleLowerCase().includes(normalizedQuery);
      const matchesCategory =
        category === TEMPLATE_CATEGORIES[0] || template.category === category;
      return matchesName && matchesCategory;
    });
  }, [category, query]);

  const handleSelect = (template) => {
    setSelectedTemplate(template.id);
    setSelectedTemplateState(template);
    setPreviewTemplate(null);
  };

  return (
    <div className="gallery-page">
      <section className="gallery-hero">
        <div className="gallery-hero-inner">
          <div className="gallery-eyebrow"><span /> THE TEMPLATE LIBRARY</div>
          <h1>Find the Perfect Design<br />for Your Ideas.</h1>
          <p>Start with a look you love. Every template is ready to make your story shine.</p>
          <div className="gallery-search">
            <Search size={19} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search templates by name"
              aria-label="Search templates by name"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                <X size={17} />
              </button>
            )}
          </div>
          <div className="gallery-hero-decoration" aria-hidden="true">
            <span className="hero-shape hero-shape--one" />
            <span className="hero-shape hero-shape--two" />
            <span className="hero-shape hero-shape--three" />
          </div>
        </div>
      </section>

      <section className="gallery-content">
        <div className="gallery-section-heading">
          <div>
            <h2>Explore templates</h2>
            <p>{visibleTemplates.length} original designs to get you started</p>
          </div>
          {selectedTemplate && (
            <div className="gallery-selected-note">
              <Check size={16} aria-hidden="true" />
              <span><strong>{selectedTemplate.name}</strong> selected</span>
            </div>
          )}
        </div>

        <div className="category-filters" role="group" aria-label="Filter templates by category">
          {TEMPLATE_CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              className={`category-filter${category === item ? ' is-active' : ''}`}
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
            >
              {item}
            </button>
          ))}
        </div>

        {visibleTemplates.length > 0 ? (
          <div className="template-grid">
            {visibleTemplates.map((template, index) => {
              const isSelected = selectedTemplate?.id === template.id;
              return (
                <article
                  className={`template-card${isSelected ? ' is-selected' : ''}`}
                  key={template.id}
                  style={{ '--card-order': index }}
                >
                  <button
                    className="template-preview-button"
                    type="button"
                    onClick={() => setPreviewTemplate(template)}
                    aria-label={`Preview ${template.name}`}
                  >
                    <TemplateArtwork template={template} />
                    <span className="template-quick-view">Quick preview</span>
                    {isSelected && <span className="template-selected-badge"><Check size={14} /> Selected</span>}
                  </button>
                  <div className="template-card-info">
                    <div className="template-card-copy">
                      <h3>{template.name}</h3>
                      <span>{template.category}</span>
                    </div>
                    <button
                      type="button"
                      className={`template-select-button${isSelected ? ' is-selected' : ''}`}
                      onClick={() => handleSelect(template)}
                      aria-pressed={isSelected}
                    >
                      {isSelected ? <Check size={15} /> : 'Select'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="gallery-empty">
            <span className="gallery-empty-icon"><Search size={21} /></span>
            <h3>No templates found</h3>
            <p>Try a different name or choose another category.</p>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => { setQuery(''); setCategory(TEMPLATE_CATEGORIES[0]); }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>

      {selectedTemplate && (
        <div className="gallery-continue-bar">
          <div className="gallery-continue-inner">
            <div className="continue-template-mark" style={{ backgroundColor: selectedTemplate.colors[0] }}>
              <span style={{ backgroundColor: selectedTemplate.colors[3] }} />
            </div>
            <div className="continue-copy">
              <span>YOUR SELECTED TEMPLATE</span>
              <strong>{selectedTemplate.name}</strong>
            </div>
            <Link className="btn btn-primary" to="/create">
              Continue to create <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      )}

      {previewTemplate && (
        <div
          className="template-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPreviewTemplate(null);
          }}
        >
          <section
            className="template-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="template-modal-title"
          >
            <button
              type="button"
              className="template-modal-close"
              onClick={() => setPreviewTemplate(null)}
              aria-label="Close template preview"
            >
              <X size={20} />
            </button>
            <div className="template-modal-art">
              <TemplateArtwork template={previewTemplate} large />
              <div className="modal-slide-strip" aria-label="Included slide layouts">
                {previewTemplate.slides.map((slide, index) => (
                  <div className="modal-slide-item" key={slide}>
                    <span className={`modal-slide-mini modal-slide-mini--${index + 1}`}>
                      <i />
                      <i />
                      <i />
                    </span>
                    <span>{slide}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="template-modal-details">
              <span className="modal-category-label">{previewTemplate.category}</span>
              <h2 id="template-modal-title">{previewTemplate.name}</h2>
              <p>{previewTemplate.description}</p>
              <div className="modal-detail-block">
                <span className="modal-detail-label">Color palette</span>
                <div className="template-swatches">
                  {previewTemplate.colors.map((color) => (
                    <span key={color} style={{ backgroundColor: color }} title={color} />
                  ))}
                </div>
              </div>
              <div className="modal-detail-grid">
                <div className="modal-detail-block">
                  <span className="modal-detail-label">Typography</span>
                  <strong>{previewTemplate.fonts.heading} + {previewTemplate.fonts.body}</strong>
                </div>
                <div className="modal-detail-block">
                  <span className="modal-detail-label">Design mood</span>
                  <strong>{previewTemplate.mood}</strong>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-lg modal-use-button"
                onClick={() => handleSelect(previewTemplate)}
              >
                {selectedTemplate?.id === previewTemplate.id ? 'Template selected' : 'Select this template'}
                <ArrowRight size={17} />
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default TemplateGallery;
