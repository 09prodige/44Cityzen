import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Composants et Pages
import Layout from './components/Layout';
import SwipeOnboarding from './components/SwipeOnboarding';
import Login from './pages/Login';
import Hub from './pages/Hub';
import SearchPage from './pages/SearchPage';
import Chat from './pages/Chat';
import Profile from './pages/Profile';
import About from './pages/About';
import Contact from './pages/Contact';
import Privacy from './pages/Privacy';
import MonProgramme from './pages/MonProgramme';
import { ProgrammeProvider } from './context/ProgrammeContext';

const ProtectedRoute = ({ user, children }) => {
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export default function App() {
  // 1. Restauration de session persistante via localStorage
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('44cityzen_user');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  // 2. Affichage du splash screen une seule fois par session de navigation
  const [showSplash, setShowSplash] = useState(() => {
    const hasSeenSplash = sessionStorage.getItem('44cityzen_splash_shown');
    return !hasSeenSplash;
  });

  useEffect(() => {
    if (showSplash) {
      sessionStorage.setItem('44cityzen_splash_shown', 'true');
      const timer = setTimeout(() => {
        setShowSplash(false);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [showSplash]);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('44cityzen_user', JSON.stringify(userData));
    if (!userData.portrait_psy) {
      setNeedsOnboarding(true);
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('44cityzen_user');
  };

  const handleUpdateUser = (updatedUserData) => {
    setUser(updatedUserData);
    localStorage.setItem('44cityzen_user', JSON.stringify(updatedUserData));
  };

  const handleOnboardingComplete = (updatedProfile) => {
    setUser(updatedProfile);
    localStorage.setItem('44cityzen_user', JSON.stringify(updatedProfile));
    setNeedsOnboarding(false);
  };

  return (
    <ProgrammeProvider user={user}>
      {/* Splash Screen (Affiché une seule fois au tout premier chargement) */}
      {showSplash && (
        <div className="splash-screen">
          <img src="/logo (2).png" alt="44Cityzen Logo" className="splash-logo" />
          <div className="splash-text">
            <span style={{ color: 'var(--mint)', fontWeight: 800, fontSize: '1.4rem' }}>44Cityzen</span><br/>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>La data au service du tourisme nantais</span>
          </div>
        </div>
      )}

      <Router>
        {/* Overlay Onboarding (si requis après connexion) */}
        {user && needsOnboarding && (
          <SwipeOnboarding user={user} onComplete={handleOnboardingComplete} />
        )}

        <Routes>
          <Route path="/login" element={
            user ? <Navigate to="/" /> : <Login onLogin={handleLogin} />
          } />
          
          <Route path="/" element={<Layout user={user} onLogout={handleLogout} />}>
            <Route index element={<ProtectedRoute user={user}><Hub user={user} /></ProtectedRoute>} />
            <Route path="search" element={<ProtectedRoute user={user}><SearchPage user={user} /></ProtectedRoute>} />
            <Route path="chat" element={<ProtectedRoute user={user}><Chat user={user} /></ProtectedRoute>} />
            <Route path="programme" element={<ProtectedRoute user={user}><MonProgramme user={user} /></ProtectedRoute>} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="profile" element={
              <ProtectedRoute user={user}><Profile user={user} onLogout={handleLogout} onUpdateUser={handleUpdateUser} /></ProtectedRoute>
            } />
          </Route>
        </Routes>
      </Router>
    </ProgrammeProvider>
  );
}
