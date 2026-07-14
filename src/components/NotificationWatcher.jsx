import { useEffect, useRef } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';

/**
 * NotificationWatcher — Watches for data changes and triggers notifications.
 * Placed inside both NotificationProvider and DataProvider in the component tree.
 */
export default function NotificationWatcher() {
  const { user } = useAuth();
  const { posts, chats, matches } = useData();
  const { notifyMatch, notifyChat, notifyNearby } = useNotifications();

  // Track previous counts to detect new items
  const prevCounts = useRef({
    matches: matches.length,
    chats: 0,
    posts: posts.length
  });

  // Watch for new matches
  useEffect(() => {
    if (!user) return;
    const prevMatchCount = prevCounts.current.matches;
    if (matches.length > prevMatchCount && prevMatchCount > 0) {
      // New matches were added
      const newMatches = matches.slice(0, matches.length - prevMatchCount);
      newMatches.forEach(match => {
        const matchedPostId = match.lostPostId || match.foundPostId;
        const matchedPost = posts.find(p => p.id === matchedPostId);
        if (matchedPost) {
          notifyMatch(matchedPost, match.confidence || 75);
        }
      });
    }
    prevCounts.current.matches = matches.length;
  }, [matches.length]);

  // Watch for new chat messages
  useEffect(() => {
    if (!user) return;
    const userChats = chats.filter(c => c.participants?.includes(user.uid));
    const totalMessages = userChats.reduce((sum, c) => sum + (c.messages?.length || 0), 0);

    if (totalMessages > prevCounts.current.chats && prevCounts.current.chats > 0) {
      // Find the chat with the newest message
      userChats.forEach(chat => {
        const msgs = chat.messages || [];
        const lastMsg = msgs[msgs.length - 1];
        if (lastMsg && lastMsg.senderId !== user.uid) {
          const senderName = chat.participantNames?.[lastMsg.senderId] || 'Someone';
          notifyChat(senderName, lastMsg.text || '📷 Photo', chat.id);
        }
      });
    }
    prevCounts.current.chats = totalMessages;
  }, [chats]);

  // Watch for new nearby posts (only from other users)
  useEffect(() => {
    if (!user) return;
    const prevPostCount = prevCounts.current.posts;
    if (posts.length > prevPostCount && prevPostCount > 0) {
      const newPosts = posts.filter(p =>
        p.userId !== user.uid &&
        p.status === 'active' &&
        new Date(p.createdAt) > new Date(Date.now() - 60000) // posted in last 60s
      );
      newPosts.forEach(post => {
        notifyNearby(post, 1000); // Default 1km
      });
    }
    prevCounts.current.posts = posts.length;
  }, [posts.length]);

  return null; // Renders nothing, just watches
}
