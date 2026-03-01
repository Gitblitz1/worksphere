'use client'

import { useState } from 'react'

const responses = [
    { keywords: ['hello', 'hi', 'hey'], response: 'Hello! How can I help you with WorkSphere today?' },
    { keywords: ['job', 'work'], response: 'You can find jobs in the Jobs section. Use filters to find work matching your skills.' },
    { keywords: ['service', 'book'], response: 'Browse Services, select a category, choose a provider, and click "Book Now".' },
    { keywords: ['payment', 'pay'], response: 'Payments are processed securely after service completion. We use a mock payment system for testing.' },
    { keywords: ['rating', 'review'], response: 'After service completion, you can rate and review the worker to help maintain quality.' },
    { keywords: ['register', 'signup', 'account'], response: 'Click "Sign Up" and choose your role: Worker, Freelancer, or Employer.' },
    { keywords: ['price', 'cost', 'rate'], response: 'Prices vary by service and provider. Check individual service pages for rates.' },
    { keywords: ['contact', 'support'], response: 'For support, please email admin@worksphere.com' },
]

export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState([
        { text: "Hi! I'm WorkSphere Assistant. How can I help you?", sender: 'bot' }
    ])
    const [input, setInput] = useState('')

    const getResponse = (message: string) => {
        const lowerMsg = message.toLowerCase()
        for (const item of responses) {
            if (item.keywords.some(keyword => lowerMsg.includes(keyword))) {
                return item.response
            }
        }
        return "I'm not sure about that. Please try asking about jobs, services, payments, or registration."
    }

    const sendMessage = () => {
        if (!input.trim()) return

        const userMessage = { text: input, sender: 'user' }
        setMessages(prev => [...prev, userMessage])

        const botResponse = getResponse(input)
        setTimeout(() => {
            setMessages(prev => [...prev, { text: botResponse, sender: 'bot' }])
        }, 500)

        setInput('')
    }

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-4 right-4 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 z-50"
            >
                {isOpen ? '✕' : '💬'}
            </button>

            {isOpen && (
                <div className="fixed bottom-20 right-4 w-80 bg-white rounded-lg shadow-xl flex flex-col z-50">
                    <div className="bg-blue-600 text-white p-4 rounded-t-lg">
                        <h3 className="font-semibold">WorkSphere Assistant</h3>
                    </div>

                    <div className="h-96 overflow-y-auto p-4 space-y-4">
                        {messages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-3 rounded-lg ${msg.sender === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-800'
                                    }`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="p-4 border-t flex">
                        <input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                            placeholder="Type your message..."
                            className="flex-1 px-3 py-2 border rounded-l-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                        <button
                            onClick={sendMessage}
                            className="bg-blue-600 text-white px-4 py-2 rounded-r-md hover:bg-blue-700"
                        >
                            Send
                        </button>
                    </div>
                </div>
            )}
        </>
    )
}