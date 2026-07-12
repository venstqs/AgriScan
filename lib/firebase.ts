// AgriScan — Firebase Configuration
// Initializes Firebase App, Auth, and Firestore.

import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Placeholder Firebase config. 
// The user will provide the actual configuration later.
const firebaseConfig = {
  apiKey: "AIzaSyAPwsX0uO7pD4CtRpVx92j9YJQlOh3DbHs",
  authDomain: "agriscan-b7a35.firebaseapp.com",
  projectId: "agriscan-b7a35",
  storageBucket: "agriscan-b7a35.firebasestorage.app",
  messagingSenderId: "471472340337",
  appId: "1:471472340337:web:af525254cab0a91d7ecad0",
  measurementId: "G-93BVNC52MT"
};

let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

// Initialize Auth
const auth = getAuth(app);

const db = getFirestore(app);

export { app, auth, db };
