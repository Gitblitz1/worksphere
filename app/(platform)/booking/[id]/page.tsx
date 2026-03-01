'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useAuth } from '@/components/providers/auth-provider'
import BookingForm from '@/components/shared/booking-form'
import { getServiceById } from '@/lib/firebase/firestore'
import { formatIndianRupee } from '@/lib/utils/helpers'
import Link from 'next/link'
import toast from 'react-hot-toast'

interface Service {
    id: string
    title: string
    category: string
    description: string
    price: number
    providerId: string
    providerName: string
    location: string
    experience: string
    rating: number
    providerImage?: string
    availability: 'available' | 'busy' | 'offline'
    completedJobs: number
}

// Dummy data for services (fallback if Firebase not configured)
const dummyServices: Record<string, Service> = {
    '1': {
        id: '1',
        title: 'Electrical Repair & Installation',
        category: 'Electrician',
        description: 'Expert electrician for all types of electrical work including wiring, fixture installation, circuit breaker repair, and complete house electrification. 8+ years of experience in residential and commercial projects.',
        price: 500,
        providerId: 'w1',
        providerName: 'Rajesh Kumar',
        location: 'Mumbai',
        experience: '8 years',
        rating: 4.8,
        availability: 'available',
        completedJobs: 245
    },
    '2': {
        id: '2',
        title: 'Plumbing Services - All Types',
        category: 'Plumber',
        description: 'Professional plumbing services for leak repairs, pipe installation, bathroom fittings, geyser installation, and drainage cleaning. 24/7 emergency service available.',
        price: 400,
        providerId: 'w2',
        providerName: 'Suresh Yadav',
        location: 'Delhi',
        experience: '6 years',
        rating: 4.6,
        availability: 'available',
        completedJobs: 189
    },
    '3': {
        id: '3',
        title: 'Mason & Construction Work',
        category: 'Mason',
        description: 'Skilled mason for construction, renovation, tiling, plastering, and waterproofing work. Specialized in modern and traditional construction techniques.',
        price: 600,
        providerId: 'w3',
        providerName: 'Mohammad Ali',
        location: 'Bangalore',
        experience: '12 years',
        rating: 4.9,
        availability: 'busy',
        completedJobs: 412
    },
    '4': {
        id: '4',
        title: 'Carpentry & Furniture Work',
        category: 'Carpenter',
        description: 'Custom furniture making, repair, and woodwork services. Specialized in modular kitchen, wardrobes, and wooden flooring.',
        price: 550,
        providerId: 'w4',
        providerName: 'David Joseph',
        location: 'Chennai',
        experience: '7 years',
        rating: 4.7,
        availability: 'available',
        completedJobs: 167
    },
    '5': {
        id: '5',
        title: 'Professional Painting Services',
        category: 'Painter',
        description: 'Interior and exterior painting with premium quality finishes. Waterproofing, texture painting, and wall art services available.',
        price: 450,
        providerId: 'w5',
        providerName: 'Amit Sharma',
        location: 'Pune',
        experience: '5 years',
        rating: 4.5,
        availability: 'available',
        completedJobs: 134
    },
    '6': {
        id: '6',
        title: 'AC Repair & Service',
        category: 'AC Repair',
        description: 'Complete AC repair, gas filling, and maintenance services for all brands. Split AC, window AC, and centralized AC systems.',
        price: 400,
        providerId: 'w6',
        providerName: 'Vikram Singh',
        location: 'Mumbai',
        experience: '6 years',
        rating: 4.8,
        availability: 'available',
        completedJobs: 278
    },
    '7': {
        id: '7',
        title: 'CCTV Installation & Security',
        category: 'CCTV',
        description: 'CCTV camera installation, networking, and security system setup. IP cameras, DVR/NVR setup, and remote monitoring.',
        price: 800,
        providerId: 'w7',
        providerName: 'Rahul Mehta',
        location: 'Delhi',
        experience: '4 years',
        rating: 4.7,
        availability: 'offline',
        completedJobs: 98
    },
    '8': {
        id: '8',
        title: 'House Shifting & Packers',
        category: 'Shifting',
        description: 'Complete house shifting services with packing, loading, transportation, and unpacking. Office shifting and vehicle transportation also available.',
        price: 2000,
        providerId: 'w8',
        providerName: 'Shifting Masters',
        location: 'Bangalore',
        experience: '10 years',
        rating: 4.4,
        availability: 'available',
        completedJobs: 567
    }
}

