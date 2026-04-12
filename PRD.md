# 📋 Lost & Found Nearby Network — Product Requirements Document

**Version:** 1.0  
**Date:** April 12, 2026  
**Author:** Product & Engineering  
**Status:** Draft — Awaiting Approval  

---

## 📊 Project Overview

| Field | Detail |
|---|---|
| **Product Name** | FoundIt — Lost & Found Nearby Network |
| **Tagline** | *"Lose less. Find more. Together."* |
| **Platform** | Progressive Web App (PWA) — installable on mobile & desktop |
| **Tech Stack** | React 18 + Vite (frontend), Firebase (backend), Google Maps API |
| **Auth** | Phone OTP, Email/Password, Google Sign-in (Firebase Auth) |
| **Timeline** | 2 weeks MVP (Phase 1) |
| **Team** | Solo developer |
| **Design Source** | Stitch prototype (provided separately) |

---

## 🎯 Product Vision

**Problem:** Every year, millions of people lose personal belongings — wallets, phones, keys, bags, IDs. The experience is emotionally distressing, urgent, and time-sensitive. Currently, people post on fragmented social media groups, visit police stations, or simply give up. There is no dedicated, location-aware, real-time tool to connect people who lose items with people who find them nearby.

**Solution:** FoundIt is a community-powered PWA that lets anyone post a lost or found item, instantly visible to nearby users. The app uses location-based alerts, real-time notifications, and AI-powered matching to reconnect people with their belongings — fast.

**Core Belief:** Most lost items are found by someone nearby. The problem isn't finding — it's *connecting*. FoundIt bridges that gap.

---

## 👤 Target User

### Primary Personas

| Persona | Description | Pain Point |
|---|---|---|
| **The Loser** | Anyone who has lost a personal item (wallet, phone, keys, bag, ID, pet collar, etc.) in a public or semi-public space. | Panic, no centralized place to report, relies on luck or fragmented Facebook groups. |
| **The Finder** | A good samaritan who finds an item and wants to return it but has no way to locate the owner. | No easy way to report a found item; leaving it at a counter feels unreliable. |
| **The Local** | Community-minded resident who wants to help neighbors recover items. | Wants to be helpful but doesn't know where/how. |

### Demographics
- **Age:** 16–60 (skews 18–35 for early adoption)
- **Location:** Urban & suburban neighborhoods, college campuses, transit hubs, malls, parks
- **Tech comfort:** Smartphone users comfortable with maps and notifications
- **Motivation:** Emotional urgency (losers), altruism (finders), community pride (locals)

---

## ✨ Core Features

### Feature 1: Post a Lost Item
| Spec | Detail |
|---|---|
| **What** | User creates a "LOST" post with item details |
| **Fields** | Category (dropdown: Wallet, Phone, Keys, Bag, ID/Documents, Electronics, Jewelry, Pet, Other), Title (max 80 chars), Description (max 500 chars), Photos (up to 3 images, max 5MB each), Last Seen Location (map pin or address autocomplete), Date & Time Lost, Contact Preference (in-app chat only) |
| **Behavior** | Post is geotagged and immediately visible to users within the poster's configured radius. Push notification sent to users who have alerts enabled for that area. |
| **Status** | Post can be marked as: `Active`, `Matched`, `Resolved`, `Expired` (auto-expire after 30 days) |

### Feature 2: Post a Found Item
| Spec | Detail |
|---|---|
| **What** | User creates a "FOUND" post with item details |
| **Fields** | Same as Lost post, plus: "Where is the item now?" (with you / left at location / handed to authority) |
| **Behavior** | Identical visibility and alert logic as lost posts. Clearly distinguished with a different color tag (green badge vs red badge). |

