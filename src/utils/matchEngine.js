import { haversineDistance } from './distance';

/**
 * AI Keyword Match Engine (Phase 1 — MVP)
 * Matches lost items with found items based on:
 * - Category match
 * - Color/keyword overlap
 * - Location proximity (within 10km)
 * - Date proximity (within 3 days)
 *
 * Returns an array of match objects with confidence scores
 */

const COLOR_KEYWORDS = [
  'black', 'white', 'brown', 'red', 'blue', 'green', 'gold', 'silver',
  'grey', 'gray', 'pink', 'orange', 'yellow', 'purple', 'beige', 'tan',
  'navy', 'maroon', 'dark', 'light'
];

const BRAND_KEYWORDS = [
  'apple', 'samsung', 'iphone', 'android', 'nike', 'adidas', 'north face',
  'ray-ban', 'gucci', 'louis vuitton', 'prada', 'fossil', 'bmw', 'honda',
  'toyota', 'hdfc', 'sbi', 'axis', 'dell', 'hp', 'lenovo', 'sony'
];

function extractKeywords(text) {
  if (!text) return [];
  const lower = text.toLowerCase();
  const words = lower.split(/[\s,.\-_()!?]+/).filter(w => w.length > 2);

  const colors = COLOR_KEYWORDS.filter(c => lower.includes(c));
  const brands = BRAND_KEYWORDS.filter(b => lower.includes(b));

  return [...new Set([...words, ...colors, ...brands])];
}

function keywordOverlap(keywords1, keywords2) {
  const set1 = new Set(keywords1);
  const common = keywords2.filter(k => set1.has(k));
  const total = new Set([...keywords1, ...keywords2]).size;
  return total > 0 ? common.length / total : 0;
}

/**
 * Find matches for a new post against existing posts
 */
export function findMatches(newPost, existingPosts) {
  // Only match lost↔found
  const oppositeType = newPost.type === 'lost' ? 'found' : 'lost';
  const candidates = existingPosts.filter(p =>
    p.type === oppositeType && p.status === 'active'
  );

  const matches = [];

  for (const candidate of candidates) {
    let confidence = 0;
    const factors = [];

    // 1. Category match (30%)
    if (newPost.category === candidate.category) {
      confidence += 30;
      factors.push('category');
    }

    // 2. Keyword overlap (25%)
    const newKw = extractKeywords(`${newPost.title} ${newPost.description}`);
    const candKw = extractKeywords(`${candidate.title} ${candidate.description}`);
    const overlap = keywordOverlap(newKw, candKw);
    const kwScore = overlap * 25;
    confidence += kwScore;
    if (kwScore > 5) factors.push('keywords');

    // Color bonus
    const newColors = COLOR_KEYWORDS.filter(c => `${newPost.title} ${newPost.description}`.toLowerCase().includes(c));
    const candColors = COLOR_KEYWORDS.filter(c => `${candidate.title} ${candidate.description}`.toLowerCase().includes(c));
    const colorMatch = newColors.some(c => candColors.includes(c));
    if (colorMatch) {
      confidence += 10;
      factors.push('color');
    }

    // Brand bonus
    const newBrands = BRAND_KEYWORDS.filter(b => `${newPost.title} ${newPost.description}`.toLowerCase().includes(b));
    const candBrands = BRAND_KEYWORDS.filter(b => `${candidate.title} ${candidate.description}`.toLowerCase().includes(b));
    const brandMatch = newBrands.some(b => candBrands.includes(b));
    if (brandMatch) {
      confidence += 10;
      factors.push('brand');
    }

    // 3. Location proximity (20%)
    if (newPost.location && candidate.location) {
      const dist = haversineDistance(
        newPost.location.lat, newPost.location.lng,
        candidate.location.lat, candidate.location.lng
      );
      if (dist <= 500) { confidence += 20; factors.push('location'); }
      else if (dist <= 2000) { confidence += 15; factors.push('location'); }
      else if (dist <= 5000) { confidence += 10; factors.push('location'); }
      else if (dist <= 10000) { confidence += 5; factors.push('location'); }
      // Beyond 10km, no location bonus
    }

    // 4. Date proximity (15%)
    const newDate = new Date(newPost.dateLostFound).getTime();
    const candDate = new Date(candidate.dateLostFound).getTime();
    const daysDiff = Math.abs(newDate - candDate) / 86400000;
    if (daysDiff <= 0.5) { confidence += 15; factors.push('date'); }
    else if (daysDiff <= 1) { confidence += 12; factors.push('date'); }
    else if (daysDiff <= 3) { confidence += 8; factors.push('date'); }
    else if (daysDiff <= 7) { confidence += 4; factors.push('date'); }

    // Only report matches with confidence >= 40%
    if (confidence >= 40) {
      const lostPostId = newPost.type === 'lost' ? newPost.id : candidate.id;
      const foundPostId = newPost.type === 'found' ? newPost.id : candidate.id;

      matches.push({
        id: `match_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        lostPostId,
        foundPostId,
        confidence: Math.min(confidence, 100),
        matchFactors: factors,
        status: 'pending',
        createdAt: new Date().toISOString()
      });
    }
  }

  return matches.sort((a, b) => b.confidence - a.confidence);
}
