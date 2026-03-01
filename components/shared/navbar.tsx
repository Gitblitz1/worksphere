'use client'

import Link from 'next/link'
import { useAuth } from '../providers/auth-provider'
import { useRouter } from 'next/navigation'
import { signOut } from 'firebase/auth'
import { auth } from '@/lib/firebase/config'
import toast from 'react-hot-toast'
import { useState } from 'react'

export default function Navbar() {
    const { user } = useAuth()
    const router = useRouter()
    const [isOpen, setIsOpen] = useState(false)

    const handleSignOut = async () => {
        try {
            await signOut(auth)
            document.cookie = 'session=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT'
            router.push('/')
            toast.success('Signed out successfully')
        } catch (error) {
            toast.error('Failed to sign out')
        }
    }

    return (
        <nav className="bg-white shadow-lg">
            <div className="container mx-auto px-4">
                <div className="flex justify-between items-center h-16">
                    <Link href="/" className="text-xl font-bold text-blue-600">
                        WorkSphere
                    </Link>

                    <div className="hidden md:flex items-center space-x-6">
                        <Link href="/services" className="text-gray-700 hover:text-blue-600">
                            Services
                        </Link>
                        <Link href="/jobs" className="text-gray-700 hover:text-blue-600">
                            Jobs
                        </Link>
                        <Link href="/gigs" className="text-gray-700 hover:text-blue-600">
                            Gigs
                        </Link>

                        {user ? (
                            <div className="flex items-center space-x-4">
                                <Link
                                    href={`/${user.role}`}
                                    className="text-gray-700 hover:text-blue-600"
                                >
                                    Dashboard
                                </Link>
                                <button
                                    onClick={handleSignOut}
                                    className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                                >
                                    Sign Out
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center space-x-4">
                                <Link
                                    href="/login"
                                    className="text-gray-700 hover:text-blue-600"
                                >
                                    Login
                                </Link>
                                <Link
                                    href="/signup"
                                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                                >
                                    Sign Up
                                </Link>
                            </div>
                        )}
                    </div>

                    <button
                        onClick={() => setIsOpen(!isOpen)}
                        className="md:hidden text-gray-700"
                    >
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                </div>

                {isOpen && (
                    <div className="md:hidden pb-4">
                        <Link href="/services" className="block py-2 text-gray-700 hover:text-blue-600">
                            Services
                        </Link>
                        <Link href="/jobs" className="block py-2 text-gray-700 hover:text-blue-600">
                            Jobs
                        </Link>
                        <Link href="/gigs" className="block py-2 text-gray-700 hover:text-blue-600">
                            Gigs
                        </Link>
                        {user ? (
                            <>
                                <Link href={`/${user.role}`} className="block py-2 text-gray-700 hover:text-blue-600">
                                    Dashboard
                                </Link>
                                <button onClick={handleSignOut} className="block w-full text-left py-2 text-red-500 hover:text-red-600">
                                    Sign Out
                                </button>
                            </>
                        ) : (
                            <>
                                <Link href="/login" className="block py-2 text-gray-700 hover:text-blue-600">
                                    Login
                                </Link>
                                <Link href="/signup" className="block py-2 text-gray-700 hover:text-blue-600">
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>
                )}
            </div>
        </nav>
    )
}