### Feature 3: Location-Based Feed & Map View
| Spec | Detail |
|---|---|
| **What** | Two views: List Feed and Map View, showing nearby lost/found items |
| **List Feed** | Sorted by proximity (nearest first), then recency. Each card shows: thumbnail, category icon, title, distance ("250m away"), time posted ("2h ago"), status badge |
| **Map View** | Google Maps with clustered markers. Red pins = lost items. Green pins = found items. Tap pin → preview card → tap card → full post detail |
| **Radius** | User-configurable: 500m, 1km, 2km, 5km, 10km, 25km (default: 5km). Saved in user preferences. |
| **Filters** | Category, Status (active only / all), Date range, Lost/Found toggle |

### Feature 4: Real-Time Push Notifications & Alerts
| Spec | Detail |
|---|---|
| **What** | Users receive push notifications when a new post is created near them |
| **Trigger** | New lost/found post created within user's configured alert radius |
| **Notification content** | "🔴 Someone lost a Black Wallet near MG Road — 800m from you" or "🟢 A Phone was found near Central Park — 1.2km from you" |
| **Settings** | Users can toggle alerts ON/OFF, configure alert radius independently (default: same as feed radius), set quiet hours (e.g., 10pm–7am) |
| **Tech** | Firebase Cloud Messaging (FCM) via service worker for PWA |

### Feature 5: Anonymous In-App Chat
| Spec | Detail |
|---|---|
| **What** | 1-on-1 chat between post owner and responder, without revealing personal info |
| **Behavior** | User taps "I found this!" or "I lost this!" on a post → opens a chat thread. Display names are anonymized (e.g., "Finder-7A3K" and "Owner-9B2M"). No phone/email visible. |
| **Features** | Text messages, send photos (for verification), read receipts, typing indicator |
| **Moderation** | Report button on every message. Block user option. |
| **Tech** | Firebase Firestore real-time listeners |

### Feature 6: Comment Thread on Posts
| Spec | Detail |
|---|---|
| **What** | Public comment section on each post for community tips |
| **Use case** | "I saw something similar near the bus stop on 5th Ave" or "Check with the security desk at the mall" |
| **Fields** | Text only (max 300 chars), commenter display name (anonymized or first name) |
| **Behavior** | Newest comments at bottom. Post owner gets notified on new comments. |

### Feature 7: AI-Powered Match Suggestions (Phase 1: Keyword, Phase 2: Vision)
| Spec | Detail |
|---|---|
| **Phase 1 (MVP)** | When a new post is created, the system searches existing opposite-type posts (lost↔found) within 10km and matches by: category, color keywords, date proximity (±3 days), location proximity. If match confidence > 60%, both users are notified: "🤖 Potential match found! A found Black Wallet was reported 1.5km from where you lost yours." |
| **Phase 2 (Post-MVP)** | Google Cloud Vision API analyzes uploaded photos. Extracts: object labels, dominant colors, text (OCR for IDs/cards). Matches images across lost/found posts. |
| **Display** | "AI Matches" tab on each post showing ranked potential matches with confidence % |

### Feature 8: User Profile & My Posts
| Spec | Detail |
|---|---|
| **What** | Minimal profile page |
| **Fields** | Display name (editable), profile photo (optional), notification preferences, alert radius setting |
| **My Posts** | List of all user's posts (lost + found), filterable by status. Quick actions: Edit, Mark Resolved, Delete |

### Feature 9: Authentication
| Spec | Detail |
|---|---|
| **Methods** | Google Sign-in, Email + Password, Phone OTP — all via Firebase Auth |
| **Flow** | Onboarding screen → choose method → verify → set display name → allow location → land on feed |
| **Session** | Persistent login. Token refresh handled by Firebase SDK. |
| **Guest mode** | Users can browse the feed without signing in. Must sign in to post, chat, or comment. |

---

## 📱 Screen Inventory

