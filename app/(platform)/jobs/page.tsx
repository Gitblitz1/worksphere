'use client'

import { useState } from 'react'
import JobCard from '@/components/shared/job-card'

const categories = [
    'All Jobs',
    'Construction',
    'Manufacturing',
    'Warehouse',
    'Logistics',
    'Retail',
    'Hospitality',
    'Security',
    'Cleaning',
    'Maintenance'
]

// Dummy jobs data
const dummyJobs = [
    {
        id: '1',
        title: 'Construction Worker Needed',
        category: 'Construction',
        description: 'Looking for experienced construction workers for high-rise building project. Work includes concreting, bricklaying, and plastering.',
        budget: 800,
        employerName: 'ABC Constructions',
        location: 'Mumbai',
        status: 'open',
        type: 'Full Time',
        duration: '6 months'
    },
    {
        id: '2',
        title: 'Factory Assembly Line Workers',
        category: 'Manufacturing',
        description: 'Immediate hiring for assembly line workers in electronics manufacturing plant. Training provided.',
        budget: 600,
        employerName: 'Tech Manufacturing Pvt Ltd',
        location: 'Delhi NCR',
        status: 'open',
        type: 'Full Time',
        duration: 'Permanent'
    },
    {
        id: '3',
        title: 'Warehouse Helper',
        category: 'Warehouse',
        description: 'Need helpers for warehouse operations including loading/unloading, stock management, and packaging.',
        budget: 500,
        employerName: 'Logistics Solutions',
        location: 'Bangalore',
        status: 'open',
        type: 'Full Time',
        duration: '3 months'
    },
    {
        id: '4',
        title: 'Delivery Partner',
        category: 'Logistics',
        description: 'Hiring delivery partners for food and parcel delivery. Flexible timings, good incentives.',
        budget: 400,
        employerName: 'FastDeliver',
        location: 'Pune',
        status: 'open',
        type: 'Part Time',
        duration: 'Ongoing'
    },
    {
        id: '5',
        title: 'Security Guard',
        category: 'Security',
        description: 'Require security guards for commercial complex. Must be physically fit and alert.',
        budget: 450,
        employerName: 'SecureGuard Services',
        location: 'Chennai',
        status: 'open',
        type: 'Full Time',
        duration: 'Permanent'
    },
    {
        id: '6',
        title: 'Housekeeping Staff',
        category: 'Cleaning',
        description: 'Looking for housekeeping staff for office cleaning and maintenance.',
        budget: 350,
        employerName: 'Clean Solutions',
        location: 'Hyderabad',
        status: 'open',
        type: 'Full Time',
        duration: 'Permanent'
    },
    {
        id: '7',
        title: 'Maintenance Technician',
        category: 'Maintenance',
        description: 'Need technician for building maintenance including electrical and plumbing repairs.',
        budget: 550,
        employerName: 'Property Management Co',
        location: 'Mumbai',
        status: 'open',
        type: 'Full Time',
        duration: 'Permanent'
    },
    {
        id: '8',
        title: 'Hotel Housekeeping',
        category: 'Hospitality',
        description: 'Hotel housekeeping staff needed for room cleaning and maintenance.',
        budget: 400,
        employerName: 'Grand Hotel',
        location: 'Goa',
        status: 'open',
        type: 'Full Time',
        duration: 'Permanent'
    }
]

export default function JobsPage() {
    const [selectedCategory, setSelectedCategory] = useState('All Jobs')
    const [searchTerm, setSearchTerm] = useState('')
    const [location, setLocation] = useState('')
    const [jobs] = useState(dummyJobs)

    const filteredJobs = jobs.filter(job => {
        const matchesCategory = selectedCategory === 'All Jobs' || job.category === selectedCategory
        const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            job.description.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesLocation = !location || job.location.toLowerCase().includes(location.toLowerCase())
        return matchesCategory && matchesSearch && matchesLocation
    })

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8">Find Jobs</h1>

            {/* Filters */}
            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <div className="grid md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                        <input
                            type="text"
                            placeholder="Job title or keywords"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        >
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                        <input
                            type="text"
                            placeholder="City"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                </div>
            </div>

            {/* Results */}
            <div className="space-y-4">
                <p className="text-gray-600">{filteredJobs.length} jobs found</p>
                {filteredJobs.map(job => (
                    <JobCard key={job.id} {...job} />
                ))}
            </div>
        </div>
    )
}