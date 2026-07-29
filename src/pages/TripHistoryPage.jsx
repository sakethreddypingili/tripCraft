import React, { useEffect, useState } from 'react';
import { Search, Calendar, MapPin, Trash2, Star, ChevronLeft, ChevronRight, Compass, ArrowRight, Eye } from 'lucide-react';
import { fetchTrips, deleteTripFromDatabase, toggleFavoriteTripInDatabase } from '../services/supabaseClient';

export default function TripHistoryPage({ onSelectTrip, onNavigateToCreate }) {
  const [trips, setTrips] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const ITEMS_PER_PAGE = 6;

  const loadTrips = async (page = 1, query = '') => {
    setIsLoading(true);
    const data = await fetchTrips({ page, limit: ITEMS_PER_PAGE, search: query });
    setTrips(data.trips);
    setTotalPages(data.totalPages);
    setCurrentPage(data.currentPage);
    setTotalCount(data.totalCount);
    setIsLoading(false);
  };

  useEffect(() => {
    loadTrips(1, searchQuery);
  }, [searchQuery]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      loadTrips(newPage, searchQuery);
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this itinerary?')) {
      await deleteTripFromDatabase(id);
      loadTrips(currentPage, searchQuery);
    }
  };

  const handleToggleFavorite = async (e, id) => {
    e.stopPropagation();
    await toggleFavoriteTripInDatabase(id);
    loadTrips(currentPage, searchQuery);
  };

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '50px' }}>
      {/* Header & Search */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', margin: 0 }}>
            Trip History & Saved Itineraries
          </h1>
          <p style={{ fontSize: '0.9rem', color: '#64748b', margin: 0 }}>
            Showing {totalCount} saved trip itineraries
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {/* Search Box */}
          <div style={{ position: 'relative', width: '240px' }}>
            <Search size={16} color="#64748b" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
            <input
              type="text"
              placeholder="Search destination..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px 8px 36px',
                background: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: 'var(--radius-md)',
                color: '#0f172a',
                fontSize: '0.88rem',
                outline: 'none'
              }}
            />
          </div>

          <button
            onClick={onNavigateToCreate}
            className="btn btn-primary"
            style={{ padding: '8px 18px', fontSize: '0.88rem' }}
          >
            + Create Trip
          </button>
        </div>
      </div>

      {/* Grid of Saved Trips */}
      {isLoading ? (
        <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: '#64748b', background: '#ffffff' }}>
          <p>Loading itineraries from database...</p>
        </div>
      ) : trips.length > 0 ? (
        <>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '24px',
            marginBottom: '32px'
          }}>
            {trips.map((trip) => (
              <div
                key={trip.id}
                onClick={() => onSelectTrip(trip)}
                className="glass-panel"
                style={{
                  padding: '24px',
                  background: '#ffffff',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  position: 'relative'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '12px' }}>
                    <span style={{
                      background: '#e0f2fe',
                      color: '#0284c7',
                      padding: '4px 12px',
                      borderRadius: '9999px',
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <MapPin size={13} /> {trip.destination}
                    </span>

                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        onClick={(e) => handleToggleFavorite(e, trip.id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: trip.is_favorite ? '#f59e0b' : '#cbd5e1',
                          cursor: 'pointer',
                          padding: '4px'
                        }}
                        title={trip.is_favorite ? 'Favorited' : 'Add to Favorites'}
                      >
                        <Star size={18} fill={trip.is_favorite ? '#f59e0b' : 'none'} />
                      </button>

                      <button
                        onClick={(e) => handleDelete(e, trip.id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: '#ef4444',
                          cursor: 'pointer',
                          padding: '4px'
                        }}
                        title="Delete Trip"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0f172a', marginBottom: '8px', lineHeight: 1.35 }}>
                    {trip.tripTitle}
                  </h3>

                  <p style={{ fontSize: '0.88rem', color: '#64748b', lineHeight: 1.5, marginBottom: '16px', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {trip.summary}
                  </p>
                </div>

                <div style={{
                  paddingTop: '14px',
                  borderTop: '1px solid #e2e8f0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Calendar size={14} /> {trip.totalDays} Days • {trip.days?.length || 0} Days Planned
                  </span>

                  <span style={{ fontSize: '0.825rem', color: '#4f46e5', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Eye size={14} /> Open
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '16px',
              marginTop: '12px'
            }}>
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="btn btn-secondary"
                style={{
                  padding: '8px 16px',
                  fontSize: '0.85rem',
                  opacity: currentPage === 1 ? 0.5 : 1,
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer'
                }}
              >
                <ChevronLeft size={16} /> Previous
              </button>

              <span style={{ fontSize: '0.9rem', color: '#475569', fontWeight: 600 }}>
                Page {currentPage} of {totalPages}
              </span>

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="btn btn-secondary"
                style={{
                  padding: '8px 16px',
                  fontSize: '0.85rem',
                  opacity: currentPage === totalPages ? 0.5 : 1,
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer'
                }}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="glass-panel" style={{ padding: '60px', textAlign: 'center', background: '#ffffff' }}>
          <Compass size={40} color="#cbd5e1" style={{ marginBottom: '16px' }} />
          <h3 style={{ fontSize: '1.2rem', color: '#0f172a', fontWeight: 700, marginBottom: '8px' }}>
            No Itineraries Found
          </h3>
          <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '20px' }}>
            {searchQuery ? `No trips matched "${searchQuery}".` : 'You haven’t saved any trips yet.'}
          </p>
          <button onClick={onNavigateToCreate} className="btn btn-primary">
            Create New Trip Itinerary
          </button>
        </div>
      )}
    </div>
  );
}