| # | Screen | Key Elements |
|---|---|---|
| 1 | **Splash / Loading** | App logo, tagline, loading spinner |
| 2 | **Onboarding (1-3 slides)** | Value prop illustrations: "Post it", "Find it", "Return it" |
| 3 | **Auth Screen** | Google / Email / Phone OTP sign-in options |
| 4 | **Home — Feed View** | Top: search bar + filter chips. Toggle: List / Map. List of post cards. FAB: "+ Report" |
| 5 | **Home — Map View** | Full-screen Google Map with clustered pins. Bottom sheet with post previews. FAB: "+ Report" |
| 6 | **Post Detail** | Full post info, photos (swipeable gallery), map snippet, status badge, "I found/lost this!" CTA button, comment thread |
| 7 | **Create Post** | Step-by-step form: Type (Lost/Found) → Category → Details → Photos → Location (map picker) → Submit |
| 8 | **Chat List** | All active conversations, unread badge, last message preview, timestamp |
| 9 | **Chat Thread** | Message bubbles, photo sharing, report/block, anonymized names |
| 10 | **AI Matches** | List of potential matches with confidence %, tap to view matched post |
| 11 | **My Posts** | Tabs: Active / Resolved / Expired. Post cards with quick actions |
| 12 | **Profile / Settings** | Display name, photo, notification toggles, alert radius slider, sign out, delete account |
| 13 | **Notifications Center** | List of all alerts: new nearby posts, matches, chat messages, comments |

---

## 🔄 Key User Flows

### Flow 1: Report a Lost Item
```
1. User taps FAB "+" on Home screen
2. Select "I Lost Something"
3. Choose category from dropdown (e.g., "Wallet")
4. Enter title: "Black leather wallet with HDFC card"
5. Enter description (optional details)
6. Upload up to 3 photos
7. Set location on map (defaults to current location, draggable pin)
8. Set date & time last seen
9. Tap "Post" → loading → success animation
10. Post appears in feed immediately
11. Push notifications sent to nearby users
12. AI matching engine scans existing "Found" posts → notifies if match found
```

### Flow 2: Respond to a Found Post
```
1. User receives push: "🟢 A Wallet was found near MG Road — 800m away"
2. Taps notification → opens Post Detail screen
3. Reviews photos and description
4. Taps "This is mine!" button
5. Anonymous chat thread opens with the finder
6. User sends verification photo of the item
7. Both parties coordinate meetup via chat
8. Post owner taps "Mark as Resolved" → success screen with confetti 🎉
9. Both users prompted to share the app
```

### Flow 3: AI Match Notification
```
1. User A posts: "Lost black Samsung phone near Central Mall"
2. 1 hour later, User B posts: "Found a black Samsung phone in Central Mall parking"
3. AI engine detects: same category (Phone), color keyword match (black),
   brand match (Samsung), location within 500m, date same day
4. Confidence score: 85%
5. Both User A and User B receive notification: "🤖 Potential match found!"
6. Both tap → see matched post with 85% confidence badge
7. Both can initiate chat from the match screen
```

### Flow 4: First-Time User Onboarding
```
1. User installs PWA (or visits URL)
2. Splash screen (1.5s)
3. 3 onboarding slides (swipeable, skip button)
4. Auth screen → signs in with Google
5. "Set your display name" prompt
6. Location permission request (with explanation: "To show items near you")
7. Notification permission request (with explanation: "Get alerted when items are found nearby")
8. Lands on Home Feed, pre-filtered to 5km radius
```

---

## 📊 Success Metrics

| Metric | Target (First 30 days) | Why It Matters |
|---|---|---|
| **Total sign-ups** | 500+ | Validates demand and acquisition |
| **Items posted** | 200+ (lost + found combined) | Core action — proves users engage |
| **Successful reunions** | 20+ items returned | The ultimate value metric — proves the product works |
| **Active users (WAU)** | 150+ weekly active | Retention signal |
| **Match rate** | >15% of lost items get at least 1 match | AI feature validation |
| **Avg. response time** | <4 hours to first chat message on a post | Urgency metric |

---

## 🚫 Out of Scope (MVP)

These are explicitly **NOT** part of the Phase 1 build:

