import { doc, setDoc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'

interface UserData {
    name: string
    email: string
    phone: string
    role: string
    skills: string[]
    location: string
    experience: string
    hourlyRate: number
    rating: number
    createdAt: string
}

export const createUserWithRole = async (uid: string, userData: UserData) => {
    const userRef = doc(db, 'users', uid)
    await setDoc(userRef, userData)
}

export const getUserRole = async (uid: string): Promise<string | null> => {
    try {
        const userRef = doc(db, 'users', uid)
        const userSnap = await getDoc(userRef)
        if (userSnap.exists()) {
            return userSnap.data().role
        }
        return null
    } catch (error) {
        console.error('Error getting user role:', error)
        return null
    }
}

export const getUserData = async (uid: string) => {
    try {
        const userRef = doc(db, 'users', uid)
        const userSnap = await getDoc(userRef)
        if (userSnap.exists()) {
            return userSnap.data()
        }
        return null
    } catch (error) {
        console.error('Error getting user data:', error)
        return null
    }
}