import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useParams,
} from 'react-router-dom';
import Login from './pages/Login';
import { getAuth } from './services/authStorage';
import AppHeader from './components/AppHeader';
import CreatePresentation from './pages/CreatePresentation';
import ExportPresentation from './pages/ExportPresentation';
import PresentationEditor from './pages/PresentationEditor';

function AppLayout() {
  if (!getAuth()) return <Navigate to="/login" replace />;

  return (
    <div className="app-shell">
      <AppHeader />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}

function KeyedPresentationEditor() {
  const { id } = useParams();
  return <PresentationEditor key={id} />;
}

function KeyedExportPresentation() {
  const { id } = useParams();
  return <ExportPresentation key={id} />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<AppLayout />}>
          <Route path="/" element={<CreatePresentation />} />
          <Route path="/decks/:id/edit" element={<KeyedPresentationEditor />} />
          <Route
            path="/decks/:id/export"
            element={<KeyedExportPresentation />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
