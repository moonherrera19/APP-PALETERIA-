// src/lib/firebase.ts
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from "firebase/firestore";

// ⚠️ PON AQUÍ TUS LLAVES REALES
const firebaseConfig = {
  apiKey: "AIzaSyBaSMqpwaAbn9x36nKad9iQxXXQs-ES9_k",
  authDomain: "zappi-10523.firebaseapp.com",
  projectId: "zappi-10523",
  storageBucket: "zappi-10523.firebasestorage.app",
  messagingSenderId: "221350946108",
  appId: "1:221350946108:web:316be260fb874247712a39",
  measurementId: "G-N4HTELED51"
};
// --- Inicialización segura (evita doble app) ---
const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

// --- Firestore con cache persistente (Expo compatible) ---
let db: any;
try {
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
  });
} catch (e) {
  db = getFirestore(app);
}

// --- Auth ---
export const auth = getAuth(app);
export { db };
