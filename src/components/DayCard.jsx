import React from 'react';
import StopCard from './StopCard';

export default function DayCard({ day, onReorderStops }) {
  const handleMoveUp = (index) => {
    if (index === 0) return;
    const newStops = [...day.stops];
    const temp = newStops[index];
    newStops[index] = newStops[index - 1];
    newStops[index - 1] = temp;
    onReorderStops(day.dayNumber, newStops);
  };

  const handleMoveDown = (index) => {
    if (index === day.stops.length - 1) return;
    const newStops = [...day.stops];
    const temp = newStops[index];
    newStops[index] = newStops[index + 1];
    newStops[index + 1] = temp;
    onReorderStops(day.dayNumber, newStops);
  };

  return (
    <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px', background: '#ffffff' }}>
      {/* Day Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingBottom: '16px',
        marginBottom: '20px',
        borderBottom: '1px solid #e2e8f0',
        flexWrap: 'wrap',
        gap: '12px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '1.05rem',
            boxShadow: '0 4px 12px rgba(79, 70, 229, 0.2)'
          }}>
            D{day.dayNumber}
          </div>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
              Day {day.dayNumber}: {day.theme}
            </h3>
            <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
              {day.stops.length} stops planned
            </span>
          </div>
        </div>
      </div>

      {/* Stops Timeline */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {day.stops.map((stop, idx) => (
          <StopCard
            key={stop.id || `stop-${idx}`}
            stop={stop}
            isFirst={idx === 0}
            isLast={idx === day.stops.length - 1}
            onMoveUp={() => handleMoveUp(idx)}
            onMoveDown={() => handleMoveDown(idx)}
          />
        ))}
      </div>
    </div>
  );
}
