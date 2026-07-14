import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import ConfettiEffect from '../components/ConfettiEffect';

export default function SuccessPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { posts } = useData();
  const [showConfetti, setShowConfetti] = useState(true);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [ratingSubmitted, setRatingSubmitted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  // Calculate impact stats
  const myResolvedCount = posts.filter(p => p.userId === user?.uid && p.status === 'resolved').length;
  const totalReturned = posts.filter(p => p.status === 'resolved').length;

  const handleShare = () => {
    const text = `🎉 I just helped return a lost item using FoundIt! That\'s ${myResolvedCount} item${myResolvedCount !== 1 ? 's' : ''} reunited so far. Join our community:`;
    if (navigator.share) {
      navigator.share({
        title: 'FoundIt — I helped return a lost item!',
        text,
        url: window.location.origin
      });
    } else {
      navigator.clipboard?.writeText(`${text} ${window.location.origin}`);
    }
  };

  return (
    <div className="page" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 'var(--space-xl)', maxWidth: 680 }}>
      <ConfettiEffect active={showConfetti} duration={5000} />

      <div className="animate-scale-in">
        {/* Success Icon — pulsing glow */}
        <div style={{
          width: 110,
          height: 110,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--tertiary), var(--tertiary-container))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto var(--space-xl)',
          boxShadow: '0 0 60px rgba(0, 103, 92, 0.25), 0 0 120px rgba(0, 103, 92, 0.08)',
          animation: 'pulse 2s ease-in-out infinite'
        }}>
          <span className="material-symbols-rounded icon-filled" style={{ fontSize: 56, color: 'white' }}>
            celebration
          </span>
        </div>

        <h1 className="text-display-md" style={{ marginBottom: 'var(--space-sm)' }}>
          Item Returned! 🎉
        </h1>
        <p className="text-body-lg text-muted" style={{ marginBottom: 'var(--space-md)', maxWidth: 340, margin: '0 auto' }}>
          You helped reunite someone with their belongings. Your community thanks you!
        </p>

        {/* Impact Stats */}
        <div className="card" style={{
          display: 'flex',
          justifyContent: 'center',
          gap: 'var(--space-2xl)',
          padding: 'var(--space-lg) var(--space-2xl)',
          margin: 'var(--space-xl) auto',
          maxWidth: 360
        }}>
          <div>
            <p className="text-headline-lg" style={{ color: 'var(--tertiary)', fontWeight: 800 }}>
              {myResolvedCount}
            </p>
            <p className="text-label-md text-muted">Items Returned</p>
          </div>
          <div style={{ width: 1, background: 'var(--outline-variant)' }} />
          <div>
            <p className="text-headline-lg" style={{ color: 'var(--primary)', fontWeight: 800 }}>
              {totalReturned}
            </p>
            <p className="text-label-md text-muted">Community Total</p>
          </div>
        </div>

        {/* Rating Prompt */}
        <div className="card" style={{
          padding: 'var(--space-lg)',
          margin: '0 auto var(--space-xl)',
          maxWidth: 360
        }}>
          {!ratingSubmitted ? (
            <>
              <p className="text-title-md" style={{ marginBottom: 'var(--space-sm)' }}>
                Rate your experience
              </p>
              <p className="text-label-md text-muted" style={{ marginBottom: 'var(--space-md)' }}>
                How was the return process?
              </p>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      transform: (hoverRating || rating) >= star ? 'scale(1.2)' : 'scale(1)',
                      transition: 'transform var(--transition-fast)'
                    }}
                  >
                    <span className="material-symbols-rounded" style={{
                      fontSize: 36,
                      color: (hoverRating || rating) >= star ? '#FFB800' : 'var(--outline-variant)',
                      fontVariationSettings: (hoverRating || rating) >= star ? "'FILL' 1" : "'FILL' 0"
                    }}>
                      star
                    </span>
                  </button>
                ))}
              </div>
              {rating > 0 && (
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => setRatingSubmitted(true)}
                  style={{ animation: 'fadeIn 200ms ease' }}
                >
                  Submit Rating
                </button>
              )}
            </>
          ) : (
            <div className="animate-fade-in" style={{ padding: 'var(--space-sm)' }}>
              <span className="material-symbols-rounded icon-filled" style={{ fontSize: 32, color: '#FFB800', marginBottom: 8, display: 'block' }}>
                star
              </span>
              <p className="text-body-md">Thanks for your feedback!</p>
            </div>
          )}
        </div>

        {/* Achievement Badge */}
        {myResolvedCount >= 1 && (
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 'var(--space-sm)',
            padding: 'var(--space-sm) var(--space-lg)',
            borderRadius: 'var(--radius-full)',
            background: 'linear-gradient(135deg, rgba(0,103,92,0.1), rgba(141,245,228,0.15))',
            marginBottom: 'var(--space-xl)',
            animation: 'fadeIn 600ms ease 1s both'
          }}>
            <span style={{ fontSize: 20 }}>
              {myResolvedCount >= 10 ? '🏆' : myResolvedCount >= 5 ? '⭐' : '🤝'}
            </span>
            <span className="text-label-lg" style={{ color: 'var(--tertiary)', fontWeight: 600 }}>
              {myResolvedCount >= 10 ? 'Community Champion' : myResolvedCount >= 5 ? 'Super Finder' : 'Good Samaritan'}
            </span>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-md" style={{ maxWidth: 300, margin: '0 auto' }}>
          <button
            className="btn btn-primary btn-lg btn-block"
            onClick={handleShare}
            id="success-share-btn"
          >
            <span className="material-symbols-rounded">share</span>
            Share Your Story
          </button>

          <button
            className="btn btn-ghost btn-lg btn-block"
            onClick={() => navigate('/feed')}
            id="success-home-btn"
          >
            Back to Feed
          </button>
        </div>
      </div>
    </div>
  );
}
