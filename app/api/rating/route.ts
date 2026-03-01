import { NextResponse } from 'next/server'
import { collection, getDocs, addDoc, query, where, orderBy, doc, getDoc, updateDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'

// GET /api/rating - Get all ratings or filter by provider/user
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const providerId = searchParams.get('providerId')
        const userId = searchParams.get('userId')
        const bookingId = searchParams.get('bookingId')
        const ratingId = searchParams.get('id')

        // If ratingId is provided, get single rating
        if (ratingId) {
            const ratingRef = doc(db, 'ratings', ratingId)
            const ratingSnap = await getDoc(ratingRef)

            if (!ratingSnap.exists()) {
                return NextResponse.json({ error: 'Rating not found' }, { status: 404 })
            }

            return NextResponse.json({ id: ratingSnap.id, ...ratingSnap.data() })
        }

        // Build query
        let ratingsQuery = collection(db, 'ratings')
        let constraints = []

        if (providerId) {
            constraints.push(where('providerId', '==', providerId))
        }

        if (userId) {
            constraints.push(where('userId', '==', userId))
        }

        if (bookingId) {
            constraints.push(where('bookingId', '==', bookingId))
        }

        constraints.push(orderBy('createdAt', 'desc'))

        const q = query(ratingsQuery, ...constraints)
        const snapshot = await getDocs(q)

        const ratings = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }))

        // Calculate average rating if providerId is provided
        if (providerId && ratings.length > 0) {
            const average = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
            return NextResponse.json({
                ratings,
                average: parseFloat(average.toFixed(1)),
                total: ratings.length
            })
        }

        return NextResponse.json(ratings)
    } catch (error) {
        console.error('Error fetching ratings:', error)
        return NextResponse.json({ error: 'Failed to fetch ratings' }, { status: 500 })
    }
}

// POST /api/rating - Create a new rating
export async function POST(request: Request) {
    try {
        const body = await request.json()

        // Validate required fields
        const requiredFields = ['providerId', 'bookingId', 'userId', 'userName', 'rating']
        for (const field of requiredFields) {
            if (!body[field]) {
                return NextResponse.json({ error: `Missing required field: ${field}` }, { status: 400 })
            }
        }

        // Validate rating range
        if (body.rating < 1 || body.rating > 5) {
            return NextResponse.json({ error: 'Rating must be between 1 and 5' }, { status: 400 })
        }

        // Check if rating already exists for this booking
        const ratingsRef = collection(db, 'ratings')
        const q = query(ratingsRef, where('bookingId', '==', body.bookingId))
        const existingSnap = await getDocs(q)

        if (!existingSnap.empty) {
            return NextResponse.json({ error: 'Rating already exists for this booking' }, { status: 409 })
        }

        const ratingData = {
            ...body,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }

        const docRef = await addDoc(ratingsRef, ratingData)

        // Update provider's average rating
        await updateProviderAverageRating(body.providerId)

        return NextResponse.json({
            id: docRef.id,
            ...ratingData,
            message: 'Rating submitted successfully'
        }, { status: 201 })
    } catch (error) {
        console.error('Error creating rating:', error)
        return NextResponse.json({ error: 'Failed to submit rating' }, { status: 500 })
    }
}

// Helper function to update provider's average rating
async function updateProviderAverageRating(providerId: string) {
    try {
        const ratingsRef = collection(db, 'ratings')
        const q = query(ratingsRef, where('providerId', '==', providerId))
        const snapshot = await getDocs(q)

        if (snapshot.empty) return

        const ratings = snapshot.docs.map(doc => doc.data().rating)
        const average = ratings.reduce((sum, r) => sum + r, 0) / ratings.length

        const userRef = doc(db, 'users', providerId)
        await updateDoc(userRef, {
            rating: parseFloat(average.toFixed(1))
        })
    } catch (error) {
        console.error('Error updating provider rating:', error)
    }
}

// PUT /api/rating - Update a rating
export async function PUT(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const ratingId = searchParams.get('id')

        if (!ratingId) {
            return NextResponse.json({ error: 'Rating ID is required' }, { status: 400 })
        }

        const body = await request.json()
        const ratingRef = doc(db, 'ratings', ratingId)

        // Check if rating exists
        const ratingSnap = await getDoc(ratingRef)
        if (!ratingSnap.exists()) {
            return NextResponse.json({ error: 'Rating not found' }, { status: 404 })
        }

        // Validate rating range
        if (body.rating && (body.rating < 1 || body.rating > 5)) {
            return NextResponse.json({ error: 'Rating must be between 1 and 5' }, { status: 400 })
        }

        const updateData = {
            ...body,
            updatedAt: new Date().toISOString()
        }

        await updateDoc(ratingRef, updateData)

        // Update provider's average rating
        const providerId = body.providerId || ratingSnap.data().providerId
        await updateProviderAverageRating(providerId)

        return NextResponse.json({
            id: ratingId,
            ...updateData,
            message: 'Rating updated successfully'
        })
    } catch (error) {
        console.error('Error updating rating:', error)
        return NextResponse.json({ error: 'Failed to update rating' }, { status: 500 })
    }
}