import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationContext';

const TYPE_CONFIG = {
  match: { color: 'var(--match-color)', bg: 'rgba(141, 245, 228, 0.12)', icon: 'auto_awesome' },
  chat: { color: 'var(--primary)', bg: 'rgba(0, 91, 176, 0.08)', icon: 'chat' },
  comment: { color: 'var(--tertiary)', bg: 'rgba(0, 103, 92, 0.08)', icon: 'comment' },
  alert: { color: 'var(--secondary)', bg: 'var(--lost-bg)', icon: 'location_on' },
  info: { color: 'var(--outline)', bg: 'var(--surface-container)', icon: 'info' }
};

function timeAgo(date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function NotificationBell() {
  const navigate = useNavigate();
  const { notifications, unreadCount, markAsRead, markAllAsRead, clearAll, permission, requestPermission } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClick);
      return () => document.removeEventListener('mousedown', handleClick);
    }
  }, [isOpen]);

  const handleNotificationClick = (notif) => {
    markAsRead(notif.id);
    setIsOpen(false);
    if (notif.chatId) navigate(`/chat/${notif.chatId}`);
    else if (notif.postId) navigate(`/item/${notif.postId}`);
  };

  const handleEnableNotifications = async () => {
    await requestPermission();
  };

  return (
    <div ref={dropdownRef} style={{ position: 'relative' }}>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn btn-ghost btn-sm"
        style={{ position: 'relative', padding: '0.5rem' }}
        id="notification-bell"
        aria-label="Notifications"
      >
        <span className="material-symbols-rounded" style={{
          fontSize: 24,
          fontVariationSettings: unreadCount > 0 ? "'FILL' 1, 'wght' 500" : "'FILL' 0, 'wght' 400"
        }}>
          notifications
        </span>
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute',
            top: 4,
            right: 4,
            minWidth: 18,
            height: 18,
            borderRadius: 'var(--radius-full)',
            background: 'var(--error)',
            color: 'white',
            fontSize: 11,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 4px',
            border: '2px solid var(--surface)',
            animation: 'pulse 2s ease-in-out infinite'
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 8px)',
          right: 0,
          width: 360,
          maxWidth: 'calc(100vw - 2rem)',
          maxHeight: '70vh',
          background: 'var(--surface-container-lowest)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
          zIndex: 100,
          animation: 'fadeIn 150ms ease'
        }}>
          {/* Header */}
          <div style={{
            padding: 'var(--space-md) var(--space-lg)',
            borderBottom: '1px solid var(--surface-variant)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <h3 className="text-title-md">Notifications</h3>
            <div className="flex gap-sm">
              {unreadCount > 0 && (
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={markAllAsRead}
                  style={{ fontSize: 'var(--text-label-sm)', padding: '4px 8px' }}
                >
                  Mark all read
                </button>
              )}
              {notifications.length > 0 && (
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={clearAll}
                  style={{ fontSize: 'var(--text-label-sm)', padding: '4px 8px', color: 'var(--error)' }}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Permission Banner */}
          {permission !== 'granted' && permission !== 'unsupported' && (
            <div style={{
              padding: 'var(--space-md) var(--space-lg)',
              background: 'rgba(0, 91, 176, 0.06)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              borderBottom: '1px solid var(--surface-variant)'
            }}>
              <span className="material-symbols-rounded" style={{ color: 'var(--primary)', fontSize: 20 }}>
                notifications_active
              </span>
              <div style={{ flex: 1 }}>
                <p className="text-label-md">Enable push notifications</p>
                <p className="text-label-sm text-muted">Get alerted when items are found nearby</p>
              </div>
              <button className="btn btn-primary btn-sm" onClick={handleEnableNotifications}>
                Enable
              </button>
            </div>
          )}

          {/* Notification List */}
          <div style={{ overflow: 'auto', maxHeight: 'calc(70vh - 60px)' }}>
            {notifications.length > 0 ? (
              notifications.slice(0, 30).map(notif => {
                const config = TYPE_CONFIG[notif.type] || TYPE_CONFIG.info;
                return (
                  <button
                    key={notif.id}
                    onClick={() => handleNotificationClick(notif)}
                    style={{
                      width: '100%',
                      display: 'flex',
                      gap: 'var(--space-md)',
                      padding: 'var(--space-md) var(--space-lg)',
                      textAlign: 'left',
                      background: notif.read ? 'transparent' : config.bg,
                      borderBottom: '1px solid rgba(159, 172, 215, 0.08)',
                      cursor: 'pointer',
                      transition: 'background var(--transition-fast)',
                      border: 'none'
                    }}
                  >
                    {/* Icon */}
                    <div style={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      background: config.bg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      <span className="material-symbols-rounded icon-filled" style={{
                        fontSize: 18,
                        color: config.color
                      }}>
                        {config.icon}
                      </span>
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p className="text-label-lg" style={{
                        fontWeight: notif.read ? 'var(--font-label)' : 'var(--font-title)',
                        marginBottom: 2,
                        lineHeight: 1.3
                      }}>
                        {notif.title}
                      </p>
                      <p className="text-body-md text-muted truncate" style={{ marginBottom: 2 }}>
                        {notif.body}
                      </p>
                      <p className="text-label-sm text-muted">
                        {timeAgo(notif.createdAt)}
                      </p>
                    </div>

                    {/* Unread dot */}
                    {!notif.read && (
                      <div style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: 'var(--primary)',
                        flexShrink: 0,
                        marginTop: 6
                      }} />
                    )}
                  </button>
                );
              })
            ) : (
              <div style={{
                padding: 'var(--space-3xl) var(--space-lg)',
                textAlign: 'center'
              }}>
                <span className="material-symbols-rounded" style={{
                  fontSize: 48,
                  color: 'var(--outline-variant)',
                  marginBottom: 'var(--space-md)',
                  display: 'block'
                }}>
                  notifications_none
                </span>
                <p className="text-body-md text-muted">No notifications yet</p>
                <p className="text-label-md text-muted">
                  You'll be notified about matches, messages & nearby items
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
