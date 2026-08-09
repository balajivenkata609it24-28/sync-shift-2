import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { auth } from "./firebase";

export const registerCustomer = (email, password) => {
    return createUserWithEmailAndPassword(auth, email, password);
};

export const loginCustomer = (email, password) => {
    return signInWithEmailAndPassword(auth, email, password);
};

export const logout = () => {
    return signOut(auth);
};

export const setupRecaptcha = (elementId) => {
    return new RecaptchaVerifier(auth, elementId, {
        'size': 'invisible',
    });
};

export const sendOtp = (phoneNumber, appVerifier) => {
    return signInWithPhoneNumber(auth, phoneNumber, appVerifier);
};

export const subscribeToAuthChanges = (callback) => {
    return onAuthStateChanged(auth, callback);
};
