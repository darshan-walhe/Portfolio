import './App.css';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useState, useEffect, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Hero from './pages/Hero/Hero';
import About from './pages/About/About';
import Projects from './pages/Projects/Projects';
import Skills from './pages/Skills/Skills';
import Experience from './pages/Experience/Experience';
import Accomplishments from './pages/Accomplishments/Accomplishments';
import Contact from './pages/Contact/Contact';
import { trackPageVisit } from './Services/ManageData';

// Lazy-load Admin & standalone Certificate pages
const Admin = lazy(() => import('./pages/Admin/Admin'));
const AdminLogin = lazy(() => import('./pages/Admin/AdminLogin'));
const CertificateView = lazy(() => import('./pages/Accomplishments/CertificateView'));

function Portfolio() {
  const { hash } = useLocation();

  // Record one visit per page load — the Dashboard's "Visitors" chart reads
  // these 'visit' events, and nothing was ever sending them before.
  useEffect(() => { trackPageVisit(); }, []);

  useEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    const timer = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
    return () => clearTimeout(timer);
  }, [hash]);

  return (
    <>
      <Navbar />
      <Hero />
      <About />
      <Projects />
      <Skills />
      <Experience />
      <Accomplishments />
      <Contact />
    </>
  );
}

function App() {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  useEffect(() => {
    // Check if user is already authenticated
    const auth = localStorage.getItem('adminAuth');
    if (auth === 'true') {
      setIsAdminAuthenticated(true);
    }
  }, []);

  const handleAdminLogin = () => {
    setIsAdminAuthenticated(true);
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('adminAuth');
    localStorage.removeItem('adminToken');
    setIsAdminAuthenticated(false);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Portfolio />} />
        <Route
          path="/certificate/:id"
          element={
            <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>}>
              <CertificateView />
            </Suspense>
          }
        />
        <Route
          path="/accomplishments/:id"
          element={
            <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>}>
              <CertificateView />
            </Suspense>
          }
        />
        <Route
          path="/admin"
          element={
            <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>Loading...</div>}>
              {isAdminAuthenticated ? (
                <Admin onLogout={handleAdminLogout} />
              ) : (
                <AdminLogin onLogin={handleAdminLogin} />
              )}
            </Suspense>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;