export default function BookingPage() {
    const { id } = useParams()
    const router = useRouter()
    const { user } = useAuth()
    const [service, setService] = useState<Service | null>(null)
    const [loading, setLoading] = useState(true)
    const [relatedServices, setRelatedServices] = useState<Service[]>([])
    const [showLoginPrompt, setShowLoginPrompt] = useState(false)

    useEffect(() => {
        loadService()
    }, [id])

    useEffect(() => {
        if (service) {
            // Load related services from same category
            const related = Object.values(dummyServices)
                .filter(s => s.category === service.category && s.id !== service.id)
                .slice(0, 3)
            setRelatedServices(related)
        }
    }, [service])

    const loadService = async () => {
        setLoading(true)
        try {
            // Try to get from Firebase first
            const serviceData = await getServiceById(id as string)
            if (serviceData) {
                setService(serviceData as Service)
            } else {
                // Fallback to dummy data
                const dummyService = dummyServices[id as string]
                if (dummyService) {
                    setService(dummyService)
                } else {
                    toast.error('Service not found')
                    router.push('/services')
                }
            }
        } catch (error) {
            console.error('Error loading service:', error)
            // Fallback to dummy data on error
            const dummyService = dummyServices[id as string]
            if (dummyService) {
                setService(dummyService)
            } else {
                toast.error('Failed to load service details')
                router.push('/services')
            }
        } finally {
            setLoading(false)
        }
    }

    // Check if user is logged in
    useEffect(() => {
        if (!loading && !user && service) {
            setShowLoginPrompt(true)
        }
    }, [user, loading, service])

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
                    <p className="mt-4 text-gray-600">Loading service details...</p>
                </div>
            </div>
        )
    }

    if (!service) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Service Not Found</h2>
                    <p className="text-gray-600 mb-6">The service you're looking for doesn't exist or has been removed.</p>
                    <Link
                        href="/services"
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                    >
                        Browse Services
                    </Link>
                </div>
            </div>
        )
    }

    // Login Prompt Modal
    if (showLoginPrompt) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-8 text-center">
                    <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Login Required</h2>
                    <p className="text-gray-600 mb-6">
                        Please login or create an account to book this service.
                    </p>
                    <div className="space-y-3">
                        <Link
                            href={`/login?redirect=/booking/${id}`}
                            className="block w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700"
                        >
                            Login
                        </Link>
                        <Link
                            href={`/signup?redirect=/booking/${id}`}
                            className="block w-full border border-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-50"
                        >
                            Create Account
                        </Link>
                        <button
                            onClick={() => router.back()}
                            className="text-gray-500 hover:text-gray-700 text-sm"
                        >
                            Go Back
                        </button>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="container mx-auto px-4 py-8">
            {/* Breadcrumb */}
            <nav className="flex mb-6 text-sm">
                <Link href="/" className="text-gray-500 hover:text-gray-700">Home</Link>
                <span className="mx-2 text-gray-400">/</span>
                <Link href="/services" className="text-gray-500 hover:text-gray-700">Services</Link>
                <span className="mx-2 text-gray-400">/</span>
                <Link
                    href={`/services?category=${service.category.toLowerCase()}`}
                    className="text-gray-500 hover:text-gray-700"
                >
                    {service.category}
                </Link>
                <span className="mx-2 text-gray-400">/</span>
                <span className="text-gray-900 font-medium">{service.title}</span>
            </nav>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Left Column - Service Details */}
                <div className="lg:col-span-2">
                    {/* Service Header */}
                    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                        <h1 className="text-3xl font-bold text-gray-900 mb-3">{service.title}</h1>

                        <div className="flex flex-wrap items-center gap-4 mb-4">
                            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                                {service.category}
                            </span>
                            <div className="flex items-center">
                                <div className="flex items-center">
                                    {[...Array(5)].map((_, i) => (
                                        <svg
                                            key={i}
                                            className={`w-5 h-5 ${i < Math.floor(service.rating)
                                                    ? 'text-yellow-400'
                                                    : i < service.rating
                                                        ? 'text-yellow-300'
                                                        : 'text-gray-300'
                                                }`}
                                            fill="currentColor"
                                            viewBox="0 0 20 20"
                                        >
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                        </svg>
                                    ))}
                                </div>
                                <span className="ml-2 text-sm text-gray-600">
                                    {service.rating} ({service.completedJobs}+ reviews)
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-4 border-y border-gray-200">
                            <div>
                                <p className="text-xs text-gray-500">Experience</p>
                                <p className="font-medium">{service.experience}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Location</p>
                                <p className="font-medium">{service.location}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Completed Jobs</p>
                                <p className="font-medium">{service.completedJobs}+</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Availability</p>
                                <p className={`font-medium ${service.availability === 'available' ? 'text-green-600' :
                                        service.availability === 'busy' ? 'text-yellow-600' : 'text-gray-600'
                                    }`}>
                                    {service.availability.charAt(0).toUpperCase() + service.availability.slice(1)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Service Description */}
                    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                        <h2 className="text-xl font-semibold mb-4">About This Service</h2>
                        <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                            {service.description}
                        </p>
                    </div>

                    {/* Provider Information */}
                    <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                        <h2 className="text-xl font-semibold mb-4">Service Provider</h2>
                        <div className="flex items-start space-x-4">
                            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                                {service.providerName.charAt(0)}
                            </div>
                            <div className="flex-1">
                                <h3 className="text-lg font-semibold">{service.providerName}</h3>
                                <p className="text-gray-600 text-sm mb-2">Member since 2023</p>
                                <div className="flex items-center space-x-4 text-sm">
                                    <span className="flex items-center text-gray-600">
                                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        {service.completedJobs} jobs completed
                                    </span>
                                    <span className="flex items-center text-gray-600">
                                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                        </svg>
                                        {service.rating} average rating
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* What's Included */}
                    <div className="bg-white rounded-lg shadow-md p-6">
                        <h2 className="text-xl font-semibold mb-4">What's Included</h2>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="flex items-center text-gray-700">
                                <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                Free consultation
                            </div>
                            <div className="flex items-center text-gray-700">
                                <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                Quality guarantee
                            </div>
                            <div className="flex items-center text-gray-700">
                                <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                On-time service
                            </div>
                            <div className="flex items-center text-gray-700">
                                <svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                Licensed professional
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Booking Form */}
                <div className="lg:col-span-1">
                    {/* Price Card */}
                    <div className="bg-white rounded-lg shadow-md p-6 mb-6 sticky top-4">
                        <div className="text-center mb-4">
                            <p className="text-sm text-gray-600 mb-1">Starting from</p>
                            <p className="text-3xl font-bold text-blue-600">{formatIndianRupee(service.price)}</p>
                            <p className="text-xs text-gray-500">per hour + GST</p>
                        </div>

                        {service.availability === 'available' ? (
                            <BookingForm
                                serviceId={service.id}
                                serviceTitle={service.title}
                                providerId={service.providerId}
                                providerName={service.providerName}
                                price={service.price}
                            />
                        ) : (
                            <div className="text-center py-6">
                                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-8 h-8 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">Currently Unavailable</h3>
                                <p className="text-gray-600 mb-4">This service provider is currently busy. Please check back later.</p>
                                <button
                                    onClick={() => {
                                        toast.success('We\'ll notify you when available')
                                    }}
                                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
                                >
                                    Notify Me
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Related Services */}
                    {relatedServices.length > 0 && (
                        <div className="bg-white rounded-lg shadow-md p-6">
                            <h3 className="font-semibold mb-4">Similar Services</h3>
                            <div className="space-y-4">
                                {relatedServices.map(related => (
                                    <Link
                                        key={related.id}
                                        href={`/booking/${related.id}`}
                                        className="block p-3 border rounded-lg hover:shadow-md transition"
                                    >
                                        <h4 className="font-medium text-gray-900 mb-1">{related.title}</h4>
                                        <p className="text-sm text-gray-600 mb-2">{related.providerName}</p>
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-500">{related.location}</span>
                                            <span className="text-blue-600 font-medium">{formatIndianRupee(related.price)}</span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Safety Information */}
            <div className="mt-8 bg-blue-50 rounded-lg p-6">
                <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                        <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                        </svg>
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-900 mb-1">Safe & Secure Booking</h4>
                        <p className="text-sm text-gray-600">
                            All payments are processed securely. Your money is held safely until the service is completed.
                            If you're not satisfied, we'll help you resolve the issue.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}