import React from 'react';
import { Compass, LogIn, UserPlus } from 'lucide-react';

export default function PublicHeader({ onNavigateToSignIn, onNavigateToSignUp }) {
  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 40,
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid #e2e8f0',
      padding: '12px 16px',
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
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

        {/* Auth Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button
            onClick={onNavigateToSignIn}
            className="btn btn-secondary"
            style={{ padding: '8px 14px', fontSize: '0.825rem' }}
          >
            <LogIn size={15} /> Sign In
          </button>

          <button
            onClick={onNavigateToSignUp}
            className="btn btn-primary"
            style={{ padding: '8px 16px', fontSize: '0.825rem' }}
          >
            <UserPlus size={15} /> Get Started Free
          </button>
        </div>
      </div>
    </header>
  );
}
