import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useGeolocation } from '../hooks/useGeolocation';
import MapView from '../components/MapView';
import StatusBadge from '../components/StatusBadge';
import { timeAgo, formatDistance } from '../utils/helpers';
import { haversineDistance } from '../utils/distance';

export default function MapPage() {
  const { posts } = useData();
  const { lat, lng } = useGeolocation();
  const navigate = useNavigate();
  const [selectedPost, setSelectedPost] = useState(null);
  const [typeFilter, setTypeFilter] = useState('all');

  const activePosts = posts.filter(p => {
    if (p.status !== 'active') return false;
    if (typeFilter !== 'all' && p.type !== typeFilter) return false;
    return true;
  });

  const distance = selectedPost?.location
    ? haversineDistance(lat, lng, selectedPost.location.lat, selectedPost.location.lng)
    : null;

  return (
    <div className="page" style={{ paddingBottom: '5rem' }}>
      {/* Header */}
      <div className="page-header">
        <h1 className="text-headline-lg">Nearby Map</h1>
        <div className="flex gap-sm">
          {['all', 'lost', 'found'].map(t => (
            <button
              key={t}
              className={`chip ${typeFilter === t ? 'chip-active' : ''}`}
              onClick={() => setTypeFilter(t)}
              style={{ padding: '0.375rem 0.75rem', fontSize: 'var(--text-label-md)' }}
            >
              {t === 'all' ? 'All' : t === 'lost' ? 'Lost' : 'Found'}
            </button>
          ))}
        </div>
      </div>

      {/* Map */}
      <div style={{ flex: 1, padding: '0 var(--space-lg)', position: 'relative' }}>
        <MapView
          posts={activePosts}
          userLocation={{ lat, lng }}
          height="calc(100vh - 14rem)"
          onMarkerClick={(post) => setSelectedPost(post)}
        />

        {/* Post count overlay */}
        <div className="glass" style={{
          position: 'absolute',
          bottom: 'var(--space-lg)',
          left: '50%',
          transform: 'translateX(-50%)',
          padding: '8px 16px',
          borderRadius: 'var(--radius-full)',
          fontSize: 'var(--text-label-lg)',
          color: 'var(--on-surface-variant)',
          fontWeight: 'var(--font-label)',
          boxShadow: 'var(--shadow-sm)',
          zIndex: 25
        }}>
          {activePosts.length} item{activePosts.length !== 1 ? 's' : ''} nearby
        </div>
      </div>

      {/* Selected Post Preview */}
      {selectedPost && (
        <div className="modal-overlay" onClick={() => setSelectedPost(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()} style={{ maxHeight: '40vh' }}>
            <div className="modal-handle" />
            <div
              className="card card-interactive"
              onClick={() => navigate(`/item/${selectedPost.id}`)}
              style={{ display: 'flex', gap: 'var(--space-md)' }}
            >
              {selectedPost.photos?.[0] && (
                <img
                  src={selectedPost.photos[0]}
                  alt={selectedPost.title}
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 'var(--radius-sm)',
                    objectFit: 'cover',
                    flexShrink: 0
                  }}
                />
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="flex items-center gap-sm" style={{ marginBottom: 'var(--space-xs)' }}>
                  <StatusBadge type={selectedPost.type} status={selectedPost.status} />
                </div>
                <h3 className="text-title-md truncate">{selectedPost.title}</h3>
                <div className="flex items-center justify-between" style={{ marginTop: 'var(--space-sm)' }}>
                  <span className="text-label-md text-muted flex items-center gap-xs">
                    <span className="material-symbols-rounded icon-sm">location_on</span>
                    {distance !== null ? formatDistance(distance) : selectedPost.location?.address}
                  </span>
                  <span className="text-label-md text-muted">{timeAgo(selectedPost.createdAt)}</span>
                </div>
              </div>
            </div>
            <button
              className="btn btn-primary btn-block"
              onClick={() => navigate(`/item/${selectedPost.id}`)}
              style={{ marginTop: 'var(--space-md)' }}
            >
              View Details
              <span className="material-symbols-rounded">arrow_forward</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
