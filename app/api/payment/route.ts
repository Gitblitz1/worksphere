import { NextResponse } from 'next/server'
import { collection, getDocs, addDoc, query, where, orderBy, doc, getDoc, updateDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'

// GET /api/payment - Get all payments or filter by user/booking
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const userId = searchParams.get('userId')
        const bookingId = searchParams.get('bookingId')
        const paymentId = searchParams.get('id')

        // If paymentId is provided, get single payment
        if (paymentId) {
            const paymentRef = doc(db, 'payments', paymentId)
            const paymentSnap = await getDoc(paymentRef)

            if (!paymentSnap.exists()) {
                return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
            }

            return NextResponse.json({ id: paymentSnap.id, ...paymentSnap.data() })
        }

        // Build query
        let paymentsQuery = collection(db, 'payments')
        let constraints = []

        if (userId) {
            constraints.push(where('userId', '==', userId))
        }

        if (bookingId) {
            constraints.push(where('bookingId', '==', bookingId))
        }

        constraints.push(orderBy('createdAt', 'desc'))

        const q = query(paymentsQuery, ...constraints)
        const snapshot = await getDocs(q)

        const payments = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }))

        return NextResponse.json(payments)
    } catch (error) {
        console.error('Error fetching payments:', error)
        return NextResponse.json({ error: 'Failed to fetch payments' }, { status: 500 })
    }
}

// POST /api/payment - Process a new payment
export async function POST(request: Request) {
    try {
        const body = await request.json()

        // Validate required fields
        const requiredFields = ['bookingId', 'amount', 'userId', 'paymentMethod']
        for (const field of requiredFields) {
            if (!body[field]) {
                return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 })
            }
        }

        // Mock payment processing
        const transactionId = 'TXN' + Date.now().toString() + Math.random().toString(36).substr(2, 9).toUpperCase()

        const paymentData = {
            ...body,
            transactionId,
            status: 'completed',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }

        const paymentsRef = collection(db, 'payments')
        const docRef = await addDoc(paymentsRef, paymentData)

        // Update booking payment status
        if (body.bookingId) {
            const bookingRef = doc(db, 'bookings', body.bookingId)
            await updateDoc(bookingRef, {
                paymentStatus: 'completed',
                transactionId: transactionId,
                updatedAt: new Date().toISOString()
            })
        }

        return NextResponse.json({
            id: docRef.id,
            ...paymentData,
            message: 'Payment processed successfully'
        }, { status: 201 })
    } catch (error) {
        console.error('Error processing payment:', error)
        return NextResponse.json({ error: 'Failed to process payment' }, { status: 500 })
    }
}

// PUT /api/payment - Update payment status
export async function PUT(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const paymentId = searchParams.get('id')

        if (!paymentId) {
            return NextResponse.json({ error: 'Payment ID is required' }, { status: 400 })
        }

        const body = await request.json()
        const paymentRef = doc(db, 'payments', paymentId)

        // Check if payment exists
        const paymentSnap = await getDoc(paymentRef)
        if (!paymentSnap.exists()) {
            return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
        }

        const updateData = {
            ...body,
            updatedAt: new Date().toISOString()
        }

        await updateDoc(paymentRef, updateData)

        return NextResponse.json({
            id: paymentId,
            ...updateData,
            message: 'Payment updated successfully'
        })
    } catch (error) {
        console.error('Error updating payment:', error)
        return NextResponse.json({ error: 'Failed to update payment' }, { status: 500 })
    }
}