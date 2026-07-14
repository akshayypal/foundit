import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

const STORAGE_KEY = 'foundit_notifications';
const PERMISSION_KEY = 'foundit_notif_permission';

/* ================================================================
   NotificationProvider — Browser Push + In-app Notification Center
   ================================================================ */
export function NotificationProvider({ children }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  const [permission, setPermission] = useState(() => {
    if (typeof Notification === 'undefined') return 'unsupported';
    return Notification.permission;
  });
  const [unreadCount, setUnreadCount] = useState(0);

  // Persist notifications
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications.slice(0, 100)));
    setUnreadCount(notifications.filter(n => !n.read).length);
  }, [notifications]);

  // Request browser notification permission
  const requestPermission = useCallback(async () => {
    if (typeof Notification === 'undefined') {
      setPermission('unsupported');
      return 'unsupported';
    }

    if (Notification.permission === 'granted') {
      setPermission('granted');
      return 'granted';
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      localStorage.setItem(PERMISSION_KEY, result);
      return result;
    } catch {
      setPermission('denied');
      return 'denied';
    }
  }, []);

  // Send a browser push notification + add to in-app list
  const sendNotification = useCallback(({
    title,
    body,
    icon = 'notifications',
    type = 'info', // 'match', 'chat', 'comment', 'alert', 'info'
    postId = null,
    chatId = null,
    data = {}
  }) => {
    // Create in-app notification
    const notification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title,
      body,
      icon,
      type,
      postId,
      chatId,
      data,
      read: false,
      createdAt: new Date().toISOString()
    };

    setNotifications(prev => [notification, ...prev]);

    // Send browser push notification (if permitted)
    if (permission === 'granted' && document.hidden) {
      try {
        const browserNotif = new Notification(title, {
          body,
          icon: '/favicon.svg',
          badge: '/favicon.svg',
          tag: notification.id,
          vibrate: [100, 50, 100],
          data: { postId, chatId }
        });

        browserNotif.onclick = () => {
          window.focus();
          browserNotif.close();
        };

        // Auto close after 5s
        setTimeout(() => browserNotif.close(), 5000);
      } catch (err) {
        console.warn('Browser notification failed:', err);
      }
    }

    return notification;
  }, [permission]);

  // Notification helpers for specific events
  const notifyMatch = useCallback((matchedPost, confidence) => {
    sendNotification({
      title: '🤖 AI Match Found!',
      body: `"${matchedPost.title}" matches one of your posts (${confidence}% confidence)`,
      icon: 'auto_awesome',
      type: 'match',
      postId: matchedPost.id
    });
  }, [sendNotification]);

  const notifyChat = useCallback((senderName, message, chatId) => {
    sendNotification({
      title: `💬 ${senderName}`,
      body: message.length > 80 ? message.substring(0, 80) + '...' : message,
      icon: 'chat',
      type: 'chat',
      chatId
    });
  }, [sendNotification]);

  const notifyComment = useCallback((commenterName, postTitle, postId) => {
    sendNotification({
      title: '💡 New Community Tip',
      body: `${commenterName} left a tip on "${postTitle}"`,
      icon: 'comment',
      type: 'comment',
      postId
    });
  }, [sendNotification]);

  const notifyNearby = useCallback((post, distance) => {
    const distText = distance < 1000 ? `${Math.round(distance)}m` : `${(distance / 1000).toFixed(1)}km`;
    sendNotification({
      title: post.type === 'lost' ? '🔴 Lost Item Nearby' : '🔵 Found Item Nearby',
      body: `"${post.title}" was reported ${distText} from you`,
      icon: 'location_on',
      type: 'alert',
      postId: post.id
    });
  }, [sendNotification]);

  // Mark as read
  const markAsRead = useCallback((id) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  const value = {
    notifications,
    unreadCount,
    permission,
    requestPermission,
    sendNotification,
    notifyMatch,
    notifyChat,
    notifyComment,
    notifyNearby,
    markAsRead,
    markAllAsRead,
    clearAll
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
}
