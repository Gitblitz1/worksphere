'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/components/providers/auth-provider'
import Link from 'next/link'
import { formatIndianRupee, formatIndianDate } from '@/lib/utils/helpers'
import toast from 'react-hot-toast'

interface User {
    id: string
    name: string
    email: string
    role: 'worker' | 'freelancer' | 'employer'
    status: 'active' | 'suspended' | 'pending'
    joinedDate: string
    rating?: number
    completedJobs?: number
}

interface Job {
    id: string
    title: string
    employerName: string
    category: string
    budget: number
    status: string
    applications: number
    postedDate: string
}

interface Booking {
    id: string
    serviceTitle: string
    userName: string
    providerName: string
    amount: number
    status: string
    date: string
}

interface Payment {
    id: string
    transactionId: string
    userName: string
    amount: number
    status: 'completed' | 'pending' | 'failed'
    date: string
    paymentMethod: string
}

interface SystemStats {
    totalUsers: number
    totalWorkers: number
    totalFreelancers: number
    totalEmployers: number
    totalJobs: number
    totalBookings: number
    totalRevenue: number
    pendingApprovals: number
    activeUsers: number
    completionRate: number
}

// Dummy data for admin dashboard
const dummyUsers: User[] = [
    {
        id: '1',
        name: 'Rajesh Kumar',
        email: 'rajesh@example.com',
        role: 'worker',
        status: 'active',
        joinedDate: '2024-01-15',
        rating: 4.8,
        completedJobs: 45
    },
    {
        id: '2',
        name: 'Priya Sharma',
        email: 'priya@example.com',
        role: 'freelancer',
        status: 'active',
        joinedDate: '2024-01-20',
        rating: 4.9,
        completedJobs: 28
    },
    {
        id: '3',
        name: 'Amit Patel',
        email: 'amit@example.com',
        role: 'employer',
        status: 'active',
        joinedDate: '2024-02-01',
        completedJobs: 12
    },
    {
        id: '4',
        name: 'Suresh Yadav',
        email: 'suresh@example.com',
        role: 'worker',
        status: 'suspended',
        joinedDate: '2024-01-10',
        rating: 3.2,
        completedJobs: 8
    },
    {
        id: '5',
        name: 'Neha Gupta',
        email: 'neha@example.com',
        role: 'freelancer',
        status: 'pending',
        joinedDate: '2024-03-01',
        rating: 0,
        completedJobs: 0
    },
    {
        id: '6',
        name: 'Vikram Singh',
        email: 'vikram@example.com',
        role: 'employer',
        status: 'active',
        joinedDate: '2024-02-15',
        completedJobs: 25
    }
]

const dummyJobs: Job[] = [
    {
        id: '1',
        title: 'Construction Worker Needed',
        employerName: 'ABC Constructions',
        category: 'Construction',
        budget: 800,
        status: 'open',
        applications: 5,
        postedDate: '2024-03-01'
    },
    {
        id: '2',
        title: 'Web Developer Required',
        employerName: 'Tech Solutions',
        category: 'Web Development',
        budget: 50000,
        status: 'in-progress',
        applications: 12,
        postedDate: '2024-02-28'
    },
    {
        id: '3',
        title: 'Plumbing Service',
        employerName: 'Hotel Grand',
        category: 'Plumbing',
        budget: 400,
        status: 'completed',
        applications: 3,
        postedDate: '2024-02-25'
    },
    {
        id: '4',
        title: 'Security Guard',
        employerName: 'SecureGuard',
        category: 'Security',
        budget: 450,
        status: 'open',
        applications: 8,
        postedDate: '2024-03-02'
    }
]

const dummyBookings: Booking[] = [
    {
        id: '1',
        serviceTitle: 'Electrical Wiring',
        userName: 'Rahul Mehta',
        providerName: 'Rajesh Kumar',
        amount: 500,
        status: 'completed',
        date: '2024-03-15'
    },
    {
        id: '2',
        serviceTitle: 'Plumbing Repair',
        userName: 'Priya Sharma',
        providerName: 'Suresh Yadav',
        amount: 400,
        status: 'confirmed',
        date: '2024-03-18'
    },
    {
        id: '3',
        serviceTitle: 'AC Service',
        userName: 'Amit Patel',
        providerName: 'Vikram Singh',
        amount: 550,
        status: 'pending',
        date: '2024-03-20'
    },
    {
        id: '4',
        serviceTitle: 'CCTV Installation',
        userName: 'Neha Gupta',
        providerName: 'Rahul Mehta',
        amount: 800,
        status: 'completed',
        date: '2024-03-10'
    }
]

const dummyPayments: Payment[] = [
    {
        id: '1',
        transactionId: 'TXN123456',
        userName: 'Rajesh Kumar',
        amount: 500,
        status: 'completed',
        date: '2024-03-15',
        paymentMethod: 'Card'
    },
    {
        id: '2',
        transactionId: 'TXN123457',
        userName: 'Suresh Yadav',
        amount: 400,
        status: 'completed',
        date: '2024-03-16',
        paymentMethod: 'UPI'
    },
    {
        id: '3',
        transactionId: 'TXN123458',
        userName: 'Vikram Singh',
        amount: 550,
        status: 'pending',
        date: '2024-03-17',
        paymentMethod: 'Card'
    },
    {
        id: '4',
        transactionId: 'TXN123459',
        userName: 'Rahul Mehta',
        amount: 800,
        status: 'completed',
        date: '2024-03-14',
        paymentMethod: 'Net Banking'
    }
]

export default function AdminDashboard() {
    const { user } = useAuth()
    const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'jobs' | 'bookings' | 'payments'>('overview')
    const [users, setUsers] = useState<User[]>(dummyUsers)
    const [jobs, setJobs] = useState<Job[]>(dummyJobs)
    const [bookings, setBookings] = useState<Booking[]>(dummyBookings)
    const [payments, setPayments] = useState<Payment[]>(dummyPayments)
    const [loading, setLoading] = useState(false)
    const [dateRange, setDateRange] = useState('week')

    // Calculate system stats
    const stats: SystemStats = {
        totalUsers: users.length,
        totalWorkers: users.filter(u => u.role === 'worker').length,
        totalFreelancers: users.filter(u => u.role === 'freelancer').length,
        totalEmployers: users.filter(u => u.role === 'employer').length,
        totalJobs: jobs.length,
        totalBookings: bookings.length,
        totalRevenue: payments.filter(p => p.status === 'completed').reduce((sum, p) => sum + p.amount, 0),
        pendingApprovals: users.filter(u => u.status === 'pending').length,
        activeUsers: users.filter(u => u.status === 'active').length,
        completionRate: 85 // Mock percentage
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active':
            case 'completed':
            case 'open':
                return 'bg-green-100 text-green-800'
            case 'pending':
            case 'in-progress':
                return 'bg-yellow-100 text-yellow-800'
            case 'suspended':
            case 'cancelled':
            case 'failed':
                return 'bg-red-100 text-red-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    const getRoleColor = (role: string) => {
        switch (role) {
            case 'worker': return 'bg-blue-100 text-blue-800'
            case 'freelancer': return 'bg-purple-100 text-purple-800'
            case 'employer': return 'bg-green-100 text-green-800'
            default: return 'bg-gray-100 text-gray-800'
        }
    }

    const handleUserAction = (userId: string, action: 'approve' | 'suspend' | 'delete') => {
        switch (action) {
            case 'approve':
                toast.success('User approved successfully')
                break
            case 'suspend':
                toast.success('User suspended')
                break
            case 'delete':
                toast.success('User deleted')
                break
        }
    }

    const handleJobAction = (jobId: string, action: 'feature' | 'remove') => {
        toast.success(`Job ${action}d successfully`)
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
                <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-gray-600 mt-2">Monitor and manage platform activities.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-1">Total Users</p>
                            <p className="text-2xl font-bold text-blue-600">{stats.totalUsers}</p>
                        </div>
                        <div className="bg-blue-100 p-3 rounded-full">
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                            </svg>
                        </div>
                    </div>
                    <div className="mt-2 flex text-xs text-gray-500">
                        <span className="mr-2">👤 {stats.totalWorkers} Workers</span>
                        <span className="mr-2">💼 {stats.totalFreelancers} Freelancers</span>
                        <span>🏢 {stats.totalEmployers} Employers</span>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-1">Total Jobs</p>
                            <p className="text-2xl font-bold text-green-600">{stats.totalJobs}</p>
                        </div>
                        <div className="bg-green-100 p-3 rounded-full">
                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        </div>
                    </div>
                    <p className="mt-2 text-xs text-gray-500">📊 {stats.completionRate}% completion rate</p>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
                            <p className="text-2xl font-bold text-purple-600">{formatIndianRupee(stats.totalRevenue)}</p>
                        </div>
                        <div className="bg-purple-100 p-3 rounded-full">
                            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                    <p className="mt-2 text-xs text-gray-500">💰 {stats.totalBookings} bookings processed</p>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-1">Pending Approvals</p>
                            <p className="text-2xl font-bold text-yellow-600">{stats.pendingApprovals}</p>
                        </div>
                        <div className="bg-yellow-100 p-3 rounded-full">
                            <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                    <p className="mt-2 text-xs text-gray-500">⏳ {stats.activeUsers} active users</p>
                </div>
            </div>

            {/* Date Range Filter */}
            <div className="mb-6 flex justify-end">
                <select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                    <option value="day">Last 24 Hours</option>
                    <option value="week">Last Week</option>
                    <option value="month">Last Month</option>
                    <option value="year">Last Year</option>
                    <option value="all">All Time</option>
                </select>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6 overflow-x-auto">
                <nav className="flex space-x-8">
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
                        onClick={() => setActiveTab('users')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${activeTab === 'users'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Users
                    </button>
                    <button
                        onClick={() => setActiveTab('jobs')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${activeTab === 'jobs'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Jobs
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
                        onClick={() => setActiveTab('payments')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap ${activeTab === 'payments'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Payments
                    </button>
                </nav>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
                <div className="space-y-6">
                    {/* Charts Row */}
                    <div className="grid md:grid-cols-2 gap-6">
                        {/* User Distribution */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <h2 className="text-lg font-semibold mb-4">User Distribution</h2>
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span>Workers</span>
                                        <span className="font-medium">{stats.totalWorkers}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className="bg-blue-600 h-2 rounded-full"
                                            style={{ width: `${(stats.totalWorkers / stats.totalUsers) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span>Freelancers</span>
                                        <span className="font-medium">{stats.totalFreelancers}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className="bg-purple-600 h-2 rounded-full"
                                            style={{ width: `${(stats.totalFreelancers / stats.totalUsers) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                                <div>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span>Employers</span>
                                        <span className="font-medium">{stats.totalEmployers}</span>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2">
                                        <div
                                            className="bg-green-600 h-2 rounded-full"
                                            style={{ width: `${(stats.totalEmployers / stats.totalUsers) * 100}%` }}
                                        ></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="bg-white rounded-lg shadow p-6">
                            <h2 className="text-lg font-semibold mb-4">Recent Activity</h2>
                            <div className="space-y-3">
                                <div className="flex items-center text-sm">
                                    <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                                    <span className="text-gray-600">New user registered: </span>
                                    <span className="ml-1 font-medium">Neha Gupta</span>
                                </div>
                                <div className="flex items-center text-sm">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
                                    <span className="text-gray-600">Job posted: </span>
                                    <span className="ml-1 font-medium">Security Guard</span>
                                </div>
                                <div className="flex items-center text-sm">
                                    <div className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></div>
                                    <span className="text-gray-600">Payment received: </span>
                                    <span className="ml-1 font-medium">₹800</span>
                                </div>
                                <div className="flex items-center text-sm">
                                    <div className="w-2 h-2 bg-purple-500 rounded-full mr-2"></div>
                                    <span className="text-gray-600">Booking completed: </span>
                                    <span className="ml-1 font-medium">CCTV Installation</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Recent Users */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-semibold">Recent Users</h2>
                            <button
                                onClick={() => setActiveTab('users')}
                                className="text-sm text-blue-600 hover:text-blue-800"
                            >
                                View All
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full">
                                <thead>
                                    <tr className="text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        <th className="pb-2">Name</th>
                                        <th className="pb-2">Email</th>
                                        <th className="pb-2">Role</th>
                                        <th className="pb-2">Status</th>
                                        <th className="pb-2">Joined</th>
                                    </tr>
                                </thead>
                                <tbody className="text-sm">
                                    {users.slice(0, 3).map(user => (
                                        <tr key={user.id}>
                                            <td className="py-2">{user.name}</td>
                                            <td className="py-2">{user.email}</td>
                                            <td className="py-2">
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(user.role)}`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td className="py-2">
                                                <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(user.status)}`}>
                                                    {user.status}
                                                </span>
                                            </td>
                                            <td className="py-2">{formatIndianDate(user.joinedDate)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* System Health */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-lg font-semibold mb-4">System Health</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="text-center p-4 bg-green-50 rounded-lg">
                                <div className="text-2xl font-bold text-green-600">99.9%</div>
                                <div className="text-xs text-gray-600">Uptime</div>
                            </div>
                            <div className="text-center p-4 bg-blue-50 rounded-lg">
                                <div className="text-2xl font-bold text-blue-600">{stats.activeUsers}</div>
                                <div className="text-xs text-gray-600">Active Users</div>
                            </div>
                            <div className="text-center p-4 bg-yellow-50 rounded-lg">
                                <div className="text-2xl font-bold text-yellow-600">2.3s</div>
                                <div className="text-xs text-gray-600">Avg Response</div>
                            </div>
                            <div className="text-center p-4 bg-purple-50 rounded-lg">
                                <div className="text-2xl font-bold text-purple-600">0</div>
                                <div className="text-xs text-gray-600">Issues</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'users' && (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="p-4 border-b flex justify-between items-center">
                        <h2 className="text-lg font-semibold">User Management</h2>
                        <div className="flex space-x-2">
                            <input
                                type="text"
                                placeholder="Search users..."
                                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <select className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <option value="all">All Roles</option>
                                <option value="worker">Workers</option>
                                <option value="freelancer">Freelancers</option>
                                <option value="employer">Employers</option>
                            </select>
                        </div>
                    </div>
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rating</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Completed</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {users.map((user) => (
                                <tr key={user.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="font-medium text-gray-900">{user.name}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {user.email}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getRoleColor(user.role)}`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {user.rating ? `${user.rating} ⭐` : '-'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {user.completedJobs || 0}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(user.status)}`}>
                                            {user.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {formatIndianDate(user.joinedDate)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        {user.status === 'pending' && (
                                            <button
                                                onClick={() => handleUserAction(user.id, 'approve')}
                                                className="text-green-600 hover:text-green-800 mr-3"
                                            >
                                                Approve
                                            </button>
                                        )}
                                        {user.status === 'active' && (
                                            <button
                                                onClick={() => handleUserAction(user.id, 'suspend')}
                                                className="text-yellow-600 hover:text-yellow-800 mr-3"
                                            >
                                                Suspend
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleUserAction(user.id, 'delete')}
                                            className="text-red-600 hover:text-red-800"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'jobs' && (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="p-4 border-b flex justify-between items-center">
                        <h2 className="text-lg font-semibold">Job Listings</h2>
                        <div className="flex space-x-2">
                            <input
                                type="text"
                                placeholder="Search jobs..."
                                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <select className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <option value="all">All Status</option>
                                <option value="open">Open</option>
                                <option value="in-progress">In Progress</option>
                                <option value="completed">Completed</option>
                            </select>
                        </div>
                    </div>
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job Title</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employer</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Budget</th>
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
                                        {job.employerName}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {job.category}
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
                                        <button
                                            onClick={() => handleJobAction(job.id, 'feature')}
                                            className="text-blue-600 hover:text-blue-800 mr-3"
                                        >
                                            Feature
                                        </button>
                                        <button
                                            onClick={() => handleJobAction(job.id, 'remove')}
                                            className="text-red-600 hover:text-red-800"
                                        >
                                            Remove
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'bookings' && (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="p-4 border-b">
                        <h2 className="text-lg font-semibold">All Bookings</h2>
                    </div>
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Service</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Provider</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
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
                                        {booking.userName}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {booking.providerName}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {formatIndianRupee(booking.amount)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(booking.status)}`}>
                                            {booking.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {formatIndianDate(booking.date)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <button className="text-blue-600 hover:text-blue-800">View</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'payments' && (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="p-4 border-b">
                        <h2 className="text-lg font-semibold">Payment Transactions</h2>
                    </div>
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transaction ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Method</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {payments.map((payment) => (
                                <tr key={payment.id}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-500">
                                        {payment.transactionId}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {payment.userName}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {formatIndianRupee(payment.amount)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {payment.paymentMethod}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(payment.status)}`}>
                                            {payment.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {formatIndianDate(payment.date)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <button className="text-blue-600 hover:text-blue-800">Receipt</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}