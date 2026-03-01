'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/components/providers/auth-provider'
import Link from 'next/link'
import { formatIndianRupee, formatIndianDate } from '@/lib/utils/helpers'

interface Project {
    id: string
    title: string
    clientName: string
    budget: number
    status: 'pending' | 'in-progress' | 'completed' | 'cancelled'
    deadline: string
    category: string
}

interface Gig {
    id: string
    title: string
    category: string
    budget: number
    duration: string
    clientName: string
    skills: string[]
    matchScore?: number
}

// Dummy data for freelancer dashboard
const dummyProjects: Project[] = [
    {
        id: '1',
        title: 'E-commerce Website Development',
        clientName: 'TechStart Solutions',
        budget: 50000,
        status: 'in-progress',
        deadline: '2024-04-15',
        category: 'Web Development'
    },
    {
        id: '2',
        title: 'Logo Design for Startup',
        clientName: 'Innovation Labs',
        budget: 5000,
        status: 'completed',
        deadline: '2024-02-28',
        category: 'Graphic Design'
    },
    {
        id: '3',
        title: 'SEO Content Writing',
        clientName: 'Digital Marketing Agency',
        budget: 8000,
        status: 'pending',
        deadline: '2024-03-25',
        category: 'Content Writing'
    },
    {
        id: '4',
        title: 'Social Media Management',
        clientName: 'Brand Builders',
        budget: 15000,
        status: 'in-progress',
        deadline: '2024-04-30',
        category: 'Digital Marketing'
    }
]

const dummyRecommendedGigs: Gig[] = [
    {
        id: '1',
        title: 'React Native App Development',
        category: 'Web Development',
        budget: 80000,
        duration: '3 months',
        clientName: 'AppWorks',
        skills: ['React', 'Node.js', 'MongoDB'],
        matchScore: 95
    },
    {
        id: '2',
        title: 'UI/UX Design for Mobile App',
        category: 'Graphic Design',
        budget: 35000,
        duration: '1 month',
        clientName: 'Creative Studios',
        skills: ['Figma', 'Adobe XD', 'UI Design'],
        matchScore: 88
    },
    {
        id: '3',
        title: 'Technical Blog Writer',
        category: 'Content Writing',
        budget: 20000,
        duration: 'Ongoing',
        clientName: 'TechBlog',
        skills: ['Technical Writing', 'SEO', 'Research'],
        matchScore: 82
    },
    {
        id: '4',
        title: 'Digital Marketing Campaign',
        category: 'Digital Marketing',
        budget: 45000,
        duration: '2 months',
        clientName: 'Marketing Pro',
        skills: ['SEO', 'Social Media', 'Google Ads'],
        matchScore: 79
    }
]

