import { initializeApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore'

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
}

// Initialize Firebase only on client side
const app = typeof window !== 'undefined' && getApps().length === 0
    ? initializeApp(firebaseConfig)
    : getApps()[0]

const auth = typeof window !== 'undefined' ? getAuth(app) : null
const db = typeof window !== 'undefined' ? getFirestore(app) : null

// Enable offline persistence only on client side
if (typeof window !== 'undefined' && db) {
    enableIndexedDbPersistence(db).catch((err) => {
        if (err.code === 'failed-precondition') {
            console.log('Persistence failed: Multiple tabs open')
        } else if (err.code === 'unimplemented') {
            console.log('Persistence not supported')
        }
    })
}

export { app, auth, db }