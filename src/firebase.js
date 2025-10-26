// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCmzcoYfK_3l0utTJzM5OOQqte_SYC12XA",
  authDomain: "summize-a647b.firebaseapp.com",
  projectId: "summize-a647b",
  storageBucket: "summize-a647b.firebasestorage.app",
  messagingSenderId: "53258149173",
  appId: "1:53258149173:web:6a442623635b8f67ae407c",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };