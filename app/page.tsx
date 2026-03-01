'use client'

import Link from 'next/link'
import { useAuth } from '@/components/providers/auth-provider'

const categories = [
    { name: 'Electrician', icon: '⚡', count: '150+ workers', color: 'bg-yellow-100' },
    { name: 'Plumber', icon: '🔧', count: '120+ workers', color: 'bg-blue-100' },
    { name: 'Mason', icon: '🧱', count: '200+ workers', color: 'bg-orange-100' },
    { name: 'Carpenter', icon: '🔨', count: '80+ workers', color: 'bg-green-100' },
    { name: 'Painter', icon: '🎨', count: '90+ workers', color: 'bg-purple-100' },
    { name: 'Web Developer', icon: '💻', count: '60+ freelancers', color: 'bg-indigo-100' },
    { name: 'Graphic Designer', icon: '🎨', count: '45+ freelancers', color: 'bg-pink-100' },
    { name: 'Shifting', icon: '🚚', count: '100+ workers', color: 'bg-red-100' },
    { name: 'AC Repair', icon: '❄️', count: '70+ workers', color: 'bg-cyan-100' },
    { name: 'CCTV Installation', icon: '📹', count: '40+ workers', color: 'bg-gray-100' },
    { name: 'Content Writer', icon: '✍️', count: '35+ freelancers', color: 'bg-emerald-100' },
    { name: 'Digital Marketing', icon: '📱', count: '50+ freelancers', color: 'bg-amber-100' },
]

export default function HomePage() {
    const { user } = useAuth()

    return (
        <div className="min-h-screen">
            {/* Hero Section */}
            <section className="bg-gradient-to-r from-blue-700 to-blue-900 text-white py-20">
                <div className="container mx-auto px-4 text-center">
                    <h1 className="text-4xl md:text-6xl font-bold mb-6">
                        Inclusive Digital Workforce Platform for Urban Industries
                    </h1>
                    <p className="text-xl mb-8 max-w-3xl mx-auto">
                        Connecting urban industries with skilled, semi-skilled, and unskilled workers.
                        Find jobs, book services, and manage your workforce efficiently.
                    </p>
                    <div className="flex gap-4 justify-center">
                        {!user ? (
                            <>
                                <Link
                                    href="/signup"
                                    className="bg-white text-blue-700 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100"
                                >
                                    Get Started
                                </Link>
                                <Link
                                    href="/login"
                                    className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-700"
                                >
                                    Sign In
                                </Link>
                            </>
                        ) : (
                            <Link
                                href={`/${user.role}`}
                                className="bg-white text-blue-700 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100"
                            >
                                Go to Dashboard
                            </Link>
                        )}
                    </div>
                </div>
            </section>

            {/* Categories Section */}
            <section className="py-16">
                <div className="container mx-auto px-4">
                    <h2 className="text-3xl font-bold text-center mb-4">Browse by Category</h2>
                    <p className="text-gray-600 text-center mb-12">Find skilled workers and services for your needs</p>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {categories.map((cat, index) => (
                            <Link
                                key={index}
                                href={`/services?category=${cat.name.toLowerCase().replace(' ', '-')}`}
                                className={`${cat.color} p-6 rounded-lg shadow-sm hover:shadow-md transition text-center group`}
                            >
                                <div className="text-4xl mb-3 group-hover:scale-110 transition">{cat.icon}</div>
                                <h3 className="font-semibold text-gray-800">{cat.name}</h3>
                                <p className="text-sm text-gray-600 mt-1">{cat.count}</p>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="bg-gray-100 py-16">
                <div className="container mx-auto px-4">
                    <h2 className="text-3xl font-bold text-center mb-12">How WorkSphere Works</h2>
                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="text-center">
                            <div className="bg-blue-600 text-white w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">1</div>
                            <h3 className="text-xl font-semibold mb-2">Sign Up & Choose Role</h3>
                            <p className="text-gray-600">Register as worker, freelancer, or employer based on your needs</p>
                        </div>
                        <div className="text-center">
                            <div className="bg-blue-600 text-white w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">2</div>
                            <h3 className="text-xl font-semibold mb-2">Find or Post Work</h3>
                            <p className="text-gray-600">Browse jobs, book services, or post requirements for workers</p>
                        </div>
                        <div className="text-center">
                            <div className="bg-blue-600 text-white w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-4">3</div>
                            <h3 className="text-xl font-semibold mb-2">Complete & Get Paid</h3>
                            <p className="text-gray-600">Finish the work, get paid securely, and build your reputation</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="py-16">
                <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-4 gap-6 text-center">
                        <div>
                            <div className="text-4xl font-bold text-blue-600 mb-2">10,000+</div>
                            <div className="text-gray-600">Registered Workers</div>
                        </div>
                        <div>
                            <div className="text-4xl font-bold text-blue-600 mb-2">5,000+</div>
                            <div className="text-gray-600">Jobs Completed</div>
                        </div>
                        <div>
                            <div className="text-4xl font-bold text-blue-600 mb-2">2,500+</div>
                            <div className="text-gray-600">Happy Employers</div>
                        </div>
                        <div>
                            <div className="text-4xl font-bold text-blue-600 mb-2">50+</div>
                            <div className="text-gray-600">Cities Covered</div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}