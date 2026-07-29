import React, { useState } from 'react';
import { Flag, CheckCircle2, Clock, MapPin, Lightbulb, Camera, Utensils, Landmark, Trees, Bus, Sparkles, Navigation, RefreshCw, Edit2, X } from 'lucide-react';
import { refineDayWithAI } from '../services/aiEngine';

const CATEGORY_ICONS = {
  sightseeing: Camera,
  food: Utensils,
  culture: Landmark,
  outdoors: Trees,
  transit: Bus
};

const CATEGORY_COLORS = {
  sightseeing: { bg: '#e0f2fe', text: '#0284c7', ring: '#0284c7', border: '#bae6fd' },
  food: { bg: '#fef3c7', text: '#d97706', ring: '#f59e0b', border: '#fde68a' },
  culture: { bg: '#f3e8ff', text: '#9333ea', ring: '#9333ea', border: '#e9d5ff' },
  outdoors: { bg: '#dcfce7', text: '#15803d', ring: '#10b981', border: '#bbf7d0' },
  transit: { bg: '#f1f5f9', text: '#475569', ring: '#64748b', border: '#e2e8f0' }
};

export default function JourneyMapView({ day, itinerary, onUpdateItinerary }) {
  const [activeStopId, setActiveStopId] = useState(day.stops[0]?.id || null);
  const [showAiBox, setShowAiBox] = useState(false);
  const [aiInstruction, setAiInstruction] = useState('');
  const [isRefining, setIsRefining] = useState(false);

  const handleRefineDay = async (e) => {
    e.preventDefault();
    if (!aiInstruction.trim() || !itinerary || !onUpdateItinerary) return;

    setIsRefining(true);
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';

    try {
      const updatedItinerary = await refineDayWithAI({
        itinerary,
        dayNumber: day.dayNumber,
        instruction: aiInstruction,
        apiKey
      });

      onUpdateItinerary(updatedItinerary);
      setShowAiBox(false);
      setAiInstruction('');
    } catch (err) {
      console.error('Failed to refine day:', err);
    } finally {
      setIsRefining(false);
    }
  };

  return (
    <div className="glass-panel animate-fade-in" style={{ padding: '32px 24px', background: '#ffffff', marginBottom: '32px', overflow: 'hidden' }}>
      {/* Day Roadmap Header */}
      <div style={{
        textAlign: 'center',
        marginBottom: '32px',
        paddingBottom: '20px',
        borderBottom: '1px dashed #cbd5e1',
        position: 'relative'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)',
            color: '#ffffff',
            padding: '6px 18px',
            borderRadius: '9999px',
            fontSize: '0.85rem',
            fontWeight: 700,
            boxShadow: '0 4px 12px rgba(79, 70, 229, 0.2)'
          }}>
            <Navigation size={16} /> Day {day.dayNumber} Visual Route Map
          </span>

          {/* AI Day Refine Trigger Button */}
          {itinerary && onUpdateItinerary && (
            <button
              onClick={() => setShowAiBox(!showAiBox)}
              className="btn btn-secondary"
              style={{
                padding: '6px 14px',
                fontSize: '0.8rem',
                borderRadius: '9999px',
                color: '#4338ca',
                background: '#e0e7ff',
                border: '1px solid #c7d2fe'
              }}
            >
              <Sparkles size={14} color="#4338ca" /> Edit Day {day.dayNumber} with AI
            </button>
          )}
        </div>

        <h3 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0f172a', margin: 0, marginBottom: '4px' }}>
          {day.theme}
        </h3>
        <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 500 }}>
          {day.stops.length} Checkpoint Destinations Along the Trail
        </span>

        {/* AI Day Refine Prompt Box */}
        {showAiBox && (
          <form
            onSubmit={handleRefineDay}
            className="animate-fade-in"
            style={{
              maxWidth: '560px',
              margin: '20px auto 0 auto',
              background: '#f8fafc',
              border: '1px solid #c7d2fe',
              borderRadius: '16px',
              padding: '16px',
              textAlign: 'left'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4338ca', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={16} /> AI Assistant: Refine Day {day.dayNumber}
              </span>
              <button type="button" onClick={() => setShowAiBox(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                required
                placeholder="e.g. Add street food stalls in afternoon, swap evening for jazz club..."
                value={aiInstruction}
                onChange={(e) => setAiInstruction(e.target.value)}
                style={{
                  flex: 1,
                  padding: '10px 14px',
                  background: '#ffffff',
                  border: '1px solid #cbd5e1',
                  borderRadius: '10px',
                  fontSize: '0.875rem',
                  outline: 'none'
                }}
              />
              <button
                type="submit"
                disabled={isRefining}
                className="btn btn-primary"
                style={{ padding: '10px 16px', fontSize: '0.85rem', whiteSpace: 'nowrap' }}
              >
                {isRefining ? <RefreshCw size={16} className="animate-spin" /> : 'Apply AI Edit'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Main Roadmap Path Container */}
      <div style={{ position: 'relative', maxWidth: '850px', margin: '0 auto', padding: '20px 0' }}>
        
        {/* Central Connecting Dotted Trail Line */}
        <div style={{
          position: 'absolute',
          left: '50%',
          top: '40px',
          bottom: '40px',
          width: '4px',
          transform: 'translateX(-50%)',
          background: 'repeating-linear-gradient(to bottom, #818cf8 0, #818cf8 10px, transparent 10px, transparent 18px)',
          zIndex: 1
        }} />

        {/* Start Flag Node */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: '40px',
          position: 'relative',
          zIndex: 10
        }}>
          <div style={{
            background: '#dcfce7',
            border: '2px solid #10b981',
            color: '#15803d',
            padding: '8px 20px',
            borderRadius: '9999px',
            fontSize: '0.85rem',
            fontWeight: 800,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)'
          }}>
            <Flag size={18} /> START JOURNEY • MORNING
          </div>
        </div>

        {/* Dynamic Stops Trail */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '48px', position: 'relative', zIndex: 5 }}>
          {day.stops.map((stop, idx) => {
            const isEven = idx % 2 === 0;
            const cat = stop.category?.toLowerCase() || 'sightseeing';
            const colors = CATEGORY_COLORS[cat] || CATEGORY_COLORS.sightseeing;
            const Icon = CATEGORY_ICONS[cat] || Camera;
            const isActive = activeStopId === stop.id;

            return (
              <div
                key={stop.id || idx}
                onClick={() => setActiveStopId(stop.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexDirection: isEven ? 'row' : 'row-reverse',
                  width: '100%',
                  position: 'relative',
                  cursor: 'pointer'
                }}
              >
                {/* Branch Card (Left or Right) */}
                <div style={{
                  width: '44%',
                  padding: '20px',
                  background: isActive ? '#ffffff' : '#f8fafc',
                  border: `2px solid ${isActive ? '#4f46e5' : colors.border}`,
                  borderRadius: '16px',
                  boxShadow: isActive ? '0 12px 30px rgba(79, 70, 229, 0.15)' : '0 4px 12px rgba(15, 23, 42, 0.03)',
                  transition: 'all 0.25s ease',
                  position: 'relative'
                }}>
                  {/* Arrow Pointer to Node */}
                  <div style={{
                    position: 'absolute',
                    top: '50%',
                    [isEven ? 'right' : 'left']: '-10px',
                    transform: 'translateY(-50%) rotate(45deg)',
                    width: '16px',
                    height: '16px',
                    background: isActive ? '#ffffff' : '#f8fafc',
                    borderRight: isEven ? `2px solid ${isActive ? '#4f46e5' : colors.border}` : 'none',
                    borderTop: isEven ? `2px solid ${isActive ? '#4f46e5' : colors.border}` : 'none',
                    borderLeft: !isEven ? `2px solid ${isActive ? '#4f46e5' : colors.border}` : 'none',
                    borderBottom: !isEven ? `2px solid ${isActive ? '#4f46e5' : colors.border}` : 'none'
                  }} />

                  {/* Stop Category & Time */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                    <span style={{
                      background: colors.bg,
                      color: colors.text,
                      padding: '3px 10px',
                      borderRadius: '9999px',
                      fontSize: '0.725rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <Icon size={12} /> {stop.category}
                    </span>

                    <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Clock size={12} /> {stop.timeOfDay}
                    </span>
                  </div>

                  {/* Stop Title */}
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', marginBottom: '6px', lineHeight: 1.3 }}>
                    {stop.title}
                  </h4>

                  {/* Location & Duration Badges */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#0284c7', fontWeight: 600, marginBottom: '10px', flexWrap: 'wrap' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <MapPin size={13} /> {stop.location}
                    </span>
                    <span style={{ background: '#f1f5f9', color: '#475569', padding: '2px 8px', borderRadius: '6px', fontSize: '0.75rem' }}>
                      ⏱️ {stop.duration}
                    </span>
                  </div>

                  {/* Description */}
                  <p style={{ fontSize: '0.85rem', color: '#334155', lineHeight: 1.5, marginBottom: stop.tips ? '10px' : 0 }}>
                    {stop.description}
                  </p>

                  {/* Pro Tip */}
                  {stop.tips && (
                    <div style={{
                      background: '#fffbeb',
                      border: '1px solid #fde68a',
                      borderRadius: '8px',
                      padding: '8px 10px',
                      fontSize: '0.78rem',
                      color: '#92400e',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '6px'
                    }}>
                      <Lightbulb size={14} style={{ flexShrink: 0, marginTop: '2px', color: '#d97706' }} />
                      <div>
                        <strong style={{ color: '#b45309' }}>Tip:</strong> {stop.tips}
                      </div>
                    </div>
                  )}
                </div>

                {/* Center Node Ring Checkpoint */}
                <div style={{
                  width: '12%',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  zIndex: 10
                }}>
                  <div style={{
                    width: '46px',
                    height: '46px',
                    borderRadius: '50%',
                    background: '#ffffff',
                    border: `4px solid ${colors.ring}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '0.9rem',
                    color: colors.text,
                    boxShadow: isActive ? `0 0 20px ${colors.ring}` : '0 4px 10px rgba(0,0,0,0.1)',
                    transition: 'all 0.25s ease',
                    transform: isActive ? 'scale(1.15)' : 'scale(1)'
                  }}>
                    {idx + 1}
                  </div>
                </div>

                {/* Empty Spacer side */}
                <div style={{ width: '44%' }} />
              </div>
            );
          })}
        </div>

        {/* End Node Checkpoint */}
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          marginTop: '48px',
          position: 'relative',
          zIndex: 10
        }}>
          <div style={{
            background: '#e0f2fe',
            border: '2px solid #0284c7',
            color: '#0369a1',
            padding: '8px 20px',
            borderRadius: '9999px',
            fontSize: '0.85rem',
            fontWeight: 800,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '0 4px 12px rgba(2, 132, 199, 0.2)'
          }}>
            <CheckCircle2 size={18} /> DAY {day.dayNumber} ROUTE COMPLETE
          </div>
        </div>
      </div>
    </div>
  );
}
