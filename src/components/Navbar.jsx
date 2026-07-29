import React from 'react';
import { Compass, LayoutDashboard, PlusCircle, History, Code, LogOut, User } from 'lucide-react';
import { signOutUser } from '../services/supabaseClient';

export default function Navbar({ activeTab, onNavigate, onOpenJsonModal, user, setUser }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'create', label: 'Create Trip', icon: PlusCircle },
    { id: 'history', label: 'Trip History', icon: History }
  ];

  const handleSignOut = async () => {
    await signOutUser();
    setUser(null);
    onNavigate('landing');
  };

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 40,
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid #e2e8f0',
      padding: '10px 16px',
      boxShadow: '0 1px 3px rgba(15, 23, 42, 0.03)'
    }}>
      <div style={{
        maxWidth: '1280px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        {/* Brand with Lucide Compass Icon */}
        <div
          onClick={() => onNavigate('dashboard')}
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
        >
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(79, 70, 229, 0.25)'
          }}>
            <Compass size={20} color="#ffffff" />
          </div>
          <h1 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#0f172a', margin: 0, letterSpacing: '-0.02em' }}>
            TripCraft
          </h1>
        </div>

        {/* App Navigation Tabs */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '7px 12px',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.825rem',
                  fontWeight: active ? 700 : 500,
                  cursor: 'pointer',
                  border: 'none',
                  background: active ? '#e0e7ff' : 'transparent',
                  color: active ? '#4338ca' : '#64748b',
                  transition: 'all 0.15s ease'
                }}
              >
                <Icon size={15} /> {item.label}
              </button>
            );
          })}
        </nav>

        {/* User Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={onOpenJsonModal}
            className="btn btn-secondary"
            title="Inspect Schema JSON Payload"
            style={{ padding: '7px 12px', fontSize: '0.8rem' }}
          >
            <Code size={15} /> JSON Payload
          </button>

          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{
                fontSize: '0.78rem',
                color: '#475569',
                fontWeight: 600,
                background: '#f1f5f9',
                padding: '5px 10px',
                borderRadius: '9999px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                <User size={13} color="#4f46e5" /> {user.email?.split('@')[0]}
              </span>
              <button
                onClick={handleSignOut}
                className="btn btn-secondary"
                title="Sign Out"
                style={{ padding: '7px 10px', fontSize: '0.78rem', color: '#ef4444' }}
              >
                <LogOut size={14} />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
