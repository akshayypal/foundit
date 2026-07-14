import { NavLink, useLocation } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function SidebarNav() {
  const location = useLocation();
  const { getUserChats } = useData();
  const { user } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();
  const unreadChats = getUserChats().filter(c => c.messages?.length > 0).length;

  const navItems = [
    { path: '/feed', icon: 'home', label: 'Home' },
    { path: '/map', icon: 'map', label: 'Map View' },
    { path: '/chats', icon: 'chat', label: 'Messages', badge: unreadChats > 0 },
    { path: '/profile', icon: 'person', label: 'Profile' },
    { path: '/settings', icon: 'settings', label: 'Settings' }
  ];

  return (
    <aside className="sidebar-nav" id="sidebar-nav">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <span className="material-symbols-rounded icon-filled" style={{ fontSize: 22, color: 'white' }}>
            location_on
          </span>
        </div>
        <span className="sidebar-logo-text">FoundIt</span>
      </div>

      {/* Navigation Items */}
      <div className="sidebar-nav-items">
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
          >
            <span className="material-symbols-rounded">{item.icon}</span>
            {item.label}
            {item.badge && <span className="sidebar-badge" />}
          </NavLink>
        ))}

        {/* Post button */}
        <NavLink to="/post" className="sidebar-item sidebar-item-post">
          <span className="material-symbols-rounded">add_circle</span>
          Report Item
        </NavLink>
      </div>

      {/* Bottom section: theme toggle + user */}
      <div style={{ marginTop: 'auto', borderTop: '1px solid var(--outline-variant)', paddingTop: 'var(--space-md)' }}>
        {/* Theme Toggle */}
        <button
          className="sidebar-item"
          onClick={toggleTheme}
          style={{ width: '100%' }}
        >
          <span className="material-symbols-rounded">
            {isDark ? 'light_mode' : 'dark_mode'}
          </span>
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </button>

        {/* User info */}
        <NavLink
          to="/profile"
          className="sidebar-item"
          style={{ marginTop: 'var(--space-xs)' }}
        >
          <div className="avatar" style={{ width: 32, height: 32, fontSize: 'var(--text-label-md)' }}>
            {user?.displayName?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p className="text-body-md truncate" style={{ lineHeight: 1.2 }}>{user?.displayName || 'User'}</p>
            <p className="text-label-md text-muted truncate">{user?.email || user?.method || ''}</p>
          </div>
        </NavLink>
      </div>
    </aside>
  );
}
