import { initializeApp, getApps, getApp } from 'firebase/app'
import { getAuth, Auth } from 'firebase/auth'
import {
    getFirestore,
    doc,
    getDoc,
    collection,
    addDoc
} from 'firebase/firestore'

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET!,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID!,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
}

// ✅ Always initialize app (no window check needed)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp()

// ✅ FIX: auth will NEVER be null
export const auth: Auth = getAuth(app)

// ✅ Firestore
export const db = getFirestore(app)


// ===============================
// 🔧 EXTRA FUNCTIONS (FIXED)
// ===============================

// Get service by ID
export async function getServiceById(id: string) {
    const ref = doc(db, 'services', id)
    const snap = await getDoc(ref)

    if (!snap.exists()) return null
    return { id: snap.id, ...snap.data() }
}

// Create booking
export async function createBooking(data: any) {
    const ref = collection(db, 'bookings')
    const docRef = await addDoc(ref, data)
    return docRef.id
}