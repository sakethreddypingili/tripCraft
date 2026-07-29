import React from 'react';
import { Clock, MapPin, Lightbulb, ArrowUp, ArrowDown, Camera, Utensils, Landmark, Trees, Bus } from 'lucide-react';

const CATEGORY_ICONS = {
  sightseeing: Camera,
  food: Utensils,
  culture: Landmark,
  outdoors: Trees,
  transit: Bus
};

export default function StopCard({ stop, onMoveUp, onMoveDown, isFirst, isLast }) {
  const Icon = CATEGORY_ICONS[stop.category?.toLowerCase()] || Camera;

  return (
    <div
      className="glass-panel animate-fade-in"
      style={{
        padding: '18px 20px',
        position: 'relative',
        background: '#ffffff',
        borderLeft: '4px solid var(--accent-primary)',
        boxShadow: '0 2px 6px rgba(15, 23, 42, 0.04)',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px', flexWrap: 'wrap' }}>
        {/* Title & Category Header */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
            <span className={`badge-category badge-${stop.category?.toLowerCase() || 'sightseeing'}`}>
              <Icon size={12} /> {stop.category}
            </span>
            <span className="badge-time">
              <Clock size={13} /> {stop.timeOfDay} • {stop.duration}
            </span>
          </div>
          <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', margin: '4px 0 6px 0' }}>
            {stop.title}
          </h4>
        </div>

        {/* Reordering actions */}
        <div style={{ display: 'flex', gap: '4px' }}>
          {onMoveUp && (
            <button
              onClick={onMoveUp}
              disabled={isFirst}
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                color: isFirst ? '#cbd5e1' : '#64748b',
                borderRadius: '6px',
                padding: '4px 8px',
                cursor: isFirst ? 'not-allowed' : 'pointer'
              }}
              title="Move Up"
            >
              <ArrowUp size={14} />
            </button>
          )}
          {onMoveDown && (
            <button
              onClick={onMoveDown}
              disabled={isLast}
              style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                color: isLast ? '#cbd5e1' : '#64748b',
                borderRadius: '6px',
                padding: '4px 8px',
                cursor: isLast ? 'not-allowed' : 'pointer'
              }}
              title="Move Down"
            >
              <ArrowDown size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Location */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.825rem', color: '#0284c7', fontWeight: 600, marginBottom: '10px' }}>
        <MapPin size={14} /> {stop.location}
      </div>

      {/* Description */}
      <p style={{ fontSize: '0.9rem', color: '#334155', marginBottom: '12px', lineHeight: 1.55 }}>
        {stop.description}
      </p>

      {/* Practical Tips */}
      {stop.tips && (
        <div style={{
          background: '#fffbeb',
          border: '1px solid #fde68a',
          borderRadius: 'var(--radius-sm)',
          padding: '9px 13px',
          fontSize: '0.825rem',
          color: '#92400e',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '8px'
        }}>
          <Lightbulb size={16} style={{ flexShrink: 0, marginTop: '2px', color: '#d97706' }} />
          <div>
            <strong style={{ color: '#b45309' }}>Pro Tip:</strong> {stop.tips}
          </div>
        </div>
      )}
    </div>
  );
}
