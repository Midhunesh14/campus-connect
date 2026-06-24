import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import Navbar from './components/layout/Navbar';
import HomePage from './pages/HomePage';
import { LoginPage, SignupPage } from './pages/AuthPages';
import ProjectsPage from './pages/ProjectsPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import ProjectFormPage from './pages/ProjectFormPage';
import ProfilePage from './pages/ProfilePage';
import StudentsPage from './pages/StudentsPage';
import './styles/global.css';

function NotFound() {
  return (
    <div className="page-wrapper">
      <div className="container" style={{ textAlign: 'center', paddingTop: 80 }}>
        <div style={{ fontSize: '4rem', marginBottom: 16 }}>🌿</div>
        <h2>Page not found</h2>
        <p style={{ color: 'var(--ink-muted)', marginBottom: 24 }}>This page doesn't exist yet.</p>
        <a href="/" className="btn btn-primary">Back to home</a>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/"                   element={<HomePage />} />
          <Route path="/login"              element={<LoginPage />} />
          <Route path="/signup"             element={<SignupPage />} />
          <Route path="/projects"           element={<ProjectsPage />} />
          <Route path="/projects/new"       element={<ProjectFormPage />} />
          <Route path="/projects/:id"       element={<ProjectDetailPage />} />
          <Route path="/projects/:id/edit"  element={<ProjectFormPage />} />
          <Route path="/profile/:userId"    element={<ProfilePage />} />
          <Route path="/students"           element={<StudentsPage />} />
          <Route path="*"                   element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}