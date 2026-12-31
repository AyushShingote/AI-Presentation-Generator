import { useState } from 'react';
import { AlertCircle, Loader2, Palette } from 'lucide-react';
import { Link } from 'react-router-dom';

const TONE_OPTIONS = [
  'Professional',
  'Executive',
  'Academic',
  'Educational',
  'Persuasive',
  'Technical',
  'Casual',
];

//Language options
const LANGUAGE_OPTIONS = [
  'English',
  'Hindi',
];

function PromptForm({ onSubmit, isSubmitting, submitError, selectedTemplate }) {
  const [values, setValues] = useState({
    topic: '',
    description: '',
    audience: '',
    tone: 'Professional',
    slideCount: 10,
    language: 'English',
  });

  const [errors, setErrors] = useState({});

  const validate = (formValues) => {
    const nextErrors = {};

    if (!formValues.topic.trim()) {
      nextErrors.topic = 'Topic is required.';
    }

    const rawCount = formValues.slideCount;
    const numericCount = Number(rawCount);

    if (rawCount === '' || rawCount === null || Number.isNaN(numericCount)) {
      nextErrors.slideCount = 'Slide count is required.';
    } else if (!Number.isInteger(numericCount)) {
      nextErrors.slideCount = 'Slide count must be a whole number.';
    } else if (numericCount < 3 || numericCount > 30) {
      nextErrors.slideCount = 'Slide count must be between 3 and 30.';
    }

    return nextErrors;
  };

  const handleChange = (field) => (event) => {
    const { value } = event.target;
    setValues((prev) => ({
      ...prev,
      [field]: value,
    }));

    if (errors[field]) {
      setErrors((prev) => {
        const updated = { ...prev };
        delete updated[field];
        return updated;
      });
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const validationErrors = validate(values);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    onSubmit({
      ...values,
      slideCount: Number(values.slideCount),
    });
  };

  return (
    <form className="surface-card prompt-form" onSubmit={handleSubmit} noValidate>
      <div className="prompt-template-choice">
        <div className="prompt-template-icon">
          {selectedTemplate ? (
            <span style={{ backgroundColor: selectedTemplate.colors[0] }}>
              <i style={{ backgroundColor: selectedTemplate.colors[3] }} />
            </span>
          ) : (
            <Palette size={18} aria-hidden="true" />
          )}
        </div>
        <div className="prompt-template-copy">
          <span>{selectedTemplate ? 'SELECTED DESIGN' : 'DESIGN YOUR WAY'}</span>
          <strong>{selectedTemplate?.name || 'Choose a presentation template'}</strong>
          {selectedTemplate && <small>{selectedTemplate.category}</small>}
        </div>
        <Link className="prompt-template-link" to="/templates">
          {selectedTemplate ? 'Change' : 'Browse templates'}
        </Link>
      </div>

      {submitError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} className="alert-icon" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="form-field">
        <label htmlFor="topic" className="form-label">
          Topic <span className="required-mark" aria-hidden="true">*</span>
        </label>
        <input
          id="topic"
          name="topic"
          type="text"
          className={`form-control ${errors.topic ? 'has-error' : ''}`}
          placeholder="Enter your presentation topic..."
          value={values.topic}
          onChange={handleChange('topic')}
          disabled={isSubmitting}
          required
          aria-invalid={Boolean(errors.topic)}
          aria-describedby={errors.topic ? 'topic-error' : undefined}
        />
        {errors.topic && (
          <p id="topic-error" className="field-error" role="alert">
            {errors.topic}
          </p>
        )}
      </div>

      <div className="form-field">
        <label htmlFor="description" className="form-label">
          Description <span className="optional-tag">(Optional)</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={5}
          className="form-control form-textarea-lg"
          placeholder="Describe the angle, key points and specific requirements you want covered..."
          value={values.description}
          onChange={handleChange('description')}
          disabled={isSubmitting}
          aria-describedby="description-hint"
        />
        <p id="description-hint" className="field-hint">
          Include key takeaways, structure, or specific examples you want covered.
        </p>
      </div>

      <div className="form-grid-row">
        <div className="form-field">
          <label htmlFor="audience" className="form-label">
            Audience <span className="optional-tag">(Optional)</span>
          </label>
          <input
            id="audience"
            name="audience"
            type="text"
            className="form-control"
            placeholder="e.g. College Students, Business Professionals"
            value={values.audience}
            onChange={handleChange('audience')}
            disabled={isSubmitting}
          />
        </div>

        <div className="form-field">
          <label htmlFor="tone" className="form-label">
            Tone <span className="optional-tag">(Optional)</span>
          </label>
          <select
            id="tone"
            name="tone"
            className="form-control"
            value={values.tone}
            onChange={handleChange('tone')}
            disabled={isSubmitting}
          >
            {TONE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="language" className="form-label">
            Language <span className="optional-tag">(Optional)</span>
          </label>
          <select
            id="language"
            name="language"
            className="form-control"
            value={values.language}
            onChange={handleChange('language')}
            disabled={isSubmitting}
          >
            {LANGUAGE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="slideCount" className="form-label">
            Slide Count <span className="required-mark" aria-hidden="true">*</span>
          </label>
          <input
            id="slideCount"
            name="slideCount"
            type="number"
            min={3}
            max={30}
            step={1}
            className={`form-control ${errors.slideCount ? 'has-error' : ''}`}
            value={values.slideCount}
            onChange={handleChange('slideCount')}
            disabled={isSubmitting}
            required
            aria-invalid={Boolean(errors.slideCount)}
            aria-describedby={
              errors.slideCount ? 'slide-count-error' : 'slide-count-hint'
            }
          />
          {errors.slideCount ? (
            <p id="slide-count-error" className="field-error" role="alert">
              {errors.slideCount}
            </p>
          ) : (
            <p id="slide-count-hint" className="field-hint">
              3 to 30 slides
            </p>
          )}
        </div>
      </div>

      <div className="form-footer">
        <button
          type="submit"
          className="btn btn-primary btn-lg"
          disabled={isSubmitting}
        >
          {isSubmitting && (
            <Loader2 size={17} className="spinner" aria-hidden="true" />
          )}
          <span>
            {isSubmitting ? 'Generating Presentation...' : 'Generate Presentation'}
          </span>
        </button>
      </div>
    </form>
  );
}

export default PromptForm;
