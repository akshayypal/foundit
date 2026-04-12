/**
 * Format relative time (e.g., "2h ago", "3d ago")
 */
export function timeAgo(dateString) {
  const now = Date.now();
  const date = new Date(dateString).getTime();
  const diff = now - date;

  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return new Date(dateString).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

/**
 * Format time for chat (e.g., "10:42 AM")
 */
export function formatTime(dateString) {
  return new Date(dateString).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true });
}

/**
 * Format date for display
 */
export function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
}

/**
 * Generate anonymized display name
 */
export function generateAnonName(prefix = 'User') {
  const code = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}-${code}`;
}

/**
 * Format distance (meters to readable)
 */
export function formatDistance(meters) {
  if (meters < 100) return `${Math.round(meters)}m away`;
  if (meters < 1000) return `${Math.round(meters / 10) * 10}m away`;
  return `${(meters / 1000).toFixed(1)}km away`;
}

/**
 * Category icon mapping
 */
export const CATEGORY_ICONS = {
  wallet: 'account_balance_wallet',
  phone: 'smartphone',
  keys: 'key',
  bag: 'backpack',
  id: 'badge',
  electronics: 'devices',
  jewelry: 'diamond',
  pet: 'pets',
  other: 'category'
};

/**
 * Category labels
 */
export const CATEGORY_LABELS = {
  wallet: 'Wallet',
  phone: 'Phone',
  keys: 'Keys',
  bag: 'Bag',
  id: 'ID / Documents',
  electronics: 'Electronics',
  jewelry: 'Jewelry',
  pet: 'Pet',
  other: 'Other'
};

/**
 * Generate a unique ID
 */
export function generateId() {
  return `${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
}

/**
 * Truncate string
 */
export function truncate(str, maxLength = 100) {
  if (!str || str.length <= maxLength) return str;
  return str.substring(0, maxLength) + '…';
}

/**
 * Custody label mapping
 */
export const CUSTODY_LABELS = {
  with_me: 'With finder',
  left_at_location: 'Left at location',
  handed_to_authority: 'Handed to authority'
};
