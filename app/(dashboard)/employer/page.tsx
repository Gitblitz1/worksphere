'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/components/providers/auth-provider'
import Link from 'next/link'
import { formatIndianRupee, formatIndianDate } from '@/lib/utils/helpers'
import toast from 'react-hot-toast'

interface Job {
    id: string
    title: string
    category: string
    budget: number
    location: string
    status: 'open' | 'in-progress' | 'completed' | 'cancelled'
    applications: number
    postedDate: string
    description: string
}

interface Booking {
    id: string
    serviceTitle: string
    providerName: string
    providerId: string
    date: string
    time: string
    amount: number
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
    paymentStatus: 'pending' | 'completed'
    location: string
}

interface Worker {
    id: string
    name: string
    category: string
    rating: number
    completedJobs: number
    hourlyRate: number
    location: string
    availability: 'available' | 'busy' | 'offline'
}

// Dummy data for employer dashboard
const dummyJobs: Job[] = [
    {
        id: '1',
        title: 'Construction Worker Needed',
        category: 'Construction',
        budget: 800,
        location: 'Mumbai',
        status: 'open',
        applications: 5,
        postedDate: '2024-03-01',
        description: 'Looking for experienced construction workers for high-rise building project.'
    },
    {
        id: '2',
        title: 'Factory Assembly Line Workers',
        category: 'Manufacturing',
        budget: 600,
        location: 'Delhi NCR',
        status: 'in-progress',
        applications: 8,
        postedDate: '2024-02-28',
        description: 'Immediate hiring for assembly line workers in electronics manufacturing plant.'
    },
    {
        id: '3',
        title: 'Warehouse Helper',
        category: 'Warehouse',
        budget: 500,
        location: 'Bangalore',
        status: 'open',
        applications: 3,
        postedDate: '2024-03-02',
        description: 'Need helpers for warehouse operations.'
    },
    {
        id: '4',
        title: 'Security Guard',
        category: 'Security',
        budget: 450,
        location: 'Chennai',
        status: 'completed',
        applications: 12,
        postedDate: '2024-02-15',
        description: 'Require security guards for commercial complex.'
    }
]

const dummyBookings: Booking[] = [
    {
        id: '1',
        serviceTitle: 'Electrical Wiring',
        providerName: 'Rajesh Kumar',
        providerId: 'w1',
        date: '2024-03-15',
        time: '10:00 AM',
        amount: 500,
        status: 'completed',
        paymentStatus: 'completed',
        location: 'Mumbai'
    },
    {
        id: '2',
        serviceTitle: 'Plumbing Repair',
        providerName: 'Suresh Yadav',
        providerId: 'w2',
        date: '2024-03-18',
        time: '02:00 PM',
        amount: 400,
        status: 'confirmed',
        paymentStatus: 'pending',
        location: 'Delhi'
    },
    {
        id: '3',
        serviceTitle: 'AC Service',
        providerName: 'Vikram Singh',
        providerId: 'w3',
        date: '2024-03-20',
        time: '11:30 AM',
        amount: 550,
        status: 'pending',
        paymentStatus: 'pending',
        location: 'Bangalore'
    },
    {
        id: '4',
        serviceTitle: 'CCTV Installation',
        providerName: 'Rahul Mehta',
        providerId: 'w4',
        date: '2024-03-22',
        time: '09:00 AM',
        amount: 800,
        status: 'confirmed',
        paymentStatus: 'completed',
        location: 'Pune'
    }
]

const dummyWorkers: Worker[] = [
    {
        id: 'w1',
        name: 'Rajesh Kumar',
        category: 'Electrician',
        rating: 4.8,
        completedJobs: 45,
        hourlyRate: 500,
        location: 'Mumbai',
        availability: 'available'
    },
    {
        id: 'w2',
        name: 'Suresh Yadav',
        category: 'Plumber',
        rating: 4.6,
        completedJobs: 38,
        hourlyRate: 400,
        location: 'Delhi',
        availability: 'busy'
    },
    {
        id: 'w3',
        name: 'Mohammad Ali',
        category: 'Mason',
        rating: 4.9,
        completedJobs: 62,
        hourlyRate: 600,
        location: 'Bangalore',
        availability: 'available'
    },
    {
        id: 'w4',
        name: 'David Joseph',
        category: 'Carpenter',
        rating: 4.7,
        completedJobs: 28,
        hourlyRate: 550,
        location: 'Chennai',
        availability: 'available'
    },
    {
        id: 'w5',
        name: 'Amit Sharma',
        category: 'Painter',
        rating: 4.5,
        completedJobs: 32,
        hourlyRate: 450,
        location: 'Pune',
        availability: 'offline'
    },
    {
        id: 'w6',
        name: 'Vikram Singh',
        category: 'AC Repair',
        rating: 4.8,
        completedJobs: 41,
        hourlyRate: 400,
        location: 'Mumbai',
        availability: 'available'
    }
]

