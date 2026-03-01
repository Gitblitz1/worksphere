import { NextResponse } from 'next/server'
import { collection, getDocs, addDoc, query, where, orderBy, doc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase/config'

// GET /api/jobs - Get all jobs or filter by parameters
export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const category = searchParams.get('category')
        const status = searchParams.get('status')
        const employerId = searchParams.get('employerId')
        const jobId = searchParams.get('id')
        const location = searchParams.get('location')
        const minBudget = searchParams.get('minBudget')
        const maxBudget = searchParams.get('maxBudget')
        const type = searchParams.get('type')
        const limitCount = searchParams.get('limit')

        // If jobId is provided, get single job
        if (jobId) {
            const jobRef = doc(db, 'jobs', jobId)
            const jobSnap = await getDoc(jobRef)

            if (!jobSnap.exists()) {
                return NextResponse.json({ error: 'Job not found' }, { status: 404 })
            }

            return NextResponse.json({
                success: true,
                data: { id: jobSnap.id, ...jobSnap.data() }
            })
        }

        // Build query
        let jobsRef = collection(db, 'jobs')
        let constraints: any[] = []

        // Add filters
        if (category && category !== 'all') {
            constraints.push(where('category', '==', category))
        }

        if (status) {
            constraints.push(where('status', '==', status))
        }

        if (employerId) {
            constraints.push(where('employerId', '==', employerId))
        }

        if (location) {
            constraints.push(where('location', '==', location))
        }

        if (type) {
            constraints.push(where('type', '==', type))
        }

        // Add sorting
        constraints.push(orderBy('createdAt', 'desc'))

        // Apply limit if provided
        let q
        if (limitCount) {
            const limit = parseInt(limitCount)
            q = query(jobsRef, ...constraints, limit)
        } else {
            q = query(jobsRef, ...constraints)
        }

        const snapshot = await getDocs(q)

        let jobs = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }))

        // Apply budget filters in memory (since Firestore can't do range filters easily)
        if (minBudget || maxBudget) {
            jobs = jobs.filter(job => {
                const budget = job.budget
                if (minBudget && budget < parseInt(minBudget)) return false
                if (maxBudget && budget > parseInt(maxBudget)) return false
                return true
            })
        }

        return NextResponse.json({
            success: true,
            data: jobs,
            count: jobs.length
        })
    } catch (error) {
        console.error('Error fetching jobs:', error)
        return NextResponse.json({
            success: false,
            error: 'Failed to fetch jobs'
        }, { status: 500 })
    }
}

// POST /api/jobs - Create a new job
export async function POST(request: Request) {
    try {
        const body = await request.json()

        // Validate required fields
        const requiredFields = ['title', 'category', 'description', 'budget', 'employerId', 'employerName', 'location']
        const missingFields = requiredFields.filter(field => !body[field])

        if (missingFields.length > 0) {
            return NextResponse.json({
                success: false,
                error: `Missing required fields: ${missingFields.join(', ')}`
            }, { status: 400 })
        }

        // Validate budget
        if (isNaN(body.budget) || body.budget <= 0) {
            return NextResponse.json({
                success: false,
                error: 'Budget must be a positive number'
            }, { status: 400 })
        }

        const jobData = {
            title: body.title,
            category: body.category,
            description: body.description,
            budget: parseFloat(body.budget),
            employerId: body.employerId,
            employerName: body.employerName,
            location: body.location,
            type: body.type || 'Full Time',
            duration: body.duration || '',
            requirements: body.requirements || '',
            skills: body.skills || [],
            status: 'open',
            applications: 0,
            views: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }

        const jobsRef = collection(db, 'jobs')
        const docRef = await addDoc(jobsRef, jobData)

        return NextResponse.json({
            success: true,
            data: { id: docRef.id, ...jobData },
            message: 'Job created successfully'
        }, { status: 201 })
    } catch (error) {
        console.error('Error creating job:', error)
        return NextResponse.json({
            success: false,
            error: 'Failed to create job'
        }, { status: 500 })
    }
}

