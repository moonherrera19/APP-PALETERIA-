// src/services/firebase.ts
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBaSMqpwaAbn9x36nKad9iQxXXQs-ES9_k",
  authDomain: "zappi-10523.firebaseapp.com",
  projectId: "zappi-10523",
  storageBucket: "zappi-10523.firebasestorage.app",
  messagingSenderId: "221350946108",
  appId: "1:221350946108:web:316be260fb874247712a39",
  measurementId: "G-N4HTELED51"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
