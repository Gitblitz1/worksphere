interface PaymentDetails {
    bookingId: string
    amount: number
    cardNumber: string
    cardHolderName: string
    expiryMonth: string
    expiryYear: string
    cvv: string
    userId?: string
    userEmail?: string
}

interface PaymentResult {
    success: boolean
    transactionId?: string
    message: string
    timestamp?: string
    amount?: number
    status?: 'completed' | 'pending' | 'failed'
}

interface Transaction {
    id: string
    bookingId: string
    userId?: string
    userEmail?: string
    amount: number
    status: 'completed' | 'pending' | 'failed'
    paymentMethod: string
    cardLastFour: string
    timestamp: string
    errorMessage?: string
}

// Mock transaction storage (in production, this would be in database)
let transactions: Transaction[] = []

// Mock payment processor
export const mockPaymentProcessor = async (details: PaymentDetails): Promise<PaymentResult> => {
    // Simulate network delay (1-3 seconds)
    const delay = Math.random() * 2000 + 1000
    await new Promise(resolve => setTimeout(resolve, delay))

    // Basic validation
    const errors: string[] = []

    // Card number validation (simple Luhn algorithm check)
    const cardNumber = details.cardNumber.replace(/\s/g, '')
    if (!cardNumber || cardNumber.length < 16) {
        errors.push('Invalid card number. Please enter a valid 16-digit card number.')
    } else {
        // Simple Luhn algorithm check
        let sum = 0
        let alternate = false
        for (let i = cardNumber.length - 1; i >= 0; i--) {
            let digit = parseInt(cardNumber.charAt(i))
            if (alternate) {
                digit *= 2
                if (digit > 9) digit -= 9
            }
            sum += digit
            alternate = !alternate
        }
        if (sum % 10 !== 0) {
            errors.push('Invalid card number. Please check and try again.')
        }
    }

    // Card holder name validation
    if (!details.cardHolderName || details.cardHolderName.trim().length < 3) {
        errors.push('Card holder name is required and must be at least 3 characters.')
    }

    // Expiry date validation
    if (!details.expiryMonth || !details.expiryYear) {
        errors.push('Expiry date is required.')
    } else {
        const currentDate = new Date()
        const currentYear = currentDate.getFullYear()
        const currentMonth = currentDate.getMonth() + 1

        const expYear = parseInt(details.expiryYear)
        const expMonth = parseInt(details.expiryMonth)

        if (expYear < currentYear || (expYear === currentYear && expMonth < currentMonth)) {
            errors.push('Card has expired. Please use a valid card.')
        }

        if (expMonth < 1 || expMonth > 12) {
            errors.push('Invalid expiry month.')
        }
    }

    // CVV validation
    if (!details.cvv || details.cvv.length < 3 || !/^\d+$/.test(details.cvv)) {
        errors.push('CVV must be a 3-digit number.')
    }

    // Amount validation
    if (!details.amount || details.amount <= 0) {
        errors.push('Invalid payment amount.')
    }

    // Random failure simulation (10% chance for testing)
    const shouldFail = Math.random() < 0.1

    if (errors.length > 0 || shouldFail) {
        const errorMessage = shouldFail
            ? 'Payment gateway temporarily unavailable. Please try again.'
            : errors.join(' ')

        // Record failed transaction
        const failedTransaction: Transaction = {
            id: 'TXN_' + Date.now().toString() + Math.random().toString(36).substr(2, 9).toUpperCase(),
            bookingId: details.bookingId,
            userId: details.userId,
            userEmail: details.userEmail,
            amount: details.amount,
            status: 'failed',
            paymentMethod: 'Card',
            cardLastFour: cardNumber.slice(-4),
            timestamp: new Date().toISOString(),
            errorMessage: errorMessage
        }
        transactions.push(failedTransaction)

        return {
            success: false,
            message: errorMessage,
            timestamp: new Date().toISOString()
        }
    }

    // Mock successful payment
    const transactionId = 'TXN_' + Date.now().toString() + Math.random().toString(36).substr(2, 9).toUpperCase()

    // Record successful transaction
    const successfulTransaction: Transaction = {
        id: transactionId,
        bookingId: details.bookingId,
        userId: details.userId,
        userEmail: details.userEmail,
        amount: details.amount,
        status: 'completed',
        paymentMethod: 'Card',
        cardLastFour: cardNumber.slice(-4),
        timestamp: new Date().toISOString()
    }
    transactions.push(successfulTransaction)

    return {
        success: true,
        transactionId: transactionId,
        message: 'Payment processed successfully!',
        timestamp: new Date().toISOString(),
        amount: details.amount,
        status: 'completed'
    }
}

