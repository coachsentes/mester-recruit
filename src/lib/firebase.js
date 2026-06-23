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
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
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
