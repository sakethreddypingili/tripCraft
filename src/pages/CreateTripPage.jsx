import React, { useState } from 'react';
import { generateItinerary } from '../services/aiEngine';
import { saveTripToDatabase } from '../services/supabaseClient';
import ItineraryView from '../components/ItineraryView';
import { Sparkles, MapPin, Wand2, ArrowRight, CheckCircle, RefreshCw, Calendar, Edit3, Lightbulb } from 'lucide-react';

const SUGGESTED_DESTINATIONS = [
  { name: 'Tokyo, Japan', days: 4, prompt: '4 Days in Tokyo focusing on street food, historic shrines, pop culture, and teamLab' },
  { name: 'Paris, France', days: 3, prompt: '3 Days in Paris exploring Montmartre, Michelin bistros, Impressionist art, and Eiffel sunset' },
  { name: 'Rome, Italy', days: 3, prompt: '3 Days in Rome covering Colosseum, Vatican Museums, Trevi Fountain, and food tours' },
  { name: 'New York, USA', days: 4, prompt: '4 Days in New York with Broadway shows, Central Park walks, Chelsea Market, and skyline decks' }
];

const PREFERENCE_TAGS = ['Street Food', 'Historic Landmarks', 'Museums & Art', 'Scenic Parks', 'Nightlife', 'Hidden Gems', 'Relaxed Pace'];

