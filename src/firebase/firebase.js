import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDb2Eg-xB2FSQ2djG0nL-GNREO0qnqQdtQ",
  authDomain: "photo-studio-project-8cbc6.firebaseapp.com",
  databaseURL: "https://photo-studio-project-8cbc6-default-rtdb.firebaseio.com",
  projectId: "photo-studio-project-8cbc6",
  storageBucket: "photo-studio-project-8cbc6.firebasestorage.app",
  messagingSenderId: "138036107588",
  appId: "1:138036107588:web:d8fbe59383346bc9529f11"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
