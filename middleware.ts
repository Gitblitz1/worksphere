import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
    const session = request.cookies.get('session')
    const path = request.nextUrl.pathname

    const isAuthPage = path.startsWith('/login') || path.startsWith('/signup')
    const isDashboardPage = path.startsWith('/worker') ||
        path.startsWith('/freelancer') ||
        path.startsWith('/employer') ||
        path.startsWith('/admin')

    if (!session && isDashboardPage) {
        return NextResponse.redirect(new URL('/login', request.url))
    }

    if (session && isAuthPage) {
        return NextResponse.redirect(new URL('/', request.url))
    }

    return NextResponse.next()
}

export const config = {
    matcher: ['/login/:path*', '/signup/:path*', '/worker/:path*', '/freelancer/:path*', '/employer/:path*', '/admin/:path*']
}