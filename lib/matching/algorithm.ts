interface PaymentDetails {
    bookingId: string
    amount: number
    cardNumber: string
    cardHolderName: string
    expiryMonth: string
    expiryYear: string
    cvv: string
}

interface PaymentResult {
    success: boolean
    transactionId?: string
    message: string
    timestamp?: string
}

export const mockPaymentProcessor = async (details: PaymentDetails): Promise<PaymentResult> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 2000))

    // Basic validation
    if (!details.cardNumber || details.cardNumber.replace(/\s/g, '').length < 16) {
        return {
            success: false,
            message: 'Invalid card number. Please enter a valid 16-digit card number.'
        }
    }

    if (!details.expiryMonth || !details.expiryYear) {
        return {
            success: false,
            message: 'Invalid expiry date.'
        }
    }

    // Check if card is expired
    const currentDate = new Date()
    const currentYear = currentDate.getFullYear()
    const currentMonth = currentDate.getMonth() + 1

    const expYear = parseInt(details.expiryYear)
    const expMonth = parseInt(details.expiryMonth)

    if (expYear < currentYear || (expYear === currentYear && expMonth < currentMonth)) {
        return {
            success: false,
            message: 'Card has expired. Please use a valid card.'
        }
    }

    if (!details.cvv || details.cvv.length < 3) {
        return {
            success: false,
            message: 'Invalid CVV. Please enter a valid 3-digit CVV.'
        }
    }

    // Mock successful payment
    const transactionId = 'TXN' + Date.now().toString() + Math.random().toString(36).substr(2, 9).toUpperCase()

    return {
        success: true,
        transactionId: transactionId,
        message: 'Payment processed successfully!',
        timestamp: new Date().toISOString()
    }
}

export const processPayment = async (paymentData: any) => {
    try {
        const result = await mockPaymentProcessor(paymentData)

        if (result.success) {
            // Store payment in localStorage for demo
            const payments = JSON.parse(localStorage.getItem('payments') || '[]')
            payments.push({
                ...paymentData,
                transactionId: result.transactionId,
                timestamp: result.timestamp,
                status: 'completed'
            })
            localStorage.setItem('payments', JSON.stringify(payments))
        }

        return result
    } catch (error) {
        return {
            success: false,
            message: 'Payment processing failed. Please try again.'
        }
    }
}

export const validatePaymentDetails = (details: Partial<PaymentDetails>): string[] => {
    const errors: string[] = []

    if (!details.cardNumber || details.cardNumber.replace(/\s/g, '').length < 16) {
        errors.push('Card number is required and must be 16 digits')
    }

    if (!details.cardHolderName || details.cardHolderName.trim().length < 3) {
        errors.push('Card holder name is required')
    }

    if (!details.expiryMonth || !details.expiryYear) {
        errors.push('Expiry date is required')
    }

    if (!details.cvv || details.cvv.length < 3) {
        errors.push('CVV is required and must be 3 digits')
    }

    return errors
}