import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useTheme } from '../context/ThemeContext';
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
  const { isDark, toggleTheme } = useTheme();
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(user?.displayName || '');
  const [activeTab, setActiveTab] = useState('active');

  useEffect(() => {
    if (!user) navigate('/');
  }, [user, navigate]);

  if (!user) return null;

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

        {/* Trust Score & Verification */}
        <div className="card" style={{
          padding: 'var(--space-lg)',
          marginBottom: 'var(--space-lg)',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-lg)'
        }}>
          {/* Trust Score Circle */}
          <div style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            background: `conic-gradient(var(--tertiary) ${Math.min(100, (stats.itemsReturned * 20 + 60))}%, var(--surface-container-high) 0%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            position: 'relative'
          }}>
            <div style={{
              width: 58,
              height: 58,
              borderRadius: '50%',
              background: 'var(--surface-container-lowest)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column'
            }}>
              <span className="text-title-md" style={{ fontWeight: 800, lineHeight: 1, color: 'var(--tertiary)' }}>
                {Math.min(5.0, (3.0 + stats.itemsReturned * 0.4)).toFixed(1)}
              </span>
              <span className="text-label-sm text-muted">Trust</span>
            </div>
          </div>

          <div style={{ flex: 1 }}>
            <p className="text-title-md" style={{ marginBottom: 4 }}>Trust Score</p>
            <p className="text-label-md text-muted" style={{ lineHeight: 1.4 }}>
              {stats.itemsReturned >= 5 ? 'Excellent reputation — highly trusted' :
               stats.itemsReturned >= 2 ? 'Good standing — building trust' :
               'New member — earn trust by helping others'}
            </p>
            {/* Verification badges */}
            <div style={{ display: 'flex', gap: 'var(--space-xs)', marginTop: 8, flexWrap: 'wrap' }}>
              {user.email && (
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  padding: '2px 10px', borderRadius: 'var(--radius-full)',
                  background: 'rgba(0, 103, 92, 0.08)', fontSize: 'var(--text-label-sm)',
                  color: 'var(--tertiary)', fontWeight: 600
                }}>
                  <span className="material-symbols-rounded icon-filled" style={{ fontSize: 12 }}>verified</span>
                  Email
                </span>
              )}
              {user.phone && (
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  padding: '2px 10px', borderRadius: 'var(--radius-full)',
                  background: 'rgba(0, 91, 176, 0.08)', fontSize: 'var(--text-label-sm)',
                  color: 'var(--primary)', fontWeight: 600
                }}>
                  <span className="material-symbols-rounded icon-filled" style={{ fontSize: 12 }}>verified</span>
                  Phone
                </span>
              )}
              {user.method === 'google' && (
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  padding: '2px 10px', borderRadius: 'var(--radius-full)',
                  background: 'rgba(0, 91, 176, 0.08)', fontSize: 'var(--text-label-sm)',
                  color: 'var(--primary)', fontWeight: 600
                }}>
                  <span className="material-symbols-rounded icon-filled" style={{ fontSize: 12 }}>verified</span>
                  Google
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Reputation Badges */}
        <div className="section">
          <h3 className="text-title-md" style={{ marginBottom: 'var(--space-md)' }}>
            <span className="material-symbols-rounded icon-sm" style={{ marginRight: 8 }}>military_tech</span>
            Reputation
          </h3>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
            gap: 'var(--space-sm)'
          }}>
            {/* Good Samaritan */}
            <div className="card" style={{
              padding: 'var(--space-md)',
              textAlign: 'center',
              opacity: stats.itemsReturned >= 1 ? 1 : 0.4
            }}>
              <span style={{ fontSize: 28, display: 'block', marginBottom: 4 }}>🤝</span>
              <p className="text-label-lg" style={{ fontWeight: 600 }}>Good Samaritan</p>
              <p className="text-label-sm text-muted">Return 1 item</p>
              {stats.itemsReturned >= 1 && (
                <span className="material-symbols-rounded icon-filled" style={{ fontSize: 14, color: 'var(--tertiary)', marginTop: 4, display: 'block' }}>check_circle</span>
              )}
            </div>

            {/* Super Finder */}
            <div className="card" style={{
              padding: 'var(--space-md)',
              textAlign: 'center',
              opacity: stats.foundReported >= 3 ? 1 : 0.4
            }}>
              <span style={{ fontSize: 28, display: 'block', marginBottom: 4 }}>🔍</span>
              <p className="text-label-lg" style={{ fontWeight: 600 }}>Super Finder</p>
              <p className="text-label-sm text-muted">Report 3 found items</p>
              {stats.foundReported >= 3 && (
                <span className="material-symbols-rounded icon-filled" style={{ fontSize: 14, color: 'var(--tertiary)', marginTop: 4, display: 'block' }}>check_circle</span>
              )}
            </div>

            {/* Community Hero */}
            <div className="card" style={{
              padding: 'var(--space-md)',
              textAlign: 'center',
              opacity: stats.itemsReturned >= 5 ? 1 : 0.4
            }}>
              <span style={{ fontSize: 28, display: 'block', marginBottom: 4 }}>🏆</span>
              <p className="text-label-lg" style={{ fontWeight: 600 }}>Community Hero</p>
              <p className="text-label-sm text-muted">Return 5 items</p>
              {stats.itemsReturned >= 5 && (
                <span className="material-symbols-rounded icon-filled" style={{ fontSize: 14, color: 'var(--tertiary)', marginTop: 4, display: 'block' }}>check_circle</span>
              )}
            </div>

            {/* Active Reporter */}
            <div className="card" style={{
              padding: 'var(--space-md)',
              textAlign: 'center',
              opacity: stats.totalPosts >= 5 ? 1 : 0.4
            }}>
              <span style={{ fontSize: 28, display: 'block', marginBottom: 4 }}>📢</span>
              <p className="text-label-lg" style={{ fontWeight: 600 }}>Active Reporter</p>
              <p className="text-label-sm text-muted">Create 5 posts</p>
              {stats.totalPosts >= 5 && (
                <span className="material-symbols-rounded icon-filled" style={{ fontSize: 14, color: 'var(--tertiary)', marginTop: 4, display: 'block' }}>check_circle</span>
              )}
            </div>
          </div>
        </div>

        {/* Feed Preferences */}
        <div className="section">
          <h3 className="text-title-md" style={{ marginBottom: 'var(--space-md)' }}>
            <span className="material-symbols-rounded icon-sm" style={{ marginRight: 8 }}>tune</span>
            Feed Preferences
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
        <div className="section" style={{ paddingBottom: 'var(--space-2xl)' }}>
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
      </div>
    </div>
  );
}
