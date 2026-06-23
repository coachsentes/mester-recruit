// Firebase initialization for Mester Recruit.
// Fill firebaseConfig with your project's values (see SETUP.md).
// If config is left as placeholders, the app runs in local demo mode
// with an in-memory real-time store so you can preview without Firebase.

import { initializeApp } from "firebase/app";
import {
  getFirestore, enableIndexedDbPersistence,
} from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDo4FBWK-mkQWvuTBXzuX54koIf8KtGxT4",
  authDomain: "mester-roofing-recruiting.firebaseapp.com",
  projectId: "mester-roofing-recruiting",
  storageBucket: "mester-roofing-recruiting.firebasestorage.app",
  messagingSenderId: "982915766148",
  appId: "1:982915766148:web:d27b9a464adb63117bafd1",
};

export const DEMO_MODE = firebaseConfig.apiKey === "YOUR_API_KEY";

let app, db, auth;
if (!DEMO_MODE) {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  auth = getAuth(app);
  // Offline support
  enableIndexedDbPersistence(db).catch(() => {});
}

export { app, db, auth };
