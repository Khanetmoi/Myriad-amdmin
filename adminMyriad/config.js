import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyChpNYOTv4jPl9fZs9ji4GlBAxy8Ec9wrk",
  authDomain: "uniconnectgame.firebaseapp.com",
  projectId: "uniconnectgame",
  storageBucket: "uniconnectgame.firebasestorage.app",
  messagingSenderId: "230216272316",
  appId: "1:230216272316:web:4229d219804e5fd37283b9",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
