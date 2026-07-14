import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useGeolocation } from '../hooks/useGeolocation';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import PostCard from '../components/PostCard';
import FilterChips from '../components/FilterChips';
import NotificationBell from '../components/NotificationBell';
import { sortByDistance } from '../utils/distance';

export default function FeedPage() {
  const navigate = useNavigate();
  const { posts, toast, setToast, dataLoading } = useData();
  const { user } = useAuth();
  const { lat, lng } = useGeolocation();
  const { isDark, toggleTheme } = useTheme();
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  // --- Debounced search ---
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const debounceTimer = useRef(null);

  const handleSearchChange = useCallback((e) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setDebouncedQuery(value);
    }, 300);
  }, []);

  // --- Pull to refresh ---
  const [refreshing, setRefreshing] = useState(false);
  const touchStartY = useRef(null);
  const pageContentRef = useRef(null);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  const onTouchStart = useCallback((e) => {
    touchStartY.current = e.touches[0].clientY;
  }, []);

  const onTouchMove = useCallback((e) => {
    if (touchStartY.current === null) return;
    const el = pageContentRef.current;
    if (!el || el.scrollTop > 0) return;
    const dy = e.touches[0].clientY - touchStartY.current;
    if (dy > 60 && !refreshing) {
      // Will be handled on touchEnd — just show indicator
    }
  }, [refreshing]);

  const onTouchEnd = useCallback((e) => {
    if (touchStartY.current === null) return;
    const el = pageContentRef.current;
    if (!el || el.scrollTop > 0) {
      touchStartY.current = null;
      return;
    }
    const endY = e.changedTouches[0].clientY;
    const dy = endY - touchStartY.current;
    if (dy > 60) {
      handleRefresh();
    }
    touchStartY.current = null;
  }, [handleRefresh]);

  // --- Back to top ---
  const [showBackToTop, setShowBackToTop] = useState(false);

  const handleContentScroll = useCallback((e) => {
    setShowBackToTop(e.target.scrollTop > 300);
  }, []);

  const scrollToTop = useCallback(() => {
    pageContentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const radius = user?.feedRadius || 5000;

  const filteredPosts = useMemo(() => {
    let result = posts.filter(p => p.status === 'active');

    if (typeFilter !== 'all') {
      result = result.filter(p => p.type === typeFilter);
    }
    if (categoryFilter !== 'all') {
      result = result.filter(p => p.category === categoryFilter);
    }
    if (debouncedQuery.trim()) {
      const q = debouncedQuery.toLowerCase();
      result = result.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.location?.address?.toLowerCase().includes(q)
      );
    }

    result = sortByDistance(result, lat, lng);
    return result;
  }, [posts, typeFilter, categoryFilter, debouncedQuery, lat, lng]);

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
          <div className="flex items-center gap-sm">
            <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme">
              <span className="material-symbols-rounded" style={{ fontSize: 20 }}>
                {isDark ? 'light_mode' : 'dark_mode'}
              </span>
            </button>
            <NotificationBell />
            <button
              className="avatar"
              onClick={() => navigate('/profile')}
              style={{ background: 'linear-gradient(135deg, var(--primary-container), var(--surface-container))' }}
              id="feed-profile-btn"
            >
              {user?.displayName?.charAt(0)?.toUpperCase() || 'U'}
            </button>
          </div>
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
            onChange={handleSearchChange}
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

      {/* Pull to refresh indicator */}
      {refreshing && (
        <div className="pull-refresh-indicator">
          <div className="pull-refresh-spinner" />
          <span>Refreshing…</span>
        </div>
      )}

      {/* Feed Content */}
      <div
        className="page-content"
        ref={pageContentRef}
        onScroll={handleContentScroll}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {dataLoading ? (
          <div className="feed-grid">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={`skel-${n}`} className="card skeleton-card">
                <div className="flex gap-sm items-center" style={{ marginBottom: 12 }}>
                  <div className="skeleton skeleton-avatar" style={{ width: 24, height: 24 }}></div>
                  <div className="skeleton skeleton-text" style={{ width: 80, margin: 0 }}></div>
                </div>
                <div className="skeleton skeleton-image" style={{ marginBottom: 12 }}></div>
                <div className="skeleton skeleton-text-lg"></div>
                <div className="skeleton skeleton-text" style={{ width: '80%' }}></div>
                <div className="skeleton skeleton-text" style={{ width: '40%' }}></div>
              </div>
            ))}
          </div>
        ) : filteredPosts.length > 0 ? (
          <div className="feed-grid stagger-children">
            {filteredPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="empty-state animate-fade-in">
            <span className="material-symbols-rounded empty-state-icon">search_off</span>
            <h3 className="empty-state-title">No items found</h3>
            <p className="empty-state-desc">
              {debouncedQuery ? 'Try adjusting your search or filters' : 'No active reports in your area yet. Be the first to post!'}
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

      {/* Back to top FAB */}
      {showBackToTop && (
        <button
          className="back-to-top-btn"
          onClick={scrollToTop}
          aria-label="Back to top"
          id="feed-back-to-top"
        >
          <span className="material-symbols-rounded" style={{ fontSize: 20 }}>keyboard_arrow_up</span>
        </button>
      )}
    </div>
  );
}
