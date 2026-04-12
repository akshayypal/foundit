import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ConfettiEffect from '../components/ConfettiEffect';

export default function SuccessPage() {
  const navigate = useNavigate();
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setShowConfetti(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="page" style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 'var(--space-xl)' }}>
      <ConfettiEffect active={showConfetti} />

      <div className="animate-scale-in">
        {/* Success Icon */}
        <div style={{
          width: 100,
          height: 100,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--tertiary), var(--tertiary-container))',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto var(--space-xl)',
          boxShadow: '0 0 60px rgba(0, 103, 92, 0.2)'
        }}>
          <span className="material-symbols-rounded icon-filled" style={{ fontSize: 52, color: 'white' }}>
            celebration
          </span>
        </div>

        <h1 className="text-display-md" style={{ marginBottom: 'var(--space-sm)' }}>
          Item Returned! 🎉
        </h1>
        <p className="text-body-lg text-muted" style={{ marginBottom: 'var(--space-sm)', maxWidth: 320 }}>
          You helped reunite someone with their belongings. Your community thanks you!
        </p>

        {/* Stats */}
        <div className="card" style={{
          display: 'inline-flex',
          gap: 'var(--space-xl)',
          padding: 'var(--space-lg) var(--space-2xl)',
          marginBottom: 'var(--space-2xl)',
          marginTop: 'var(--space-xl)'
        }}>
          <div>
            <p className="text-headline-lg" style={{ color: 'var(--tertiary)' }}>🤝</p>
            <p className="text-label-md text-muted">Reunited</p>
          </div>
          <div>
            <p className="text-headline-lg" style={{ color: 'var(--primary)' }}>💙</p>
            <p className="text-label-md text-muted">Community</p>
          </div>
          <div>
            <p className="text-headline-lg" style={{ color: 'var(--secondary)' }}>⭐</p>
            <p className="text-label-md text-muted">Hero</p>
          </div>
        </div>

        {/* Share CTA */}
        <div className="flex flex-col gap-md" style={{ maxWidth: 300, margin: '0 auto' }}>
          <button
            className="btn btn-primary btn-lg btn-block"
            onClick={() => {
              if (navigator.share) {
                navigator.share({
                  title: 'FoundIt — Lost & Found Network',
                  text: 'I just helped return a lost item using FoundIt! Join the community:',
                  url: window.location.origin
                });
              }
            }}
            id="success-share-btn"
          >
            <span className="material-symbols-rounded">share</span>
            Share FoundIt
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
