import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, CheckCircle2, UserPlus, Terminal, Check } from 'lucide-react';

const TYPED_PROMPTS = [
  "4 Days in Tokyo focusing on street food markets, historic shrines, and sunset views...",
  "3 Days in Paris exploring Montmartre, Michelin bistros, and Impressionist art...",
  "4 Days in New York with Broadway shows, Central Park walks, and skyline views..."
];

export default function LandingPage({ onNavigateToCreate, onNavigateToDashboard, onOpenAuthModal, user }) {
  const [typedText, setTypedText] = useState('');
  const [promptIndex, setPromptIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentFullPrompt = TYPED_PROMPTS[promptIndex];

    const handleTyping = () => {
      if (!isDeleting) {
        setTypedText(currentFullPrompt.substring(0, typedText.length + 1));
        if (typedText === currentFullPrompt) {
          setTimeout(() => setIsDeleting(true), 2500);
        }
      } else {
        setTypedText(currentFullPrompt.substring(0, typedText.length - 1));
        if (typedText === '') {
          setIsDeleting(false);
          setPromptIndex((prev) => (prev + 1) % TYPED_PROMPTS.length);
        }
      }
    };

    const timer = setTimeout(handleTyping, isDeleting ? 30 : 60);
    return () => clearTimeout(timer);
  }, [typedText, isDeleting, promptIndex]);

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '60px' }}>
      {/* Hero Section */}
      <section style={{
        textAlign: 'center',
        padding: '60px 20px 40px 20px',
        maxWidth: '920px',
        margin: '0 auto',
        position: 'relative'
      }}>
        {/* Headline */}
        <h1 style={{
          fontSize: '3.3rem',
          fontWeight: 800,
          color: '#0f172a',
          lineHeight: 1.15,
          marginBottom: '20px',
          letterSpacing: '-0.03em'
        }}>
          Design Unforgettable Trips with{' '}
          <span style={{
            background: 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            display: 'inline-block'
          }}>
            AI Precision
          </span>
        </h1>

        {/* Subtitle */}
        <p style={{
          fontSize: '1.1rem',
          color: '#475569',
          lineHeight: 1.6,
          marginBottom: '36px',
          maxWidth: '720px',
          margin: '0 auto 36px auto'
        }}>
          Effortlessly generate realistic, day-by-day itineraries tailored to your pace and style. Geographically clustered, category-tagged, and synced to Supabase PostgreSQL.
        </p>

        {/* CTA Buttons */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '14px',
          flexWrap: 'wrap',
          marginBottom: '32px'
        }}>
          <button
            onClick={onNavigateToCreate}
            className="btn btn-primary"
            style={{
              padding: '14px 32px',
              fontSize: '1.05rem',
              borderRadius: '14px'
            }}
          >
            Create Your Trip Free <ArrowRight size={18} />
          </button>

          {!user ? (
            <button
              onClick={onOpenAuthModal}
              className="btn btn-secondary"
              style={{
                padding: '14px 28px',
                fontSize: '1.05rem',
                borderRadius: '14px'
              }}
            >
              <UserPlus size={18} color="#64748b" /> Sign In / Sign Up
            </button>
          ) : (
            <button
              onClick={onNavigateToDashboard}
              className="btn btn-secondary"
              style={{
                padding: '14px 28px',
                fontSize: '1.05rem',
                borderRadius: '14px'
              }}
            >
              Go to Dashboard
            </button>
          )}
        </div>

        {/* Feature Badges Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '24px',
          flexWrap: 'wrap',
          fontSize: '0.85rem',
          color: '#64748b',
          fontWeight: 600,
          marginBottom: '40px'
        }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={16} color="#10b981" /> Strict JSON Schema
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={16} color="#10b981" /> Supabase Database Sync
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={16} color="#10b981" /> Smart Route Pacing
          </span>
        </div>
      </section>

      {/* Interactive Prompt Engine Preview Demo */}
      <section style={{ maxWidth: '880px', margin: '0 auto 60px auto', padding: '0 20px' }}>
        <div className="glass-panel" style={{
          padding: '28px',
          background: '#ffffff',
          border: '1px solid #e2e8f0',
          borderRadius: '20px',
          boxShadow: '0 15px 35px -5px rgba(15, 23, 42, 0.08)'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: '14px',
            marginBottom: '16px',
            borderBottom: '1px solid #f1f5f9'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444' }} />
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f59e0b' }} />
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981' }} />
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginLeft: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Terminal size={14} color="#4f46e5" /> TripCraft Prompt Engine
              </span>
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '3px 10px', borderRadius: '9999px', background: '#e0e7ff', color: '#4338ca' }}>
              Live Interactive Demo
            </span>
          </div>

          {/* Typing Prompt Input Box */}
          <div style={{
            background: '#0f172a',
            color: '#38bdf8',
            padding: '16px 20px',
            borderRadius: '14px',
            fontFamily: 'monospace',
            fontSize: '0.95rem',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.5)'
          }}>
            <Sparkles size={18} color="#38bdf8" style={{ flexShrink: 0 }} />
            <div style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', flex: 1 }}>
              <span>"{typedText}"</span>
              <span className="animate-blink" style={{ display: 'inline-block', width: '8px', height: '18px', background: '#38bdf8', marginLeft: '4px', verticalAlign: 'middle' }} />
            </div>
          </div>

          {/* Output Feature Pills */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            <div style={{ background: '#e0e7ff', color: '#4338ca', padding: '12px 14px', borderRadius: '10px', fontSize: '0.85rem', fontWeight: 700, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <Check size={16} /> 12 Clustered Stops
            </div>
            <div style={{ background: '#e0f2fe', color: '#0369a1', padding: '12px 14px', borderRadius: '10px', fontSize: '0.85rem', fontWeight: 700, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <Check size={16} /> Time-of-Day Categories
            </div>
            <div style={{ background: '#dcfce7', color: '#15803d', padding: '12px 14px', borderRadius: '10px', fontSize: '0.85rem', fontWeight: 700, textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <Check size={16} /> Pro Tips & Durations
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section style={{ maxWidth: '1100px', margin: '0 auto 60px auto', padding: '0 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>
            How TripCraft Works
          </h2>
          <p style={{ fontSize: '1rem', color: '#64748b' }}>
            Three simple steps from prompt to perfect itinerary
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '24px'
        }}>
          <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', background: '#ffffff' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: '#e0e7ff',
              color: '#4338ca',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.25rem',
              fontWeight: 800,
              margin: '0 auto 18px auto'
            }}>
              1
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>
              Input Destination & Vibe
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: 1.6 }}>
              Select total days (1–7), destination, and quick preference filters like street food, art, or outdoor walks.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', background: '#ffffff' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: '#e0f2fe',
              color: '#0284c7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.25rem',
              fontWeight: 800,
              margin: '0 auto 18px auto'
            }}>
              2
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>
              Engine Generates Schema
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: 1.6 }}>
              Our AI engine structures daily themes, time slots (Morning, Afternoon, Evening), addresses, and practical tips.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', background: '#ffffff' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: '#dcfce7',
              color: '#15803d',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.25rem',
              fontWeight: 800,
              margin: '0 auto 18px auto'
            }}>
              3
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>
              Reorder & Sync to Cloud
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#64748b', lineHeight: 1.6 }}>
              Reorder stops with up/down controls, filter by categories, export text summaries, and sync automatically to Supabase.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Destination Inspiration Cards */}
      <section style={{ maxWidth: '1100px', margin: '0 auto 60px auto', padding: '0 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '8px' }}>
            Popular Preset Itineraries
          </h2>
          <p style={{ fontSize: '1rem', color: '#64748b' }}>
            Explore curated itineraries generated by the TripCraft engine
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '24px'
        }}>
          {/* Tokyo Card */}
          <div className="glass-panel" style={{ padding: '24px', background: '#ffffff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ background: '#e0e7ff', color: '#4338ca', padding: '4px 12px', borderRadius: '9999px', fontSize: '0.78rem', fontWeight: 700 }}>
                  🇯🇵 Tokyo, Japan
                </span>
                <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
                  4 Days • 12 Stops
                </span>
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px', lineHeight: 1.35 }}>
                4 Days in Tokyo: Neon Lights & Shrines
              </h3>
              <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: 1.5, marginBottom: '20px' }}>
                Sensō-ji Temple, Tsukiji Outer Market, Shibuya Sky Deck, teamLab Planets, and Golden Gai Alleyways.
              </p>
            </div>
            <button onClick={onNavigateToCreate} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
              Generate Tokyo Trip <ArrowRight size={16} />
            </button>
          </div>

          {/* Paris Card */}
          <div className="glass-panel" style={{ padding: '24px', background: '#ffffff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ background: '#e0f2fe', color: '#0284c7', padding: '4px 12px', borderRadius: '9999px', fontSize: '0.78rem', fontWeight: 700 }}>
                  🇫🇷 Paris, France
                </span>
                <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
                  3 Days • 9 Stops
                </span>
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px', lineHeight: 1.35 }}>
                3 Days in Paris: Romance & Art
              </h3>
              <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: 1.5, marginBottom: '20px' }}>
                Eiffel Tower, Louvre Museum, Sacré-Cœur Montmartre, Seine Sunset Cruise, and Luxembourg Gardens.
              </p>
            </div>
            <button onClick={onNavigateToCreate} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
              Generate Paris Trip <ArrowRight size={16} />
            </button>
          </div>

          {/* Rome Card */}
          <div className="glass-panel" style={{ padding: '24px', background: '#ffffff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <span style={{ background: '#fef3c7', color: '#d97706', padding: '4px 12px', borderRadius: '9999px', fontSize: '0.78rem', fontWeight: 700 }}>
                  🇮🇹 Rome, Italy
                </span>
                <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
                  3 Days • 10 Stops
                </span>
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px', lineHeight: 1.35 }}>
                3 Days in Rome: Colosseum & Trastevere
              </h3>
              <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: 1.5, marginBottom: '20px' }}>
                Roman Colosseum, Pantheon, Trevi Fountain, Vatican Museums, and artisan gelato tasting.
              </p>
            </div>
            <button onClick={onNavigateToCreate} className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
              Generate Rome Trip <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Bottom CTA Section */}
      <section style={{
        maxWidth: '1000px',
        margin: '0 auto',
        padding: '48px 32px',
        background: 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)',
        borderRadius: '20px',
        color: '#ffffff',
        textAlign: 'center',
        boxShadow: '0 20px 40px -10px rgba(79, 70, 229, 0.3)'
      }}>
        <h2 style={{ fontSize: '2.2rem', fontWeight: 800, marginBottom: '14px', color: '#ffffff' }}>
          Start Planning Your Custom Itinerary Today
        </h2>
        <p style={{ fontSize: '1.05rem', color: 'rgba(255, 255, 255, 0.9)', marginBottom: '28px', maxWidth: '650px', margin: '0 auto 28px auto' }}>
          Join thousands of travelers creating structured, realistic trip itineraries in seconds.
        </p>
        <button
          onClick={onNavigateToCreate}
          style={{
            background: '#ffffff',
            color: '#4338ca',
            border: 'none',
            padding: '14px 34px',
            borderRadius: '12px',
            fontSize: '1.05rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 15px rgba(0,0,0,0.15)'
          }}
        >
          Create Itinerary Free <ArrowRight size={18} style={{ verticalAlign: 'middle', marginLeft: '6px' }} />
        </button>
      </section>
    </div>
  );
}
