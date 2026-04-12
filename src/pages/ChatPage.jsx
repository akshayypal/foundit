import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import ChatBubble from '../components/ChatBubble';

export default function ChatPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getChat, sendMessage, posts } = useData();
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const messagesEndRef = useRef(null);

  const chat = getChat(id);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat?.messages?.length]);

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

  const otherUserId = chat.participants?.find(uid => uid !== user?.uid);
  const otherName = chat.participantNames?.[otherUserId] || 'Unknown';
  const relatedPost = posts.find(p => p.id === chat.postId);
  const messages = chat.messages || [];

  const handleSend = () => {
    if (!message.trim()) return;
    sendMessage(id, message.trim());
    setMessage('');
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

        {messages.map((msg) => (
          <ChatBubble
            key={msg.id}
            message={msg}
            isSent={msg.senderId === user?.uid}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="chat-input-bar">
        <button style={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--outline)',
          flexShrink: 0
        }}>
          <span className="material-symbols-rounded">add_photo_alternate</span>
        </button>
        <input
          className="chat-input"
          type="text"
          placeholder="Type a message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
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
