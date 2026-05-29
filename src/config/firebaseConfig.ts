import { getApp, getApps, initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCGWK1y_KU8TCUA5Trs0Wr94yUfI2ilKbE",
  authDomain: "formadora-iii-3a036.firebaseapp.com",
  projectId: "formadora-iii-3a036",
  storageBucket: "formadora-iii-3a036.firebasestorage.app",
  messagingSenderId: "257970978106",
  appId: "1:257970978106:web:05bff0892cfeaa392c2403",
  measurementId: "G-GPR93HFGP6",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const db = getFirestore(app);
