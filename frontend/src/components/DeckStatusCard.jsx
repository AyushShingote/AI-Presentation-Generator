import { AlertCircle, ArrowLeft, Loader2, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

function DeckStatusCard({
  mode,
  loadingTitle,
  loadingText,
  errorTitle = 'Unable to load presentation',
  errorMessage,
  onRetry,
  containerClass = 'page-container',
}) {
  if (mode === 'loading') {
    return (
      <div className={containerClass}>
        <div className="surface-card state-card" role="status">
          <Loader2
            size={28}
            className="spinner"
            style={{ color: 'var(--accent-primary)' }}
            aria-hidden="true"
          />
          <h2 className="state-title">{loadingTitle}</h2>
          <p className="state-text">{loadingText}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={containerClass}>
      <div className="surface-card state-card" role="alert">
        <AlertCircle
          size={28}
          style={{ color: 'var(--error-text)' }}
          aria-hidden="true"
        />
        <h2 className="state-title">{errorTitle}</h2>
        <p className="state-text">{errorMessage}</p>
        <div className="state-actions">
          <button type="button" className="btn btn-secondary" onClick={onRetry}>
            <RefreshCw size={15} aria-hidden="true" />
            <span>Retry</span>
          </button>
          <Link to="/create" className="btn btn-primary">
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Back to Prompt</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default DeckStatusCard;