// Process payment with validation and storage
export const processPayment = async (paymentData: PaymentDetails): Promise<PaymentResult> => {
    try {
        // Additional validation
        if (!paymentData.bookingId) {
            return {
                success: false,
                message: 'Booking ID is required'
            }
        }

        const result = await mockPaymentProcessor(paymentData)

        // Store in localStorage for demo persistence
        if (typeof window !== 'undefined') {
            try {
                const storedTransactions = localStorage.getItem('payments')
                const existingTransactions = storedTransactions ? JSON.parse(storedTransactions) : []
                existingTransactions.push({
                    ...paymentData,
                    transactionId: result.transactionId,
                    timestamp: result.timestamp,
                    status: result.success ? 'completed' : 'failed',
                    cardNumber: paymentData.cardNumber.replace(/\s/g, '').slice(-4) // Store only last 4 digits
                })
                localStorage.setItem('payments', JSON.stringify(existingTransactions))
            } catch (e) {
                console.error('Error storing payment in localStorage:', e)
            }
        }

        return result
    } catch (error) {
        console.error('Payment processing error:', error)
        return {
            success: false,
            message: 'Payment processing failed. Please try again.'
        }
    }
}

// Validate payment details without processing
export const validatePaymentDetails = (details: Partial<PaymentDetails>): string[] => {
    const errors: string[] = []

    if (!details.cardNumber) {
        errors.push('Card number is required')
    } else {
        const cardNumber = details.cardNumber.replace(/\s/g, '')
        if (cardNumber.length < 16) {
            errors.push('Card number must be 16 digits')
        }
        if (!/^\d+$/.test(cardNumber)) {
            errors.push('Card number must contain only digits')
        }
    }

    if (!details.cardHolderName || details.cardHolderName.trim().length < 3) {
        errors.push('Card holder name is required')
    }

    if (!details.expiryMonth || !details.expiryYear) {
        errors.push('Expiry date is required')
    }

    if (!details.cvv) {
        errors.push('CVV is required')
    } else if (!/^\d{3}$/.test(details.cvv)) {
        errors.push('CVV must be a 3-digit number')
    }

    if (!details.amount || details.amount <= 0) {
        errors.push('Valid amount is required')
    }

    return errors
}

// Get transaction by ID
export const getTransactionById = (transactionId: string): Transaction | undefined => {
    return transactions.find(t => t.id === transactionId)
}

// Get all transactions for a user
export const getUserTransactions = (userId: string): Transaction[] => {
    return transactions.filter(t => t.userId === userId)
}

// Get all transactions for a booking
export const getBookingTransactions = (bookingId: string): Transaction[] => {
    return transactions.filter(t => t.bookingId === bookingId)
}

// Mock refund processing
export const processRefund = async (transactionId: string, amount?: number): Promise<PaymentResult> => {
    // Simulate delay
    await new Promise(resolve => setTimeout(resolve, 1500))

    const transaction = getTransactionById(transactionId)

    if (!transaction) {
        return {
            success: false,
            message: 'Transaction not found'
        }
    }

    if (transaction.status !== 'completed') {
        return {
            success: false,
            message: 'Only completed transactions can be refunded'
        }
    }

    const refundAmount = amount || transaction.amount

    if (refundAmount > transaction.amount) {
        return {
            success: false,
            message: 'Refund amount cannot exceed original transaction amount'
        }
    }

    const refundId = 'REF_' + Date.now().toString() + Math.random().toString(36).substr(2, 9).toUpperCase()

    return {
        success: true,
        transactionId: refundId,
        message: `Refund of ₹${refundAmount} processed successfully`,
        timestamp: new Date().toISOString(),
        amount: refundAmount,
        status: 'completed'
    }
}

// Get payment statistics
export const getPaymentStats = () => {
    const completed = transactions.filter(t => t.status === 'completed')
    const failed = transactions.filter(t => t.status === 'failed')
    const pending = transactions.filter(t => t.status === 'pending')

    const totalAmount = completed.reduce((sum, t) => sum + t.amount, 0)
    const failedAmount = failed.reduce((sum, t) => sum + t.amount, 0)

    return {
        totalTransactions: transactions.length,
        completedTransactions: completed.length,
        failedTransactions: failed.length,
        pendingTransactions: pending.length,
        totalAmount: totalAmount,
        failedAmount: failedAmount,
        successRate: transactions.length > 0
            ? (completed.length / transactions.length * 100).toFixed(1)
            : 0
    }
}

// Clear transaction history (for testing)
export const clearTransactions = () => {
    transactions = []
    if (typeof window !== 'undefined') {
        localStorage.removeItem('payments')
    }
}

// Mock payment methods
export const paymentMethods = [
    {
        id: 'card',
        name: 'Credit/Debit Card',
        icon: '💳',
        processingTime: 'Instant',
        fee: '0%'
    },
    {
        id: 'upi',
        name: 'UPI',
        icon: '📱',
        processingTime: 'Instant',
        fee: '0%'
    },
    {
        id: 'netbanking',
        name: 'Net Banking',
        icon: '🏦',
        processingTime: '2-3 minutes',
        fee: '0%'
    }
]

// Format payment amount
export const formatPaymentAmount = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount)
}