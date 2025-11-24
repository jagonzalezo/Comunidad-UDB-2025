// config/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDwqVcC9sEzlNA8qgU-NKaylJcgbN2DZtA",
  authDomain: "comunidad-udb-2025-92333.firebaseapp.com",
  projectId: "comunidad-udb-2025-92333",
  storageBucket: "comunidad-udb-2025-92333.firebasestorage.app",
  messagingSenderId: "315292843739",
  appId: "1:315292843739:web:a235b3cf3b078e21e116fe"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
