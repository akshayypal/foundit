import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import StatusBadge from '../components/StatusBadge';
import { timeAgo } from '../utils/helpers';

const RADIUS_OPTIONS = [
  { value: 500, label: '500m' },
  { value: 1000, label: '1 km' },
  { value: 2000, label: '2 km' },
  { value: 5000, label: '5 km' },
  { value: 10000, label: '10 km' },
  { value: 25000, label: '25 km' }
];

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, updateProfile, logout } = useAuth();
  const { posts } = useData();
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(user?.displayName || '');
  const [activeTab, setActiveTab] = useState('active');

  if (!user) {
    navigate('/');
    return null;
  }

  const myPosts = posts.filter(p => p.userId === user.uid);
  const activePosts = myPosts.filter(p => p.status === 'active');
  const resolvedPosts = myPosts.filter(p => p.status === 'resolved');
  const displayPosts = activeTab === 'active' ? activePosts : resolvedPosts;

  const stats = {
    totalPosts: myPosts.length,
    itemsReturned: resolvedPosts.length,
    lostReported: myPosts.filter(p => p.type === 'lost').length,
    foundReported: myPosts.filter(p => p.type === 'found').length
  };

  const handleSaveName = () => {
    if (editName.trim()) {
      updateProfile({ displayName: editName.trim() });
    }
    setEditing(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="text-headline-lg">Profile</h1>
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/feed')}>
          <span className="material-symbols-rounded">close</span>
        </button>
      </div>

      <div className="page-content animate-fade-in">
        {/* Profile Card */}
        <div className="card" style={{
          textAlign: 'center',
          padding: 'var(--space-2xl) var(--space-lg)',
          marginBottom: 'var(--space-lg)'
        }}>
          <div className="avatar avatar-lg" style={{ margin: '0 auto var(--space-md)' }}>
            {user.displayName?.charAt(0)?.toUpperCase() || 'U'}
          </div>

          {editing ? (
            <div className="flex gap-sm items-center justify-center" style={{ marginBottom: 'var(--space-sm)' }}>
              <input
                className="input-well"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                style={{ maxWidth: 200, textAlign: 'center' }}
                autoFocus
              />
              <button className="btn btn-primary btn-sm" onClick={handleSaveName}>Save</button>
            </div>
          ) : (
            <h2 className="text-headline-md" style={{ marginBottom: 'var(--space-xs)' }}>
              {user.displayName}
              <button
                onClick={() => setEditing(true)}
                style={{ marginLeft: 8, color: 'var(--primary)' }}
              >
                <span className="material-symbols-rounded icon-sm">edit</span>
              </button>
            </h2>
          )}

          <p className="text-label-md text-muted">
            {user.email || user.phone || `Joined via ${user.method}`}
          </p>

          {/* Stats */}
          <div className="flex justify-center gap-xl" style={{ marginTop: 'var(--space-xl)' }}>
            <div>
              <p className="text-headline-md" style={{ color: 'var(--primary)' }}>{stats.totalPosts}</p>
              <p className="text-label-md text-muted">Posts</p>
            </div>
            <div>
              <p className="text-headline-md" style={{ color: 'var(--tertiary)' }}>{stats.itemsReturned}</p>
              <p className="text-label-md text-muted">Returned</p>
            </div>
            <div>
              <p className="text-headline-md" style={{ color: 'var(--secondary)' }}>{stats.lostReported}</p>
              <p className="text-label-md text-muted">Lost</p>
            </div>
            <div>
              <p className="text-headline-md" style={{ color: 'var(--found-color)' }}>{stats.foundReported}</p>
              <p className="text-label-md text-muted">Found</p>
            </div>
          </div>
        </div>

        {/* Settings */}
        <div className="section">
          <h3 className="text-title-md" style={{ marginBottom: 'var(--space-md)' }}>
            <span className="material-symbols-rounded icon-sm" style={{ marginRight: 8 }}>settings</span>
            Alert Settings
          </h3>

          <div className="card" style={{ marginBottom: 'var(--space-md)' }}>
            {/* Alerts Toggle */}
            <div className="flex items-center justify-between" style={{ marginBottom: 'var(--space-lg)' }}>
              <div>
                <p className="text-body-md">Push Notifications</p>
                <p className="text-label-md text-muted">Get alerted when items are found nearby</p>
              </div>
              <button
                onClick={() => updateProfile({ alertsEnabled: !user.alertsEnabled })}
                style={{
                  width: 48,
                  height: 28,
                  borderRadius: 'var(--radius-full)',
                  background: user.alertsEnabled
                    ? 'linear-gradient(135deg, var(--primary), var(--primary-container))'
                    : 'var(--outline-variant)',
                  position: 'relative',
                  transition: 'background var(--transition-normal)',
                  flexShrink: 0
                }}
                id="toggle-alerts"
              >
                <div style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  background: 'white',
                  position: 'absolute',
                  top: 3,
                  left: user.alertsEnabled ? 23 : 3,
                  transition: 'left var(--transition-normal)',
                  boxShadow: 'var(--shadow-sm)'
                }} />
              </button>
            </div>

            {/* Feed Radius */}
            <div>
              <p className="text-body-md" style={{ marginBottom: 'var(--space-sm)' }}>
                Feed Radius: <strong>{RADIUS_OPTIONS.find(r => r.value === user.feedRadius)?.label || '5 km'}</strong>
              </p>
              <div className="flex gap-sm flex-wrap">
                {RADIUS_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    className={`chip ${user.feedRadius === opt.value ? 'chip-active' : ''}`}
                    onClick={() => updateProfile({ feedRadius: opt.value, alertRadius: opt.value })}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* My Posts */}
        <div className="section">
          <h3 className="text-title-md" style={{ marginBottom: 'var(--space-md)' }}>
            <span className="material-symbols-rounded icon-sm" style={{ marginRight: 8 }}>list_alt</span>
            My Posts
          </h3>

          <div className="flex gap-sm" style={{ marginBottom: 'var(--space-md)' }}>
            <button
              className={`chip ${activeTab === 'active' ? 'chip-active' : ''}`}
              onClick={() => setActiveTab('active')}
            >
              Active ({activePosts.length})
            </button>
            <button
              className={`chip ${activeTab === 'resolved' ? 'chip-active' : ''}`}
              onClick={() => setActiveTab('resolved')}
            >
              Resolved ({resolvedPosts.length})
            </button>
          </div>

          {displayPosts.length > 0 ? (
            <div className="flex flex-col gap-sm">
              {displayPosts.map(post => (
                <div
                  key={post.id}
                  className="card card-interactive"
                  onClick={() => navigate(`/item/${post.id}`)}
                  style={{ display: 'flex', gap: 'var(--space-md)', padding: 'var(--space-md)' }}
                >
                  {post.photos?.[0] && (
                    <img
                      src={post.photos[0]}
                      alt=""
                      style={{ width: 48, height: 48, borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                    />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="flex items-center gap-sm">
                      <StatusBadge type={post.type} status={post.status} />
                    </div>
                    <p className="text-body-md truncate" style={{ marginTop: 2 }}>{post.title}</p>
                    <p className="text-label-md text-muted">{timeAgo(post.createdAt)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-body-md text-muted">
              {activeTab === 'active' ? 'No active posts' : 'No resolved posts yet'}
            </p>
          )}
        </div>

        {/* Sign Out */}
        <div style={{ paddingBottom: 'var(--space-2xl)' }}>
          <button
            className="btn btn-ghost btn-block"
            onClick={handleLogout}
            style={{ color: 'var(--error)' }}
            id="profile-logout-btn"
          >
            <span className="material-symbols-rounded">logout</span>
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
