'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/components/providers/auth-provider'
import Link from 'next/link'
import { formatIndianRupee, formatIndianDate } from '@/lib/utils/helpers'

interface Booking {
    id: string
    serviceTitle: string
    providerName: string
    date: string
    time: string
    amount: number
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
    paymentStatus: 'pending' | 'completed'
}

interface Job {
    id: string
    title: string
    category: string
    budget: number
    location: string
    employerName: string
    type: string
    matchScore?: number
}

// Dummy data for worker dashboard
const dummyBookings: Booking[] = [
    {
        id: '1',
        serviceTitle: 'Electrical Repair',
        providerName: 'Rajesh Kumar',
        date: '2024-03-15',
        time: '10:00 AM',
        amount: 500,
        status: 'completed',
        paymentStatus: 'completed'
    },
    {
        id: '2',
        serviceTitle: 'Plumbing Work',
        providerName: 'Suresh Yadav',
        date: '2024-03-18',
        time: '02:00 PM',
        amount: 400,
        status: 'confirmed',
        paymentStatus: 'pending'
    },
    {
        id: '3',
        serviceTitle: 'Carpentry Service',
        providerName: 'David Joseph',
        date: '2024-03-20',
        time: '11:30 AM',
        amount: 550,
        status: 'pending',
        paymentStatus: 'pending'
    }
]

const dummyRecommendedJobs: Job[] = [
    {
        id: '1',
        title: 'Construction Worker Needed',
        category: 'Construction',
        budget: 800,
        location: 'Mumbai',
        employerName: 'ABC Constructions',
        type: 'Full Time',
        matchScore: 95
    },
    {
        id: '2',
        title: 'Factory Assembly Line Worker',
        category: 'Manufacturing',
        budget: 600,
        location: 'Delhi NCR',
        employerName: 'Tech Manufacturing',
        type: 'Full Time',
        matchScore: 88
    },
    {
        id: '3',
        title: 'Warehouse Helper',
        category: 'Warehouse',
        budget: 500,
        location: 'Bangalore',
        employerName: 'Logistics Solutions',
        type: 'Full Time',
        matchScore: 82
    },
    {
        id: '4',
        title: 'Delivery Partner',
        category: 'Logistics',
        budget: 400,
        location: 'Pune',
        employerName: 'FastDeliver',
        type: 'Part Time',
        matchScore: 79
    }
]

