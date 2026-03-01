'use client'

import { useState } from 'react'
import JobCard from '@/components/shared/job-card'

const categories = [
    'All Gigs',
    'Web Development',
    'Graphic Design',
    'Content Writing',
    'Digital Marketing',
    'Video Editing',
    'Photography',
    'Consulting',
    'Translation'
]

// Dummy gigs data
const dummyGigs = [
    {
        id: '1',
        title: 'E-commerce Website Development',
        category: 'Web Development',
        description: 'Need a full-stack developer to build an e-commerce website with payment integration.',
        budget: 50000,
        employerName: 'TechStart Solutions',
        location: 'Remote',
        status: 'open',
        type: 'Project Based',
        duration: '2 months'
    },
    {
        id: '2',
        title: 'Logo Design for Startup',
        category: 'Graphic Design',
        description: 'Looking for creative logo designs for a new tech startup. Need multiple concepts.',
        budget: 5000,
        employerName: 'Innovation Labs',
        location: 'Remote',
        status: 'open',
        type: 'Fixed Price',
        duration: '1 week'
    },
    {
        id: '3',
        title: 'SEO Content Writer',
        category: 'Content Writing',
        description: 'Need content writer for blog posts and website content. Must have SEO knowledge.',
        budget: 8000,
        employerName: 'Digital Marketing Agency',
        location: 'Remote',
        status: 'open',
        type: 'Monthly',
        duration: '3 months'
    },
    {
        id: '4',
        title: 'Social Media Manager',
        category: 'Digital Marketing',
        description: 'Manage social media accounts, create content, and run ad campaigns.',
        budget: 15000,
        employerName: 'Brand Builders',
        location: 'Remote',
        status: 'open',
        type: 'Monthly',
        duration: '6 months'
    },
    {
        id: '5',
        title: 'Video Editor for YouTube Channel',
        category: 'Video Editing',
        description: 'Edit weekly videos for a growing YouTube channel. Need creative edits.',
        budget: 10000,
        employerName: 'Content Creators Hub',
        location: 'Remote',
        status: 'open',
        type: 'Per Video',
        duration: 'Ongoing'
    },
    {
        id: '6',
        title: 'Product Photography',
        category: 'Photography',
        description: 'Need product photography for e-commerce catalog. Studio available.',
        budget: 12000,
        employerName: 'Fashion Store',
        location: 'Mumbai',
        status: 'open',
        type: 'Project',
        duration: '3 days'
    },
    {
        id: '7',
        title: 'Business Consultant',
        category: 'Consulting',
        description: 'Need consultant for business process optimization and strategy.',
        budget: 25000,
        employerName: 'Manufacturing Co',
        location: 'Delhi',
        status: 'open',
        type: 'Hourly',
        duration: '1 month'
    },
    {
        id: '8',
        title: 'Document Translation',
        category: 'Translation',
        description: 'Translate business documents from English to Hindi and Tamil.',
        budget: 6000,
        employerName: 'Legal Services',
        location: 'Remote',
        status: 'open',
        type: 'Project',
        duration: '2 weeks'
    }
]

export default function GigsPage() {
    const [selectedCategory, setSelectedCategory] = useState('All Gigs')
    const [searchTerm, setSearchTerm] = useState('')
    const [budgetRange, setBudgetRange] = useState('')
    const [gigs] = useState(dummyGigs)

    const filteredGigs = gigs.filter(gig => {
        const matchesCategory = selectedCategory === 'All Gigs' || gig.category === selectedCategory
        const matchesSearch = gig.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            gig.description.toLowerCase().includes(searchTerm.toLowerCase())
        return matchesCategory && matchesSearch
    })

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8">Freelance Gigs</h1>

            {/* Filters */}
            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <div className="grid md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Search</label>
                        <input
                            type="text"
                            placeholder="Gig title or keywords"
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
                        <label className="block text-sm font-medium text-gray-700 mb-2">Budget Range</label>
                        <select
                            value={budgetRange}
                            onChange={(e) => setBudgetRange(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="">Any</option>
                            <option value="0-5000">₹0 - ₹5,000</option>
                            <option value="5000-10000">₹5,000 - ₹10,000</option>
                            <option value="10000-25000">₹10,000 - ₹25,000</option>
                            <option value="25000+">₹25,000+</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Results */}
            <div className="space-y-4">
                <p className="text-gray-600">{filteredGigs.length} gigs available</p>
                {filteredGigs.map(gig => (
                    <JobCard key={gig.id} {...gig} isGig={true} />
                ))}
            </div>
        </div>
    )
}