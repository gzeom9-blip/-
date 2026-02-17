# Admin Access Implementation Plan

## Goal
Allow the user ("khyfool") to view all collected information by clicking a secret button on the main screen and entering a password.

## Proposed Changes

### 1. HTML (`index.html`)
- Add a hidden/subtle button in the top-right corner.
- Add a modal container to display data.
- **New**: Import Firebase SDKs (App, Firestore) via CDN (module type).

### 2. CSS (`style.css`)
- Style the admin button (top-right absolute position).
- Style the modal (full screen, dark mode, card layout for data).

### 3. JavaScript (`script.js`) & `firebase_config.js`
- **Setup**:
    - Create a new file `firebase_config.js` or add directly to `script.js` (using ES modules).
    - Initialize Firebase with user's config (Placeholder for now).
- **Data persistence (Cloud)**:
    - Replace `localStorage` logic with `addDoc` to Firestore collection `users`.
- **Admin Logic**:
    - Button click -> `prompt("비밀번호")` -> Check if 'khyfool'.
    - If valid: Call `getDocs` from Firestore `users` collection.
    - Render data cards in the modal.

## User Review Required
> [!IMPORTANT]
> **Firebase Setup Required**: To make this work across different phones, we need a "Cloud Database". I will use **Google Firebase** (Free tier).
> I will write the code, but **you (the user) MUST create a Firebase Project** and provide the `API Key` and `Config` details. I will provide a step-by-step guide (`FIREBASE_GUIDE.md`) on how to get these keys. Without them, the site **cannot** save data to the internet.

## Verification Plan
1. Check if Firebase SDK loads correctly.
2. Verify `submit` sends data to Firestore (Console logs).
3. Verify Admin Button fetches data from Firestore.

