import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useGeolocation } from '../hooks/useGeolocation';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import FilterChips from '../components/FilterChips';
import { sortByDistance, filterByRadius } from '../utils/distance';

export default function FeedPage() {
  const navigate = useNavigate();
  const { posts, toast, setToast } = useData();
  const { user } = useAuth();
  const { lat, lng } = useGeolocation();
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const radius = user?.feedRadius || 5000;

  const filteredPosts = useMemo(() => {
    let result = posts.filter(p => p.status === 'active');

    // Type filter
    if (typeFilter !== 'all') {
      result = result.filter(p => p.type === typeFilter);
    }

    // Category filter
    if (categoryFilter !== 'all') {
      result = result.filter(p => p.category === categoryFilter);
    }

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.location?.address?.toLowerCase().includes(q)
      );
    }

    // Sort by distance
    result = sortByDistance(result, lat, lng);

    return result;
  }, [posts, typeFilter, categoryFilter, searchQuery, lat, lng]);

  const activeCount = posts.filter(p => p.status === 'active').length;

  return (
    <div className="page">
      {/* Toast */}
      {toast && (
        <div className="toast-container">
          <div className="toast">
            <span className="material-symbols-rounded icon-filled">{toast.icon}</span>
            {toast.message}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="page-header" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 'var(--space-md)' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-headline-lg" style={{ lineHeight: 1.2 }}>Nearby Feed</h1>
            <p className="text-label-md text-muted">{activeCount} active reports in your area</p>
          </div>
          <button
            className="avatar"
            onClick={() => navigate('/profile')}
            style={{ background: 'linear-gradient(135deg, var(--primary-container), var(--surface-container))' }}
            id="feed-profile-btn"
          >
            {user?.displayName?.charAt(0)?.toUpperCase() || 'U'}
          </button>
        </div>

        {/* Search */}
        <div style={{ position: 'relative' }}>
          <span className="material-symbols-rounded" style={{
            position: 'absolute',
            left: 14,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--outline)',
            fontSize: 20
          }}>search</span>
          <input
            className="input-well"
            type="text"
            placeholder="Search lost & found items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ paddingLeft: 42 }}
            id="feed-search-input"
          />
        </div>

        {/* Filters */}
        <FilterChips
          activeFilter={categoryFilter}
          onFilterChange={setCategoryFilter}
          activeType={typeFilter}
          onTypeChange={setTypeFilter}
        />
      </div>

      {/* Feed Content */}
      <div className="page-content">
        {filteredPosts.length > 0 ? (
          <div className="stagger-children" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
            {filteredPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="material-symbols-rounded empty-state-icon">search_off</span>
            <h3 className="empty-state-title">No items found</h3>
            <p className="empty-state-desc">
              {searchQuery ? 'Try adjusting your search or filters' : 'No active reports in your area yet. Be the first to post!'}
            </p>
            <button
              className="btn btn-primary"
              onClick={() => navigate('/post')}
              id="feed-empty-post-btn"
            >
              <span className="material-symbols-rounded">add</span>
              Report an Item
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
