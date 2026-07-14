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
          <span className={`msg-ticks ${message.readAt ? 'read' : ''}`}>
            {message.readAt ? '✓✓' : '✓'}
          </span>
        )}
      </div>
    </div>
  );
}
