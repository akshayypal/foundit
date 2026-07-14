import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useGeolocation } from '../hooks/useGeolocation';
import MapView from '../components/MapView';
import StatusBadge from '../components/StatusBadge';
import { formatDistance, timeAgo, CATEGORY_ICONS, CATEGORY_LABELS } from '../utils/helpers';
import { haversineDistance } from '../utils/distance';

export default function MapPage() {
  const navigate = useNavigate();
  const { posts } = useData();
  const { lat, lng } = useGeolocation();
  const [selectedPost, setSelectedPost] = useState(null);
  const [typeFilter, setTypeFilter] = useState('all');
  const [mapCenter, setMapCenter] = useState(null);
  
  // Set initial map center when lat/lng loads
  useMemo(() => {
    if (lat && lng && !mapCenter) {
      setMapCenter([lat, lng]);
    }
  }, [lat, lng, mapCenter]);

  const handleFindNearMe = () => {
    if (lat && lng) {
      setMapCenter([lat, lng, Date.now()]);
    }
  };

  const activePosts = useMemo(() => {
    let filtered = posts.filter(p => p.status === 'active' && p.location?.lat);
    if (typeFilter !== 'all') {
      filtered = filtered.filter(p => p.type === typeFilter);
    }
    return filtered;
  }, [posts, typeFilter]);

  const lostCount = posts.filter(p => p.status === 'active' && p.type === 'lost').length;
  const foundCount = posts.filter(p => p.status === 'active' && p.type === 'found').length;

  const handleMarkerClick = (post) => {
    setSelectedPost(post);
  };

  const distance = selectedPost?.location
    ? haversineDistance(lat, lng, selectedPost.location.lat, selectedPost.location.lng)
    : null;

  return (
    <div className="page" style={{ paddingBottom: 0, position: 'relative', overflow: 'hidden' }}>
      {/* Map Header (floating) */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        padding: 'var(--space-md) var(--space-lg)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-sm)',
        pointerEvents: 'none'
      }}>
        {/* Title bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pointerEvents: 'auto'
        }}>
          <h1 className="text-headline-lg" style={{
            background: 'rgba(246, 245, 255, 0.9)',
            backdropFilter: 'blur(12px)',
            padding: '0.5rem 1rem',
            borderRadius: 'var(--radius-full)',
            fontSize: 'var(--text-title-md)'
          }}>
            📍 Nearby Map
          </h1>

          <button
            className="btn btn-sm"
            onClick={() => navigate('/feed')}
            style={{
              background: 'rgba(246, 245, 255, 0.9)',
              backdropFilter: 'blur(12px)',
              color: 'var(--on-surface)'
            }}
          >
            <span className="material-symbols-rounded icon-sm">list</span>
            List
          </button>
        </div>

        {/* Filter chips */}
        <div style={{ display: 'flex', gap: 'var(--space-sm)', pointerEvents: 'auto' }}>
          <button
            className={`chip ${typeFilter === 'all' ? 'chip-active' : ''}`}
            onClick={() => setTypeFilter('all')}
            style={{
              background: typeFilter === 'all' ? undefined : 'rgba(246, 245, 255, 0.9)',
              backdropFilter: 'blur(12px)',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            All ({activePosts.length})
          </button>
          <button
            className={`chip ${typeFilter === 'lost' ? 'chip-active' : ''}`}
            onClick={() => setTypeFilter('lost')}
            style={{
              background: typeFilter === 'lost' ? 'var(--lost-bg)' : 'rgba(246, 245, 255, 0.9)',
              color: typeFilter === 'lost' ? 'var(--lost-color)' : undefined,
              backdropFilter: 'blur(12px)',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            🔴 Lost ({lostCount})
          </button>
          <button
            className={`chip ${typeFilter === 'found' ? 'chip-active' : ''}`}
            onClick={() => setTypeFilter('found')}
            style={{
              background: typeFilter === 'found' ? 'rgba(98,161,254,0.2)' : 'rgba(246, 245, 255, 0.9)',
              color: typeFilter === 'found' ? 'var(--found-color)' : undefined,
              backdropFilter: 'blur(12px)',
              boxShadow: 'var(--shadow-sm)'
            }}
          >
            🔵 Found ({foundCount})
          </button>
        </div>
      </div>

      {/* Full-screen Map */}
      <MapView
        posts={activePosts}
        center={mapCenter || [lat, lng]}
        zoom={14}
        onMarkerClick={handleMarkerClick}
        selectedId={selectedPost?.id}
        userLocation={{ lat, lng }}
        height="calc(100dvh - 5rem)"
        style={{ borderRadius: 0 }}
      />

      {/* Find Near Me Button */}
      <button
        onClick={handleFindNearMe}
        className="btn btn-primary"
        style={{
          position: 'absolute',
          bottom: selectedPost ? 180 : 24,
          right: 24,
          zIndex: 1000,
          borderRadius: '50%',
          width: 56,
          height: 56,
          padding: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 16px rgba(0, 91, 176, 0.4)',
          transition: 'bottom 0.3s cubic-bezier(0.22, 1, 0.36, 1)'
        }}
        aria-label="Find near me"
      >
        <span className="material-symbols-rounded">my_location</span>
      </button>

      {/* Selected Post Preview Sheet */}
      {selectedPost && (
        <div style={{
          position: 'absolute',
          bottom: 'env(safe-area-inset-bottom, 0px)',
          left: 0,
          right: 0,
          zIndex: 1001,
          padding: 'var(--space-md)',
          animation: 'slideUp 250ms ease forwards'
        }}>
          <div
            className="card card-elevated"
            style={{
              padding: 'var(--space-md)',
              display: 'flex',
              gap: 'var(--space-md)',
              cursor: 'pointer',
              position: 'relative',
              maxWidth: 500,
              margin: '0 auto'
            }}
            onClick={() => navigate(`/item/${selectedPost.id}`)}
          >
            {/* Close button */}
            <button
              onClick={(e) => { e.stopPropagation(); setSelectedPost(null); }}
              style={{
                position: 'absolute',
                top: 8,
                right: 8,
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: 'var(--surface-container)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                border: 'none'
              }}
            >
              <span className="material-symbols-rounded" style={{ fontSize: 18 }}>close</span>
            </button>

            {/* Photo */}
            {selectedPost.photos?.[0] && (
              <img
                src={selectedPost.photos[0]}
                alt=""
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 'var(--radius-sm)',
                  objectFit: 'cover',
                  flexShrink: 0
                }}
              />
            )}

            {/* Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="flex items-center gap-sm" style={{ marginBottom: 4 }}>
                <StatusBadge type={selectedPost.type} status={selectedPost.status} />
                <span className="chip" style={{ pointerEvents: 'none', padding: '2px 8px', fontSize: 'var(--text-label-sm)' }}>
                  <span className="material-symbols-rounded" style={{ fontSize: 14 }}>
                    {CATEGORY_ICONS[selectedPost.category]}
                  </span>
                  {CATEGORY_LABELS[selectedPost.category]}
                </span>
              </div>

              <p className="text-title-md truncate" style={{ marginBottom: 2 }}>
                {selectedPost.title}
              </p>

              <div className="flex items-center gap-sm text-label-md text-muted">
                <span className="material-symbols-rounded" style={{ fontSize: 14 }}>location_on</span>
                {selectedPost.location?.address || 'Unknown'}
                {distance !== null && (
                  <span className="text-primary" style={{ fontWeight: 600 }}>
                    · {formatDistance(distance)}
                  </span>
                )}
              </div>

              <p className="text-label-md text-muted" style={{ marginTop: 2 }}>
                {timeAgo(selectedPost.dateLostFound)} · by {selectedPost.displayName}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