| Feature | Reason |
|---|---|
| ❌ Reward / bounty system | Adds payment complexity; revisit in Phase 3 |
| ❌ Admin moderation dashboard | Use Firebase console + manual review for MVP |
| ❌ Multi-language / i18n | English only for MVP; add Hindi + regional in Phase 2 |
| ❌ Social features (profiles, reputation, followers) | Keep it transactional, not social |
| ❌ Shipping / delivery coordination | Users coordinate meetups via chat; no logistics |
| ❌ Police / authorities integration | Legal complexity; Phase 3 consideration |
| ❌ AI image recognition (Cloud Vision) | Phase 2; MVP uses keyword/category matching |
| ❌ Native mobile apps (iOS/Android) | PWA covers both platforms for MVP |
| ❌ Offline mode | Requires connectivity for real-time features |

---

## 🎯 Development Phases

### Phase 1 — MVP (Week 1–2) ✅ BUILD THIS
| Week | Deliverables |
|---|---|
| **Week 1** | Project setup (Vite + React + Firebase), Auth (Google + Email + Phone OTP), Firestore schema, Create Post flow (Lost + Found), Home Feed (list view), Post Detail screen, Google Maps integration (map view with pins) |
| **Week 2** | Push notifications (FCM), Anonymous in-app chat, Comment threads, AI keyword matcher (basic), User profile + My Posts, Notification center, PWA config (manifest, service worker, icons), Testing + bug fixes + deploy |

### Phase 2 — Enhanced (Week 3–4)
- AI image recognition via Cloud Vision API
- Advanced filters (brand, color picker, material)
- "Nearby hotspots" heatmap (areas with most lost items)
- Share post to WhatsApp/social media
- Multi-language support (Hindi, regional)
- Performance optimization + caching

### Phase 3 — Growth (Month 2+)
- Reward / bounty system
- Community reputation scores
- Admin moderation dashboard
- Partnership with malls, transit authorities, universities
- Native app wrappers (Capacitor or React Native)
- Police / lost-and-found desk integration

---

## 🔐 Privacy & Safety

| Concern | Solution |
|---|---|
| **User anonymity** | Chat uses anonymized display names (e.g., "Finder-7A3K"). No personal contact info shared publicly. |
| **Location privacy** | Exact location is fuzzed by ~100m on map display. Precise coordinates stored server-side only. User can manually drag pin to approximate location. |
| **Photo privacy** | Strip EXIF metadata from uploaded photos before storage. |
| **Abuse prevention** | Report button on posts, comments, and chat messages. Rate limit: max 5 posts per user per day. Auto-flag posts with offensive content keywords. |
| **Data retention** | Posts auto-expire after 30 days. Users can delete their own posts anytime. Account deletion removes all associated data within 48 hours. |
| **Authentication** | Firebase Auth handles secure token management. Phone OTP verified via Firebase. |
| **Scam prevention** | Warning banner on chat: "Never share personal/financial info. Meet in public places." Verification flow: finder must describe item before seeing lost post details. |

---

## ✅ Definition of Done

The MVP is **done** when ALL of the following are true:

- [ ] User can sign up / sign in via Google, Email, or Phone OTP
- [ ] User can create a Lost post with: category, title, description, photos, map location, date
- [ ] User can create a Found post with same fields + item custody info
- [ ] Home screen shows nearby posts in a scrollable list, sorted by proximity
- [ ] Home screen shows Google Map with red (lost) and green (found) pins
- [ ] Posts are filtered by user-configured radius (500m to 25km)
- [ ] Tapping a post opens a detail page with all info, photos, and map snippet
- [ ] Users can comment on posts
- [ ] Users can open anonymous 1-on-1 chat from a post
- [ ] Chat supports text + photo messages with real-time delivery
- [ ] Push notifications fire when a new post is created within alert radius
- [ ] AI keyword matcher suggests potential matches between lost and found posts
- [ ] Match notifications are delivered to both parties
- [ ] User can view and manage their own posts (edit, resolve, delete)
- [ ] Profile page allows editing display name and notification preferences
- [ ] PWA is installable on mobile (manifest.json, service worker, icons)
- [ ] App is deployed and accessible via public URL (Firebase Hosting)
- [ ] Core flows tested on Chrome mobile + Chrome desktop
- [ ] No critical bugs or crashes in the 5 key user flows

