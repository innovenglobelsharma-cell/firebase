import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyC6bmTYiC2HRXQ0nxQ2sgs5NpzvvuGiM3M",
  authDomain: "task-manager-demo-4e628.firebaseapp.com",
  projectId: "task-manager-demo-4e628",
  storageBucket: "task-manager-demo-4e628.firebasestorage.app",
  messagingSenderId: "663913669130",
  appId: "1:663913669130:web:8ce263df5e44221712f5f3"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);