'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { auth, db } from '@/lib/firebase/config'
import { doc, getDoc } from 'firebase/firestore'
import toast from 'react-hot-toast'

interface User {
    uid: string
    email: string
    name: string
    role: string
    phone: string
    skills: string[]
    location: string
    experience: string
    hourlyRate: number
    rating: number
}

interface AuthContextType {
    user: User | null
    loading: boolean
    isFirebaseConfigured: boolean
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: false,
    isFirebaseConfigured: true
})

// Mock user for development when Firebase is not configured
const mockUser: User = {
    uid: 'mock-user-id',
    email: 'demo@worksphere.com',
    name: 'Demo User',
    role: 'worker',
    phone: '+91 98765 43210',
    skills: ['Electrician', 'Plumber'],
    location: 'Mumbai',
    experience: '5 years',
    hourlyRate: 500,
    rating: 4.5
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)
    const [isFirebaseConfigured, setIsFirebaseConfigured] = useState(true)

    useEffect(() => {
        // Check if Firebase is properly configured
        const checkFirebaseConfig = () => {
            const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY
            if (!apiKey || apiKey.includes('mock-') || apiKey.length < 10) {
                setIsFirebaseConfigured(false)
                if (process.env.NODE_ENV === 'development') {
                    console.warn('Firebase not configured. Using demo mode.')
                    setUser(mockUser)
                    setLoading(false)
                }
                return false
            }
            return true
        }

        const configured = checkFirebaseConfig()

        if (!configured || !auth) {
            setLoading(false)
            return
        }

        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                try {
                    const userDoc = await getDoc(doc(db!, 'users', firebaseUser.uid))
                    if (userDoc.exists()) {
                        setUser({
                            uid: firebaseUser.uid,
                            email: firebaseUser.email || '',
                            ...userDoc.data()
                        } as User)
                    } else {
                        // Create basic user document if it doesn't exist
                        const basicUser: User = {
                            uid: firebaseUser.uid,
                            email: firebaseUser.email || '',
                            name: firebaseUser.displayName || 'User',
                            role: 'worker',
                            phone: '',
                            skills: [],
                            location: '',
                            experience: '',
                            hourlyRate: 0,
                            rating: 0
                        }
                        setUser(basicUser)
                    }
                } catch (error) {
                    console.error('Error fetching user data:', error)
                    toast.error('Error loading user data')
                }
            } else {
                setUser(null)
            }
            setLoading(false)
        })

        return () => unsubscribe()
    }, [])

    return (
        <AuthContext.Provider value={{ user, loading, isFirebaseConfigured }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    return useContext(AuthContext)
}