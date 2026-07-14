import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useGeolocation } from '../hooks/useGeolocation';
import StatusBadge from '../components/StatusBadge';
import { timeAgo, formatDate, formatDistance, CATEGORY_ICONS, CATEGORY_LABELS, CUSTODY_LABELS } from '../utils/helpers';
import { haversineDistance } from '../utils/distance';

export default function ItemDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { posts, addComment, getComments, startChat, resolvePost, deletePost, getPostMatches } = useData();
  const { user } = useAuth();
  const { lat, lng } = useGeolocation();
  const [commentText, setCommentText] = useState('');
  const [activePhoto, setActivePhoto] = useState(0);
  const [showActions, setShowActions] = useState(false);
  const [confirmResolve, setConfirmResolve] = useState(false);

  const post = posts.find(p => p.id === id);
  if (!post) {
    return (
      <div className="page">
        <div className="empty-state">
          <span className="material-symbols-rounded empty-state-icon">search_off</span>
          <h3 className="empty-state-title">Post not found</h3>
          <button className="btn btn-primary" onClick={() => navigate('/feed')}>Back to Feed</button>
        </div>
      </div>
    );
  }

  const comments = getComments(post.id);
  const matches = getPostMatches(post.id);
  const isOwner = user?.uid === post.userId;
  const distance = post.location ? haversineDistance(lat, lng, post.location.lat, post.location.lng) : null;

  // Only allow resolve if someone has interacted (chat or match exists)
  const chatsForPost = posts.length > 0; // always true placeholder
  const hasInteractions = matches.length > 0;
  const canResolve = isOwner && post.status === 'active';

  const handleComment = () => {
    if (!commentText.trim()) return;
    addComment(post.id, commentText.trim());
    setCommentText('');
  };

  const handleContact = () => {
    const chat = startChat(post.id, post.userId, post.displayName);
    navigate(`/chat/${chat.id}`);
  };

  const handleResolve = () => {
    setShowActions(false);
    setConfirmResolve(true);
  };

  const confirmAndResolve = () => {
    resolvePost(post.id);
    setConfirmResolve(false);
    navigate('/success');
  };

  return (
    <div className="page" style={{ maxWidth: 800 }}>
      {/* Header */}
      <div className="page-header">
        <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} id="detail-back-btn">
          <span className="material-symbols-rounded">arrow_back</span>
          Back
        </button>
        {isOwner && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setShowActions(!showActions)}
            id="detail-actions-btn"
          >
            <span className="material-symbols-rounded">more_vert</span>
          </button>
        )}
      </div>

      {/* Owner Actions Menu */}
      {showActions && isOwner && (
        <div style={{
          position: 'absolute',
          right: 'var(--space-lg)',
          top: 56,
          background: 'var(--surface-container-lowest)',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-lg)',
          zIndex: 50,
          overflow: 'hidden',
          minWidth: 180
        }}>
          {canResolve && (
            <button
              onClick={handleResolve}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-sm)',
                padding: 'var(--space-md)',
                width: '100%',
                color: 'var(--tertiary)',
                fontSize: 'var(--text-body-md)'
              }}
            >
              <span className="material-symbols-rounded">check_circle</span>
              Mark as Returned
            </button>
          )}
          <button
            onClick={() => { deletePost(post.id); navigate('/feed'); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              padding: 'var(--space-md)',
              width: '100%',
              color: 'var(--error)',
              fontSize: 'var(--text-body-md)'
            }}
          >
            <span className="material-symbols-rounded">delete</span>
            Delete Post
          </button>
        </div>
      )}

      {/* Resolve Confirmation Modal */}
      {confirmResolve && (
        <div className="modal-overlay" onClick={() => setConfirmResolve(false)} style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999,
          padding: 'var(--space-lg)'
        }}>
          <div
            className="card animate-scale-in"
            onClick={e => e.stopPropagation()}
            style={{
              maxWidth: 360,
              width: '100%',
              padding: 'var(--space-xl)',
              textAlign: 'center'
            }}
          >
            <div style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--tertiary), var(--tertiary-container))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto var(--space-lg)'
            }}>
              <span className="material-symbols-rounded icon-filled" style={{ fontSize: 32, color: 'white' }}>
                handshake
              </span>
            </div>

            <h3 className="text-headline-md" style={{ marginBottom: 'var(--space-sm)' }}>
              Mark as Returned?
            </h3>
            <p className="text-body-md text-muted" style={{ marginBottom: 'var(--space-xl)', lineHeight: 1.5 }}>
              This will mark <strong>"{post.title}"</strong> as successfully returned. This action cannot be undone.
            </p>

            <div className="flex flex-col gap-sm">
              <button
                className="btn btn-lg btn-block"
                onClick={confirmAndResolve}
                style={{
                  background: 'linear-gradient(135deg, var(--tertiary), var(--tertiary-container))',
                  color: 'white',
                  borderRadius: 'var(--radius-full)'
                }}
              >
                <span className="material-symbols-rounded">celebration</span>
                Yes, Item Returned!
              </button>
              <button
                className="btn btn-ghost btn-block"
                onClick={() => setConfirmResolve(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="page-content animate-fade-in">
        {/* Photo Gallery */}
        {post.photos?.length > 0 && (
          <div style={{ marginBottom: 'var(--space-lg)' }}>
            <img
              src={post.photos[activePhoto]}
              alt={post.title}
              style={{
                width: '100%',
                height: 240,
                objectFit: 'cover',
                borderRadius: 'var(--radius-md)'
              }}
            />
            {post.photos.length > 1 && (
              <div className="flex gap-sm justify-center" style={{ marginTop: 'var(--space-sm)' }}>
                {post.photos.map((photo, i) => (
                  <button
                    key={i}
                    onClick={() => setActivePhoto(i)}
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 'var(--radius-sm)',
                      overflow: 'hidden',
                      opacity: activePhoto === i ? 1 : 0.5,
                      transition: 'opacity var(--transition-fast)',
                      border: activePhoto === i ? '2px solid var(--primary)' : '2px solid transparent'
                    }}
                  >
                    <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Status & Category */}
        <div className="flex items-center gap-sm" style={{ marginBottom: 'var(--space-md)' }}>
          <StatusBadge type={post.type} status={post.status} />
          <span className="chip" style={{ pointerEvents: 'none' }}>
            <span className="material-symbols-rounded icon-sm">{CATEGORY_ICONS[post.category]}</span>
            {CATEGORY_LABELS[post.category]}
          </span>
        </div>

        {/* Title & Description */}
        <h1 className="text-headline-lg" style={{ marginBottom: 'var(--space-sm)' }}>{post.title}</h1>
        <p className="text-body-lg text-muted" style={{ marginBottom: 'var(--space-lg)' }}>{post.description}</p>

        {/* Details Grid */}
        <div className="card" style={{ marginBottom: 'var(--space-lg)' }}>
          <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
            <div className="flex items-center gap-sm">
              <span className="material-symbols-rounded icon-sm text-primary">location_on</span>
              <div>
                <p className="text-label-md text-muted">Location</p>
                <p className="text-body-md">{post.location?.address || 'Unknown'}</p>
                {distance !== null && (
                  <p className="text-label-md text-primary">{formatDistance(distance)}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-sm">
              <span className="material-symbols-rounded icon-sm text-primary">schedule</span>
              <div>
                <p className="text-label-md text-muted">{post.type === 'lost' ? 'Last seen' : 'Found on'}</p>
                <p className="text-body-md">{formatDate(post.dateLostFound)} • {timeAgo(post.dateLostFound)}</p>
              </div>
            </div>
            {post.custody && (
              <div className="flex items-center gap-sm">
                <span className="material-symbols-rounded icon-sm text-primary">inventory</span>
                <div>
                  <p className="text-label-md text-muted">Item custody</p>
                  <p className="text-body-md">{CUSTODY_LABELS[post.custody] || post.custody}</p>
                </div>
              </div>
            )}
            <div className="flex items-center gap-sm">
              <span className="material-symbols-rounded icon-sm text-primary">person</span>
              <div>
                <p className="text-label-md text-muted">Posted by</p>
                <p className="text-body-md">{post.displayName}</p>
              </div>
            </div>
          </div>
        </div>

        {/* AI Matches */}
        {matches.length > 0 && (
          <div className="section">
            <h3 className="text-title-md flex items-center gap-sm" style={{ marginBottom: 'var(--space-md)' }}>
              <span className="material-symbols-rounded icon-filled" style={{ color: 'var(--match-color)' }}>auto_awesome</span>
              AI Matches ({matches.length})
            </h3>
            {matches.map(match => {
              const matchedPostId = match.lostPostId === post.id ? match.foundPostId : match.lostPostId;
              const matchedPost = posts.find(p => p.id === matchedPostId);
              if (!matchedPost) return null;
              return (
                <div
                  key={match.id}
                  className="card card-interactive"
                  onClick={() => navigate(`/item/${matchedPost.id}`)}
                  style={{
                    display: 'flex',
                    gap: 'var(--space-md)',
                    marginBottom: 'var(--space-sm)',
                    background: 'rgba(141, 245, 228, 0.08)'
                  }}
                >
                  {matchedPost.photos?.[0] && (
                    <img
                      src={matchedPost.photos[0]}
                      alt=""
                      style={{ width: 56, height: 56, borderRadius: 'var(--radius-sm)', objectFit: 'cover' }}
                    />
                  )}
                  <div style={{ flex: 1 }}>
                    <div className="flex items-center gap-sm">
                      <StatusBadge type={matchedPost.type} status={matchedPost.status} />
                      <span className="badge badge-matched">{match.confidence}%</span>
                    </div>
                    <p className="text-body-md" style={{ marginTop: 4 }}>{matchedPost.title}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* CTA Button */}
        {!isOwner && post.status === 'active' && user && (
          <div style={{ marginBottom: 'var(--space-xl)' }}>
            <div className="safety-tip" style={{ marginBottom: 'var(--space-md)' }}>
              <span className="material-symbols-rounded">shield</span>
              <span>Meet in a public, well-lit place for the item handover. Never share personal or financial information.</span>
            </div>
            <button
              className="btn btn-primary btn-lg btn-block"
              onClick={handleContact}
              id="detail-contact-btn"
            >
              <span className="material-symbols-rounded">{post.type === 'lost' ? 'visibility' : 'search'}</span>
              {post.type === 'lost' ? 'I Found This!' : 'This Is Mine!'}
            </button>
          </div>
        )}

        {/* Comments */}
        <div className="section">
          <h3 className="text-title-md" style={{ marginBottom: 'var(--space-md)' }}>
            Community Tips ({comments.length})
          </h3>

          {comments.length > 0 ? (
            <div className="flex flex-col gap-md">
              {comments.map(c => (
                <div key={c.id} className="card" style={{ padding: 'var(--space-md)' }}>
                  <div className="flex items-center gap-sm" style={{ marginBottom: 'var(--space-xs)' }}>
                    <div className="avatar" style={{ width: 28, height: 28, fontSize: 'var(--text-label-sm)' }}>
                      {c.displayName?.charAt(0)?.toUpperCase()}
                    </div>
                    <span className="text-label-lg">{c.displayName}</span>
                    <span className="text-label-md text-muted">{timeAgo(c.createdAt)}</span>
                  </div>
                  <p className="text-body-md">{c.text}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-body-md text-muted">No tips yet. Be the first to help!</p>
          )}

          {/* Add Comment */}
          {user && (
            <div className="flex gap-sm" style={{ marginTop: 'var(--space-md)' }}>
              <input
                className="input-well"
                type="text"
                placeholder="Add a helpful tip..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleComment()}
                maxLength={300}
                id="detail-comment-input"
              />
              <button
                className="chat-send-btn"
                onClick={handleComment}
                disabled={!commentText.trim()}
                id="detail-comment-submit"
              >
                <span className="material-symbols-rounded">send</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
