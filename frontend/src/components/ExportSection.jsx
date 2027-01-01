import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  Loader2,
  Presentation,
} from 'lucide-react';
import { Link } from 'react-router-dom';

function ExportSection({
  title,
  slideCount,
  isDownloading,
  downloadSuccess,
  downloadError,
  onDownload,
  onBackToEditor,
}) {
  return (
    <section className="surface-card export-card" aria-label="Export presentation">
      <div className="pptx-icon-box" aria-hidden="true">
        <Presentation size={28} strokeWidth={1.8} />
      </div>

      <div>
        <h2 className="export-title">{title || 'Untitled Presentation'}</h2>
        <p className="export-description" style={{ marginTop: '8px' }}>
          Your presentation is ready for export
          {typeof slideCount === 'number' && slideCount > 0
            ? ` (${slideCount} ${slideCount === 1 ? 'slide' : 'slides'})`
            : ''}
          . Download the PowerPoint file below.
        </p>
      </div>

      <div className="export-actions">
        <button
          type="button"
          className="btn btn-primary btn-lg"
          onClick={onDownload}
          disabled={isDownloading}
        >
          {isDownloading ? (
            <>
              <Loader2 size={18} className="spinner" aria-hidden="true" />
              <span>Preparing .pptx...</span>
            </>
          ) : (
            <>
              <Download size={18} aria-hidden="true" />
              <span>Download .pptx</span>
            </>
          )}
        </button>

        {downloadSuccess && (
          <div className="alert alert-success" role="status">
            <CheckCircle2
              size={18}
              className="alert-icon"
              aria-hidden="true"
            />
            <span>Your PowerPoint file download has started.</span>
          </div>
        )}

        {downloadError && (
          <div className="alert alert-error" role="alert">
            <AlertCircle
              size={18}
              className="alert-icon"
              aria-hidden="true"
            />
            <span>{downloadError}</span>
          </div>
        )}
      </div>

      <div className="export-secondary-links">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onBackToEditor}
          disabled={isDownloading}
        >
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to Editor</span>
        </button>

        <Link
          to="/create"
          className="btn btn-ghost"
          aria-disabled={isDownloading}
          onClick={(e) => {
            if (isDownloading) e.preventDefault();
          }}
        >
          Create New Presentation
        </Link>
      </div>
    </section>
  );
}

export default ExportSection;
