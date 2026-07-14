import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

/* ---- Custom Marker Icons ---- */
function createIcon(color, glow = false) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42">
      <defs>
        <filter id="shadow" x="-20%" y="-10%" width="140%" height="130%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="${color}" flood-opacity="0.4"/>
        </filter>
      </defs>
      <path d="M16 0C7.16 0 0 7.16 0 16c0 12 16 26 16 26s16-14 16-26C32 7.16 24.84 0 16 0z" fill="${color}" filter="url(#shadow)"/>
      <circle cx="16" cy="15" r="6" fill="white" opacity="0.9"/>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: 'leaflet-custom-marker',
    iconSize: [32, 42],
    iconAnchor: [16, 42],
    popupAnchor: [0, -42]
  });
}

const lostIcon = createIcon('#9B3F00');
const foundIcon = createIcon('#005BB0');
const matchedIcon = createIcon('#00675C');
const userIcon = L.divIcon({
  html: `
    <div style="position: relative;">
      <div class="user-pulse"></div>
      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 32 42" style="position: relative; z-index: 2;">
        <defs>
          <filter id="shadow-user" x="-20%" y="-10%" width="140%" height="130%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#62A1FE" flood-opacity="0.4"/>
          </filter>
        </defs>
        <path d="M16 0C7.16 0 0 7.16 0 16c0 12 16 26 16 26s16-14 16-26C32 7.16 24.84 0 16 0z" fill="#62A1FE" filter="url(#shadow-user)"/>
        <circle cx="16" cy="15" r="6" fill="white" opacity="0.9"/>
      </svg>
    </div>
  `,
  className: 'leaflet-custom-marker',
  iconSize: [32, 42],
  iconAnchor: [16, 42],
  popupAnchor: [0, -42]
});

/* ---- Map Center Updater ---- */
function MapUpdater({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom || map.getZoom(), { animate: true });
    }
  }, [center, zoom, map]);
  return null;
}

/* ---- Main MapView Component ---- */
export default function MapView({
  posts = [],
  center = [12.9716, 77.5946],
  zoom = 13,
  onMarkerClick,
  selectedId = null,
  showUserLocation = true,
  userLocation = null,
  height = '100%',
  style = {}
}) {
  const markers = useMemo(() => {
    return posts
      .filter(p => p.location?.lat && p.location?.lng)
      .map(post => ({
        id: post.id,
        position: [post.location.lat, post.location.lng],
        icon: post.status === 'resolved' ? matchedIcon : post.type === 'lost' ? lostIcon : foundIcon,
        post
      }));
  }, [posts]);

  return (
    <div style={{ height, width: '100%', borderRadius: 'var(--radius-md)', overflow: 'hidden', ...style }}>
      <MapContainer
        center={center}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        zoomControl={false}
        attributionControl={false}
      >
        {/* Map Tiles — CartoDB Voyager (clean, modern look) */}
        <TileLayer
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        <MapUpdater center={center} zoom={zoom} />

        {/* User Location Marker */}
        {showUserLocation && userLocation && (
          <Marker
            position={[userLocation.lat, userLocation.lng]}
            icon={userIcon}
          >
            <Popup>
              <div style={{ textAlign: 'center', fontFamily: 'var(--font-family)', padding: '4px' }}>
                <strong>📍 You are here</strong>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Post Markers */}
        <MarkerClusterGroup
          chunkedLoading
          maxClusterRadius={50}
          showCoverageOnHover={false}
          spiderfyOnMaxZoom={true}
        >
          {markers.map(({ id, position, icon, post }) => (
            <Marker
              key={id}
              position={position}
              icon={icon}
              eventHandlers={{
                click: () => onMarkerClick?.(post)
              }}
            >
              <Popup>
                <div style={{
                  fontFamily: 'var(--font-family)',
                  maxWidth: 220,
                  padding: '4px'
                }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    marginBottom: '6px'
                  }}>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '999px',
                      fontSize: '11px',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      background: post.type === 'lost' ? '#FFC5AA' : 'rgba(98, 161, 254, 0.2)',
                      color: post.type === 'lost' ? '#9B3F00' : '#005BB0'
                    }}>
                      {post.type}
                    </span>
                  </div>
                  <p style={{ fontWeight: 600, fontSize: '14px', margin: '0 0 4px', lineHeight: 1.3 }}>
                    {post.title}
                  </p>
                  <p style={{ fontSize: '12px', color: '#4E5A81', margin: 0 }}>
                    {post.location?.address || 'Unknown location'}
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      </MapContainer>

      {/* Custom CSS for markers */}
      <style>{`
        .leaflet-custom-marker {
          background: none !important;
          border: none !important;
        }
        .leaflet-popup-content-wrapper {
          border-radius: 12px !important;
          box-shadow: 0 4px 24px rgba(32, 45, 81, 0.12) !important;
          padding: 0 !important;
        }
        .leaflet-popup-content {
          margin: 12px 14px !important;
        }
        .leaflet-popup-tip {
          box-shadow: 0 4px 24px rgba(32, 45, 81, 0.08) !important;
        }
        .leaflet-control-zoom {
          border: none !important;
          border-radius: 12px !important;
          box-shadow: 0 2px 12px rgba(32, 45, 81, 0.1) !important;
        }
        .leaflet-control-zoom a {
          border-radius: 8px !important;
          width: 36px !important;
          height: 36px !important;
          line-height: 36px !important;
          font-size: 18px !important;
          border: none !important;
        }
      `}</style>
    </div>
  );
}
