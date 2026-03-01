import { NextResponse } from 'next/server'

interface ChatResponse {
    response: string
    suggestions?: string[]
    timestamp: string
}

const knowledgeBase = [
    {
        keywords: ['hello', 'hi', 'hey', 'greetings'],
        response: 'Hello! Welcome to WorkSphere. How can I assist you today?',
        suggestions: ['Find work', 'Post a job', 'Book service', 'Payment help']
    },
    {
        keywords: ['job', 'work', 'employment', 'find work', 'looking for'],
        response: 'To find work, visit our Jobs section. You can filter by category, location, and salary range. Would you like help with anything specific?',
        suggestions: ['Browse jobs', 'Create profile', 'Apply for jobs', 'Job categories']
    },
    {
        keywords: ['service', 'book', 'hire', 'provider'],
        response: 'You can book services from our skilled workers. Browse categories like Electrician, Plumber, Carpenter, etc. Each worker has ratings and reviews.',
        suggestions: ['View services', 'How to book', 'Worker ratings', 'Service categories']
    },
    {
        keywords: ['gig', 'freelance', 'freelancer', 'project'],
        response: 'Our Gig platform connects freelancers with project-based work. Categories include Web Development, Graphic Design, Content Writing, and more.',
        suggestions: ['Browse gigs', 'Post a gig', 'Freelancer tips', 'Project rates']
    },
    {
        keywords: ['payment', 'pay', 'money', 'cost', 'price', 'rate'],
        response: 'Payments are processed securely through our platform. Prices are shown in Indian Rupees (₹). Each service has its own hourly rate or fixed price.',
        suggestions: ['Payment methods', 'Service rates', 'GST charges', 'Transaction help']
    },
    {
        keywords: ['rating', 'review', 'feedback', 'rate'],
        response: 'After service completion, you can rate and review workers. This helps maintain quality and trust in our community. Ratings range from 1 to 5 stars.',
        suggestions: ['How to rate', 'View ratings', 'Rating guidelines', 'Worker feedback']
    },
    {
        keywords: ['register', 'signup', 'account', 'create account', 'join'],
        response: 'To create an account, click "Sign Up" and choose your role: Worker, Freelancer, or Employer. Fill in your details and you\'re ready to go!',
        suggestions: ['Worker signup', 'Freelancer signup', 'Employer signup', 'Login help']
    },
    {
        keywords: ['login', 'signin', 'sign in', 'log in'],
        response: 'Use your email and password to login. If you forgot your password, you can reset it on the login page.',
        suggestions: ['Forgot password', 'Create account', 'Login issues']
    },
    {
        keywords: ['dashboard', 'profile', 'account settings'],
        response: 'Your dashboard gives you access to all your activities. You can manage bookings, view earnings, update profile, and more.',
        suggestions: ['View dashboard', 'Update profile', 'My bookings', 'Earnings']
    },
    {
        keywords: ['electrician', 'plumber', 'carpenter', 'mason', 'painter', 'ac repair', 'cctv', 'shifting'],
        response: `We have skilled workers in ${extractCategory('keywords')}. You can book them directly from our Services page.`,
        suggestions: ['Book now', 'View rates', 'Check availability', 'Worker ratings']
    },
    {
        keywords: ['web developer', 'graphic designer', 'content writer', 'digital marketing', 'video editor'],
        response: `Our freelance ${extractCategory('keywords')}s are available for project-based work. Check out the Gigs section for opportunities.`,
        suggestions: ['Find freelancers', 'Post a project', 'View portfolios', 'Project rates']
    },
    {
        keywords: ['contact', 'support', 'help', 'assist'],
        response: 'For additional support, you can email us at support@worksphere.com or use this chat. We\'re here to help!',
        suggestions: ['Email support', 'FAQ', 'Call us', 'Live chat']
    }
]

function extractCategory(keywords: string[]): string {
    return keywords[0] || 'these'
}

export async function POST(request: Request) {
    try {
        const { message } = await request.json()

        if (!message || typeof message !== 'string') {
            return NextResponse.json({
                response: 'Please send a valid message.',
                timestamp: new Date().toISOString()
            })
        }

        const lowerMessage = message.toLowerCase()

        // Find matching response
        let matchedResponse = knowledgeBase.find(item =>
            item.keywords.some(keyword => lowerMessage.includes(keyword))
        )

        // Default response if no match
        if (!matchedResponse) {
            matchedResponse = {
                keywords: [],
                response: 'I\'m not sure about that. Could you please rephrase? You can ask me about jobs, services, payments, registration, or specific worker categories.',
                suggestions: ['Find jobs', 'Book services', 'Payment help', 'Contact support']
            }
        }

        // Customize response for category-specific queries
        let finalResponse = matchedResponse.response
        if (matchedResponse.keywords.includes('electrician')) {
            finalResponse = 'We have experienced electricians for all types of electrical work including repairs, installations, and maintenance. You can book them directly from our Services page.'
        } else if (matchedResponse.keywords.includes('plumber')) {
            finalResponse = 'Our plumbers are skilled in pipe repairs, fixture installation, leak detection, and bathroom fittings. Check their ratings and book online.'
        } else if (matchedResponse.keywords.includes('carpenter')) {
            finalResponse = 'Expert carpenters available for furniture making, repairs, and custom woodwork. View their portfolio and book instantly.'
        }

        return NextResponse.json({
            response: finalResponse,
            suggestions: matchedResponse.suggestions || [],
            timestamp: new Date().toISOString()
        })
    } catch (error) {
        console.error('Chatbot error:', error)
        return NextResponse.json({
            response: 'I apologize, but I\'m having trouble processing your request. Please try again or contact support.',
            timestamp: new Date().toISOString()
        }, { status: 200 }) // Return 200 even on error to prevent client-side issues
    }
}

// GET endpoint for health check
export async function GET() {
    return NextResponse.json({
        status: 'online',
        message: 'WorkSphere Chatbot API is running',
        timestamp: new Date().toISOString()
    })
}