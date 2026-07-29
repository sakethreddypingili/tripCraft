import React, { useState } from 'react';
import JourneyMapView from './JourneyMapView';
import { Filter, Search, MapPin, Calendar, Download, ArrowLeft, Sparkles, RefreshCw, X, Code, FileJson } from 'lucide-react';
import { refineWholeItineraryWithAI } from '../services/aiEngine';

export default function ItineraryView({ itinerary, onUpdateItinerary, onBackToHistory, onOpenJsonModal }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showWholeAiBox, setShowWholeAiBox] = useState(false);
  const [wholeAiInstruction, setWholeAiInstruction] = useState('');
  const [isRefiningWhole, setIsRefiningWhole] = useState(false);

  if (!itinerary) return null;

  const handleRefineWhole = async (e) => {
    e.preventDefault();
    if (!wholeAiInstruction.trim()) return;

    setIsRefiningWhole(true);
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';

    try {
      const updated = await refineWholeItineraryWithAI({
        itinerary,
        instruction: wholeAiInstruction,
        apiKey
      });

      onUpdateItinerary(updated);
      setShowWholeAiBox(false);
      setWholeAiInstruction('');
    } catch (err) {
      console.error('Failed to refine whole itinerary:', err);
    } finally {
      setIsRefiningWhole(false);
    }
  };

  const downloadJsonFile = () => {
    const jsonString = JSON.stringify(itinerary, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${itinerary.destination.toLowerCase().replace(/\s+/g, '-')}-itinerary.json`;
    link.click();
  };

  const exportAsText = () => {
    let text = `${itinerary.tripTitle}\nDestination: ${itinerary.destination}\nSummary: ${itinerary.summary}\n\n`;
    itinerary.days.forEach(d => {
      text += `=== DAY ${d.dayNumber}: ${d.theme} ===\n`;
      d.stops.forEach(s => {
        text += `- [${s.timeOfDay} | ${s.duration}] ${s.title} (${s.category})\n  Location: ${s.location}\n  ${s.description}\n  Tip: ${s.tips}\n\n`;
      });
    });

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${itinerary.destination.toLowerCase().replace(/\s+/g, '-')}-itinerary.txt`;
    link.click();
  };

  // Filter stops if category or search query selected
  const filteredDays = itinerary.days.map(d => {
    let stops = d.stops;
    if (selectedCategory !== 'all') {
      stops = stops.filter(s => s.category?.toLowerCase() === selectedCategory);
    }
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      stops = stops.filter(s => 
        s.title?.toLowerCase().includes(query) ||
        s.description?.toLowerCase().includes(query) ||
        s.location?.toLowerCase().includes(query)
      );
    }
    return { ...d, stops };
  }).filter(d => d.stops.length > 0);

  // Compute category statistics
  const categoryCounts = {};
  let totalStopsCount = 0;
  itinerary.days.forEach(d => {
    d.stops.forEach(s => {
      totalStopsCount++;
      const cat = s.category?.toLowerCase() || 'sightseeing';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });
  });

  const categories = ['all', 'sightseeing', 'food', 'culture', 'outdoors', 'transit'];

  return (
    <div className="animate-fade-in pb-12">
      {/* Top Header Card */}
      <div className="glass-panel" style={{
        padding: '32px',
        marginBottom: '24px',
        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
        border: '1px solid #cbd5e1',
        borderRadius: '20px',
        boxShadow: '0 10px 30px -5px rgba(15, 23, 42, 0.06)'
      }}>
        {/* Navigation & AI Refine Actions Top Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          {onBackToHistory ? (
            <button
              onClick={onBackToHistory}
              className="btn btn-secondary"
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
            >
              <ArrowLeft size={16} /> Back to Trip History
            </button>
          ) : <div />}

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setShowWholeAiBox(!showWholeAiBox)}
              className="btn btn-primary"
              style={{ padding: '8px 18px', fontSize: '0.85rem', background: 'linear-gradient(135deg, #4f46e5 0%, #0284c7 100%)' }}
            >
              <Sparkles size={16} /> Refine Whole Trip with AI
            </button>

            {onOpenJsonModal && (
              <button
                onClick={onOpenJsonModal}
                className="btn btn-secondary"
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                title="View Schema JSON Payload"
              >
                <Code size={16} /> View Schema JSON
              </button>
            )}

            <button
              onClick={downloadJsonFile}
              className="btn btn-secondary"
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
              title="Download JSON Payload"
            >
              <FileJson size={16} /> Download JSON
            </button>

            <button
              onClick={exportAsText}
              className="btn btn-secondary"
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
            >
              <Download size={16} /> Export Summary
            </button>
          </div>
        </div>

        {/* AI Whole Trip Refine Box */}
        {showWholeAiBox && (
          <form
            onSubmit={handleRefineWhole}
            className="animate-fade-in"
            style={{
              background: '#f0f9ff',
              border: '1px solid #bae6fd',
              borderRadius: '16px',
              padding: '20px',
              marginBottom: '20px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0369a1', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={18} color="#0284c7" /> AI Assistant: Refine Entire Itinerary
              </span>
              <button type="button" onClick={() => setShowWholeAiBox(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                required
                placeholder="e.g. Make the entire trip more budget friendly, add scenic photography spots, focus on vegetarian street food..."
                value={wholeAiInstruction}
                onChange={(e) => setWholeAiInstruction(e.target.value)}
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  background: '#ffffff',
                  border: '1px solid #cbd5e1',
                  borderRadius: '12px',
                  fontSize: '0.9rem',
                  outline: 'none'
                }}
              />
              <button
                type="submit"
                disabled={isRefiningWhole}
                className="btn btn-primary"
                style={{ padding: '12px 20px', fontSize: '0.9rem', whiteSpace: 'nowrap' }}
              >
                {isRefiningWhole ? <RefreshCw size={18} className="animate-spin" /> : 'Apply AI Refinement'}
              </button>
            </div>
          </form>
        )}

        {/* Badges Row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
          <span style={{
            background: '#e0f2fe',
            color: '#0284c7',
            padding: '5px 14px',
            borderRadius: '9999px',
            fontSize: '0.825rem',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            border: '1px solid #bae6fd'
          }}>
            <MapPin size={14} /> {itinerary.destination}
          </span>
          <span style={{
            background: '#e0e7ff',
            color: '#4338ca',
            padding: '5px 14px',
            borderRadius: '9999px',
            fontSize: '0.825rem',
            fontWeight: 700,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            border: '1px solid #c7d2fe'
          }}>
            <Calendar size={14} /> {itinerary.totalDays} Days Planned
          </span>
          <span style={{
            background: '#dcfce7',
            color: '#15803d',
            padding: '5px 14px',
            borderRadius: '9999px',
            fontSize: '0.825rem',
            fontWeight: 700,
            border: '1px solid #bbf7d0'
          }}>
            {totalStopsCount} Total Destinations
          </span>
        </div>

        {/* Title & Summary */}
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '10px', lineHeight: 1.25 }}>
          {itinerary.tripTitle}
        </h1>
        <p style={{ fontSize: '1.05rem', color: '#475569', maxWidth: '850px', lineHeight: 1.6, margin: 0 }}>
          {itinerary.summary}
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel" style={{
        padding: '16px 20px',
        marginBottom: '28px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
        background: '#ffffff',
        borderRadius: '16px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 4px 15px rgba(15, 23, 42, 0.03)'
      }}>
        {/* Category Filter Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600, marginRight: '4px' }}>
            <Filter size={14} /> Filter Route:
          </span>
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            const count = cat === 'all' ? totalStopsCount : (categoryCounts[cat] || 0);
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '9999px',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textTransform: 'capitalize',
                  background: active ? '#4f46e5' : '#f1f5f9',
                  color: active ? '#ffffff' : '#475569',
                  border: `1px solid ${active ? '#4338ca' : '#e2e8f0'}`,
                  transition: 'all 0.15s ease'
                }}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        {/* Search Bar Input */}
        <div style={{ position: 'relative', minWidth: '220px' }}>
          <Search size={14} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search stops on map..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px 8px 34px',
              background: '#f8fafc',
              border: '1px solid #cbd5e1',
              borderRadius: '10px',
              color: '#0f172a',
              fontSize: '0.85rem',
              outline: 'none'
            }}
          />
        </div>
      </div>

      {/* Render Days with AI Day Editing */}
      {filteredDays.length > 0 ? (
        filteredDays.map((day) => (
          <JourneyMapView
            key={day.dayNumber}
            day={day}
            itinerary={itinerary}
            onUpdateItinerary={onUpdateItinerary}
          />
        ))
      ) : (
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: '#64748b', background: '#ffffff' }}>
          <p>No stops matched your selected filter or search term.</p>
        </div>
      )}
    </div>
  );
}
