import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import DeckStatusCard from '../components/DeckStatusCard';
import SlideCard from '../components/SlideCard';
import { useDeck } from '../hooks/useDeck';
import { updateSlide } from '../services/deckService';

function PresentationEditor() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const { deck, setDeck, isLoading, loadError, retry } = useDeck(
    id,
    location.state?.deck || null
  );

  const [dirtySlideIds, setDirtySlideIds] = useState(() => new Set());

  const handleDirtyChange = useCallback((slideId, isDirty) => {
    setDirtySlideIds((prev) => {
      const next = new Set(prev);
      const key = String(slideId);
      if (isDirty) {
        next.add(key);
      } else {
        next.delete(key);
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (dirtySlideIds.size === 0) return undefined;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dirtySlideIds.size]);

  const handleSaveSlide = async (slideId, updatedSlideData) => {
    const savedSlide = await updateSlide(id, slideId, updatedSlideData);

    setDeck((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        slides: prev.slides.map((slide) =>
          String(slide.id) === String(slideId) ? savedSlide : slide
        ),
      };
    });

    handleDirtyChange(slideId, false);
    return savedSlide;
  };

  const handleProceedToExport = () => {
    if (dirtySlideIds.size > 0) {
      const count = dirtySlideIds.size;
      const confirmed = window.confirm(
        `You have unsaved changes on ${count} ${count === 1 ? 'slide' : 'slides'}. Unsaved edits will not appear in the exported PowerPoint file. Proceed to export anyway?`
      );
      if (!confirmed) return;
    }

    navigate(`/decks/${id}/export`, {
      state: { deck },
    });
  };

  if (isLoading) {
    return (
      <DeckStatusCard
        mode="loading"
        containerClass="page-container page-container--editor"
        loadingTitle="Loading presentation..."
        loadingText="Retrieving generated slides from the server."
      />
    );
  }

  if (loadError) {
    return (
      <DeckStatusCard
        mode="error"
        containerClass="page-container page-container--editor"
        errorMessage={loadError}
        onRetry={retry}
      />
    );
  }

  const slides = deck?.slides || [];

  return (
    <div className="page-container page-container--editor">
      <div className="editor-topbar">
        <div>
          <h1 className="page-title">{deck?.title || 'Presentation Editor'}</h1>
          <div className="editor-meta">
            <span>
              {slides.length} {slides.length === 1 ? 'slide' : 'slides'}
            </span>
            {deck?.tone && (
              <>
                <span aria-hidden="true">&middot;</span>
                <span>{deck.tone} tone</span>
              </>
            )}
            {deck?.audience && (
              <>
                <span aria-hidden="true">&middot;</span>
                <span>Audience: {deck.audience}</span>
              </>
            )}
          </div>
        </div>

        <div className="editor-actions">
          <Link to="/create" className="btn btn-secondary">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to Prompt</span>
          </Link>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleProceedToExport}
          >
            <span>Proceed to Export</span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      {slides.length === 0 ? (
        <div className="surface-card state-card">
          <h2 className="state-title">No slides found</h2>
          <p className="state-text">
            This presentation currently has no slides to edit.
          </p>
          <Link to="/create" className="btn btn-primary">
            Create Another Presentation
          </Link>
        </div>
      ) : (
        <>
          <div className="slides-list">
            {slides.map((slide, index) => (
              <SlideCard
                key={`${deck.id}-${slide.id ?? index}`}
                slide={slide}
                index={index}
                onSave={handleSaveSlide}
                onDirtyChange={handleDirtyChange}
              />
            ))}
          </div>

          <div className="editor-bottom-bar">
            <Link to="/create" className="btn btn-ghost">
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Back to Prompt</span>
            </Link>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={handleProceedToExport}
            >
              <span>Proceed to Export</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default PresentationEditor;
