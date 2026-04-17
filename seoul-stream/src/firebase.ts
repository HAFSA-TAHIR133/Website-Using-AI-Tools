import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCkQbcw6325MxzPNmucGX4AVy7-5sbA-ec",
  authDomain: "korean-shows-ab521.firebaseapp.com",
  databaseURL: "https://korean-shows-ab521-default-rtdb.firebaseio.com",
  projectId: "korean-shows-ab521",
  storageBucket: "korean-shows-ab521.firebasestorage.app",
  messagingSenderId: "1078224890538",
  appId: "1:1078224890538:web:2200a6793f63fee246bed3",
  measurementId: "G-ZQG0NFPT5N"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app, firebaseConfig.databaseURL);
