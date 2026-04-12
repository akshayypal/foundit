import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { timeAgo, truncate } from '../utils/helpers';

export default function ChatListPage() {
  const navigate = useNavigate();
  const { getUserChats, posts } = useData();
  const { user } = useAuth();
  const chats = getUserChats();

  if (!user) {
    return (
      <div className="page">
        <div className="empty-state">
          <span className="material-symbols-rounded empty-state-icon">lock</span>
          <h3 className="empty-state-title">Sign in to view chats</h3>
          <button className="btn btn-primary" onClick={() => navigate('/')}>Sign In</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="text-headline-lg">Messages</h1>
      </div>

      <div className="page-content">
        {chats.length > 0 ? (
          <div className="flex flex-col gap-md stagger-children">
            {chats.map(chat => {
              const otherUserId = chat.participants?.find(id => id !== user.uid);
              const otherName = chat.participantNames?.[otherUserId] || 'Unknown';
              const relatedPost = posts.find(p => p.id === chat.postId);
              const lastMsg = chat.messages?.[chat.messages.length - 1];
              const unread = lastMsg && lastMsg.senderId !== user.uid && !lastMsg.readAt;

              return (
                <div
                  key={chat.id}
                  className="card card-interactive"
                  onClick={() => navigate(`/chat/${chat.id}`)}
                  style={{
                    display: 'flex',
                    gap: 'var(--space-md)',
                    padding: 'var(--space-md)'
                  }}
                >
                  <div className={`avatar ${unread ? 'avatar-halo' : ''}`}>
                    {otherName.charAt(0).toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="flex items-center justify-between">
                      <h3 className="text-title-md truncate">{otherName}</h3>
                      <span className="text-label-md text-muted">
                        {chat.lastMessageAt ? timeAgo(chat.lastMessageAt) : ''}
                      </span>
                    </div>
                    {relatedPost && (
                      <p className="text-label-md text-primary" style={{ marginBottom: 2 }}>
                        Re: {truncate(relatedPost.title, 30)}
                      </p>
                    )}
                    <p className={`text-body-md truncate ${unread ? '' : 'text-muted'}`}
                       style={{ fontWeight: unread ? 600 : 400 }}>
                      {chat.lastMessage || 'No messages yet'}
                    </p>
                  </div>
                  {unread && (
                    <div style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: 'var(--primary)',
                      alignSelf: 'center',
                      flexShrink: 0
                    }} />
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <span className="material-symbols-rounded empty-state-icon">chat_bubble_outline</span>
            <h3 className="empty-state-title">No conversations yet</h3>
            <p className="empty-state-desc">Start a chat by responding to a lost or found item</p>
            <button className="btn btn-primary" onClick={() => navigate('/feed')}>
              Browse Items
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
