'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createBooking } from '@/lib/firebase/firestore'
import { processPayment } from '@/lib/payment/mock-payment'
import { formatIndianRupee } from '@/lib/utils/helpers'
import { useAuth } from '../providers/auth-provider'
import toast from 'react-hot-toast'

interface BookingFormProps {
    serviceId: string
    serviceTitle: string
    providerId: string
    providerName: string
    price: number
}

export default function BookingForm({ serviceId, serviceTitle, providerId, providerName, price }: BookingFormProps) {
    const router = useRouter()
    const { user } = useAuth()
    const [step, setStep] = useState(1)
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        date: '',
        time: '',
        address: '',
        city: '',
        pincode: '',
        notes: '',
        cardNumber: '',
        cardHolderName: '',
        expiryMonth: '',
        expiryYear: '',
        cvv: ''
    })

    const totalAmount = price + (price * 0.18) // Including 18% GST

    const handleServiceDetailsSubmit = (e: React.FormEvent) => {
        e.preventDefault()

        // Validate service details
        if (!formData.date || !formData.time || !formData.address || !formData.city || !formData.pincode) {
            toast.error('Please fill in all required fields')
            return
        }

        setStep(2)
    }

    const handlePaymentSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!user) {
            toast.error('Please login to continue')
            router.push('/login')
            return
        }

        setLoading(true)

        try {
            // Create booking first
            const booking = await createBooking({
                serviceId,
                serviceTitle,
                providerId,
                providerName,
                userId: user.uid,
                userName: user.name,
                date: formData.date,
                time: formData.time,
                address: `${formData.address}, ${formData.city} - ${formData.pincode}`,
                notes: formData.notes,
                amount: totalAmount,
                basePrice: price,
                gst: price * 0.18,
                status: 'pending',
                paymentStatus: 'pending'
            })

            // Process payment
            const paymentResult = await processPayment({
                bookingId: booking.id,
                amount: totalAmount,
                cardNumber: formData.cardNumber,
                cardHolderName: formData.cardHolderName,
                expiryMonth: formData.expiryMonth,
                expiryYear: formData.expiryYear,
                cvv: formData.cvv
            })

            if (paymentResult.success) {
                toast.success('Booking confirmed! Payment successful.')
                router.push(`/${user.role}/bookings`)
            } else {
                toast.error(paymentResult.message)
            }
        } catch (error) {
            toast.error('Failed to complete booking. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    // Get tomorrow's date for min date
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const minDate = tomorrow.toISOString().split('T')[0]

    // Get next 6 months for expiry
    const currentYear = new Date().getFullYear()
    const years = Array.from({ length: 6 }, (_, i) => currentYear + i)
    const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'))

    return (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
            {/* Progress Bar */}
            <div className="bg-gray-50 px-6 py-4 border-b">
                <div className="flex items-center">
                    <div className={`flex-1 ${step >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
                        <div className="flex items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                                }`}>
                                1
                            </div>
                            <span className="ml-2 text-sm font-medium">Service Details</span>
                        </div>
                    </div>
                    <div className="w-12 h-0.5 mx-2 bg-gray-300"></div>
                    <div className={`flex-1 ${step >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
                        <div className="flex items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
                                }`}>
                                2
                            </div>
                            <span className="ml-2 text-sm font-medium">Payment</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Service Summary */}
            <div className="px-6 py-4 bg-blue-50 border-b">
                <h3 className="font-semibold text-gray-800">{serviceTitle}</h3>
                <p className="text-sm text-gray-600">Provider: {providerName}</p>
                <div className="mt-2 text-sm">
                    <span className="text-gray-600">Base Price:</span>
                    <span className="ml-2 font-medium">{formatIndianRupee(price)}</span>
                    <span className="mx-2 text-gray-400">+</span>
                    <span className="text-gray-600">GST (18%):</span>
                    <span className="ml-2 font-medium">{formatIndianRupee(price * 0.18)}</span>
                </div>
                <div className="mt-1 text-lg font-bold text-blue-600">
                    Total: {formatIndianRupee(totalAmount)}
                </div>
            </div>

            {step === 1 ? (
                <form onSubmit={handleServiceDetailsSubmit} className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Service Details</h3>

                    <div className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Preferred Date <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    required
                                    min={minDate}
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Preferred Time <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="time"
                                    required
                                    value={formData.time}
                                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Street Address <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="House/Flat No., Building, Street"
                            />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    City <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.city}
                                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="e.g., Mumbai"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Pincode <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    maxLength={6}
                                    pattern="[0-9]{6}"
                                    value={formData.pincode}
                                    onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="400001"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Additional Notes
                            </label>
                            <textarea
                                rows={3}
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Any specific requirements or instructions for the service provider"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                            Continue to Payment
                        </button>
                    </div>
                </form>
            ) : (
                <form onSubmit={handlePaymentSubmit} className="p-6">
                    <h3 className="text-lg font-semibold mb-4">Payment Details</h3>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Card Number <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                maxLength={19}
                                placeholder="1234 5678 9012 3456"
                                value={formData.cardNumber}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim()
                                    setFormData({ ...formData, cardNumber: val })
                                }}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <p className="text-xs text-gray-500 mt-1">Use any 16-digit number for testing</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Card Holder Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.cardHolderName}
                                onChange={(e) => setFormData({ ...formData, cardHolderName: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Name as on card"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Expiry Month <span className="text-red-500">*</span>
                                </label>
                                <select
                                    required
                                    value={formData.expiryMonth}
                                    onChange={(e) => setFormData({ ...formData, expiryMonth: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Month</option>
                                    {months.map(month => (
                                        <option key={month} value={month}>{month}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Expiry Year <span className="text-red-500">*</span>
                                </label>
                                <select
                                    required
                                    value={formData.expiryYear}
                                    onChange={(e) => setFormData({ ...formData, expiryYear: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Year</option>
                                    {years.map(year => (
                                        <option key={year} value={year}>{year}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                CVV <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="password"
                                required
                                maxLength={3}
                                pattern="[0-9]{3}"
                                value={formData.cvv}
                                onChange={(e) => setFormData({ ...formData, cvv: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="123"
                            />
                        </div>

                        <div className="bg-yellow-50 p-4 rounded-md">
                            <p className="text-sm text-yellow-800">
                                <span className="font-semibold">Test Mode:</span> This is a mock payment system.
                                Use any 16-digit card number, future expiry date, and 3-digit CVV for testing.
                            </p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                type="button"
                                onClick={() => setStep(1)}
                                className="flex-1 py-3 px-4 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                            >
                                Back
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                            >
                                {loading ? 'Processing...' : `Pay ${formatIndianRupee(totalAmount)}`}
                            </button>
                        </div>
                    </div>
                </form>
            )}

            {/* Security Note */}
            <div className="px-6 py-3 bg-gray-50 border-t text-center">
                <p className="text-xs text-gray-600">
                    🔒 Your payment information is secure. This is a mock payment system for testing.
                </p>
            </div>
        </div>
    )
}