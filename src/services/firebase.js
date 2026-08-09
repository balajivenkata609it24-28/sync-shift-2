import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getFunctions } from "firebase/functions";
import { getAnalytics } from "firebase/analytics";

const customerConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

const sellerConfig = {
    apiKey: import.meta.env.VITE_SELLER_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_SELLER_FIREBASE_AUTH_DOMAIN,
    databaseURL: "https://ruralseller-b047a-default-rtdb.firebaseio.com",
    projectId: import.meta.env.VITE_SELLER_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_SELLER_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_SELLER_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_SELLER_FIREBASE_APP_ID,
    measurementId: import.meta.env.VITE_SELLER_FIREBASE_MEASUREMENT_ID
};

console.log("Initializing Target Firebase with Project IDs:", customerConfig.projectId, "&", sellerConfig.projectId);

// 1. Customer Firebase App (Default)
const customerApp = initializeApp(customerConfig, "customerApp");
export const customerAuth = getAuth(customerApp);
export const customerDb = getFirestore(customerApp);
export const customerStorage = getStorage(customerApp);
export const customerFunctions = getFunctions(customerApp);
export const customerAnalytics = getAnalytics(customerApp);

// 2. Seller Firebase App (Secondary)
const sellerApp = initializeApp(sellerConfig, "sellerApp");
export const sellerAuth = getAuth(sellerApp);
export const sellerDb = getFirestore(sellerApp);
export const sellerStorage = getStorage(sellerApp);
export const sellerFunctions = getFunctions(sellerApp);
export const sellerAnalytics = getAnalytics(sellerApp);

console.log("Firebase Separated Services Initialized");

// For backward compatibility while we refactor, point the default exports to the customer app
export const auth = customerAuth;
export const db = customerDb;
export const storage = customerStorage;
export const functions = customerFunctions;
export const analytics = customerAnalytics;

export default customerApp;