export default function CreateTripPage({ onTripSaved, onNavigateToHistory, onOpenJsonModal }) {
  const [destination, setDestination] = useState('');
  const [totalDays, setTotalDays] = useState(4);
  const [isCustomDays, setIsCustomDays] = useState(false);
  const [customDaysInput, setCustomDaysInput] = useState(10);
  const [selectedTags, setSelectedTags] = useState(['Street Food', 'Historic Landmarks']);
  const [customPrompt, setCustomPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedItinerary, setGeneratedItinerary] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const activeDaysCount = isCustomDays ? Math.max(1, parseInt(customDaysInput) || 1) : totalDays;

  const toggleTag = (tag) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleApplyPreset = (preset) => {
    setDestination(preset.name);
    setTotalDays(preset.days);
    setIsCustomDays(false);
    setCustomPrompt(preset.prompt);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!destination.trim()) {
      setErrorMsg('Please enter a destination.');
      return;
    }

    setErrorMsg('');
    setIsLoading(true);

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
    const fullPrompt = `${activeDaysCount} Days in ${destination}. Preferences: ${selectedTags.join(', ')}. Details: ${customPrompt}`;

    try {
      const result = await generateItinerary({
        prompt: fullPrompt,
        destination,
        totalDays: activeDaysCount,
        apiKey
      });
      setGeneratedItinerary(result);

      await saveTripToDatabase(result);
      if (onTripSaved) onTripSaved(result);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to generate itinerary. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ paddingTop: '16px', paddingBottom: '60px' }}>
      {!generatedItinerary ? (
        <div style={{ maxWidth: '920px', margin: '0 auto' }}>
          {/* Hero Heading */}
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: '#e0e7ff',
              color: '#4338ca',
              padding: '6px 16px',
              borderRadius: '9999px',
              fontSize: '0.85rem',
              fontWeight: 700,
              marginBottom: '14px',
              boxShadow: '0 2px 8px rgba(79, 70, 229, 0.12)'
            }}>
              <Wand2 size={16} /> AI Travel Itinerary Generator
            </div>
            <h1 style={{ fontSize: '2.4rem', fontWeight: 800, color: '#0f172a', marginBottom: '10px', letterSpacing: '-0.025em', lineHeight: 1.2 }}>
              Where Are You Traveling Next?
            </h1>
            <p style={{ fontSize: '1rem', color: '#64748b', maxWidth: '650px', margin: '0 auto' }}>
              Describe your dream trip or pick a suggested destination below. Our AI engine will build a realistic visual route map in seconds.
            </p>
          </div>

          {/* Suggested Destinations Section */}
          <div style={{ marginBottom: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.88rem', fontWeight: 700, color: '#475569', marginBottom: '12px' }}>
              <Lightbulb size={16} color="#d97706" /> Suggested Destinations (Click to auto-fill)
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '12px'
            }}>
              {SUGGESTED_DESTINATIONS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  style={{
                    background: destination === preset.name ? '#e0e7ff' : '#ffffff',
                    border: destination === preset.name ? '2px solid #4338ca' : '1px solid #e2e8f0',
                    borderRadius: '14px',
                    padding: '14px 16px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    boxShadow: destination === preset.name ? '0 4px 14px rgba(79, 70, 229, 0.15)' : '0 2px 6px rgba(15, 23, 42, 0.03)',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: destination === preset.name ? '#4338ca' : '#64748b', display: 'block', marginBottom: '2px' }}>
                    {preset.days} Days • Preset
                  </span>
                  <span style={{ fontSize: '0.95rem', fontWeight: 800, color: destination === preset.name ? '#4338ca' : '#0f172a' }}>
                    {preset.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Main Generator Form Card */}
          <div className="glass-panel" style={{
            padding: '28px',
            background: '#ffffff',
            borderRadius: '20px',
            border: '1px solid #e2e8f0',
            boxShadow: '0 15px 40px -10px rgba(15, 23, 42, 0.08)'
          }}>
            <form onSubmit={handleGenerate}>
              {errorMsg && (
                <div style={{
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  color: '#dc2626',
                  borderRadius: '12px',
                  padding: '12px 16px',
                  fontSize: '0.88rem',
                  marginBottom: '20px'
                }}>
                  ⚠️ {errorMsg}
                </div>
              )}

              {/* Destination & Duration Inputs Row */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                gap: '20px',
                marginBottom: '20px'
              }}>
                {/* Destination Input */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
                    Destination City or Region *
                  </label>
                  <div style={{ position: 'relative' }}>
                    <MapPin size={18} color="#64748b" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Tokyo, Paris, Kyoto, Kyoto & Osaka"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '12px 14px 12px 42px',
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        borderRadius: '12px',
                        color: '#0f172a',
                        fontSize: '0.95rem',
                        outline: 'none'
                      }}
                    />
                  </div>
                </div>

                {/* Duration Picker with Custom Days Option */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <label style={{ fontSize: '0.88rem', fontWeight: 700, color: '#334155' }}>
                      Trip Duration ({activeDaysCount} {activeDaysCount === 1 ? 'Day' : 'Days'})
                    </label>
                    <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
                      Selected: <strong>{activeDaysCount} Days</strong>
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => { setTotalDays(num); setIsCustomDays(false); }}
                        style={{
                          flex: '1 1 36px',
                          padding: '10px 0',
                          borderRadius: '10px',
                          fontSize: '0.88rem',
                          fontWeight: !isCustomDays && totalDays === num ? 800 : 600,
                          border: 'none',
                          background: !isCustomDays && totalDays === num ? '#4f46e5' : '#f1f5f9',
                          color: !isCustomDays && totalDays === num ? '#ffffff' : '#475569',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {num}d
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => setIsCustomDays(true)}
                      style={{
                        padding: '10px 14px',
                        borderRadius: '10px',
                        fontSize: '0.88rem',
                        fontWeight: isCustomDays ? 800 : 600,
                        border: 'none',
                        background: isCustomDays ? '#4f46e5' : '#e0e7ff',
                        color: isCustomDays ? '#ffffff' : '#4338ca',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <Edit3 size={14} /> Custom
                    </button>
                  </div>

                  {/* Custom Days Input Field */}
                  {isCustomDays && (
                    <div className="animate-fade-in" style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Calendar size={18} color="#4f46e5" />
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={customDaysInput}
                        onChange={(e) => setCustomDaysInput(e.target.value)}
                        placeholder="Enter custom days (e.g. 10, 14, 21)"
                        style={{
                          flex: 1,
                          padding: '10px 14px',
                          background: '#f8fafc',
                          border: '2px solid #818cf8',
                          borderRadius: '10px',
                          color: '#0f172a',
                          fontSize: '0.925rem',
                          fontWeight: 700,
                          outline: 'none'
                        }}
                      />
                      <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Days</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Preference Tags */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, color: '#334155', marginBottom: '10px' }}>
                  Trip Style & Highlights
                </label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {PREFERENCE_TAGS.map((tag) => {
                    const selected = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        style={{
                          padding: '7px 14px',
                          borderRadius: '9999px',
                          fontSize: '0.825rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          background: selected ? '#e0e7ff' : '#f1f5f9',
                          color: selected ? '#4338ca' : '#475569',
                          border: `1px solid ${selected ? '#c7d2fe' : '#e2e8f0'}`,
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {selected ? '✓ ' : '+ '}{tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Prompt Notes */}
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, color: '#334155', marginBottom: '8px' }}>
                  Custom Travel Notes or Specific Places (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Include morning street food markets, avoid long queues, ensure scenic sunset spots for early evening..."
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    background: '#f8fafc',
                    border: '1px solid #cbd5e1',
                    borderRadius: '12px',
                    color: '#0f172a',
                    fontSize: '0.925rem',
                    outline: 'none',
                    resize: 'vertical'
                  }}
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="btn btn-primary"
                style={{
                  width: '100%',
                  padding: '16px',
                  fontSize: '1.05rem',
                  borderRadius: '14px',
                  boxShadow: '0 4px 15px rgba(79, 70, 229, 0.3)',
                  opacity: isLoading ? 0.8 : 1
                }}
              >
                {isLoading ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                    <RefreshCw size={18} className="animate-spin" /> Crafting Your {activeDaysCount}-Day Route Map...
                  </span>
                ) : (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center' }}>
                    <Sparkles size={18} /> Generate AI Route Map ({activeDaysCount} Days) <ArrowRight size={18} />
                  </span>
                )}
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* Generated Itinerary Route Map View */
        <div>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <button
              onClick={() => setGeneratedItinerary(null)}
              className="btn btn-secondary"
              style={{ padding: '8px 16px', fontSize: '0.85rem' }}
            >
              ← Create Another Trip
            </button>

            <span style={{ fontSize: '0.85rem', color: '#10b981', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle size={16} /> Saved to Database
            </span>
          </div>

          <ItineraryView
            itinerary={generatedItinerary}
            onBackToHistory={onNavigateToHistory}
            onOpenJsonModal={onOpenJsonModal}
            onUpdateItinerary={(updated) => setGeneratedItinerary(updated)}
          />
        </div>
      )}
    </div>
  );
}