---

## 🎨 Design System

> **Note:** Final visual design will be driven by the **Stitch prototype** provided separately. The tokens below serve as a technical reference for implementation.

### Color Palette (Dark Mode Primary)

| Token | Value | Usage |
|---|---|---|
| `--bg-primary` | `#0A0A0F` | Main background |
| `--bg-secondary` | `#12121A` | Cards, surfaces |
| `--bg-tertiary` | `#1A1A2E` | Elevated surfaces, modals |
| `--accent-primary` | `#6C63FF` | Primary CTAs, active states |
| `--accent-secondary` | `#00D9FF` | Links, secondary actions |
| `--lost-red` | `#FF4757` | Lost item badges, pins |
| `--found-green` | `#2ED573` | Found item badges, pins |
| `--match-gold` | `#FFA502` | AI match indicators |
| `--text-primary` | `#FFFFFF` | Headings, primary text |
| `--text-secondary` | `#A0A0B0` | Body text, descriptions |
| `--text-muted` | `#5A5A6E` | Timestamps, metadata |
| `--border` | `rgba(255,255,255,0.08)` | Card borders, dividers |
| `--glass` | `rgba(255,255,255,0.05)` | Glassmorphism backgrounds |

### Typography

| Element | Font | Weight | Size |
|---|---|---|---|
| Headings | Inter | 700 (Bold) | 24px / 20px / 18px |
| Body | Inter | 400 (Regular) | 15px |
| Caption | Inter | 500 (Medium) | 13px |
| Badge | Inter | 600 (Semi-bold) | 11px, uppercase |
| Button | Inter | 600 (Semi-bold) | 15px |

### Spacing & Layout

| Token | Value |
|---|---|
| `--space-xs` | 4px |
| `--space-sm` | 8px |
| `--space-md` | 16px |
| `--space-lg` | 24px |
| `--space-xl` | 32px |
| `--radius-sm` | 8px |
| `--radius-md` | 12px |
| `--radius-lg` | 16px |
| `--radius-full` | 999px |

### Component Patterns

| Component | Style |
|---|---|
| **Cards** | `--bg-secondary` background, `--border` 1px border, `--radius-md` corners, subtle `box-shadow`, glassmorphism on elevated cards |
| **Buttons (Primary)** | `--accent-primary` background, white text, `--radius-full` corners, hover: lighten 10%, active: scale(0.97), 200ms transition |
| **Buttons (Secondary)** | Transparent bg, `--accent-primary` border, `--accent-primary` text |
| **FAB** | 56px circle, `--accent-primary` bg, white "+" icon, bottom-right fixed, drop shadow, pulse animation on first visit |
| **Badges** | Pill-shaped, uppercase, 11px font, `--lost-red` for lost, `--found-green` for found, `--match-gold` for AI match |
| **Map pins** | Custom SVG: red circle with ❌ for lost, green circle with ✅ for found |
| **Inputs** | `--bg-tertiary` bg, `--border` border, `--radius-sm` corners, `--text-primary` text, focus: `--accent-primary` border glow |
| **Chat bubbles** | Sent: `--accent-primary` bg, white text, right-aligned. Received: `--bg-tertiary` bg, `--text-primary` text, left-aligned. Both: `--radius-lg` with tail |

### Animations

| Animation | Spec |
|---|---|
| Page transitions | Slide-in from right, 250ms ease-out |
| Card hover/tap | Scale(1.02), 150ms ease |
| FAB entrance | Scale from 0 → 1, 300ms spring, 500ms delay after page load |
| Post success | Confetti burst (canvas-confetti library), 2s duration |
| Notification bell | Subtle shake animation on new notification |
| Map pin drop | Drop from top with bounce, staggered 50ms per pin |
| Skeleton loading | Shimmer gradient animation on placeholder cards |

---

## 📁 Firestore Data Schema

