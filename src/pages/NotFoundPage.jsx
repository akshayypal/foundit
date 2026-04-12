import { useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="page" style={{ justifyContent: 'center' }}>
      <div className="empty-state">
        <span className="material-symbols-rounded" style={{ fontSize: 80, color: 'var(--outline-variant)' }}>
          explore_off
        </span>
        <h1 className="text-display-md">404</h1>
        <p className="text-body-lg text-muted">This page seems to be lost too!</p>
        <button className="btn btn-primary" onClick={() => navigate('/feed')} id="not-found-home-btn">
          <span className="material-symbols-rounded">home</span>
          Back to Feed
        </button>
      </div>
    </div>
  );
}
