// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
    apiKey: process.env.FIREBASE_API_KEY || "",
    authDomain: process.env.FIREBASE_AUTH_DOMAIN || "",
    projectId: process.env.FIREBASE_PROJECT_ID || "",
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "",
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "",
    appId: process.env.FIREBASE_APP_ID || "",
    measurementId: process.env.FIREBASE_MEASUREMENT_ID || undefined
};

// Initialize Firebase
let app;
try {
  app = initializeApp(firebaseConfig);
} catch (e) {
  console.warn("Firebase failed to initialize. Check your environment variables.", e);
}

// Initialize Analytics if supported and measurementId provided
(async () => {
  try {
    if (app && typeof window !== "undefined" && firebaseConfig.measurementId && await isSupported()) {
      getAnalytics(app);
    }
  } catch (e) {
    console.warn("Firebase Analytics not initialized:", e);
  }
})();

// Export auth safely so other modules can consume it
export const firebaseApp = app || null;
export const auth = app ? getAuth(app) : null;
