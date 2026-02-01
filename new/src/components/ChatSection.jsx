import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, Sparkles } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Quick action suggestions
const QUICK_ACTIONS = [
    "What's the current AQI?",
    "Should I wear a mask?",
    "What are the health risks?",
    "How can I improve indoor air?"
];

const ChatSection = () => {
    const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
    const [messages, setMessages] = useState([
        { 
            id: 1, 
            text: "Hi! I'm your BreatheSmart AI assistant. I can help you with air quality, health risks, masks, and more! What would you like to know?", 
            sender: 'bot',
            timestamp: new Date()
        }
    ]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showQuickActions, setShowQuickActions] = useState(true);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        // Only scroll to bottom when there are new messages (not on initial mount)
        if (messages.length > 1) {
            scrollToBottom();
        }
    }, [messages]);

    const handleSend = async (messageText = null) => {
        const textToSend = messageText || inputText.trim();
        if (!textToSend) return;

        const userMsg = { 
            id: Date.now(), 
            text: textToSend, 
            sender: 'user',
            timestamp: new Date()
        };
        setMessages(prev => [...prev, userMsg]);
        setInputText('');
        setShowQuickActions(false);
        setIsLoading(true);

        try {
            const response = await axios.post(`${API_URL}/chat`, { 
                message: textToSend,
                sessionId: sessionId
            });
            const botMsg = { 
                id: Date.now() + 1, 
                text: response.data.reply, 
                sender: 'bot',
                timestamp: new Date(response.data.timestamp || Date.now())
            };
            setMessages(prev => [...prev, botMsg]);
        } catch (error) {
            console.error('Chat error:', error);
            const errorMsg = { 
                id: Date.now() + 1, 
                text: error.response?.data?.reply || "Sorry, I'm having trouble connecting right now. Please check if the backend server is running.", 
                sender: 'bot',
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsLoading(false);
        }
    };

    const formatTime = (date) => {
        if (!date) return '';
        const d = new Date(date);
        return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') handleSend();
    };

    return (
        <section id="chatbot-section" className="py-12 md:py-24 max-w-4xl mx-auto w-full px-4">
            <div className="bg-white/5 dark:bg-zinc-900/50 backdrop-blur-xl border border-white/10 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-2xl">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-700 backdrop-blur-md p-6 flex items-center gap-4 text-white border-b border-white/10">
                    <div className="p-3 bg-white/20 rounded-full">
                        <Bot className="w-8 h-8" />
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-2">
                            <h2 className="text-2xl font-bold">AI Health Assistant</h2>
                            <Sparkles className="w-5 h-5 text-yellow-300" />
                        </div>
                        <p className="text-blue-100 text-sm">Ask me anything about air quality & protection</p>
                    </div>
                </div>

                {/* Messages Area */}
                <div className="h-[500px] overflow-y-auto p-6 space-y-6 bg-zinc-50/50 dark:bg-zinc-950/50 scrollbar-thin scrollbar-thumb-zinc-300 dark:scrollbar-thumb-zinc-700">
                    {showQuickActions && messages.length === 1 && (
                        <div className="space-y-2">
                            <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-3">Quick actions:</p>
                            <div className="flex flex-wrap gap-2">
                                {QUICK_ACTIONS.map((action, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => handleSend(action)}
                                        className="px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors border border-blue-200 dark:border-blue-800"
                                    >
                                        {action}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                        >
                            <div
                                className={`max-w-[80%] p-4 rounded-2xl text-base leading-relaxed shadow-sm whitespace-pre-wrap ${
                                    msg.sender === 'user'
                                        ? 'bg-blue-600 text-white rounded-br-none'
                                        : 'bg-white dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 rounded-bl-none'
                                }`}
                            >
                                {msg.text}
                            </div>
                            {msg.timestamp && (
                                <span className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 px-2">
                                    {formatTime(msg.timestamp)}
                                </span>
                            )}
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex justify-start">
                            <div className="bg-white dark:bg-zinc-800 p-4 rounded-2xl rounded-bl-none shadow-sm border border-zinc-200 dark:border-zinc-700">
                                <div className="flex gap-2">
                                    <span className="w-2.5 h-2.5 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                                    <span className="w-2.5 h-2.5 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                                    <span className="w-2.5 h-2.5 bg-zinc-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="p-4 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800">
                    <div className="flex gap-3">
                        <input
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Type your question..."
                            autoFocus={false}
                            className="flex-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white px-5 py-4 rounded-xl border border-zinc-200 dark:border-zinc-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all placeholder:text-zinc-500"
                        />
                        <button
                            onClick={handleSend}
                            disabled={isLoading || !inputText.trim()}
                            className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white p-4 rounded-xl transition-all transform hover:scale-105 active:scale-95 shadow-lg"
                        >
                            <Send className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ChatSection;
