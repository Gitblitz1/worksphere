'use client'

import { useState } from 'react'
import { submitRating } from '@/lib/rating/system'
import { useAuth } from '../providers/auth-provider'
import toast from 'react-hot-toast'

interface RatingComponentProps {
    providerId: string
    providerName: string
    bookingId: string
    onSubmitted?: () => void
}

export default function RatingComponent({ providerId, providerName, bookingId, onSubmitted }: RatingComponentProps) {
    const { user } = useAuth()
    const [rating, setRating] = useState(0)
    const [hover, setHover] = useState(0)
    const [review, setReview] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (rating === 0) {
            toast.error('Please select a rating')
            return
        }

        if (!user) {
            toast.error('Please login to submit rating')
            return
        }

        setLoading(true)
        try {
            await submitRating({
                providerId,
                bookingId,
                userId: user.uid,
                userName: user.name,
                rating,
                review,
                createdAt: new Date().toISOString()
            })

            toast.success('Thank you for your feedback!')
            setRating(0)
            setReview('')
            if (onSubmitted) onSubmitted()
        } catch (error) {
            toast.error('Failed to submit rating. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const ratingLabels = [
        'Poor',
        'Below Average',
        'Average',
        'Good',
        'Excellent'
    ]

    return (
        <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-lg font-semibold mb-4">Rate {providerName}</h3>

            <form onSubmit={handleSubmit}>
                {/* Star Rating */}
                <div className="mb-6">
                    <div className="flex items-center justify-center space-x-1 mb-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                            <button
                                key={star}
                                type="button"
                                className="focus:outline-none transition-transform hover:scale-110"
                                onClick={() => setRating(star)}
                                onMouseEnter={() => setHover(star)}
                                onMouseLeave={() => setHover(0)}
                            >
                                <svg
                                    className={`w-10 h-10 ${star <= (hover || rating)
                                            ? 'text-yellow-400'
                                            : 'text-gray-300'
                                        }`}
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                >
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                            </button>
                        ))}
                    </div>
                    {rating > 0 && (
                        <p className="text-center text-sm font-medium text-gray-700">
                            {ratingLabels[rating - 1]}
                        </p>
                    )}
                </div>

                {/* Review Text */}
                <div className="mb-4">
                    <label htmlFor="review" className="block text-sm font-medium text-gray-700 mb-2">
                        Write a Review (Optional)
                    </label>
                    <textarea
                        id="review"
                        rows={4}
                        value={review}
                        onChange={(e) => setReview(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Share your experience... What did you like? What could be improved?"
                    />
                </div>

                {/* Character Count */}
                <div className="text-right text-xs text-gray-500 mb-4">
                    {review.length}/500 characters
                </div>

                {/* Submit Button */}
                <button
                    type="submit"
                    disabled={loading || rating === 0}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition"
                >
                    {loading ? (
                        <span className="flex items-center justify-center">
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Submitting...
                        </span>
                    ) : (
                        'Submit Rating'
                    )}
                </button>

                {/* Note */}
                <p className="text-xs text-gray-500 text-center mt-4">
                    Your feedback helps maintain quality and trust in our community
                </p>
            </form>

            {/* Rating Guidelines */}
            <div className="mt-6 pt-4 border-t">
                <h4 className="text-xs font-semibold text-gray-700 mb-2">Rating Guidelines:</h4>
                <ul className="text-xs text-gray-500 space-y-1">
                    <li>• 5 ★ - Excellent service, highly recommended</li>
                    <li>• 4 ★ - Good service, minor issues</li>
                    <li>• 3 ★ - Average service, met expectations</li>
                    <li>• 2 ★ - Below average, needs improvement</li>
                    <li>• 1 ★ - Poor service, significant issues</li>
                </ul>
            </div>
        </div>
    )
}