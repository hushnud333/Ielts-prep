import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCdubPdgl7--IR7lxIIjfaUlKm77QUw1zc",
  authDomain: "thin-shuttle-w40ks.firebaseapp.com",
  projectId: "thin-shuttle-w40ks",
  storageBucket: "thin-shuttle-w40ks.firebasestorage.app",
  messagingSenderId: "805486137455",
  appId: "1:805486137455:web:e264a17328d1957e0e7d9a"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