### Collection: `posts`
```json
{
  "id": "auto-generated",
  "type": "lost | found",
  "category": "wallet | phone | keys | bag | id | electronics | jewelry | pet | other",
  "title": "string (max 80)",
  "description": "string (max 500)",
  "photos": ["storage-url-1", "storage-url-2", "storage-url-3"],
  "location": {
    "lat": 12.9716,
    "lng": 77.5946,
    "address": "MG Road, Bangalore",
    "geohash": "tdr1y2"
  },
  "dateLostFound": "timestamp",
  "custody": "with_me | left_at_location | handed_to_authority",
  "status": "active | matched | resolved | expired",
  "userId": "firebase-uid",
  "displayName": "anonymized",
  "matchIds": ["matched-post-id-1"],
  "createdAt": "timestamp",
  "updatedAt": "timestamp",
  "expiresAt": "timestamp (createdAt + 30 days)"
}
```

### Collection: `users`
```json
{
  "uid": "firebase-uid",
  "displayName": "string",
  "photoUrl": "storage-url | null",
  "email": "string | null",
  "phone": "string | null",
  "feedRadius": 5000,
  "alertRadius": 5000,
  "alertsEnabled": true,
  "quietHoursStart": "22:00",
  "quietHoursEnd": "07:00",
  "createdAt": "timestamp"
}
```

### Collection: `chats`
```json
{
  "id": "auto-generated",
  "postId": "related-post-id",
  "participants": ["uid-1", "uid-2"],
  "participantNames": {
    "uid-1": "Finder-7A3K",
    "uid-2": "Owner-9B2M"
  },
  "lastMessage": "string",
  "lastMessageAt": "timestamp",
  "createdAt": "timestamp"
}
```

### Subcollection: `chats/{chatId}/messages`
```json
{
  "id": "auto-generated",
  "senderId": "firebase-uid",
  "text": "string",
  "photoUrl": "storage-url | null",
  "readAt": "timestamp | null",
  "createdAt": "timestamp"
}
```

### Collection: `comments`
```json
{
  "id": "auto-generated",
  "postId": "related-post-id",
  "userId": "firebase-uid",
  "displayName": "string",
  "text": "string (max 300)",
  "createdAt": "timestamp"
}
```

### Collection: `matches`
```json
{
  "id": "auto-generated",
  "lostPostId": "post-id",
  "foundPostId": "post-id",
  "confidence": 0.85,
  "matchFactors": ["category", "color", "location", "date"],
  "status": "pending | confirmed | dismissed",
  "createdAt": "timestamp"
}
```

---

## 🗺️ Google Maps Integration Specs

| Spec | Detail |
|---|---|
| **API Key** | Restricted to domain + Maps JS, Places, Geocoding APIs |
| **Map style** | Dark theme (matches app design), custom JSON style |
| **Clustering** | Use `@googlemaps/markerclusterer` for performance with 100+ pins |
| **Custom markers** | SVG pins: red (lost), green (found), gold (matched) |
| **User location** | Blue pulsing dot via `navigator.geolocation.watchPosition` |
| **Geohashing** | Use `ngeohash` library for efficient proximity queries in Firestore |
| **Address picker** | Google Places Autocomplete on Create Post form |
| **Static map** | Embed mini static map on Post Detail page (free tier adequate) |

---

## 🚀 Deployment

| Aspect | Choice |
|---|---|
| **Hosting** | Firebase Hosting (free tier: 10GB storage, 360MB/day transfer) |
| **Domain** | Custom domain via Firebase (e.g., `foundit.app` or `getfoundit.in`) |
| **CI/CD** | GitHub Actions → `firebase deploy` on push to `main` |
| **Monitoring** | Firebase Analytics + Crashlytics |
| **Performance** | Lighthouse score target: >90 (Performance, Accessibility, SEO) |

---

*This PRD is designed to be directly consumable by AI coding tools. Every feature, screen, and schema is specified with enough detail to generate working code. Adapt visual design from the Stitch prototype.*
