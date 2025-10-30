// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore'; 
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBY2T3aSxLVjoqJNd9IoH70XEWICJtr8Aw",
  authDomain: "middle-term-41029.firebaseapp.com",
  projectId: "middle-term-41029",
  storageBucket: "middle-term-41029.firebasestorage.app",
  messagingSenderId: "207316203259",
  appId: "1:207316203259:web:3c7692659b58f925f0e25e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app); // Khởi tạo Firestore

export { app, auth, db }; // Xuất thêm db