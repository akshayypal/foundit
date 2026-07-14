import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDocs,
  query, where, orderBy, onSnapshot, serverTimestamp, Timestamp
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase';
import { useAuth } from './AuthContext';
import { findMatches } from '../utils/matchEngine';

const DataContext = createContext(null);

const USE_FIREBASE = isFirebaseConfigured();

// localStorage keys (fallback)
const POSTS_KEY = 'foundit_posts';
const CHATS_KEY = 'foundit_chats';
const COMMENTS_KEY = 'foundit_comments';
const MATCHES_KEY = 'foundit_matches';

/* ---- Seed Data (fallback only) ---- */
const SEED_POSTS = [
  {
    id: 'seed_1',
    type: 'lost',
    category: 'pet',
    title: 'Golden Retriever — "Buddy"',
    description: 'Male golden retriever, 3 years old, wearing a blue collar with a bone-shaped tag. Last seen near Cubbon Park entrance. Very friendly but may be scared. Please help!',
    photos: ['https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=400&h=300&fit=crop'],
    location: { lat: 12.9766, lng: 77.5993, address: 'Cubbon Park, Bangalore', geohash: 'tdr1y' },
    dateLostFound: new Date(Date.now() - 2 * 3600000).toISOString(),
    custody: null,
    status: 'active',
    userId: 'seed_user_1',
    displayName: 'Priya M.',
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    expiresAt: new Date(Date.now() + 30 * 86400000).toISOString()
  },
  {
    id: 'seed_2',
    type: 'found',
    category: 'keys',
    title: 'Car Keys with BMW Fob',
    description: 'Found a set of car keys with a BMW key fob and two house keys on a silver ring. Found on a bench near the food court.',
    photos: ['https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400&h=300&fit=crop'],
    location: { lat: 12.9352, lng: 77.6245, address: 'Forum Mall, Koramangala', geohash: 'tdr1x' },
    dateLostFound: new Date(Date.now() - 5 * 3600000).toISOString(),
    custody: 'with_me',
    status: 'active',
    userId: 'seed_user_2',
    displayName: 'Rahul K.',
    createdAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 3600000).toISOString(),
    expiresAt: new Date(Date.now() + 30 * 86400000).toISOString()
  },
  {
    id: 'seed_3',
    type: 'lost',
    category: 'wallet',
    title: 'Brown Leather Bifold Wallet',
    description: 'Lost my brown leather wallet near MG Road. Contains HDFC debit card, driver\'s license, and some cash.',
    photos: ['https://images.unsplash.com/photo-1627123424574-724758594e93?w=400&h=300&fit=crop'],
    location: { lat: 12.9716, lng: 77.5946, address: 'MG Road, Bangalore', geohash: 'tdr1y' },
    dateLostFound: new Date(Date.now() - 8 * 3600000).toISOString(),
    custody: null,
    status: 'active',
    userId: 'seed_user_3',
    displayName: 'Alex M.',
    createdAt: new Date(Date.now() - 8 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 8 * 3600000).toISOString(),
    expiresAt: new Date(Date.now() + 30 * 86400000).toISOString()
  },
  {
    id: 'seed_4',
    type: 'found',
    category: 'pet',
    title: 'Ginger Tabby Cat',
    description: 'Found a friendly ginger tabby cat wandering near the lake. Has a faded red collar but no tag.',
    photos: ['https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400&h=300&fit=crop'],
    location: { lat: 12.9856, lng: 77.6056, address: 'Ulsoor Lake, Bangalore', geohash: 'tdr1z' },
    dateLostFound: new Date(Date.now() - 12 * 3600000).toISOString(),
    custody: 'with_me',
    status: 'active',
    userId: 'seed_user_4',
    displayName: 'Sneha R.',
    createdAt: new Date(Date.now() - 12 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
    expiresAt: new Date(Date.now() + 30 * 86400000).toISOString()
  },
  {
    id: 'seed_5',
    type: 'lost',
    category: 'bag',
    title: 'Black Backpack — North Face',
    description: 'Left my black North Face backpack on the metro. Contains a laptop, charger, and notebooks.',
    photos: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=300&fit=crop'],
    location: { lat: 12.9698, lng: 77.6100, address: 'MG Road Metro Station', geohash: 'tdr1y' },
    dateLostFound: new Date(Date.now() - 18 * 3600000).toISOString(),
    custody: null,
    status: 'active',
    userId: 'seed_user_5',
    displayName: 'Vikram S.',
    createdAt: new Date(Date.now() - 18 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 18 * 3600000).toISOString(),
    expiresAt: new Date(Date.now() + 30 * 86400000).toISOString()
  },
  {
    id: 'seed_6',
    type: 'found',
    category: 'electronics',
    title: 'Ray-Ban Sunglasses',
    description: 'Found a pair of black Ray-Ban Wayfarer sunglasses on a park bench.',
    photos: ['https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&h=300&fit=crop'],
    location: { lat: 12.9780, lng: 77.5910, address: 'Lalbagh, Bangalore', geohash: 'tdr1y' },
    dateLostFound: new Date(Date.now() - 24 * 3600000).toISOString(),
    custody: 'with_me',
    status: 'active',
    userId: 'seed_user_6',
    displayName: 'Meera D.',
    createdAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    updatedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
    expiresAt: new Date(Date.now() + 30 * 86400000).toISOString()
  }
];

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

