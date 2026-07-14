import { useState, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { timeAgo, formatDistance, CATEGORY_ICONS } from '../utils/helpers';
import { haversineDistance } from '../utils/distance';
import { useGeolocation } from '../hooks/useGeolocation';

function getDistanceChipClass(distanceM) {
  if (distanceM === null) return null;
  if (distanceM < 500) return 'near';
  if (distanceM < 2000) return 'mid';
  return 'far';
}

function DistanceChip({ distance }) {
  if (distance === null) return null;
  const cls = getDistanceChipClass(distance);
  return (
    <span className={`distance-chip ${cls}`}>
      <span className="material-symbols-rounded" style={{ fontSize: 12 }}>near_me</span>
      {formatDistance(distance)}
    </span>
  );
}

function CategoryCircle({ category }) {
  const icon = CATEGORY_ICONS[category] || 'category';
  return (
    <span className="category-icon-circle">
      <span className="material-symbols-rounded icon-sm">{icon}</span>
    </span>
  );
}

function PostCard({ post, style }) {
  const navigate = useNavigate();
  const { lat, lng } = useGeolocation();
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const distance = post.location
    ? haversineDistance(lat, lng, post.location.lat, post.location.lng)
    : null;

  const hasPhoto = post.photos?.[0] && !imgError;

  return (
    <article
      className="post-card card-interactive"
      style={style}
      onClick={() => navigate(`/item/${post.id}`)}
      id={`post-card-${post.id}`}
    >
      {/* Image area with skeleton */}
      {post.photos?.[0] && (
        <div className="post-card-image-wrap">
          {/* Skeleton shimmer */}
          <div className={`post-card-image-skeleton${imgLoaded || imgError ? ' loaded' : ''}`} />

          {!imgError ? (
            <img
              src={post.photos[0]}
              alt={post.title}
              className={`post-card-image${imgLoaded ? '' : ' loading'}`}
              loading="lazy"
              onLoad={() => setImgLoaded(true)}
              onError={() => setImgError(true)}
            />
          ) : (
            /* Error fallback placeholder */
            <div
              className="post-card-image"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'var(--surface-container)',
                minHeight: 160,
              }}
            >
              <span
                className="material-symbols-rounded"
                style={{ fontSize: 48, color: 'var(--outline)', opacity: 0.5 }}
              >
                broken_image
              </span>
            </div>
          )}
        </div>
      )}

      <div className="post-card-body">
        <div className="post-card-meta">
          <StatusBadge type={post.type} status={post.status} />
          <CategoryCircle category={post.category} />
        </div>
        <h3 className="post-card-title">{post.title}</h3>
        {post.description && (
          <p className="post-card-desc">{post.description}</p>
        )}
        <div className="post-card-footer">
          <span className="post-card-location">
            <span className="material-symbols-rounded icon-sm">location_on</span>
            {distance !== null
              ? <DistanceChip distance={distance} />
              : post.location?.address}
          </span>
          <span className="post-card-time">{timeAgo(post.createdAt)}</span>
        </div>
      </div>
    </article>
  );
}

export default memo(PostCard);
