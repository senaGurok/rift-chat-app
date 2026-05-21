// RISK: 🟡 MEDIUM
import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import LoginPage from './pages/auth/LoginPage';
import LandingPage from './pages/LandingPage';
import InvitePage from './pages/InvitePage';
import DashboardLayout from './components/layout/DashboardLayout';
import { ToastContainer } from './components/ui/Toast';
import ContextMenu from './components/ui/ContextMenu';
import ImageViewer from './components/ui/ImageViewer';
import QuickSwitcher from './components/modals/QuickSwitcher';
import AdminDashboard from './components/admin/AdminDashboard';
import LoadingScreen from './components/ui/LoadingScreen';
import ErrorBoundary from './components/ui/ErrorBoundary';
import NetworkIndicator from './components/ui/NetworkIndicator';
import { usePresence } from './hooks/usePresence';
import { useUIStore } from './stores/useUIStore';
import { useAuthStore } from './stores/useAuthStore';
import { useSettingsStore } from './stores/useSettingsStore';
import { useCosmeticsStore } from './stores/useCosmeticsStore';
import { useServerStore } from './stores/useServerStore';
import { useHotkeys } from './hooks/useHotkeys';
import { useSoundEffects } from './hooks/useSoundEffects';

// Wrapper component for invite page with routing
const InvitePageWrapper: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const channelId = searchParams.get('channel') || undefined;

  return (
    <InvitePage
      inviteCode={code || ''}
      channelId={channelId}
      onBack={() => navigate('/')}
    />
  );
};

// Voice channel join wrapper
const VoiceJoinWrapper: React.FC = () => {
  const { serverId, channelId } = useParams<{ serverId: string; channelId: string }>();
  const navigate = useNavigate();
  const { setActiveServer } = useServerStore();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated && serverId) {
      setActiveServer(serverId);
      // Voice channel join would be triggered by the dashboard when it loads
      // The channelId is passed through URL state or sessionStorage
      if (channelId) {
        sessionStorage.setItem('pendingVoiceChannel', channelId);
      }
      navigate('/');
    }
  }, [isAuthenticated, serverId, channelId, setActiveServer, navigate]);

  if (!isAuthenticated) {
    return (
      <InvitePage
        inviteCode=""
        channelId={channelId}
        onBack={() => navigate('/')}
      />
    );
  }

  return <LoadingScreen />;
};

// Main app content with routing
const AppContent: React.FC = () => {
  const { user, isAuthenticated, setStatus, initialize, isLoading } = useAuthStore();
  const { setDeferredPrompt, isGodModeOpen, toggleGodMode } = useUIStore();
  const { loadSettings } = useSettingsStore();
  const { fetchUserCosmetics, fetchSeasonProgress } = useCosmeticsStore();

  // Local state for navigation flow (Landing -> Login)
  const [showLogin, setShowLogin] = useState(false);

  // Initialize Auth
  useEffect(() => {
    initialize();
  }, [initialize]);

  // Load User Settings, Cosmetics and Season Progress on Auth
  useEffect(() => {
    if (isAuthenticated && user) {
      loadSettings();
      fetchUserCosmetics();
      fetchSeasonProgress();
    }
  }, [isAuthenticated, user, loadSettings, fetchUserCosmetics, fetchSeasonProgress]);

  // Activate Global Hotkeys
  useHotkeys();

  // Activate Sound Effects
  useSoundEffects();

  // Activate Presence System
  usePresence(user, (updatedUser) => setStatus(updatedUser.status));

  // PWA Install Prompt Listener
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      console.log('PWA install prompt captured');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, [setDeferredPrompt]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <>
      {/* Global Overlays */}
      <ToastContainer />
      <ContextMenu />
      <ImageViewer />
      <QuickSwitcher />

      {/* Admin Dashboard (God Mode) */}
      <AdminDashboard isOpen={isGodModeOpen} onClose={toggleGodMode} />

      <Routes>
        {/* Invite Route */}
        <Route path="/invite/:code" element={<InvitePageWrapper />} />

        {/* Direct Voice Join Route */}
        <Route path="/join/:serverId/:channelId" element={<VoiceJoinWrapper />} />

        {/* Main App Route */}
        <Route
          path="/*"
          element={
            isAuthenticated && user ? (
              <DashboardLayout currentUser={user} />
            ) : showLogin ? (
              <div className="relative">
                <button
                  onClick={() => setShowLogin(false)}
                  className="absolute top-4 left-4 z-50 text-white/50 hover:text-white transition-colors font-bold text-sm uppercase tracking-wider"
                >
                  ← Geri Dön
                </button>
                <LoginPage />
              </div>
            ) : (
              <LandingPage onLoginClick={() => setShowLogin(true)} />
            )
          }
        />
      </Routes>
    </>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <NetworkIndicator />
        <AppContent />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;