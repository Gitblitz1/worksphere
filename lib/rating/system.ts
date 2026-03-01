import { collection, query, where, getDocs, addDoc, updateDoc, doc } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'

interface Rating {
    providerId: string
    bookingId: string
    userId: string
    userName: string
    rating: number
    review: string
    createdAt: string
}

export const submitRating = async (ratingData: Rating) => {
    try {
        // Add rating to database
        const ratingsRef = collection(db, 'ratings')
        const docRef = await addDoc(ratingsRef, ratingData)

        // Update provider's average rating
        await updateProviderRating(ratingData.providerId)

        return { success: true, id: docRef.id }
    } catch (error) {
        console.error('Error submitting rating:', error)
        throw error
    }
}

export const updateProviderRating = async (providerId: string) => {
    try {
        // Get all ratings for this provider
        const ratingsRef = collection(db, 'ratings')
        const q = query(ratingsRef, where('providerId', '==', providerId))
        const snapshot = await getDocs(q)

        if (snapshot.empty) return

        const ratings = snapshot.docs.map(doc => doc.data().rating)
        const averageRating = ratings.reduce((a, b) => a + b, 0) / ratings.length

        // Update user's average rating
        const userRef = doc(db, 'users', providerId)
        await updateDoc(userRef, {
            rating: parseFloat(averageRating.toFixed(1))
        })

        return averageRating
    } catch (error) {
        console.error('Error updating provider rating:', error)
        throw error
    }
}

export const getProviderRating = async (providerId: string) => {
    try {
        const ratingsRef = collection(db, 'ratings')
        const q = query(ratingsRef, where('providerId', '==', providerId))
        const snapshot = await getDocs(q)

        if (snapshot.empty) {
            return { average: 0, count: 0, ratings: [] }
        }

        const ratings = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }))

        const average = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length

        return {
            average: parseFloat(average.toFixed(1)),
            count: ratings.length,
            ratings: ratings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        }
    } catch (error) {
        console.error('Error getting provider rating:', error)
        return { average: 0, count: 0, ratings: [] }
    }
}

export const getUserRatingForBooking = async (userId: string, bookingId: string) => {
    try {
        const ratingsRef = collection(db, 'ratings')
        const q = query(ratingsRef, where('userId', '==', userId), where('bookingId', '==', bookingId))
        const snapshot = await getDocs(q)

        if (snapshot.empty) {
            return null
        }

        return {
            id: snapshot.docs[0].id,
            ...snapshot.docs[0].data()
        }
    } catch (error) {
        console.error('Error getting user rating:', error)
        return null
    }
}