export default function EmployerDashboard() {
    const { user } = useAuth()
    const [activeTab, setActiveTab] = useState<'overview' | 'jobs' | 'bookings' | 'workers' | 'post'>('overview')
    const [jobs, setJobs] = useState<Job[]>(dummyJobs)
    const [bookings, setBookings] = useState<Booking[]>(dummyBookings)
    const [workers, setWorkers] = useState<Worker[]>(dummyWorkers)
    const [loading, setLoading] = useState(false)
    const [showPostForm, setShowPostForm] = useState(false)
    const [postType, setPostType] = useState<'job' | 'service'>('job')
    const [formData, setFormData] = useState({
        title: '',
        category: '',
        description: '',
        budget: '',
        location: '',
        duration: '',
        requirements: ''
    })

    // Calculate stats
    const totalSpent = bookings
        .filter(b => b.paymentStatus === 'completed')
        .reduce((sum, b) => sum + b.amount, 0)

    const activeJobs = jobs.filter(j => j.status === 'open' || j.status === 'in-progress').length
    const totalBookings = bookings.length
    const activeBookings = bookings.filter(b => b.status === 'confirmed' || b.status === 'pending').length
    const averageRating = 4.6

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-800'
            case 'confirmed': return 'bg-blue-100 text-blue-800'
            case 'in-progress': return 'bg-purple-100 text-purple-800'
            case 'pending': return 'bg-yellow-100 text-yellow-800'
            case 'open': return 'bg-green-100 text-green-800'
            case 'cancelled': return 'bg-red-100 text-red-800'
            default: return 'bg-gray-100 text-gray-800'
        }
    }

    const getAvailabilityColor = (availability: string) => {
        switch (availability) {
            case 'available': return 'bg-green-100 text-green-800'
            case 'busy': return 'bg-yellow-100 text-yellow-800'
            case 'offline': return 'bg-gray-100 text-gray-800'
            default: return 'bg-gray-100 text-gray-800'
        }
    }

    const handlePostSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        try {
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500))

            toast.success(`${postType === 'job' ? 'Job' : 'Service'} posted successfully!`)
            setShowPostForm(false)
            setFormData({
                title: '',
                category: '',
                description: '',
                budget: '',
                location: '',
                duration: '',
                requirements: ''
            })
        } catch (error) {
            toast.error('Failed to post. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const handleHireWorker = (workerId: string) => {
        toast.success('Hiring request sent to worker')
    }

    if (loading && activeTab !== 'post') {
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
                <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name || 'Employer'}!</h1>
                <p className="text-gray-600 mt-2">Manage your workforce and track all activities.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-1">Total Spent</p>
                            <p className="text-2xl font-bold text-blue-600">{formatIndianRupee(totalSpent)}</p>
                        </div>
                        <div className="bg-blue-100 p-3 rounded-full">
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-1">Active Jobs</p>
                            <p className="text-2xl font-bold text-green-600">{activeJobs}</p>
                        </div>
                        <div className="bg-green-100 p-3 rounded-full">
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-1">Active Bookings</p>
                            <p className="text-2xl font-bold text-purple-600">{activeBookings}</p>
                        </div>
                        <div className="bg-purple-100 p-3 rounded-full">
                            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-1">Average Rating</p>
                            <p className="text-2xl font-bold text-yellow-600">{averageRating} ⭐</p>
                        </div>
                        <div className="bg-yellow-100 p-3 rounded-full">
                            <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Action Button */}
            <div className="mb-6">
                <button
                    onClick={() => setShowPostForm(!showPostForm)}
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 font-medium flex items-center"
                >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Post New Job or Service
                </button>
            </div>

            {/* Post Form */}
            {showPostForm && (
                <div className="bg-white rounded-lg shadow p-6 mb-8">
                    <h2 className="text-xl font-semibold mb-4">Post New {postType === 'job' ? 'Job' : 'Service'}</h2>

                    <div className="mb-4">
                        <div className="flex space-x-4">
                            <button
                                onClick={() => setPostType('job')}
                                className={`px-4 py-2 rounded-md ${postType === 'job'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Job
                            </button>
                            <button
                                onClick={() => setPostType('service')}
                                className={`px-4 py-2 rounded-md ${postType === 'service'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Service
                            </button>
                        </div>
                    </div>

                    <form onSubmit={handlePostSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Title</label>
                            <input
                                type="text"
                                required
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder={postType === 'job' ? 'e.g., Construction Worker Needed' : 'e.g., Electrical Repair Service'}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                            <select
                                required
                                value={formData.category}
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Select category</option>
                                {postType === 'job' ? (
                                    <>
                                        <option value="Construction">Construction</option>
                                        <option value="Manufacturing">Manufacturing</option>
                                        <option value="Warehouse">Warehouse</option>
                                        <option value="Logistics">Logistics</option>
                                        <option value="Security">Security</option>
                                        <option value="Cleaning">Cleaning</option>
                                        <option value="Hospitality">Hospitality</option>
                                    </>
                                ) : (
                                    <>
                                        <option value="Electrician">Electrician</option>
                                        <option value="Plumber">Plumber</option>
                                        <option value="Mason">Mason</option>
                                        <option value="Carpenter">Carpenter</option>
                                        <option value="Painter">Painter</option>
                                        <option value="AC Repair">AC Repair</option>
                                        <option value="CCTV">CCTV Installation</option>
                                        <option value="Shifting">Shifting</option>
                                    </>
                                )}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                            <textarea
                                required
                                rows={4}
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Detailed description of the job or service..."
                            />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    {postType === 'job' ? 'Monthly Salary (₹)' : 'Hourly Rate (₹)'}
                                </label>
                                <input
                                    type="number"
                                    required
                                    min="0"
                                    value={formData.budget}
                                    onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.location}
                                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="e.g., Mumbai"
                                />
                            </div>
                        </div>

                        {postType === 'job' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Expected Duration</label>
                                <input
                                    type="text"
                                    value={formData.duration}
                                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="e.g., 6 months, Full time"
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Requirements</label>
                            <textarea
                                rows={3}
                                value={formData.requirements}
                                onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="List required skills, experience, etc."
                            />
                        </div>

                        <div className="flex space-x-3">
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
                            >
                                {loading ? 'Posting...' : `Post ${postType === 'job' ? 'Job' : 'Service'}`}
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowPostForm(false)}
                                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
                <nav className="flex space-x-8 overflow-x-auto">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${activeTab === 'overview'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Overview
                    </button>
                    <button
                        onClick={() => setActiveTab('jobs')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${activeTab === 'jobs'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        My Jobs
                    </button>
                    <button
                        onClick={() => setActiveTab('bookings')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${activeTab === 'bookings'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Bookings
                    </button>
                    <button
                        onClick={() => setActiveTab('workers')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${activeTab === 'workers'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Find Workers
                    </button>
                </nav>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
                <div className="space-y-6">
                    {/* Recent Jobs */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-semibold">Recent Job Postings</h2>
                            <button
                                onClick={() => setActiveTab('jobs')}
                                className="text-sm text-blue-600 hover:text-blue-800"
                            >
                                View All
                            </button>
                        </div>
                        <div className="space-y-4">
                            {jobs.slice(0, 3).map(job => (
                                <div key={job.id} className="flex items-center justify-between py-2 border-b last:border-0">
                                    <div>
                                        <p className="font-medium">{job.title}</p>
                                        <p className="text-sm text-gray-600">{job.location} • {job.applications} applications</p>
                                    </div>
                                    <div className="text-right">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(job.status)}`}>
                                            {job.status}
                                        </span>
                                        <p className="text-sm font-medium mt-1">{formatIndianRupee(job.budget)}/month</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Recent Bookings */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-semibold">Recent Bookings</h2>
                            <button
                                onClick={() => setActiveTab('bookings')}
                                className="text-sm text-blue-600 hover:text-blue-800"
                            >
                                View All
                            </button>
                        </div>
                        <div className="space-y-4">
                            {bookings.slice(0, 3).map(booking => (
                                <div key={booking.id} className="flex items-center justify-between py-2 border-b last:border-0">
                                    <div>
                                        <p className="font-medium">{booking.serviceTitle}</p>
                                        <p className="text-sm text-gray-600">{booking.providerName} • {booking.date}</p>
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
                            <button
                                onClick={() => {
                                    setShowPostForm(true)
                                    setActiveTab('post')
                                }}
                                className="bg-blue-50 p-4 rounded-lg text-center hover:bg-blue-100 transition"
                            >
                                <div className="text-2xl mb-2">📢</div>
                                <span className="text-sm font-medium">Post Job</span>
                            </button>
                            <button
                                onClick={() => setActiveTab('workers')}
                                className="bg-green-50 p-4 rounded-lg text-center hover:bg-green-100 transition"
                            >
                                <div className="text-2xl mb-2">👥</div>
                                <span className="text-sm font-medium">Find Workers</span>
                            </button>
                            <button
                                onClick={() => setActiveTab('bookings')}
                                className="bg-purple-50 p-4 rounded-lg text-center hover:bg-purple-100 transition"
                            >
                                <div className="text-2xl mb-2">📅</div>
                                <span className="text-sm font-medium">View Bookings</span>
                            </button>
                            <button
                                onClick={() => toast.success('Feature coming soon!')}
                                className="bg-orange-50 p-4 rounded-lg text-center hover:bg-orange-100 transition"
                            >
                                <div className="text-2xl mb-2">📊</div>
                                <span className="text-sm font-medium">Reports</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'jobs' && (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job Title</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Salary</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applications</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Posted</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {jobs.map((job) => (
                                <tr key={job.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="font-medium text-gray-900">{job.title}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {job.category}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {job.location}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {formatIndianRupee(job.budget)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {job.applications}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(job.status)}`}>
                                            {job.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {formatIndianDate(job.postedDate)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <button className="text-blue-600 hover:text-blue-800 mr-3">View</button>
                                        {job.status === 'open' && (
                                            <button className="text-green-600 hover:text-green-800">Edit</button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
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
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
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
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {booking.location}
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
                                        {booking.status === 'pending' && (
                                            <button className="text-green-600 hover:text-green-800">Confirm</button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'workers' && (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {workers.map(worker => (
                        <div key={worker.id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-lg font-semibold">{worker.name}</h3>
                                    <p className="text-sm text-gray-600">{worker.category}</p>
                                </div>
                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getAvailabilityColor(worker.availability)}`}>
                                    {worker.availability}
                                </span>
                            </div>

                            <div className="space-y-2 mb-4">
                                <div className="flex items-center text-sm">
                                    <span className="text-gray-500 w-24">Rating:</span>
                                    <span className="font-medium flex items-center">
                                        {worker.rating} ⭐
                                    </span>
                                </div>
                                <div className="flex items-center text-sm">
                                    <span className="text-gray-500 w-24">Completed:</span>
                                    <span className="font-medium">{worker.completedJobs} jobs</span>
                                </div>
                                <div className="flex items-center text-sm">
                                    <span className="text-gray-500 w-24">Hourly Rate:</span>
                                    <span className="font-medium text-blue-600">{formatIndianRupee(worker.hourlyRate)}/hr</span>
                                </div>
                                <div className="flex items-center text-sm">
                                    <span className="text-gray-500 w-24">Location:</span>
                                    <span className="font-medium">{worker.location}</span>
                                </div>
                            </div>

                            <button
                                onClick={() => handleHireWorker(worker.id)}
                                disabled={worker.availability !== 'available'}
                                className={`w-full py-2 px-4 rounded-md font-medium ${worker.availability === 'available'
                                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                    }`}
                            >
                                {worker.availability === 'available' ? 'Hire Now' : 'Not Available'}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}