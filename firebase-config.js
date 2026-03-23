import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCU5QeMoar75WM7fnSQ50tGE_OxflMF5Zc",
  authDomain: "expensetracker7777.firebaseapp.com",
  projectId: "expensetracker7777",
  storageBucket: "expensetracker7777.firebasestorage.app",
  messagingSenderId: "1007186391733",
  appId: "1:1007186391733:web:5fec3ca121df86fc6a44fc",
  measurementId: "G-P7PK1PN64T"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

export { app, auth, db, googleProvider };
