import React, { useState, useEffect } from 'react';
import PublicHeader from './components/PublicHeader';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import CreateTripPage from './pages/CreateTripPage';
import TripHistoryPage from './pages/TripHistoryPage';
import AuthPage from './pages/AuthPage';
import ItineraryView from './components/ItineraryView';
import JsonModal from './components/JsonModal';
import { sampleItineraries } from './services/sampleItineraries';
import { saveTripToDatabase, getCurrentUser, supabase } from './services/supabaseClient';

export default function App() {
  const [activeTab, setActiveTab] = useState('landing');
  const [authMode, setAuthMode] = useState('login');
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    async function loadAuth() {
      const currentUser = await getCurrentUser();
      if (currentUser) {
        setUser(currentUser);
      }
    }
    loadAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        setUser(null);
      } else if (session?.user) {
        setUser(session.user);
      }
    });

    return () => subscription?.unsubscribe();
  }, []);

  const handleSelectTrip = (trip) => {
    setSelectedTrip(trip);
    setActiveTab('detail');
  };

  const handleNavigate = (tab, mode = 'login') => {
    const protectedTabs = new Set(['dashboard', 'create', 'history', 'detail']);
    if (protectedTabs.has(tab) && !user) {
      setAuthMode(mode);
      setActiveTab('auth');
      return;
    }

    if (tab === 'auth') {
      setAuthMode(mode);
    }

    setActiveTab(tab);
    if (tab !== 'detail') {
      setSelectedTrip(null);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-app)' }}>
      {/* Header */}
      {activeTab === 'landing' || activeTab === 'auth' ? (
        <PublicHeader
          onNavigateToSignIn={() => handleNavigate('auth', 'login')}
          onNavigateToSignUp={() => handleNavigate('auth', 'signup')}
        />
      ) : (
        <Navbar
          activeTab={activeTab}
          onNavigate={handleNavigate}
          onOpenJsonModal={() => setIsJsonModalOpen(true)}
          user={user}
          setUser={setUser}
        />
      )}

      {/* Main Page Content */}
      <main style={{ maxWidth: '1280px', width: '100%', margin: '0 auto', padding: '24px 16px', flex: 1 }}>
        {activeTab === 'landing' && (
          <LandingPage
            onNavigateToCreate={() => handleNavigate('create')}
            onNavigateToDashboard={() => handleNavigate('dashboard')}
            onOpenAuthModal={() => handleNavigate('auth', 'login')}
            user={user}
          />
        )}

        {activeTab === 'auth' && (
          <AuthPage
            initialMode={authMode}
            onAuthSuccess={(loggedInUser) => {
              setUser(loggedInUser);
              setActiveTab('dashboard');
            }}
          />
        )}

        {activeTab === 'dashboard' && user && (
          <DashboardPage
            onNavigateToCreate={() => handleNavigate('create')}
            onNavigateToHistory={() => handleNavigate('history')}
            onSelectTrip={handleSelectTrip}
          />
        )}

        {activeTab === 'create' && user && (
          <CreateTripPage
            onTripSaved={() => {}}
            onNavigateToHistory={() => handleNavigate('history')}
            onOpenJsonModal={() => setIsJsonModalOpen(true)}
          />
        )}

        {activeTab === 'history' && user && (
          <TripHistoryPage
            onSelectTrip={handleSelectTrip}
            onNavigateToCreate={() => handleNavigate('create')}
          />
        )}

        {activeTab === 'detail' && selectedTrip && user && (
          <ItineraryView
            itinerary={selectedTrip}
            onBackToHistory={() => handleNavigate('history')}
            onOpenJsonModal={() => setIsJsonModalOpen(true)}
            onUpdateItinerary={async (updated) => {
              setSelectedTrip(updated);
              await saveTripToDatabase(updated);
            }}
          />
        )}
      </main>

      {/* JSON Schema Inspection Modal */}
      <JsonModal
        isOpen={isJsonModalOpen}
        onClose={() => setIsJsonModalOpen(false)}
        jsonPayload={selectedTrip || sampleItineraries.tokyo}
      />

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid #e2e8f0',
        padding: '24px 16px',
        textAlign: 'center',
        background: '#ffffff',
        fontSize: '0.85rem',
        color: '#64748b'
      }}>
        <p style={{ margin: 0, fontWeight: 600, color: '#334155' }}>
          TripCraft SaaS — Powered by Gemini AI Engine & Supabase Authentication
        </p>
      </footer>
    </div>
  );
}