export default function WorkerDashboard() {
    const { user } = useAuth()
    const [bookings, setBookings] = useState<Booking[]>(dummyBookings)
    const [recommendedJobs, setRecommendedJobs] = useState<Job[]>(dummyRecommendedJobs)
    const [loading, setLoading] = useState(false)
    const [activeTab, setActiveTab] = useState<'overview' | 'bookings' | 'jobs'>('overview')

    // Calculate stats
    const totalEarnings = bookings
        .filter(b => b.status === 'completed' && b.paymentStatus === 'completed')
        .reduce((sum, b) => sum + b.amount, 0)

    const completedJobs = bookings.filter(b => b.status === 'completed').length
    const pendingJobs = bookings.filter(b => b.status === 'pending' || b.status === 'confirmed').length
    const averageRating = 4.5 // This would come from user data

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-800'
            case 'confirmed': return 'bg-blue-100 text-blue-800'
            case 'pending': return 'bg-yellow-100 text-yellow-800'
            case 'cancelled': return 'bg-red-100 text-red-800'
            default: return 'bg-gray-100 text-gray-800'
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
                    <p className="mt-2 text-gray-600">Loading dashboard...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name || 'Worker'}!</h1>
                <p className="text-gray-600 mt-2">Here's what's happening with your work today.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-1">Total Earnings</p>
                            <p className="text-2xl font-bold text-green-600">{formatIndianRupee(totalEarnings)}</p>
                        </div>
                        <div className="bg-green-100 p-3 rounded-full">
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-1">Completed Jobs</p>
                            <p className="text-2xl font-bold text-blue-600">{completedJobs}</p>
                        </div>
                        <div className="bg-blue-100 p-3 rounded-full">
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-1">Active Jobs</p>
                            <p className="text-2xl font-bold text-yellow-600">{pendingJobs}</p>
                        </div>
                        <div className="bg-yellow-100 p-3 rounded-full">
                            <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-1">Rating</p>
                            <p className="text-2xl font-bold text-purple-600">{averageRating} ⭐</p>
                        </div>
                        <div className="bg-purple-100 p-3 rounded-full">
                            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
                <nav className="flex space-x-8">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'overview'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Overview
                    </button>
                    <button
                        onClick={() => setActiveTab('bookings')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'bookings'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        My Bookings
                    </button>
                    <button
                        onClick={() => setActiveTab('jobs')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'jobs'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Recommended Jobs
                    </button>
                </nav>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
                <div className="space-y-6">
                    {/* Recent Activity */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
                        <div className="space-y-4">
                            {bookings.slice(0, 3).map(booking => (
                                <div key={booking.id} className="flex items-center justify-between py-2 border-b last:border-0">
                                    <div>
                                        <p className="font-medium">{booking.serviceTitle}</p>
                                        <p className="text-sm text-gray-600">{booking.date} at {booking.time}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(booking.status)}`}>
                                            {booking.status}
                                        </span>
                                        <p className="text-sm font-medium mt-1">{formatIndianRupee(booking.amount)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <Link href="/jobs" className="bg-blue-50 p-4 rounded-lg text-center hover:bg-blue-100 transition">
                                <div className="text-2xl mb-2">🔍</div>
                                <span className="text-sm font-medium">Find Jobs</span>
                            </Link>
                            <Link href="/services" className="bg-green-50 p-4 rounded-lg text-center hover:bg-green-100 transition">
                                <div className="text-2xl mb-2">🛠️</div>
                                <span className="text-sm font-medium">Browse Services</span>
                            </Link>
                            <Link href="/profile" className="bg-purple-50 p-4 rounded-lg text-center hover:bg-purple-100 transition">
                                <div className="text-2xl mb-2">👤</div>
                                <span className="text-sm font-medium">Update Profile</span>
                            </Link>
                            <Link href="/help" className="bg-orange-50 p-4 rounded-lg text-center hover:bg-orange-100 transition">
                                <div className="text-2xl mb-2">❓</div>
                                <span className="text-sm font-medium">Get Help</span>
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'bookings' && (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Provider</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {bookings.map((booking) => (
                                <tr key={booking.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="font-medium text-gray-900">{booking.serviceTitle}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {booking.providerName}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {formatIndianDate(booking.date)} at {booking.time}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {formatIndianRupee(booking.amount)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(booking.status)}`}>
                                            {booking.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${booking.paymentStatus === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {booking.paymentStatus}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <button className="text-blue-600 hover:text-blue-800 mr-3">View</button>
                                        {booking.status === 'completed' && booking.paymentStatus === 'completed' && (
                                            <button className="text-green-600 hover:text-green-800">Rate</button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'jobs' && (
                <div className="space-y-4">
                    {recommendedJobs.map(job => (
                        <div key={job.id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <div className="flex items-center mb-2">
                                        <h3 className="text-lg font-semibold">{job.title}</h3>
                                        {job.matchScore && (
                                            <span className="ml-3 px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                                                {job.matchScore}% Match
                                            </span>
                                        )}
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                                        <div>
                                            <span className="block text-xs text-gray-400">Employer</span>
                                            {job.employerName}
                                        </div>
                                        <div>
                                            <span className="block text-xs text-gray-400">Category</span>
                                            {job.category}
                                        </div>
                                        <div>
                                            <span className="block text-xs text-gray-400">Location</span>
                                            {job.location}
                                        </div>
                                        <div>
                                            <span className="block text-xs text-gray-400">Type</span>
                                            {job.type}
                                        </div>
                                    </div>
                                    <p className="text-gray-600 text-sm mb-3">
                                        Salary: <span className="font-bold text-blue-600">{formatIndianRupee(job.budget)}/month</span>
                                    </p>
                                </div>
                                <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium">
                                    Apply Now
                                </button>
                            </div>
                        </div>
                    ))}

                    <div className="text-center mt-6">
                        <Link href="/jobs" className="text-blue-600 hover:text-blue-800 font-medium">
                            View All Jobs →
                        </Link>
                    </div>
                </div>
            )}
        </div>
    )
}