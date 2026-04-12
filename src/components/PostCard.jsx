import { useNavigate } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { timeAgo, formatDistance, CATEGORY_ICONS } from '../utils/helpers';
import { haversineDistance } from '../utils/distance';
import { useGeolocation } from '../hooks/useGeolocation';

export default function PostCard({ post, style }) {
  const navigate = useNavigate();
  const { lat, lng } = useGeolocation();

  const distance = post.location
    ? haversineDistance(lat, lng, post.location.lat, post.location.lng)
    : null;

  return (
    <article
      className="post-card card-interactive"
      style={style}
      onClick={() => navigate(`/item/${post.id}`)}
      id={`post-card-${post.id}`}
    >
      {post.photos?.[0] && (
        <img
          src={post.photos[0]}
          alt={post.title}
          className="post-card-image"
          loading="lazy"
        />
      )}
      <div className="post-card-body">
        <div className="post-card-meta">
          <StatusBadge type={post.type} status={post.status} />
          <span className="text-label-md text-muted" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span className="material-symbols-rounded icon-sm">{CATEGORY_ICONS[post.category] || 'category'}</span>
          </span>
        </div>
        <h3 className="post-card-title">{post.title}</h3>
        {post.description && (
          <p className="post-card-desc">{post.description}</p>
        )}
        <div className="post-card-footer">
          <span className="post-card-location">
            <span className="material-symbols-rounded icon-sm">location_on</span>
            {distance !== null ? formatDistance(distance) : post.location?.address}
          </span>
          <span className="post-card-time">{timeAgo(post.createdAt)}</span>
        </div>
      </div>
    </article>
  );
}
