# Firebase Setup Guide

To get the backend features (Login, Database, Image Upload) working, you need to set up a Firebase project.

## 1. Create a Project
1.  Go to [Firebase Console](https://console.firebase.google.com/).
2.  Click **"Add project"** and give it a name (e.g., `rural-mart`).
3.  Disable Google Analytics (optional, for simplicity).
4.  Click **"Create project"**.

## 2. Register the App
1.  In the project overview, click the **Web icon (`</>`)**.
2.  Name the app (e.g., `RuralMart Web`).
3.  Click **"Register app"**.
4.  **Copy the `firebaseConfig` keys** (apiKey, authDomain, etc.).
5.  Paste them into your `.env` file in the project root.

## 3. Enable Authentication
1.  Go to **Build** -> **Authentication** in the sidebar.
2.  Click **"Get started"**.
3.  Select **"Email/Password"** provider and **Enable** it.
4.  (Optional) Enable **"Phone"** provider for Seller OTP logic.

## 4. Enable Firestore Database
1.  Go to **Build** -> **Firestore Database**.
2.  Click **"Create database"**.
3.  Choose a location (e.g., `asia-south1` or `us-central1`).
4.  **Start in Test Mode** (for development ease).
    *   *Warning: Test mode allows anyone to read/write for 30 days. Secure rules later.*

## 5. Enable Storage
1.  Go to **Build** -> **Storage**.
2.  Click **"Get started"**.
3.  **Start in Test Mode**.
4.  Click **"Done"**.

## Restart Server
After updating the `.env` file, **restart your terminal server** (`Ctrl+C` then `npm run dev`) for changes to take effect.
