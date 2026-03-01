'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import ServiceCard from '@/components/shared/service-card'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'

const categories = [
    { id: 'all', name: 'All Services' },
    { id: 'electrician', name: 'Electrician', icon: '⚡' },
    { id: 'plumber', name: 'Plumber', icon: '🔧' },
    { id: 'mason', name: 'Mason', icon: '🧱' },
    { id: 'carpenter', name: 'Carpenter', icon: '🔨' },
    { id: 'painter', name: 'Painter', icon: '🎨' },
    { id: 'ac-repair', name: 'AC Repair', icon: '❄️' },
    { id: 'cctv', name: 'CCTV Installation', icon: '📹' },
    { id: 'shifting', name: 'Shifting', icon: '🚚' },
    { id: 'cleaning', name: 'Cleaning', icon: '🧹' },
    { id: 'gardening', name: 'Gardening', icon: '🌱' }
]

// Dummy data
const dummyServices = [
    {
        id: '1',
        title: 'Electrical Repair & Installation',
        category: 'electrician',
        description: 'Expert electrician for all types of electrical work including wiring, fixture installation, and repairs.',
        price: 500,
        providerName: 'Rajesh Kumar',
        providerId: 'w1',
        rating: 4.8,
        location: 'Mumbai',
        experience: '8 years'
    },
    {
        id: '2',
        title: 'Plumbing Services - All Types',
        category: 'plumber',
        description: 'Professional plumbing services for leak repairs, pipe installation, and bathroom fittings.',
        price: 400,
        providerName: 'Suresh Yadav',
        providerId: 'w2',
        rating: 4.6,
        location: 'Delhi',
        experience: '6 years'
    },
    {
        id: '3',
        title: 'Mason & Construction Work',
        category: 'mason',
        description: 'Skilled mason for construction, renovation, tiling, and plastering work.',
        price: 600,
        providerName: 'Mohammad Ali',
        providerId: 'w3',
        rating: 4.9,
        location: 'Bangalore',
        experience: '12 years'
    },
    {
        id: '4',
        title: 'Carpentry & Furniture Work',
        category: 'carpenter',
        description: 'Custom furniture making, repair, and woodwork services.',
        price: 550,
        providerName: 'David Joseph',
        providerId: 'w4',
        rating: 4.7,
        location: 'Chennai',
        experience: '7 years'
    },
    {
        id: '5',
        title: 'Professional Painting Services',
        category: 'painter',
        description: 'Interior and exterior painting with premium quality finishes.',
        price: 450,
        providerName: 'Amit Sharma',
        providerId: 'w5',
        rating: 4.5,
        location: 'Pune',
        experience: '5 years'
    },
    {
        id: '6',
        title: 'AC Repair & Service',
        category: 'ac-repair',
        description: 'Complete AC repair, gas filling, and maintenance services.',
        price: 400,
        providerName: 'Vikram Singh',
        providerId: 'w6',
        rating: 4.8,
        location: 'Mumbai',
        experience: '6 years'
    },
    {
        id: '7',
        title: 'CCTV Installation & Security',
        category: 'cctv',
        description: 'CCTV camera installation, networking, and security system setup.',
        price: 800,
        providerName: 'Rahul Mehta',
        providerId: 'w7',
        rating: 4.7,
        location: 'Delhi',
        experience: '4 years'
    },
    {
        id: '8',
        title: 'House Shifting & Packers',
        category: 'shifting',
        description: 'Complete house shifting services with packing and transportation.',
        price: 2000,
        providerName: 'Shifting Masters',
        providerId: 'w8',
        rating: 4.4,
        location: 'Bangalore',
        experience: '10 years'
    }
]

export default function ServicesPage() {
    const searchParams = useSearchParams()
    const categoryParam = searchParams.get('category')

    const [selectedCategory, setSelectedCategory] = useState(categoryParam || 'all')
    const [services, setServices] = useState(dummyServices)
    const [loading, setLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')

    useEffect(() => {
        if (categoryParam) {
            setSelectedCategory(categoryParam)
        }
    }, [categoryParam])

    const filteredServices = services.filter(service => {
        const matchesCategory = selectedCategory === 'all' || service.category === selectedCategory
        const matchesSearch = service.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            service.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
            service.providerName.toLowerCase().includes(searchTerm.toLowerCase())
        return matchesCategory && matchesSearch
    })

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-8">Find Services</h1>

            {/* Search Bar */}
            <div className="mb-6">
                <input
                    type="text"
                    placeholder="Search services by name, description, or provider..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
            </div>

            {/* Categories */}
            <div className="mb-8 overflow-x-auto">
                <div className="flex space-x-2 pb-2">
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`px-4 py-2 rounded-full whitespace-nowrap ${selectedCategory === cat.id
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                }`}
                        >
                            <span className="mr-2">{cat.icon}</span>
                            {cat.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Results */}
            {loading ? (
                <div className="text-center py-12">
                    <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
                </div>
            ) : (
                <>
                    <p className="text-gray-600 mb-4">{filteredServices.length} services available</p>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredServices.map(service => (
                            <ServiceCard key={service.id} {...service} />
                        ))}
                    </div>
                </>
            )}
        </div>
    )
}