import { NavLink, useLocation } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';

export default function BottomNav() {
  const location = useLocation();
  const { getUserChats } = useData();
  const { user } = useAuth();
  const unreadChats = getUserChats().filter(c => c.messages?.length > 0).length;

  const navItems = [
    { path: '/feed', icon: 'home', label: 'Home' },
    { path: '/map', icon: 'map', label: 'Map' },
    { path: '/post', icon: 'add_circle', label: 'Post', isCenter: true },
    { path: '/chats', icon: 'chat', label: 'Chats', badge: unreadChats > 0 },
    { path: '/profile', icon: 'person', label: 'Profile' }
  ];

  return (
    <nav className="bottom-nav" id="bottom-nav">
      {navItems.map(item => (
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) =>
            `nav-item ${isActive ? 'active' : ''} ${item.isCenter ? 'nav-item-post' : ''}`
          }
        >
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
        </NavLink>
      ))}
    </nav>
  );
}