/* ================================================================
   Helper: Convert Firestore doc to plain object
   ================================================================ */
function docToObj(docSnap) {
  const data = docSnap.data();
  // Convert Firestore Timestamps to ISO strings
  const converted = {};
  for (const [key, value] of Object.entries(data)) {
    if (value instanceof Timestamp) {
      converted[key] = value.toDate().toISOString();
    } else {
      converted[key] = value;
    }
  }
  return { id: docSnap.id, ...converted };
}

/* ================================================================
   DataProvider — Dual Mode: Firestore or localStorage fallback
   ================================================================ */
export function DataProvider({ children }) {
  const { user } = useAuth();
  const [posts, setPosts] = useState(() => loadFromStorage(POSTS_KEY, SEED_POSTS));
  const [chats, setChats] = useState(() => loadFromStorage(CHATS_KEY, []));
  const [comments, setComments] = useState(() => loadFromStorage(COMMENTS_KEY, []));
  const [matches, setMatches] = useState(() => loadFromStorage(MATCHES_KEY, []));
  const [toast, setToast] = useState(null);
  const [dataLoading, setDataLoading] = useState(USE_FIREBASE);
  const [fallbackMode, setFallbackMode] = useState(false);

  /* ---- Firestore Real-time Listeners ---- */
  useEffect(() => {
    if (!USE_FIREBASE || fallbackMode) return;

    setDataLoading(true);

    // Posts listener — all active posts
    const postsQuery = query(collection(db, 'posts'), orderBy('createdAt', 'desc'));
    const unsubPosts = onSnapshot(postsQuery, (snapshot) => {
      const postList = snapshot.docs.map(docToObj);
      setPosts(postList.length > 0 ? postList : SEED_POSTS);
      setDataLoading(false);
    }, (error) => {
      console.error('Posts listener error:', error);
      setFallbackMode(true);
      setPosts(loadFromStorage(POSTS_KEY, SEED_POSTS));
      setDataLoading(false);
    });

    // Comments listener
    const unsubComments = onSnapshot(collection(db, 'comments'), (snapshot) => {
      setComments(snapshot.docs.map(docToObj));
    });

    // Matches listener
    const unsubMatches = onSnapshot(collection(db, 'matches'), (snapshot) => {
      setMatches(snapshot.docs.map(docToObj));
    });

    return () => {
      unsubPosts();
      unsubComments();
      unsubMatches();
    };
  }, [fallbackMode]);

  /* ---- Chats listener (user-specific) ---- */
  useEffect(() => {
    if (!USE_FIREBASE || !user?.uid) return;

    const chatsQuery = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', user.uid)
    );

    const unsubChats = onSnapshot(chatsQuery, (snapshot) => {
      setChats(snapshot.docs.map(docToObj));
    });

    return () => unsubChats();
  }, [user?.uid]);

  /* ---- localStorage persistence (fallback mode only) ---- */
  useEffect(() => {
    if (!USE_FIREBASE || fallbackMode) {
      try { localStorage.setItem(POSTS_KEY, JSON.stringify(posts)); } catch(e) { console.error('Storage full:', e); }
    }
  }, [posts, fallbackMode]);
  useEffect(() => {
    if (!USE_FIREBASE || fallbackMode) {
      try { localStorage.setItem(CHATS_KEY, JSON.stringify(chats)); } catch(e) { console.error('Storage full:', e); }
    }
  }, [chats, fallbackMode]);
  useEffect(() => {
    if (!USE_FIREBASE || fallbackMode) {
      try { localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments)); } catch(e) { console.error('Storage full:', e); }
    }
  }, [comments, fallbackMode]);
  useEffect(() => {
    if (!USE_FIREBASE || fallbackMode) {
      try { localStorage.setItem(MATCHES_KEY, JSON.stringify(matches)); } catch(e) { console.error('Storage full:', e); }
    }
  }, [matches, fallbackMode]);

  // Auto-dismiss toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = useCallback((message, icon = 'info') => {
    setToast({ message, icon });
  }, []);

  /* ======== POSTS ======== */
  const createPost = useCallback(async (postData) => {
    const now = new Date().toISOString();
    const newPost = {
      ...postData,
      userId: user?.uid || 'anonymous',
      displayName: user?.displayName || 'Anonymous',
      status: 'active',
      createdAt: now,
      updatedAt: now,
      expiresAt: new Date(Date.now() + 30 * 86400000).toISOString()
    };

    if (USE_FIREBASE) {
      try {
        const docRef = await addDoc(collection(db, 'posts'), newPost);
        newPost.id = docRef.id;

        // Run AI matcher
        const allPosts = posts.filter(p => p.id !== newPost.id);
        const newMatches = findMatches(newPost, allPosts);
        if (newMatches.length > 0) {
          for (const match of newMatches) {
            await addDoc(collection(db, 'matches'), match);
          }
          showToast(`🤖 ${newMatches.length} potential match${newMatches.length > 1 ? 'es' : ''} found!`, 'auto_awesome');
        }
      } catch (err) {
        console.error('Failed to create post:', err);
        setFallbackMode(true);
        showToast(`Firebase Error: ${err.message}`, 'error');
        // Fallback to local
        newPost.id = `post_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
        setPosts(prev => [newPost, ...prev]);
      }
    } else {
      newPost.id = `post_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
      setPosts(prev => {
        const updated = [newPost, ...prev];
        const newMatches = findMatches(newPost, prev);
        if (newMatches.length > 0) {
          setMatches(prevM => [...newMatches, ...prevM]);
          showToast(`🤖 ${newMatches.length} potential match${newMatches.length > 1 ? 'es' : ''} found!`, 'auto_awesome');
        }
        return updated;
      });
    }

    showToast(
      newPost.type === 'lost'
        ? '📢 Lost item posted! Nearby users will be alerted.'
        : '🙌 Found item posted! Helping someone find their belongings.',
      'check_circle'
    );
    return newPost;
  }, [user, posts, showToast]);

  const updatePost = useCallback(async (id, updates) => {
    const updatedData = { ...updates, updatedAt: new Date().toISOString() };

    if (USE_FIREBASE) {
      try {
        await updateDoc(doc(db, 'posts', id), updatedData);
        // onSnapshot will update local state
      } catch (err) {
        console.error('Failed to update post:', err);
        // Fallback: update locally on error
        setPosts(prev => prev.map(p => p.id === id ? { ...p, ...updatedData } : p));
      }
    } else {
      setPosts(prev => prev.map(p => p.id === id ? { ...p, ...updatedData } : p));
    }
  }, []);

  const deletePost = useCallback(async (id) => {
    if (USE_FIREBASE) {
      try {
        await deleteDoc(doc(db, 'posts', id));
        // onSnapshot will update local state
      } catch (err) {
        console.error('Failed to delete post:', err);
        setPosts(prev => prev.filter(p => p.id !== id));
      }
    } else {
      setPosts(prev => prev.filter(p => p.id !== id));
    }
    showToast('Post deleted', 'delete');
  }, [showToast]);

  const resolvePost = useCallback((id) => {
    updatePost(id, { status: 'resolved' });
    showToast('🎉 Item marked as returned!', 'celebration');
  }, [updatePost, showToast]);

  /* ======== COMMENTS ======== */
  const addComment = useCallback(async (postId, text) => {
    const comment = {
      postId,
      userId: user?.uid,
      displayName: user?.displayName || 'Anonymous',
      text,
      createdAt: new Date().toISOString()
    };

    if (USE_FIREBASE) {
      try {
        const docRef = await addDoc(collection(db, 'comments'), comment);
        comment.id = docRef.id;
      } catch (err) {
        console.error('Failed to add comment:', err);
        comment.id = `comment_${Date.now()}`;
        setComments(prev => [...prev, comment]);
      }
    } else {
      comment.id = `comment_${Date.now()}`;
      setComments(prev => [...prev, comment]);
    }
    return comment;
  }, [user]);

  const getComments = useCallback((postId) => {
    return comments.filter(c => c.postId === postId);
  }, [comments]);

  /* ======== CHATS ======== */
  const startChat = useCallback(async (postId, otherUserId, otherUserName) => {
    const existingChat = chats.find(c => c.postId === postId && c.participants?.includes(user?.uid));
    if (existingChat) return existingChat;

    const anonMe = `User-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const anonOther = `${otherUserName?.split(' ')[0] || 'Finder'}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

    const chat = {
      postId,
      participants: [user?.uid, otherUserId],
      participantNames: { [user?.uid]: anonMe, [otherUserId]: anonOther },
      messages: [],
      lastMessage: '',
      lastMessageAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    if (USE_FIREBASE) {
      try {
        const docRef = await addDoc(collection(db, 'chats'), chat);
        chat.id = docRef.id;
      } catch (err) {
        console.error('Failed to start chat:', err);
        chat.id = `chat_${Date.now()}`;
        setChats(prev => [chat, ...prev]);
      }
    } else {
      chat.id = `chat_${Date.now()}`;
      setChats(prev => [chat, ...prev]);
    }
    return chat;
  }, [user, chats]);

  const sendMessage = useCallback(async (chatId, text, photoUrl = null) => {
    const msg = {
      id: `msg_${Date.now()}`,
      senderId: user?.uid,
      text,
      photoUrl,
      readAt: null,
      createdAt: new Date().toISOString()
    };

    const updates = (c) => ({
      ...c,
      messages: [...(c.messages || []), msg],
      lastMessage: text || '📷 Photo',
      lastMessageAt: msg.createdAt
    });

    if (USE_FIREBASE) {
      try {
        const chatDoc = chats.find(c => c.id === chatId);
        if (chatDoc) {
          await updateDoc(doc(db, 'chats', chatId), {
            messages: [...(chatDoc.messages || []), msg],
            lastMessage: text || '📷 Photo',
            lastMessageAt: msg.createdAt
          });
        }
        // onSnapshot will update local state automatically
      } catch (err) {
        console.error('Failed to send message:', err);
        // Fallback: update locally on error
        setChats(prev => prev.map(c => c.id === chatId ? updates(c) : c));
      }
    } else {
      // localStorage fallback — update locally
      setChats(prev => prev.map(c => c.id === chatId ? updates(c) : c));
    }
    return msg;
  }, [user, chats]);

  const getChat = useCallback((chatId) => chats.find(c => c.id === chatId), [chats]);
  const getUserChats = useCallback(() => chats.filter(c => c.participants?.includes(user?.uid)), [chats, user]);

  /* ======== MATCHES ======== */
  const getPostMatches = useCallback((postId) => matches.filter(m => m.lostPostId === postId || m.foundPostId === postId), [matches]);

  const value = {
    posts,
    chats,
    comments,
    matches,
    toast,
    dataLoading,
    isFirestore: USE_FIREBASE,
    setToast,
    showToast,
    createPost,
    updatePost,
    deletePost,
    resolvePost,
    addComment,
    getComments,
    startChat,
    sendMessage,
    getChat,
    getUserChats,
    getPostMatches
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
