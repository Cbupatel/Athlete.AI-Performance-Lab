import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';

// Hardcoded or dynamically read config from firebase-applet-config.json
const firebaseConfig = {
  apiKey: "AIzaSyCKpOiWpFg1eGV1OiCtgtnKRGN5xUjPrIE",
  authDomain: "symbolic-smoke-pfbwx.firebaseapp.com",
  projectId: "symbolic-smoke-pfbwx",
  storageBucket: "symbolic-smoke-pfbwx.firebasestorage.app",
  messagingSenderId: "1057794491243",
  appId: "1:1057794491243:web:5330da19e912e773df822e",
  measurementId: ""
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth
export const auth = getAuth(app);

// Initialize Firestore with specific database ID if needed
export const db = initializeFirestore(app, {}, "ai-studio-athleteaiperform-d56849a7-9b0c-44ec-b8f4-2b4db6cbfffa");
export default app;
