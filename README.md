# FoundIt 🔍

FoundIt is a modern, responsive Progressive Web App (PWA) designed to help reunite people with their lost belongings. It features an interactive map, real-time chat, and a seamless feed of lost and found items in your local area.

## ✨ Features

- **📍 Location-Based Feed**: Discover lost and found items around you sorted by proximity.
- **🗺️ Interactive Map**: View items on an interactive map with marker clustering and an animated user location pin.
- **💬 Real-Time Chat**: Connect securely with others. Includes typing indicators, read receipts, and one-tap meet-up suggestions.
- **📱 Mobile-First UX**: Pull-to-refresh, smooth page transitions, and bottom sheet modals designed for native-like feel.
- **📸 Smart Post Flow**: An easy 3-step reporting process with photo uploads and geographic tagging.
- **🌓 Dark Mode**: Full support for system-level light and dark themes.
- **⚡ PWA Ready**: Installable on both iOS and Android for offline caching and quick access.

## 🛠️ Tech Stack

- **Frontend**: React 18, Vite
- **Routing**: React Router v6
- **Styling**: Tailwind CSS, CSS Modules
- **Map**: Leaflet, React-Leaflet
- **Backend & DB**: Firebase (Firestore, Authentication, Storage, Hosting)
- **Animations**: Framer Motion, Vanilla CSS Keyframes

## 🚀 Getting Started

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/akshayypal/foundit.git
   cd foundit
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Firebase Environment Variables:**
   Rename `.env.example` to `.env` and fill in your Firebase configuration keys:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` to view it in the browser.

## 📦 Deployment

This app is configured to be deployed to **Firebase Hosting**. 

To build the production bundle:
```bash
npm run build
```

To deploy to Firebase:
```bash
firebase deploy --only hosting
```

## 🤝 Contributing
Contributions, issues, and feature requests are welcome!

## 📝 License
This project is open-source and available under the [MIT License](LICENSE).