export default function FreelancerDashboard() {
    const { user } = useAuth()
    const [projects, setProjects] = useState<Project[]>(dummyProjects)
    const [recommendedGigs, setRecommendedGigs] = useState<Gig[]>(dummyRecommendedGigs)
    const [loading, setLoading] = useState(false)
    const [activeTab, setActiveTab] = useState<'overview' | 'projects' | 'gigs'>('overview')

    // Calculate stats
    const totalEarnings = projects
        .filter(p => p.status === 'completed')
        .reduce((sum, p) => sum + p.budget, 0)

    const activeProjects = projects.filter(p => p.status === 'in-progress').length
    const completedProjects = projects.filter(p => p.status === 'completed').length
    const pendingProjects = projects.filter(p => p.status === 'pending').length
    const averageRating = 4.8 // This would come from user data

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-800'
            case 'in-progress': return 'bg-blue-100 text-blue-800'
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
                <h1 className="text-3xl font-bold text-gray-900">Welcome back, {user?.name || 'Freelancer'}!</h1>
                <p className="text-gray-600 mt-2">Here's your freelance activity overview.</p>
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
                            <p className="text-sm text-gray-600 mb-1">Active Projects</p>
                            <p className="text-2xl font-bold text-blue-600">{activeProjects}</p>
                        </div>
                        <div className="bg-blue-100 p-3 rounded-full">
                            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-1">Completed</p>
                            <p className="text-2xl font-bold text-purple-600">{completedProjects}</p>
                        </div>
                        <div className="bg-purple-100 p-3 rounded-full">
                            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-gray-600 mb-1">Rating</p>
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
                        onClick={() => setActiveTab('projects')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'projects'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        My Projects
                    </button>
                    <button
                        onClick={() => setActiveTab('gigs')}
                        className={`py-2 px-1 border-b-2 font-medium text-sm ${activeTab === 'gigs'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                            }`}
                    >
                        Recommended Gigs
                    </button>
                </nav>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
                <div className="space-y-6">
                    {/* Recent Projects */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-lg font-semibold mb-4">Recent Projects</h2>
                        <div className="space-y-4">
                            {projects.slice(0, 3).map(project => (
                                <div key={project.id} className="flex items-center justify-between py-2 border-b last:border-0">
                                    <div>
                                        <p className="font-medium">{project.title}</p>
                                        <p className="text-sm text-gray-600">{project.clientName} • Due {formatIndianDate(project.deadline)}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(project.status)}`}>
                                            {project.status}
                                        </span>
                                        <p className="text-sm font-medium mt-1">{formatIndianRupee(project.budget)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-white rounded-lg shadow p-6">
                        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <Link href="/gigs" className="bg-blue-50 p-4 rounded-lg text-center hover:bg-blue-100 transition">
                                <div className="text-2xl mb-2">💼</div>
                                <span className="text-sm font-medium">Find Gigs</span>
                            </Link>
                            <Link href="/profile" className="bg-green-50 p-4 rounded-lg text-center hover:bg-green-100 transition">
                                <div className="text-2xl mb-2">📋</div>
                                <span className="text-sm font-medium">Update Portfolio</span>
                            </Link>
                            <Link href="/proposals" className="bg-purple-50 p-4 rounded-lg text-center hover:bg-purple-100 transition">
                                <div className="text-2xl mb-2">✍️</div>
                                <span className="text-sm font-medium">My Proposals</span>
                            </Link>
                            <Link href="/earnings" className="bg-orange-50 p-4 rounded-lg text-center hover:bg-orange-100 transition">
                                <div className="text-2xl mb-2">💰</div>
                                <span className="text-sm font-medium">Earnings</span>
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'projects' && (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Project</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Budget</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Deadline</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {projects.map((project) => (
                                <tr key={project.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="font-medium text-gray-900">{project.title}</div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {project.clientName}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {project.category}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {formatIndianRupee(project.budget)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {formatIndianDate(project.deadline)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(project.status)}`}>
                                            {project.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <button className="text-blue-600 hover:text-blue-800 mr-3">View</button>
                                        {project.status === 'in-progress' && (
                                            <button className="text-green-600 hover:text-green-800">Update</button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'gigs' && (
                <div className="space-y-4">
                    {recommendedGigs.map(gig => (
                        <div key={gig.id} className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition">
                            <div className="flex justify-between items-start">
                                <div className="flex-1">
                                    <div className="flex items-center mb-2">
                                        <h3 className="text-lg font-semibold">{gig.title}</h3>
                                        {gig.matchScore && (
                                            <span className="ml-3 px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
                                                {gig.matchScore}% Match
                                            </span>
                                        )}
                                    </div>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-3">
                                        <div>
                                            <span className="block text-xs text-gray-400">Client</span>
                                            {gig.clientName}
                                        </div>
                                        <div>
                                            <span className="block text-xs text-gray-400">Category</span>
                                            {gig.category}
                                        </div>
                                        <div>
                                            <span className="block text-xs text-gray-400">Duration</span>
                                            {gig.duration}
                                        </div>
                                        <div>
                                            <span className="block text-xs text-gray-400">Skills</span>
                                            {gig.skills.join(', ')}
                                        </div>
                                    </div>
                                    <p className="text-gray-600 text-sm mb-3">
                                        Budget: <span className="font-bold text-blue-600">{formatIndianRupee(gig.budget)}</span>
                                    </p>
                                </div>
                                <button className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 text-sm font-medium">
                                    Submit Proposal
                                </button>
                            </div>
                        </div>
                    ))}

                    <div className="text-center mt-6">
                        <Link href="/gigs" className="text-blue-600 hover:text-blue-800 font-medium">
                            View All Gigs →
                        </Link>
                    </div>
                </div>
            )}
        </div>
    )
}