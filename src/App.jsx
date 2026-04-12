import { Routes, Route, useLocation } from 'react-router-dom';
import BottomNav from './components/BottomNav';
import LandingPage from './pages/LandingPage';
import FeedPage from './pages/FeedPage';
import MapPage from './pages/MapPage';
import ItemDetailPage from './pages/ItemDetailPage';
import CreatePostPage from './pages/CreatePostPage';
import ChatListPage from './pages/ChatListPage';
import ChatPage from './pages/ChatPage';
import ProfilePage from './pages/ProfilePage';
import SuccessPage from './pages/SuccessPage';
import NotFoundPage from './pages/NotFoundPage';
import { useAuth } from './context/AuthContext';

function App() {
  const location = useLocation();
  const { user } = useAuth();
  const hideNav = ['/', '/success'].includes(location.pathname) || location.pathname.startsWith('/chat/');
  const showNav = user && !hideNav;

  return (
    <>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/feed" element={<FeedPage />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/item/:id" element={<ItemDetailPage />} />
        <Route path="/post" element={<CreatePostPage />} />
        <Route path="/chats" element={<ChatListPage />} />
        <Route path="/chat/:id" element={<ChatPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/success" element={<SuccessPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      {showNav && <BottomNav />}
    </>
  );
}

export default App;
