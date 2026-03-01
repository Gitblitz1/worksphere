'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { auth, db } from '@/lib/firebase/config'
import { doc, setDoc, serverTimestamp } from 'firebase/firestore'
import toast from 'react-hot-toast'

const categories = {
    worker: [
        'Electrician', 'Plumber', 'Mason', 'Carpenter', 'Painter',
        'AC Repair', 'CCTV Installation', 'Shifting', 'Cleaning', 'Gardening'
    ],
    freelancer: [
        'Web Developer', 'Graphic Designer', 'Content Writer', 'Digital Marketing',
        'Video Editor', 'Photographer', 'Consultant', 'Translator'
    ],
    employer: [
        'Factory Owner', 'Construction Company', 'IT Company',
        'Restaurant', 'Retail Shop', 'Office', 'Hotel', 'Event Manager'
    ]
}

export default function SignupPage() {
    const router = useRouter()

    const [step, setStep] = useState(1)
    const [loading, setLoading] = useState(false)

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        role: 'worker',
        skills: [] as string[],
        location: '',
        experience: '',
        hourlyRate: ''
    })

    const validateStep1 = () => {
        if (!formData.name || !formData.email || !formData.password || !formData.phone) {
            toast.error('Please fill all fields')
            return false
        }

        if (formData.password.length < 6) {
            toast.error('Password must be at least 6 characters')
            return false
        }

        if (!/^[0-9+\s]+$/.test(formData.phone)) {
            toast.error('Invalid phone number')
            return false
        }

        return true
    }

    const validateStep2 = () => {
        if (formData.skills.length === 0) {
            toast.error('Please select at least one skill')
            return false
        }

        if (!formData.location) {
            toast.error('Location required')
            return false
        }

        if (formData.role !== 'employer') {
            if (!formData.experience || !formData.hourlyRate) {
                toast.error('Experience & rate required')
                return false
            }
        }

        return true
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (step === 1) {
            if (!validateStep1()) return
            setStep(2)
            return
        }

        if (!validateStep2()) return

        setLoading(true)

        try {
            // 🔥 FIX (important)
            if (!auth) {
                toast.error('Firebase not initialized')
                return
            }

            const userCredential = await createUserWithEmailAndPassword(
                auth!,   // 👈 FIXED
                formData.email,
                formData.password
            )

            await setDoc(doc(db, 'users', userCredential.user.uid), {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                role: formData.role,
                skills: formData.skills,
                location: formData.location,
                experience: formData.experience || null,
                hourlyRate: formData.hourlyRate
                    ? Number(formData.hourlyRate)
                    : 0,
                rating: 0,
                createdAt: serverTimestamp()
            })

            document.cookie = `session=${userCredential.user.uid}; path=/`

            toast.success('Account created successfully 🚀')

            router.push(`/${formData.role}`)
        } catch (error: any) {
            console.error(error)

            if (error.code === 'auth/email-already-in-use') {
                toast.error('Email already registered')
            } else {
                toast.error('Signup failed. Try again.')
            }
        } finally {
            setLoading(false)
        }
    }

    const skillList =
        formData.role === 'worker'
            ? categories.worker
            : formData.role === 'freelancer'
                ? categories.freelancer
                : categories.employer

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <div className="max-w-md w-full">

                <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold">Create your account</h2>
                    <p className="mt-2 text-gray-600">
                        Already have an account?{' '}
                        <Link href="/login" className="text-blue-600 hover:underline">
                            Sign in
                        </Link>
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow space-y-4">

                    {step === 1 && (
                        <>
                            <input type="text" placeholder="Full Name" className="input"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />

                            <input type="email" placeholder="Email" className="input"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />

                            <input type="password" placeholder="Password" className="input"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />

                            <input type="tel" placeholder="+91 98765 43210" className="input"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            />

                            <select className="input"
                                value={formData.role}
                                onChange={(e) =>
                                    setFormData({ ...formData, role: e.target.value, skills: [] })
                                }
                            >
                                <option value="worker">Worker</option>
                                <option value="freelancer">Freelancer</option>
                                <option value="employer">Employer</option>
                            </select>
                        </>
                    )}

                    {step === 2 && (
                        <>
                            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto border p-2 rounded">
                                {skillList.map((skill) => (
                                    <label key={skill} className="flex gap-2 text-sm">
                                        <input
                                            type="checkbox"
                                            checked={formData.skills.includes(skill)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setFormData({ ...formData, skills: [...formData.skills, skill] })
                                                } else {
                                                    setFormData({ ...formData, skills: formData.skills.filter(s => s !== skill) })
                                                }
                                            }}
                                        />
                                        {skill}
                                    </label>
                                ))}
                            </div>

                            <input type="text" placeholder="City" className="input"
                                value={formData.location}
                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                            />
                        </>
                    )}

                    <button type="submit" className="btn-primary w-full">
                        {loading ? 'Creating...' : step === 1 ? 'Next' : 'Create Account'}
                    </button>
                </form>
            </div>
        </div>
    )
}