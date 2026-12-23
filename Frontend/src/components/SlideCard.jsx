import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';

let bulletKeyCounter = 0;

function createBulletItem(text = '') {
  bulletKeyCounter += 1;
  return { key: bulletKeyCounter, text };
}

function AutoResizeTextarea({ className, value, onChange, ...props }) {
  const ref = useRef(null);

  const resize = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, []);

  useEffect(() => {
    resize();
  }, [value, resize]);

  useEffect(() => {
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [resize]);

  return (
    <textarea
      ref={ref}
      rows={1}
      className={className}
      value={value}
      onChange={onChange}
      {...props}
    />
  );
}

function SlideCard({ slide, index, onSave, onDirtyChange }) {
  const [title, setTitle] = useState(slide.title ?? '');
  const [bulletItems, setBulletItems] = useState(() =>
    Array.isArray(slide.bulletPoints)
      ? slide.bulletPoints.map((text) => createBulletItem(text))
      : []
  );
  const [speakerNotes, setSpeakerNotes] = useState(slide.speakerNotes ?? '');

  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('idle'); // 'idle' | 'saved' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [titleError, setTitleError] = useState('');

  const markDirty = () => {
    if (!isDirty) {
      setIsDirty(true);
      onDirtyChange?.(slide.id, true);
    }
    if (saveStatus !== 'idle') {
      setSaveStatus('idle');
      setErrorMessage('');
    }
  };

  const handleTitleChange = (event) => {
    setTitle(event.target.value);
    if (titleError) {
      setTitleError('');
    }
    markDirty();
  };

  const handleBulletChange = (bulletKey, nextValue) => {
    setBulletItems((prev) =>
      prev.map((item) =>
        item.key === bulletKey ? { ...item, text: nextValue } : item
      )
    );
    markDirty();
  };

  const handleAddBullet = () => {
    setBulletItems((prev) => [...prev, createBulletItem('')]);
    markDirty();
  };

  const handleRemoveBullet = (bulletKey) => {
    setBulletItems((prev) => prev.filter((item) => item.key !== bulletKey));
    markDirty();
  };

  const handleNotesChange = (event) => {
    setSpeakerNotes(event.target.value);
    markDirty();
  };

  const handleSave = async () => {
    if (isSaving) return;

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      const msg = 'Slide title cannot be empty.';
      setTitleError(msg);
      setSaveStatus('error');
      setErrorMessage(msg);
      return;
    }

    setIsSaving(true);
    setSaveStatus('idle');
    setErrorMessage('');
    setTitleError('');

    try {
      const cleanedBullets = bulletItems
        .map((item) => item.text.trim())
        .filter((bullet) => bullet.length > 0);

      await onSave(slide.id, {
        ...slide,
        title: trimmedTitle,
        bulletPoints: cleanedBullets,
        speakerNotes,
      });

      setBulletItems(cleanedBullets.map((text) => createBulletItem(text)));
      setTitle(trimmedTitle);
      setIsDirty(false);
      onDirtyChange?.(slide.id, false);
      setSaveStatus('saved');
    } catch (error) {
      setSaveStatus('error');
      setErrorMessage(
        error.message || 'Could not save changes for this slide.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const slideLabel = `Slide ${slide.slideNumber || index + 1}`;
  const titleInputId = `slide-${slide.id}-title`;
  const titleErrorId = `slide-${slide.id}-title-error`;
  const notesInputId = `slide-${slide.id}-notes`;

  return (
    <article className="slide-card" aria-label={slideLabel}>
      <div className="slide-card-header">
        <span className="slide-badge">{slideLabel}</span>

        {isDirty && saveStatus !== 'error' && (
          <span className="slide-status slide-status--dirty">
            Unsaved changes
          </span>
        )}
        {!isDirty && saveStatus === 'saved' && (
          <span className="slide-status slide-status--saved">
            <Check size={14} aria-hidden="true" />
            Saved
          </span>
        )}
        {saveStatus === 'error' && (
          <span className="slide-status slide-status--error">
            <AlertCircle size={14} aria-hidden="true" />
            Save failed
          </span>
        )}
      </div>

      <div className="slide-card-body">
        <div className="form-field">
          <label htmlFor={titleInputId} className="form-label">
            Slide Title
          </label>
          <input
            id={titleInputId}
            type="text"
            className={`form-control ${titleError ? 'has-error' : ''}`}
            value={title}
            onChange={handleTitleChange}
            placeholder="Enter slide title..."
            disabled={isSaving}
            aria-invalid={Boolean(titleError)}
            aria-describedby={titleError ? titleErrorId : undefined}
          />
          {titleError && (
            <p id={titleErrorId} className="field-error" role="alert">
              {titleError}
            </p>
          )}
        </div>

        <div className="form-field">
          <span className="form-label">Bullet Points</span>

          {bulletItems.length === 0 ? (
            <div className="empty-bullets-note">
              No bullet points yet. Add one below if needed.
            </div>
          ) : (
            <div className="bullet-list">
              {bulletItems.map((item, bulletIndex) => (
                <div key={item.key} className="bullet-row">
                  <span className="bullet-marker" aria-hidden="true" />
                  <AutoResizeTextarea
                    className="form-control bullet-input"
                    value={item.text}
                    onChange={(e) =>
                      handleBulletChange(item.key, e.target.value)
                    }
                    placeholder={`Bullet point ${bulletIndex + 1}`}
                    aria-label={`${slideLabel} bullet point ${bulletIndex + 1}`}
                    disabled={isSaving}
                  />
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={() => handleRemoveBullet(item.key)}
                    disabled={isSaving}
                    aria-label={`Remove bullet point ${bulletIndex + 1}`}
                    title="Remove bullet point"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            className="btn btn-secondary add-bullet-btn"
            onClick={handleAddBullet}
            disabled={isSaving}
          >
            <Plus size={14} aria-hidden="true" />
            <span>Add Bullet Point</span>
          </button>
        </div>

        <div className="form-field">
          <label htmlFor={notesInputId} className="form-label">
            Speaker Notes
          </label>
          <textarea
            id={notesInputId}
            rows={3}
            className="form-control form-textarea-sm"
            value={speakerNotes}
            onChange={handleNotesChange}
            placeholder="Add speaker notes for this slide..."
            disabled={isSaving}
          />
        </div>
      </div>

      <div className="slide-card-footer">
        <div className="slide-footer-message" aria-live="polite">
          {saveStatus === 'error' && errorMessage && (
            <span className="field-error" role="alert">
              {errorMessage}
            </span>
          )}
          {saveStatus === 'saved' && !isDirty && (
            <span className="slide-status slide-status--saved">
              Changes saved to presentation
            </span>
          )}
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <>
              <Loader2 size={15} className="spinner" aria-hidden="true" />
              <span>Saving...</span>
            </>
          ) : (
            <>
              <Save size={15} aria-hidden="true" />
              <span>Save Slide</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}

export default SlideCard;
