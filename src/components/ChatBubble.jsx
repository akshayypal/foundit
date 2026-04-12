import { formatTime } from '../utils/helpers';

export default function ChatBubble({ message, isSent }) {
  return (
    <div className={`chat-bubble ${isSent ? 'chat-bubble-sent' : 'chat-bubble-received'}`}>
      {message.photoUrl && (
        <img
          src={message.photoUrl}
          alt="Shared photo"
          style={{
            width: '100%',
            maxWidth: 200,
            borderRadius: 'var(--radius-sm)',
            marginBottom: 'var(--space-xs)'
          }}
        />
      )}
      {message.text && <p style={{ margin: 0 }}>{message.text}</p>}
      <div className="chat-bubble-time">
        {formatTime(message.createdAt)}
        {isSent && (
          <span className="material-symbols-rounded" style={{ fontSize: 14, marginLeft: 4 }}>
            {message.readAt ? 'done_all' : 'done'}
          </span>
        )}
      </div>
    </div>
  );
}
