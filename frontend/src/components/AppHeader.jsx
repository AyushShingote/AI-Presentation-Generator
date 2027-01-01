import { Layers } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { clearAuth, getAuth } from '../services/authStorage';

function AppHeader() {
  const location = useLocation();
  const { id } = useParams();

  const isCreate = location.pathname === '/';
  const isEditor = location.pathname.includes('/edit');
  const isExport = location.pathname.includes('/export');

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <Link to="/" className="brand-link">
          <span className="brand-icon" aria-hidden="true">
            <Layers size={16} strokeWidth={2.2} />
          </span>
          <span>SlideGen</span>
        </Link>

        <nav className="step-nav" aria-label="Presentation workflow">
          <Link
            to="/"
            className={`step-item step-item-link ${isCreate ? 'is-active' : ''}`}
            aria-current={isCreate ? 'step' : undefined}
          >
            <span className="step-number">1</span>
            <span className="step-label">Prompt</span>
          </Link>

          <span className="step-separator" aria-hidden="true">
            /
          </span>

          {id ? (
            <Link
              to={`/decks/${id}/edit`}
              className={`step-item step-item-link ${isEditor ? 'is-active' : ''}`}
              aria-current={isEditor ? 'step' : undefined}
            >
              <span className="step-number">2</span>
              <span className="step-label">Editor</span>
            </Link>
          ) : (
            <span className="step-item" aria-disabled="true">
              <span className="step-number">2</span>
              <span className="step-label">Editor</span>
            </span>
          )}

          <span className="step-separator" aria-hidden="true">
            /
          </span>

          {id ? (
            <Link
              to={`/decks/${id}/export`}
              className={`step-item step-item-link ${isExport ? 'is-active' : ''}`}
              aria-current={isExport ? 'step' : undefined}
            >
              <span className="step-number">3</span>
              <span className="step-label">Export</span>
            </Link>
          ) : (
            <span className="step-item" aria-disabled="true">
              <span className="step-number">3</span>
              <span className="step-label">Export</span>
            </span>
          )}
        </nav>

        <button
          type="button"
          className="logout-button"
          onClick={() => {
            clearAuth();
            window.location.assign('/login');
          }}
        >
          Log out ({getAuth()?.name})
        </button>
      </div>
    </header>
  );
}

export default AppHeader;
