import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  signOut,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../firebase';

const AuthContext = createContext(null);

const STORAGE_KEY = 'foundit_user';
const USE_FIREBASE = isFirebaseConfigured();

/* ================================================================
   AuthProvider — Dual Mode: Firebase Auth or localStorage fallback
   ================================================================ */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ---- Firebase Auth State Listener ----
  useEffect(() => {
    if (!USE_FIREBASE) {
      // Fallback: load from localStorage
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) setUser(JSON.parse(saved));
      } catch { /* ignore */ }
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch or create Firestore profile
        const profileRef = doc(db, 'users', firebaseUser.uid);
        const profileSnap = await getDoc(profileRef);

        let profile;
        if (profileSnap.exists()) {
          profile = { uid: firebaseUser.uid, ...profileSnap.data() };
        } else {
          // First-time user — create profile
          profile = {
            uid: firebaseUser.uid,
            displayName: firebaseUser.displayName || `User-${firebaseUser.uid.substring(0, 4).toUpperCase()}`,
            email: firebaseUser.email || null,
            phone: firebaseUser.phoneNumber || null,
            photoUrl: firebaseUser.photoURL || null,
            method: firebaseUser.providerData?.[0]?.providerId || 'unknown',
            feedRadius: 5000,
            alertRadius: 5000,
            alertsEnabled: true,
            quietHoursStart: '22:00',
            quietHoursEnd: '07:00',
            createdAt: new Date().toISOString()
          };
          await setDoc(profileRef, profile);
        }

        setUser(profile);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      } else {
        setUser(null);
        localStorage.removeItem(STORAGE_KEY);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // ---- Clear error after 5s ----
  useEffect(() => {
    if (error) {
      const t = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(t);
    }
  }, [error]);

  // ---- Login with Google ----
  const loginWithGoogle = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      if (!USE_FIREBASE) {
        return fallbackLogin('google', { name: 'Google User' });
      }
      await signInWithPopup(auth, googleProvider);
      // onAuthStateChanged will handle the rest
    } catch (err) {
      setError(getAuthErrorMessage(err.code));
      setLoading(false);
      throw err;
    }
  }, []);

  // ---- Login with Email + Password ----
  const loginWithEmail = useCallback(async (email, password, displayName = '') => {
    setError(null);
    setLoading(true);
    try {
      if (!USE_FIREBASE) {
        return fallbackLogin('email', { name: displayName, email });
      }

      let userCredential;
      try {
        // Try sign-in first
        userCredential = await signInWithEmailAndPassword(auth, email, password);
      } catch (signInErr) {
        if (signInErr.code === 'auth/user-not-found' || signInErr.code === 'auth/invalid-credential') {
          // Create new account
          userCredential = await createUserWithEmailAndPassword(auth, email, password);
          if (displayName) {
            await updateProfile(userCredential.user, { displayName });
          }
        } else {
          throw signInErr;
        }
      }
      // onAuthStateChanged handles the rest
      return userCredential.user;
    } catch (err) {
      setError(getAuthErrorMessage(err.code));
      setLoading(false);
      throw err;
    }
  }, []);

  // ---- Login with Phone OTP ----
  const loginWithPhone = useCallback(async (phoneNumber, displayName = '') => {
    setError(null);
    setLoading(true);
    try {
      if (!USE_FIREBASE) {
        return fallbackLogin('phone', { name: displayName, phone: phoneNumber });
      }

      // Setup reCAPTCHA — invisible
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          size: 'invisible',
          callback: () => {}
        });
      }

      const confirmationResult = await signInWithPhoneNumber(
        auth,
        phoneNumber,
        window.recaptchaVerifier
      );

      // Return confirmation so the UI can ask for the OTP code
      setLoading(false);
      return confirmationResult;
    } catch (err) {
      setError(getAuthErrorMessage(err.code));
      setLoading(false);
      throw err;
    }
  }, []);

  // ---- Verify Phone OTP code ----
  const verifyOTP = useCallback(async (confirmationResult, otpCode) => {
    setError(null);
    setLoading(true);
    try {
      await confirmationResult.confirm(otpCode);
      // onAuthStateChanged handles the rest
    } catch (err) {
      setError('Invalid verification code. Please try again.');
      setLoading(false);
      throw err;
    }
  }, []);

  // ---- Guest Login (always localStorage) ----
  const loginAsGuest = useCallback((name = 'Guest') => {
    return fallbackLogin('guest', { name });
  }, []);

  // ---- Update Profile ----
  const updateUserProfile = useCallback(async (updates) => {
    if (!user) return;

    const updatedProfile = { ...user, ...updates };

    if (USE_FIREBASE) {
      try {
        const profileRef = doc(db, 'users', user.uid);
        await setDoc(profileRef, updatedProfile, { merge: true });
      } catch (err) {
        console.error('Failed to update Firestore profile:', err);
      }
    }

    setUser(updatedProfile);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedProfile));
  }, [user]);

  // ---- Logout ----
  const logout = useCallback(async () => {
    if (USE_FIREBASE) {
      try {
        await signOut(auth);
      } catch (err) {
        console.error('Sign out error:', err);
      }
    }
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  // ---- Fallback: localStorage mock auth ----
  const fallbackLogin = (method, data = {}) => {
    const anonId = Math.random().toString(36).substring(2, 6).toUpperCase();
    const newUser = {
      uid: `user_${Date.now()}`,
      displayName: data.name || `User-${anonId}`,
      email: data.email || null,
      phone: data.phone || null,
      photoUrl: null,
      method,
      feedRadius: 5000,
      alertRadius: 5000,
      alertsEnabled: true,
      quietHoursStart: '22:00',
      quietHoursEnd: '07:00',
      createdAt: new Date().toISOString()
    };
    setUser(newUser);
    setLoading(false);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
    return newUser;
  };

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    isFirebase: USE_FIREBASE,
    loginWithGoogle,
    loginWithEmail,
    loginWithPhone,
    verifyOTP,
    loginAsGuest,
    updateProfile: updateUserProfile,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
      {/* Invisible reCAPTCHA container for phone auth */}
      <div id="recaptcha-container" />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

/* ---- Friendly error messages ---- */
function getAuthErrorMessage(code) {
  const messages = {
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/user-disabled': 'This account has been disabled.',
    'auth/user-not-found': 'No account found. Creating a new one...',
    'auth/wrong-password': 'Incorrect password. Please try again.',
    'auth/email-already-in-use': 'An account already exists with this email.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/popup-closed-by-user': 'Sign-in popup was closed. Please try again.',
    'auth/network-request-failed': 'Network error. Please check your connection.',
    'auth/too-many-requests': 'Too many attempts. Please try again later.',
    'auth/invalid-phone-number': 'Please enter a valid phone number with country code.',
    'auth/invalid-verification-code': 'Invalid code. Please try again.',
    'auth/invalid-credential': 'Invalid credentials. Please sign up first.',
    'auth/operation-not-allowed': 'This sign-in method is not enabled. Contact support.'
  };
  return messages[code] || 'Something went wrong. Please try again.';
}