// PUT /api/jobs - Update a job
export async function PUT(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const jobId = searchParams.get('id')

        if (!jobId) {
            return NextResponse.json({
                success: false,
                error: 'Job ID is required'
            }, { status: 400 })
        }

        const body = await request.json()
        const jobRef = doc(db, 'jobs', jobId)

        // Check if job exists
        const jobSnap = await getDoc(jobRef)
        if (!jobSnap.exists()) {
            return NextResponse.json({
                success: false,
                error: 'Job not found'
            }, { status: 404 })
        }

        // Validate budget if provided
        if (body.budget && (isNaN(body.budget) || body.budget <= 0)) {
            return NextResponse.json({
                success: false,
                error: 'Budget must be a positive number'
            }, { status: 400 })
        }

        const updateData = {
            ...body,
            budget: body.budget ? parseFloat(body.budget) : jobSnap.data().budget,
            updatedAt: new Date().toISOString()
        }

        await updateDoc(jobRef, updateData)

        // Get updated job
        const updatedSnap = await getDoc(jobRef)

        return NextResponse.json({
            success: true,
            data: { id: jobId, ...updatedSnap.data() },
            message: 'Job updated successfully'
        })
    } catch (error) {
        console.error('Error updating job:', error)
        return NextResponse.json({
            success: false,
            error: 'Failed to update job'
        }, { status: 500 })
    }
}

// PATCH /api/jobs - Update job status or increment applications/views
export async function PATCH(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const jobId = searchParams.get('id')
        const action = searchParams.get('action')

        if (!jobId) {
            return NextResponse.json({
                success: false,
                error: 'Job ID is required'
            }, { status: 400 })
        }

        const jobRef = doc(db, 'jobs', jobId)

        // Check if job exists
        const jobSnap = await getDoc(jobRef)
        if (!jobSnap.exists()) {
            return NextResponse.json({
                success: false,
                error: 'Job not found'
            }, { status: 404 })
        }

        let updateData = {}
        const currentData = jobSnap.data()

        switch (action) {
            case 'apply':
                updateData = {
                    applications: (currentData.applications || 0) + 1,
                    updatedAt: new Date().toISOString()
                }
                break

            case 'view':
                updateData = {
                    views: (currentData.views || 0) + 1,
                    updatedAt: new Date().toISOString()
                }
                break

            case 'close':
                updateData = {
                    status: 'closed',
                    closedAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                }
                break

            case 'reopen':
                updateData = {
                    status: 'open',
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

            default:
                return NextResponse.json({
                    success: false,
                    error: 'Invalid action'
                }, { status: 400 })
        }

        await updateDoc(jobRef, updateData)

        // Get updated job
        const updatedSnap = await getDoc(jobRef)

        return NextResponse.json({
            success: true,
            data: { id: jobId, ...updatedSnap.data() },
            message: `Job ${action} successful`
        })
    } catch (error) {
        console.error('Error updating job:', error)
        return NextResponse.json({
            success: false,
            error: 'Failed to update job'
        }, { status: 500 })
    }
}

// DELETE /api/jobs - Delete a job
export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url)
        const jobId = searchParams.get('id')

        if (!jobId) {
            return NextResponse.json({
                success: false,
                error: 'Job ID is required'
            }, { status: 400 })
        }

        const jobRef = doc(db, 'jobs', jobId)

        // Check if job exists
        const jobSnap = await getDoc(jobRef)
        if (!jobSnap.exists()) {
            return NextResponse.json({
                success: false,
                error: 'Job not found'
            }, { status: 404 })
        }

        await deleteDoc(jobRef)

        return NextResponse.json({
            success: true,
            message: 'Job deleted successfully'
        })
    } catch (error) {
        console.error('Error deleting job:', error)
        return NextResponse.json({
            success: false,
            error: 'Failed to delete job'
        }, { status: 500 })
    }
}