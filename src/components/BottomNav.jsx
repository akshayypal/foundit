import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';

export default function BottomNav() {
  const location = useLocation();
  const { getUserChats } = useData();
  const { user } = useAuth();
  const unreadChats = getUserChats().filter(c => c.messages?.length > 0).length;
  const [tapped, setTapped] = useState(null);

  const navItems = [
    { path: '/feed', icon: 'home', label: 'Home' },
    { path: '/map', icon: 'map', label: 'Map' },
    { path: '/post', icon: 'add_circle', label: 'Post', isCenter: true },
    { path: '/chats', icon: 'chat', label: 'Chats', badge: unreadChats > 0 },
    { path: '/profile', icon: 'person', label: 'Profile' },
    { path: '/settings', icon: 'settings', label: 'Settings' }
  ];

  const handleTap = (path) => {
    setTapped(path);
    setTimeout(() => setTapped(null), 200);
  };

  return (
    <nav className="bottom-nav" id="bottom-nav">
      {navItems.map(item => (
        <NavLink
          key={item.path}
          to={item.path}
          onClick={() => handleTap(item.path)}
          className={({ isActive }) =>
            `nav-item ${isActive ? 'active' : ''} ${item.isCenter ? 'nav-item-post' : ''}`
          }
          style={{
            position: 'relative',
            transform: tapped === item.path ? 'scale(0.88)' : 'scale(1)',
            transition: 'transform 0.15s cubic-bezier(0.22, 1, 0.36, 1)'
          }}
        >
          {({ isActive }) => (
            <>
              {/* Active pill indicator at top */}
              {isActive && !item.isCenter && (
                <div className="nav-active-pill" />
              )}

              {item.isCenter ? (
                <>
                  <div className="nav-icon-wrapper">
                    <span className="material-symbols-rounded">{item.icon}</span>
                  </div>
                  <span>{item.label}</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-rounded icon-md">{item.icon}</span>
                  <span>{item.label}</span>
                  {item.badge && <span className="nav-badge" />}
                </>
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
