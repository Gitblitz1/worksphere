import { NextResponse } from 'next/server'
import { collection, getDocs, addDoc, query, where, orderBy, doc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'

// GET /api/booking - Get all bookings or filter by user/provider
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const userId = searchParams.get('userId')
        const providerId = searchParams.get('providerId')
        const status = searchParams.get('status')
        const bookingId = searchParams.get('id')

        // If bookingId is provided, get single booking
        if (bookingId) {
            const bookingRef = doc(db, 'bookings', bookingId)
            const bookingSnap = await getDoc(bookingRef)

            if (!bookingSnap.exists()) {
                return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
            }

            return NextResponse.json({ id: bookingSnap.id, ...bookingSnap.data() })
        }

        // Build query
        let bookingsQuery = collection(db, 'bookings')
        let constraints = []

        if (userId) {
            constraints.push(where('userId', '==', userId))
        }

        if (providerId) {
            constraints.push(where('providerId', '==', providerId))
        }

        if (status) {
            constraints.push(where('status', '==', status))
        }

        constraints.push(orderBy('createdAt', 'desc'))

        const q = query(bookingsQuery, ...constraints)
        const snapshot = await getDocs(q)

        const bookings = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }))

        return NextResponse.json(bookings)
    } catch (error) {
        console.error('Error fetching bookings:', error)
        return NextResponse.json({ error: 'Failed to fetch bookings' }, { status: 500 })
    }
}

// POST /api/booking - Create a new booking
export async function POST(request: Request) {
    try {
        const body = await request.json()

        // Validate required fields
        const requiredFields = ['serviceId', 'serviceTitle', 'providerId', 'providerName', 'userId', 'userName', 'date', 'time', 'address', 'amount']
        for (const field of requiredFields) {
            if (!body[field]) {
                return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 })
            }
        }

        const bookingData = {
            ...body,
            status: body.status || 'pending',
            paymentStatus: body.paymentStatus || 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }

        const bookingsRef = collection(db, 'bookings')
        const docRef = await addDoc(bookingsRef, bookingData)

        return NextResponse.json({
            id: docRef.id,
            ...bookingData,
            message: 'Booking created successfully'
        }, { status: 201 })
    } catch (error) {
        console.error('Error creating booking:', error)
        return NextResponse.json({ error: 'Failed to create booking' }, { status: 500 })
    }
}

// PUT /api/booking - Update booking status or details
export async function PUT(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const bookingId = searchParams.get('id')

        if (!bookingId) {
            return NextResponse.json({ error: 'Booking ID is required' }, { status: 400 })
        }

        const body = await request.json()
        const bookingRef = doc(db, 'bookings', bookingId)

        // Check if booking exists
        const bookingSnap = await getDoc(bookingRef)
        if (!bookingSnap.exists()) {
            return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
        }

        const updateData = {
            ...body,
            updatedAt: new Date().toISOString()
        }

        await updateDoc(bookingRef, updateData)

        return NextResponse.json({
            id: bookingId,
            ...updateData,
            message: 'Booking updated successfully'
        })
    } catch (error) {
        console.error('Error updating booking:', error)
        return NextResponse.json({ error: 'Failed to update booking' }, { status: 500 })
    }
}

// PATCH /api/booking - Update booking status specifically
export async function PATCH(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const bookingId = searchParams.get('id')
        const action = searchParams.get('action')

        if (!bookingId) {
            return NextResponse.json({ error: 'Booking ID is required' }, { status: 400 })
        }

        const body = await request.json()
        const bookingRef = doc(db, 'bookings', bookingId)

        // Check if booking exists
        const bookingSnap = await getDoc(bookingRef)
        if (!bookingSnap.exists()) {
            return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
        }

        let updateData = {}

        switch (action) {
            case 'confirm':
                updateData = {
                    status: 'confirmed',
                    paymentStatus: 'completed',
                    confirmedAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
                break

            case 'cancel':
                updateData = {
                    status: 'cancelled',
                    cancelledAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
                break

            case 'complete':
                updateData = {
                    status: 'completed',
                    completedAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
                break

            case 'payment':
                updateData = {
                    paymentStatus: body.paymentStatus || 'completed',
                    transactionId: body.transactionId,
                    paidAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
                break

            default:
                updateData = {
                    ...body,
                    updatedAt: new Date().toISOString()
                }
        }

        await updateDoc(bookingRef, updateData)

        // Get updated booking
        const updatedSnap = await getDoc(bookingRef)

        return NextResponse.json({
            id: bookingId,
            ...updatedSnap.data(),
            message: `Booking ${action || 'updated'} successfully`
        })
    } catch (error) {
        console.error('Error updating booking:', error)
        return NextResponse.json({ error: 'Failed to update booking' }, { status: 500 })
    }
}

// DELETE /api/booking - Delete a booking (admin only)
export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const bookingId = searchParams.get('id')

        if (!bookingId) {
            return NextResponse.json({ error: 'Booking ID is required' }, { status: 400 })
        }

        const bookingRef = doc(db, 'bookings', bookingId)

        // Check if booking exists
        const bookingSnap = await getDoc(bookingRef)
        if (!bookingSnap.exists()) {
            return NextResponse.json({ error: 'Booking not found' }, { status: 404 })
        }

        await deleteDoc(bookingRef)

        return NextResponse.json({ message: 'Booking deleted successfully' })
    } catch (error) {
        console.error('Error deleting booking:', error)
        return NextResponse.json({ error: 'Failed to delete booking' }, { status: 500 })
    }
}