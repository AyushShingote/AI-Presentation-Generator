import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import DeckStatusCard from '../components/DeckStatusCard';
import ExportSection from '../components/ExportSection';
import { useDeck } from '../hooks/useDeck';
import { exportDeck } from '../services/deckService';

function ExportPresentation() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const { deck, isLoading: isLoadingDeck, loadError, retry } = useDeck(
    id,
    location.state?.deck || null
  );

  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  const handleDownload = async () => {
    if (isDownloading) return;

    setIsDownloading(true);
    setDownloadError('');
    setDownloadSuccess(false);

    try {
      const { blob, filename } = await exportDeck(id, deck?.title);

      const objectUrl = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => {
        window.URL.revokeObjectURL(objectUrl);
      }, 1000);

      setDownloadSuccess(true);
    } catch (error) {
      setDownloadError(
        error.message || 'Failed to download the PowerPoint presentation.'
      );
    } finally {
      setIsDownloading(false);
    }
  };

  const handleBackToEditor = () => {
    navigate(`/decks/${id}/edit`, {
      state: { deck },
    });
  };

  if (isLoadingDeck) {
    return (
      <DeckStatusCard
        mode="loading"
        loadingTitle="Preparing export screen..."
        loadingText="Loading presentation information."
      />
    );
  }

  if (loadError) {
    return (
      <DeckStatusCard
        mode="error"
        errorMessage={loadError}
        onRetry={retry}
      />
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Export Presentation</h1>
        <p className="page-subtitle">
          Download your finished slide deck as a PowerPoint (.pptx) file.
        </p>
      </div>

      <ExportSection
        title={deck?.title}
        slideCount={deck?.slides?.length}
        isDownloading={isDownloading}
        downloadSuccess={downloadSuccess}
        downloadError={downloadError}
        onDownload={handleDownload}
        onBackToEditor={handleBackToEditor}
      />
    </div>
  );
}

export default ExportPresentation;
