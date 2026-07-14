import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import BottomNav from './components/BottomNav';
import SidebarNav from './components/SidebarNav';
import LandingPage from './pages/LandingPage';
import FeedPage from './pages/FeedPage';
import MapPage from './pages/MapPage';
import ItemDetailPage from './pages/ItemDetailPage';
import CreatePostPage from './pages/CreatePostPage';
import ChatListPage from './pages/ChatListPage';
import ChatPage from './pages/ChatPage';
import ProfilePage from './pages/ProfilePage';
import SuccessPage from './pages/SuccessPage';
import SettingsPage from './pages/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsOfServicePage from './pages/TermsOfServicePage';
import SafetyTipsPage from './pages/SafetyTipsPage';
import ContactSupportPage from './pages/ContactSupportPage';
import NotificationWatcher from './components/NotificationWatcher';
import { useAuth } from './context/AuthContext';

/* Guard: redirects to landing if not logged in (or guest) */
function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  return children;
}

function App() {
  const location = useLocation();
  const { user, loading } = useAuth();
  const isLanding = location.pathname === '/';
  const isPublicPage = ['/privacy', '/terms', '/safety', '/contact'].includes(location.pathname);
  const hideBottomNav = isLanding || isPublicPage || location.pathname === '/success' || location.pathname.startsWith('/chat/');
  const showNav = user && !isLanding;

  if (loading) {
    return (
      <div className="app-shell" style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div className="flex flex-col items-center gap-md" style={{ animation: 'pulse 2s infinite' }}>
           <span className="material-symbols-rounded text-primary" style={{fontSize: 56}}>travel_explore</span>
           <p className="text-body-md text-muted" style={{ fontWeight: 500 }}>Initializing FoundIt...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {/* Desktop Sidebar — hidden on mobile via CSS, hidden on landing */}
      {showNav && <SidebarNav />}

      {/* Main content area */}
      <div className="app-main">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', flex: 1 }}
          >
            <Routes>
              {/* Public — always accessible */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/privacy" element={<PrivacyPolicyPage />} />
              <Route path="/terms" element={<TermsOfServicePage />} />
              <Route path="/safety" element={<SafetyTipsPage />} />
              <Route path="/contact" element={<ContactSupportPage />} />

              {/* Protected — requires login or guest */}
              <Route path="/feed" element={<ProtectedRoute><FeedPage /></ProtectedRoute>} />
              <Route path="/map" element={<ProtectedRoute><MapPage /></ProtectedRoute>} />
              <Route path="/item/:id" element={<ProtectedRoute><ItemDetailPage /></ProtectedRoute>} />
              <Route path="/post" element={<ProtectedRoute><CreatePostPage /></ProtectedRoute>} />
              <Route path="/chats" element={<ProtectedRoute><ChatListPage /></ProtectedRoute>} />
              <Route path="/chat/:id" element={<ProtectedRoute><ChatPage /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
              <Route path="/success" element={<ProtectedRoute><SuccessPage /></ProtectedRoute>} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </motion.div>
        </AnimatePresence>

        {/* Mobile Bottom Nav — hidden on desktop via CSS */}
        {showNav && !hideBottomNav && <BottomNav />}
      </div>

      {/* Background notification watcher */}
      {user && <NotificationWatcher />}
    </div>
  );
}

export default App;
