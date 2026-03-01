'use client'

import { useAuth } from '../providers/auth-provider'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

interface JobCardProps {
    id: string
    title: string
    category: string
    description: string
    budget: number
    employerName: string
    location: string
    status: string
    type?: string
    duration?: string
    isGig?: boolean
}

export default function JobCard({
    id,
    title,
    category,
    description,
    budget,
    employerName,
    location,
    status,
    type,
    duration,
    isGig = false
}: JobCardProps) {
    const { user } = useAuth()
    const router = useRouter()

    const handleApply = () => {
        if (!user) {
            toast.error(`Please login to apply for this ${isGig ? 'gig' : 'job'}`)
            router.push('/login')
            return
        }
        toast.success(`Application submitted for ${isGig ? 'gig' : 'job'}`)
    }

    return (
        <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-lg font-semibold mb-2">{title}</h3>
                    <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600 mb-2">
                        <span>Posted by: {employerName}</span>
                        <span>•</span>
                        <span>📍 {location}</span>
                        <span>•</span>
                        <span className="px-2 py-1 bg-gray-100 rounded-full text-xs">
                            {category}
                        </span>
                        {type && (
                            <>
                                <span>•</span>
                                <span>{type}</span>
                            </>
                        )}
                        {duration && (
                            <>
                                <span>•</span>
                                <span>{duration}</span>
                            </>
                        )}
                    </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${status === 'open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }`}>
                    {status}
                </span>
            </div>

            <p className="text-gray-600 mb-4">
                {description}
            </p>

            <div className="flex justify-between items-center">
                <div>
                    <span className="text-sm text-gray-500">{isGig ? 'Budget' : 'Salary'}</span>
                    <p className="text-2xl font-bold text-blue-600">₹{budget.toLocaleString()}</p>
                    <p className="text-xs text-gray-500">{isGig ? 'per project' : 'per month'}</p>
                </div>

                <button
                    onClick={handleApply}
                    disabled={status !== 'open'}
                    className={`px-8 py-3 rounded-lg font-medium ${status === 'open'
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                >
                    {isGig ? 'Submit Proposal' : 'Apply Now'}
                </button>
            </div>
        </div>
    )
}