import { ArrowUpRight, Layers } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { clearAuth, getAuth } from '../services/authStorage';

function AppHeader() {
  const location = useLocation();
  const { id } = useParams();

  const isHome = location.pathname === '/';
  const isTemplates = location.pathname === '/templates';
  const isCreate = location.pathname === '/create';
  const isEditor = location.pathname === '/editor' || location.pathname.includes('/edit');
  const isExport = location.pathname.includes('/export');

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <Link to="/" className="brand-link">
          <span className="brand-icon" aria-hidden="true">
            <Layers size={16} strokeWidth={2.2} />
          </span>
          <span>Slidegen<span className="brand-period">.</span></span>
        </Link>

        <nav className="primary-nav" aria-label="Main navigation">
          <Link
            to="/"
            className={`primary-nav-link${isHome ? ' is-active' : ''}`}
            aria-current={isHome ? 'page' : undefined}
          >
            Home
          </Link>
          <Link
            to="/templates"
            className={`primary-nav-link${isTemplates ? ' is-active' : ''}`}
            aria-current={isTemplates ? 'page' : undefined}
          >
            Templates
          </Link>
          <Link
            to="/create"
            className={`primary-nav-link${isCreate ? ' is-active' : ''}`}
            aria-current={isCreate ? 'page' : undefined}
          >
            Create
          </Link>
          {id && (
            <Link
              to={isExport ? `/decks/${id}/edit` : `/decks/${id}/export`}
              className={`primary-nav-link${isEditor || isExport ? ' workflow-nav-link' : ''}`}
              aria-current={isExport ? 'page' : undefined}
            >
              {isExport ? 'Editor' : 'Export'}
            </Link>
          )}
        </nav>
        <Link to="/create" className="header-cta">
          New presentation <ArrowUpRight size={15} aria-hidden="true" />
        </Link>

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
