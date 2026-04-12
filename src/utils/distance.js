/**
 * Calculate distance between two lat/lng points using Haversine formula
 * Returns distance in meters
 */
export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Earth's radius in meters
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}

/**
 * Sort posts by distance from a reference point
 */
export function sortByDistance(posts, lat, lng) {
  return [...posts].sort((a, b) => {
    const distA = haversineDistance(lat, lng, a.location.lat, a.location.lng);
    const distB = haversineDistance(lat, lng, b.location.lat, b.location.lng);
    return distA - distB;
  });
}

/**
 * Filter posts within radius (meters)
 */
export function filterByRadius(posts, lat, lng, radiusMeters) {
  return posts.filter(post => {
    const dist = haversineDistance(lat, lng, post.location.lat, post.location.lng);
    return dist <= radiusMeters;
  });
}
