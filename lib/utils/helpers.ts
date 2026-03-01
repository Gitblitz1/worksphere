// Format currency in Indian Rupees
export const formatIndianRupee = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount)
}

// Format date in Indian format
export const formatIndianDate = (date: string | Date): string => {
    const d = new Date(date)
    return d.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    })
}

// Format time
export const formatTime = (date: string | Date): string => {
    const d = new Date(date)
    return d.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit'
    })
}

// Truncate text
export const truncateText = (text: string, maxLength: number): string => {
    if (text.length <= maxLength) return text
    return text.substr(0, maxLength) + '...'
}

// Generate random ID
export const generateId = (): string => {
    return Math.random().toString(36).substr(2, 9)
}

// Validate email
export const validateEmail = (email: string): boolean => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return re.test(email)
}

// Validate Indian phone number
export const validateIndianPhone = (phone: string): boolean => {
    const re = /^[6-9]\d{9}$/
    return re.test(phone.replace(/\s+/g, ''))
}

// Format phone number
export const formatIndianPhone = (phone: string): string => {
    const cleaned = phone.replace(/\D/g, '')
    const match = cleaned.match(/^(\d{5})(\d{5})$/)
    if (match) {
        return `${match[1]} ${match[2]}`
    }
    return phone
}

// Calculate average rating
export const calculateAverageRating = (ratings: number[]): number => {
    if (ratings.length === 0) return 0
    const sum = ratings.reduce((a, b) => a + b, 0)
    return parseFloat((sum / ratings.length).toFixed(1))
}

// Get rating stars
export const getRatingStars = (rating: number): string => {
    const fullStars = Math.floor(rating)
    const halfStar = rating % 1 >= 0.5
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0)

    return '★'.repeat(fullStars) + (halfStar ? '½' : '') + '☆'.repeat(emptyStars)
}

// Debounce function
export const debounce = <F extends (...args: any[]) => any>(func: F, waitFor: number) => {
    let timeout: ReturnType<typeof setTimeout> | null = null

    return (...args: Parameters<F>): Promise<ReturnType<F>> => {
        if (timeout) {
            clearTimeout(timeout)
        }

        return new Promise(resolve => {
            timeout = setTimeout(() => resolve(func(...args)), waitFor)
        })
    }
}

// Group by category
export const groupByCategory = <T extends { category: string }>(items: T[]): Record<string, T[]> => {
    return items.reduce((acc, item) => {
        const category = item.category
        if (!acc[category]) {
            acc[category] = []
        }
        acc[category].push(item)
        return acc
    }, {} as Record<string, T[]>)
}

// Filter by price range
export const filterByPriceRange = <T extends { price: number }>(
    items: T[],
    minPrice?: number,
    maxPrice?: number
): T[] => {
    return items.filter(item => {
        if (minPrice && item.price < minPrice) return false
        if (maxPrice && item.price > maxPrice) return false
        return true
    })
}

// Sort by rating
export const sortByRating = <T extends { rating: number }>(items: T[], ascending: boolean = false): T[] => {
    return [...items].sort((a, b) => ascending ? a.rating - b.rating : b.rating - a.rating)
}

// Get location from coordinates (mock)
export const getLocationFromCoords = async (lat: number, lng: number): Promise<string> => {
    // Mock function - in production, use Google Maps API
    const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Pune', 'Hyderabad']
    return cities[Math.floor(Math.random() * cities.length)]
}