import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  // Înlocuiește cu configurația ta Firebase
  apiKey: "AIzaSyD2UYJrB34JXYDSA8mL5pBeVQs-HrwoEjY",
  authDomain: "mychatd-fa4bc.firebaseapp.com",
  projectId: "mychatd-fa4bc",
  storageBucket: "mychatd-fa4bc.firebasestorage.app",
  messagingSenderId: "611787319033",
  appId: "1:611787319033:web:9b0e50c6d705be28ec6428"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);