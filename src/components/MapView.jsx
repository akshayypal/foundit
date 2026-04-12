import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Map component — renders a static map preview with markers
 * Uses an embedded placeholder since Google Maps API key isn't configured yet.
 * When API key is added, swap to the Google Maps JS API.
 */
export default function MapView({ posts = [], userLocation, height = '100%', onMarkerClick }) {
  const mapRef = useRef(null);
  const navigate = useNavigate();

  const handleMarkerClick = (post) => {
    if (onMarkerClick) {
      onMarkerClick(post);
    } else {
      navigate(`/item/${post.id}`);
    }
  };

  return (
    <div
      ref={mapRef}
      className="map-container"
      style={{
        width: '100%',
        height,
        background: 'linear-gradient(135deg, var(--surface-container) 0%, var(--surface-container-high) 100%)',
        borderRadius: 'var(--radius-md)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Map Grid Background */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `
          linear-gradient(rgba(159, 172, 215, 0.15) 1px, transparent 1px),
          linear-gradient(90deg, rgba(159, 172, 215, 0.15) 1px, transparent 1px)
        `,
        backgroundSize: '40px 40px'
      }} />

      {/* Roads */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice">
        <path d="M0,200 Q100,180 200,200 Q300,220 400,200" stroke="rgba(159,172,215,0.3)" strokeWidth="6" fill="none" />
        <path d="M200,0 Q180,100 200,200 Q220,300 200,400" stroke="rgba(159,172,215,0.3)" strokeWidth="6" fill="none" />
        <path d="M50,100 Q150,120 250,80 Q350,60 400,100" stroke="rgba(159,172,215,0.2)" strokeWidth="3" fill="none" />
        <path d="M0,320 Q100,300 200,340 Q300,360 400,320" stroke="rgba(159,172,215,0.2)" strokeWidth="3" fill="none" />
      </svg>

      {/* User Location Dot */}
      {userLocation && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 5
        }}>
          <div style={{
            width: 16,
            height: 16,
            borderRadius: '50%',
            background: 'var(--primary)',
            border: '3px solid white',
            boxShadow: 'var(--shadow-md)',
            animation: 'statusHalo 2s ease-in-out infinite'
          }} />
        </div>
      )}

      {/* Post Markers */}
      {posts.map((post, i) => {
        // Simple scatter for demo positions
        const angle = (i / posts.length) * Math.PI * 2;
        const radius = 60 + (i * 25) % 120;
        const x = 50 + Math.cos(angle) * (radius / 4);
        const y = 50 + Math.sin(angle) * (radius / 4);

        return (
          <button
            key={post.id}
            onClick={() => handleMarkerClick(post)}
            style={{
              position: 'absolute',
              left: `${x}%`,
              top: `${y}%`,
              transform: 'translate(-50%, -100%)',
              zIndex: 10,
              animation: `pinDrop 400ms ease forwards`,
              animationDelay: `${i * 80}ms`,
              opacity: 0,
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: 0
            }}
            id={`map-marker-${post.id}`}
          >
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}>
              <div style={{
                width: 36,
                height: 36,
                borderRadius: '50% 50% 50% 0',
                transform: 'rotate(-45deg)',
                background: post.type === 'lost'
                  ? 'linear-gradient(135deg, var(--secondary), var(--secondary-dim))'
                  : 'linear-gradient(135deg, var(--primary), var(--primary-container))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'var(--shadow-md)'
              }}>
                <span
                  className="material-symbols-rounded icon-filled"
                  style={{
                    transform: 'rotate(45deg)',
                    fontSize: 18,
                    color: 'white'
                  }}
                >
                  {post.type === 'lost' ? 'search' : 'check_circle'}
                </span>
              </div>
            </div>
          </button>
        );
      })}

      {/* Map Controls Overlay */}
      <div style={{
        position: 'absolute',
        bottom: 'var(--space-md)',
        right: 'var(--space-md)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-sm)',
        zIndex: 20
      }}>
        <button className="glass" style={{
          width: 40,
          height: 40,
          borderRadius: 'var(--radius-sm)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-sm)',
          color: 'var(--on-surface)'
        }}>
          <span className="material-symbols-rounded icon-sm">add</span>
        </button>
        <button className="glass" style={{
          width: 40,
          height: 40,
          borderRadius: 'var(--radius-sm)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-sm)',
          color: 'var(--on-surface)'
        }}>
          <span className="material-symbols-rounded icon-sm">remove</span>
        </button>
        <button className="glass" style={{
          width: 40,
          height: 40,
          borderRadius: 'var(--radius-sm)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: 'var(--shadow-sm)',
          color: 'var(--primary)'
        }}>
          <span className="material-symbols-rounded icon-sm">my_location</span>
        </button>
      </div>

      {/* Legend */}
      <div className="glass" style={{
        position: 'absolute',
        top: 'var(--space-md)',
        left: 'var(--space-md)',
        padding: '8px 12px',
        borderRadius: 'var(--radius-full)',
        display: 'flex',
        gap: 'var(--space-md)',
        fontSize: 'var(--text-label-sm)',
        zIndex: 20,
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--secondary)' }} />
          <span style={{ color: 'var(--on-surface-variant)', letterSpacing: '0.05em', textTransform: 'none', fontWeight: 500 }}>Lost</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)' }} />
          <span style={{ color: 'var(--on-surface-variant)', letterSpacing: '0.05em', textTransform: 'none', fontWeight: 500 }}>Found</span>
        </div>
      </div>
    </div>
  );
}
