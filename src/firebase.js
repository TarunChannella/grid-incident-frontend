import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyD-qi1DDUZuzQ6nGPO7weIz3H38Z477rnw",
    authDomain: "realtime-grid-reporting-system.firebaseapp.com",
    projectId: "realtime-grid-reporting-system",
    storageBucket: "realtime-grid-reporting-system.firebasestorage.app",
    messagingSenderId: "195208500389",
    appId: "1:195208500389:web:855aa6a38f57ab9626e94c",
    measurementId: "G-38Y7J45RYK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app;
