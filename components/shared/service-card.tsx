'use client'

import Link from 'next/link'
import { useAuth } from '../providers/auth-provider'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

interface ServiceCardProps {
    id: string
    title: string
    category: string
    description: string
    price: number
    providerName: string
    providerId: string
    rating: number
    location: string
    experience: string
}

export default function ServiceCard({
    id,
    title,
    category,
    description,
    price,
    providerName,
    providerId,
    rating,
    location,
    experience
}: ServiceCardProps) {
    const { user } = useAuth()
    const router = useRouter()

    const handleBook = () => {
        if (!user) {
            toast.error('Please login to book this service')
            router.push('/login')
            return
        }
        router.push(`/booking/${id}`)
    }

    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
            <div className="p-6">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                        {category}
                    </span>
                </div>

                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {description}
                </p>

                <div className="grid grid-cols-2 gap-2 mb-4 text-sm">
                    <div>
                        <span className="text-gray-500">Provider:</span>
                        <p className="font-medium">{providerName}</p>
                    </div>
                    <div>
                        <span className="text-gray-500">Location:</span>
                        <p className="font-medium">{location}</p>
                    </div>
                    <div>
                        <span className="text-gray-500">Experience:</span>
                        <p className="font-medium">{experience}</p>
                    </div>
                    <div>
                        <span className="text-gray-500">Rating:</span>
                        <p className="font-medium flex items-center">
                            <span className="text-yellow-400 mr-1">★</span>
                            {rating}
                        </p>
                    </div>
                </div>

                <div className="flex justify-between items-center mt-4 pt-4 border-t">
                    <div>
                        <span className="text-gray-500 text-sm">Price:</span>
                        <p className="text-xl font-bold text-blue-600">₹{price}/hr</p>
                    </div>

                    <button
                        onClick={handleBook}
                        className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
                    >
                        Book Now
                    </button>
                </div>
            </div>
        </div>
    )
}