'use client'

import { Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/components/providers/auth-provider'
import Navbar from '@/components/shared/navbar'
import Chatbot from '@/components/shared/chatbot'
import { Toaster } from 'react-hot-toast'
import { useEffect, useState } from 'react'

const inter = Inter({ subsets: ['latin'] })

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    return (
        <html lang="en">
            <body className={inter.className}>
                <AuthProvider>
                    <Navbar />
                    <main className="min-h-screen bg-gray-50">
                        {mounted ? children : <div className="min-h-screen flex items-center justify-center">
                            <div className="text-center">
                                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
                                <p className="mt-2 text-gray-600">Loading...</p>
                            </div>
                        </div>}
                    </main>
                    <Chatbot />
                    <Toaster position="top-right" />
                </AuthProvider>
            </body>
        </html>
    )
}