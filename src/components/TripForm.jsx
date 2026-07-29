import React, { useState } from 'react';
import { Sparkles, Calendar, MapPin, Zap } from 'lucide-react';

const QUICK_CHIPS = [
  "🍜 Local Street Food",
  "🏛️ Historical Landmarks",
  "🌲 Nature & Outdoor Walks",
  "🎨 Museums & Art",
  "🌃 Nightlife & Izakayas",
  "🛍️ Vintage Shopping"
];

export default function TripForm({ onSubmit, isLoading }) {
  const [destination, setDestination] = useState('');
  const [days, setDays] = useState(3);
  const [prompt, setPrompt] = useState('');
  const [selectedChips, setSelectedChips] = useState([]);

  const toggleChip = (chip) => {
    if (selectedChips.includes(chip)) {
      setSelectedChips(selectedChips.filter(c => c !== chip));
    } else {
      setSelectedChips([...selectedChips, chip]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalPrompt = [
      prompt,
      selectedChips.length > 0 ? `Preferences: ${selectedChips.join(', ')}` : ''
    ].filter(Boolean).join('. ');

    onSubmit({
      destination: destination.trim() || 'Tokyo',
      totalDays: Number(days),
      prompt: finalPrompt || `${days} days trip to ${destination || 'Tokyo'}`
    });
  };

  return (
    <div className="glass-panel" style={{ padding: '28px', marginBottom: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
        <div style={{
          width: '34px',
          height: '34px',
          borderRadius: '10px',
          background: '#e0e7ff',
          color: '#4338ca',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <Sparkles size={18} />
        </div>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
            Plan Your Next Trip
          </h2>
          <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0 }}>
            Enter a destination or custom prompt to generate a realistic itinerary
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '18px' }}>
          {/* Destination */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
              Destination / City
            </label>
            <div style={{ position: 'relative' }}>
              <MapPin size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="text"
                placeholder="e.g. Kyoto, Rome, New York, Bali"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 36px',
                  background: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: 'var(--radius-md)',
                  color: '#0f172a',
                  fontSize: '0.95rem',
                  outline: 'none',
                  transition: 'border-color 0.2s'
                }}
              />
            </div>
          </div>

          {/* Days */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
              Duration ({days} {days === 1 ? 'Day' : 'Days'})
            </label>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Calendar size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                type="range"
                min="1"
                max="7"
                value={days}
                onChange={(e) => setDays(e.target.value)}
                style={{
                  width: '100%',
                  accentColor: '#4f46e5',
                  cursor: 'pointer',
                  marginLeft: '36px'
                }}
              />
              <span style={{
                background: '#e0e7ff',
                color: '#4338ca',
                padding: '4px 10px',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 700,
                minWidth: '40px',
                textAlign: 'center'
              }}>
                {days}d
              </span>
            </div>
          </div>
        </div>

        {/* Detailed Prompt / Preferences */}
        <div>
          <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
            Custom Travel Preferences & Vibe (Optional)
          </label>
          <textarea
            placeholder="e.g. Focus on historic temples, street food markets, and late-night jazz bars..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={2}
            style={{
              width: '100%',
              padding: '10px 14px',
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              borderRadius: 'var(--radius-md)',
              color: '#0f172a',
              fontSize: '0.9rem',
              outline: 'none',
              resize: 'vertical'
            }}
          />
        </div>

        {/* Quick Preference Chips */}
        <div>
          <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block', marginBottom: '8px', fontWeight: 500 }}>
            Quick Interest Filters:
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {QUICK_CHIPS.map((chip) => {
              const active = selectedChips.includes(chip);
              return (
                <button
                  type="button"
                  key={chip}
                  onClick={() => toggleChip(chip)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: active ? '#e0e7ff' : '#f1f5f9',
                    color: active ? '#4338ca' : '#475569',
                    border: `1px solid ${active ? '#a5b4fc' : '#e2e8f0'}`,
                    transition: 'all 0.15s ease'
                  }}
                >
                  {chip}
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary"
            style={{
              padding: '12px 28px',
              opacity: isLoading ? 0.7 : 1,
              cursor: isLoading ? 'not-allowed' : 'pointer'
            }}
          >
            {isLoading ? (
              <>
                <Zap size={18} className="pulse-glow" /> Generating Itinerary...
              </>
            ) : (
              <>
                <Sparkles size={18} /> Generate Itinerary
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
