import { useState, useRef, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useGeolocation } from '../hooks/useGeolocation';
import ChatBubble from '../components/ChatBubble';
import MapView from '../components/MapView';
import { doc, setDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase';

const USE_FIREBASE = isFirebaseConfigured();

const SAFE_SPOTS = [
  { label: '🏛️ Police Station', icon: 'local_police' },
  { label: '☕ Nearest Café', icon: 'local_cafe' },
  { label: '🏪 Mall Entrance', icon: 'storefront' },
  { label: '🏫 College Gate', icon: 'school' },
  { label: '📍 Custom Location', icon: 'add_location' }
];

/* ---- Date helper ---- */
function getDateLabel(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const msgDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = Math.floor((today - msgDay) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: diff > 365 ? 'numeric' : undefined });
}

function isSameDay(a, b) {
  if (!a || !b) return false;
  const da = new Date(a);
  const db_ = new Date(b);
  return da.getFullYear() === db_.getFullYear() &&
    da.getMonth() === db_.getMonth() &&
    da.getDate() === db_.getDate();
}

export default function ChatPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getChat, sendMessage, posts } = useData();
  const { user } = useAuth();
  const { lat, lng } = useGeolocation();
  const [message, setMessage] = useState('');
  const [showMeetupPicker, setShowMeetupPicker] = useState(false);
  const [meetupAccepted, setMeetupAccepted] = useState(false);
  const [isTyping, setIsTyping] = useState(false);        // other user typing
  const messagesEndRef = useRef(null);
  const typingTimerRef = useRef(null);

  const chat = getChat(id);
  const otherUserId = chat?.participants?.find(uid => uid !== user?.uid);

  /* ---- Scroll to bottom ---- */
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [chat?.messages?.length, scrollToBottom]);

  /* ---- Typing indicator: listen to other user's typing doc ---- */
  useEffect(() => {
    if (!USE_FIREBASE || !id || !otherUserId) return;
    const typingDocRef = doc(db, 'chats', id, 'typing', otherUserId);
    const unsub = onSnapshot(typingDocRef, (snap) => {
      if (!snap.exists()) { setIsTyping(false); return; }
      const data = snap.data();
      if (!data?.typing) { setIsTyping(false); return; }
      // Show typing if updated within last 3 seconds
      const ts = data.updatedAt?.toDate?.() || new Date(0);
      setIsTyping(Date.now() - ts.getTime() < 3000);
    });
    return () => unsub();
  }, [id, otherUserId]);

  /* ---- Input handler: send typing event to Firestore ---- */
  const handleInputChange = (e) => {
    setMessage(e.target.value);
    if (!USE_FIREBASE || !user?.uid) return;
    // Write typing indicator
    const typingDocRef = doc(db, 'chats', id, 'typing', user.uid);
    setDoc(typingDocRef, { typing: true, uid: user.uid, updatedAt: serverTimestamp() }, { merge: true })
      .catch(() => {}); // silent fail
    // Debounce clear
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      setDoc(typingDocRef, { typing: false, uid: user.uid, updatedAt: serverTimestamp() }, { merge: true })
        .catch(() => {});
    }, 2000);
  };

  /* ---- Mark messages read when chat is opened ---- */
  useEffect(() => {
    if (!USE_FIREBASE || !id || !user?.uid) return;
    const chatDocRef = doc(db, 'chats', id);
    setDoc(chatDocRef, { [`lastRead_${user.uid}`]: serverTimestamp() }, { merge: true })
      .catch(() => {});
  }, [id, user?.uid]);

  /* ---- Scroll on input focus (mobile keyboard) ---- */
  const handleInputFocus = () => {
    setTimeout(scrollToBottom, 350);
  };

  if (!chat) {
    return (
      <div className="page">
        <div className="empty-state">
          <span className="material-symbols-rounded empty-state-icon">chat_error</span>
          <h3 className="empty-state-title">Chat not found</h3>
          <button className="btn btn-primary" onClick={() => navigate('/chats')}>Back to Chats</button>
        </div>
      </div>
    );
  }

  const otherName = chat.participantNames?.[otherUserId] || 'Unknown';
  const relatedPost = posts.find(p => p.id === chat.postId);
  const messages = chat.messages || [];

  // Check if a meetup has been suggested
  const meetupMessage = messages.find(m => m.text?.startsWith('📍 Meet-up suggested:'));

  const handleSend = () => {
    if (!message.trim()) return;
    sendMessage(id, message.trim());
    setMessage('');
    // Clear typing indicator immediately on send
    if (USE_FIREBASE && user?.uid) {
      clearTimeout(typingTimerRef.current);
      const typingDocRef = doc(db, 'chats', id, 'typing', user.uid);
      setDoc(typingDocRef, { typing: false, uid: user.uid, updatedAt: serverTimestamp() }, { merge: true })
        .catch(() => {});
    }
  };

  const handleSuggestMeetup = (spot) => {
    const meetupText = `📍 Meet-up suggested: ${spot.label}\n🕐 Let me know a convenient time!\n📌 Near current location`;
    sendMessage(id, meetupText);
    setShowMeetupPicker(false);
  };

  const handleAcceptMeetup = () => {
    sendMessage(id, '✅ Meet-up accepted! I\'ll be there. Let\'s confirm the time.');
    setMeetupAccepted(true);
  };

  /* ---- Build message list with date separators ---- */
  const renderMessages = () => {
    const items = [];
    messages.forEach((msg, idx) => {
      const isSent = msg.senderId === user?.uid;
      const isMeetup = msg.text?.startsWith('📍 Meet-up suggested:');
      const isAccept = msg.text?.startsWith('✅ Meet-up accepted');

      // Date separator
      const prevMsg = messages[idx - 1];
      if (idx === 0 || !isSameDay(prevMsg?.createdAt, msg.createdAt)) {
        items.push(
          <div key={`sep-${msg.id}`} className="chat-date-sep">
            {getDateLabel(msg.createdAt)}
          </div>
        );
      }

      // Meetup card
      if (isMeetup) {
        items.push(
          <div key={msg.id} style={{
            padding: 'var(--space-sm) var(--space-lg)',
            display: 'flex',
            justifyContent: isSent ? 'flex-end' : 'flex-start'
          }}>
            <div style={{
              maxWidth: 280,
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              background: isSent
                ? 'linear-gradient(135deg, var(--primary), var(--primary-container))'
                : 'var(--surface-container-lowest)',
              boxShadow: 'var(--shadow-sm)'
            }}>
              {/* Mini Map */}
              <MapView
                posts={[]}
                center={[lat, lng]}
                zoom={15}
                showUserLocation={true}
                userLocation={{ lat, lng }}
                height="120px"
                style={{ borderRadius: 0 }}
              />
              <div style={{
                padding: 'var(--space-md)',
                color: isSent ? 'white' : 'var(--on-surface)'
              }}>
                <p style={{ fontWeight: 600, marginBottom: 4, fontSize: 'var(--text-body-md)' }}>
                  {msg.text.split('\n')[0]}
                </p>
                <p style={{ fontSize: 'var(--text-label-md)', opacity: 0.8 }}>
                  {msg.text.split('\n').slice(1).join(' · ')}
                </p>
                {/* Accept button (for received meetups) */}
                {!isSent && !meetupAccepted && (
                  <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-sm)' }}>
                    <button
                      className="btn btn-sm"
                      onClick={handleAcceptMeetup}
                      style={{
                        flex: 1,
                        background: 'var(--tertiary)',
                        color: 'white',
                        borderRadius: 'var(--radius-full)'
                      }}
                    >
                      ✅ Accept
                    </button>
                    <button
                      className="btn btn-sm"
                      onClick={() => setShowMeetupPicker(true)}
                      style={{
                        flex: 1,
                        background: 'var(--surface-container)',
                        color: 'var(--on-surface)',
                        borderRadius: 'var(--radius-full)'
                      }}
                    >
                      📍 Suggest Alt
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
        return;
      }

      // Accept confirmation chip
      if (isAccept) {
        items.push(
          <div key={msg.id} style={{
            padding: 'var(--space-sm) var(--space-lg)',
            display: 'flex',
            justifyContent: 'center'
          }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              padding: 'var(--space-sm) var(--space-lg)',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(0, 103, 92, 0.08)',
              color: 'var(--tertiary)',
              fontWeight: 600,
              fontSize: 'var(--text-label-md)'
            }}>
              <span className="material-symbols-rounded icon-filled" style={{ fontSize: 16 }}>check_circle</span>
              Meet-up confirmed!
            </div>
          </div>
        );
        return;
      }

      // Normal chat bubble with read receipts
      items.push(
        <ChatBubble
          key={msg.id}
          message={msg}
          isSent={isSent}
        />
      );
    });
    return items;
  };

  return (
    <div className="page" style={{ paddingBottom: 0 }}>
      {/* Header */}
      <div className="page-header" style={{
        borderBottom: '1px solid rgba(159, 172, 215, 0.1)'
      }}>
        <div className="flex items-center gap-md">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/chats')} style={{ padding: '0.5rem' }}>
            <span className="material-symbols-rounded">arrow_back</span>
          </button>
          <div className="avatar avatar-halo" style={{ width: 36, height: 36 }}>
            {otherName.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-title-md" style={{ lineHeight: 1.2 }}>{otherName}</h2>
            {relatedPost && (
              <p className="text-label-md text-muted truncate" style={{ maxWidth: 180 }}>
                Re: {relatedPost.title}
              </p>
            )}
          </div>
        </div>
        <button className="btn btn-ghost btn-sm" style={{ padding: '0.5rem' }}>
          <span className="material-symbols-rounded">more_vert</span>
        </button>
      </div>

      {/* Safety Tip */}
      <div className="safety-tip" style={{ margin: 'var(--space-md) var(--space-lg)', borderRadius: 'var(--radius-md)' }}>
        <span className="material-symbols-rounded">shield</span>
        <span className="text-label-md">Meet in a public, well-lit place for the item handover.</span>
      </div>

      {/* Messages */}
      <div className="chat-container" style={{ flex: 1, overflowY: 'auto' }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', padding: 'var(--space-2xl)' }}>
            <span className="material-symbols-rounded" style={{ fontSize: 48, color: 'var(--outline-variant)', display: 'block', marginBottom: 'var(--space-sm)' }}>
              waving_hand
            </span>
            <p className="text-body-md text-muted">Say hello and help reunite this item with its owner!</p>
          </div>
        )}

        {renderMessages()}

        {/* Typing indicator */}
        {isTyping && (
          <div className="typing-indicator">
            <div className="typing-dot" />
            <div className="typing-dot" />
            <div className="typing-dot" />
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Meet-up Picker Modal */}
      {showMeetupPicker && (
        <div style={{
          position: 'absolute',
          bottom: 70,
          left: 0,
          right: 0,
          zIndex: 50,
          padding: 'var(--space-md)',
          animation: 'slideUp 250ms ease forwards'
        }}>
          <div className="card card-elevated" style={{ padding: 'var(--space-lg)', maxWidth: 400, margin: '0 auto' }}>
            <div className="flex items-center justify-between" style={{ marginBottom: 'var(--space-md)' }}>
              <h3 className="text-title-md">
                <span className="material-symbols-rounded icon-sm" style={{ marginRight: 6 }}>location_on</span>
                Suggest Meet-up
              </h3>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => setShowMeetupPicker(false)}
                style={{ padding: '0.25rem' }}
              >
                <span className="material-symbols-rounded">close</span>
              </button>
            </div>

            <p className="text-label-md text-muted" style={{ marginBottom: 'var(--space-md)' }}>
              Choose a safe, public spot to hand over the item
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
              {SAFE_SPOTS.map((spot) => (
                <button
                  key={spot.label}
                  onClick={() => handleSuggestMeetup(spot)}
                  className="card card-interactive"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-md)',
                    padding: 'var(--space-md)',
                    textAlign: 'left'
                  }}
                >
                  <span className="material-symbols-rounded" style={{
                    fontSize: 24,
                    color: 'var(--primary)',
                    width: 40,
                    height: 40,
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(0, 91, 176, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {spot.icon}
                  </span>
                  <span className="text-body-md">{spot.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Input Bar */}
      <div className="chat-input-bar">
        {/* Meet-up button */}
        <button
          onClick={() => setShowMeetupPicker(!showMeetupPicker)}
          style={{
            width: 40,
            height: 40,
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: showMeetupPicker ? 'var(--primary)' : 'var(--outline)',
            background: showMeetupPicker ? 'rgba(0, 91, 176, 0.08)' : 'transparent',
            flexShrink: 0,
            transition: 'all var(--transition-fast)',
            border: 'none',
            cursor: 'pointer'
          }}
          title="Suggest meet-up location"
        >
          <span className="material-symbols-rounded">location_on</span>
        </button>
        <input
          className="chat-input"
          type="text"
          placeholder="Type a message..."
          value={message}
          onChange={handleInputChange}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          onFocus={handleInputFocus}
          id="chat-message-input"
        />
        <button
          className="chat-send-btn"
          onClick={handleSend}
          disabled={!message.trim()}
          id="chat-send-btn"
        >
          <span className="material-symbols-rounded">send</span>
        </button>
      </div>
    </div>
  );
}
