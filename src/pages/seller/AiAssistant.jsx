import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Image as ImageIcon, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { chatWithAI } from '../../services/ai';
import { getMarketInsights } from '../../services/commodityPrice';
import { useToast } from '../../context/ToastContext';
import { TrendingUp, Newspaper, MapPin, ExternalLink } from 'lucide-react';

const AiAssistant = () => {
    const [messages, setMessages] = useState([
        {
            id: 1,
            sender: 'ai',
            text: "Hello! I'm your AI Business Assistant. I can help you with product ideas, pricing strategies, or analyzing market trends. How can I help you today?"
        }
    ]);
    const [inputText, setInputText] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [marketInsights, setMarketInsights] = useState(null);
    const [showInsights, setShowInsights] = useState(true);
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);
    const { addToast } = useToast();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        const fetchInsights = async () => {
            try {
                const data = await getMarketInsights();
                setMarketInsights(data);
            } catch (error) {
                console.error("Failed to fetch market insights", error);
            }
        };
        fetchInsights();
    }, []);

    const handleSendMessage = async (text = inputText, type = 'text') => {
        if (!text.trim()) return;

        // Add User Message
        const userMsgId = Date.now();
        setMessages(prev => [...prev, { id: userMsgId, sender: 'user', text, type }]);
        setInputText('');
        setIsThinking(true);

        try {
            // Call AI Service
            const response = await chatWithAI(text, type);

            // Add AI Response
            setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'ai', text: response }]);
        } catch (error) {
            addToast("Failed to get AI response", 'error');
            setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'ai', text: "I'm having trouble connecting right now. Please try again." }]);
        } finally {
            setIsThinking(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const handleVoiceInput = () => {
        if (!('webkitSpeechRecognition' in window)) {
            addToast("Voice input is not supported in this browser.", 'error');
            return;
        }

        setIsListening(true);
        // Mocking voice interaction provided via browser API or timeout if not strictly available in this env
        // For this demo, we'll simulate "listening" and then sending a query.
        setTimeout(() => {
            setIsListening(false);
            const mockVoiceQueries = [
                "How can I price my handmade pottery?",
                "What are the trending colors for summer sarees?",
                "Give me marketing ideas for organic honey."
            ];
            const randomQuery = mockVoiceQueries[Math.floor(Math.random() * mockVoiceQueries.length)];
            handleSendMessage(randomQuery, 'voice');
        }, 2000);
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            addToast("Image uploaded! Analyzing...", 'info');
            // In a real app, we'd upload to storage first. Here we just mock the intent.
            handleSendMessage(`[Uploaded Image: ${file.name}] Can you analyze this design?`, 'image');
        }
    };

    return (
        <div className="flex flex-col h-[calc(100vh-6rem)] bg-gray-50">
            {/* Chat Header */}
            <div className="bg-white border-b px-6 py-4 flex items-center shadow-sm">
                <div className="bg-terracotta/10 p-2 rounded-full mr-3">
                    <Sparkles className="text-terracotta" size={24} />
                </div>
                <div>
                    <h1 className="text-xl font-bold text-gray-800">Business Assistant</h1>
                    <p className="text-sm text-gray-500">Powered by AI • Always here to help</p>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Market Insights Banner */}
                {marketInsights && showInsights && (
                    <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 rounded-2xl p-4 mb-6 relative animate-in fade-in slide-in-from-top-4 duration-500">
                        <button
                            onClick={() => setShowInsights(false)}
                            className="absolute top-2 right-4 text-indigo-400 hover:text-indigo-600 font-bold"
                        >
                            ×
                        </button>
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <TrendingUp size={18} className="text-indigo-600" />
                                <h3 className="font-semibold text-indigo-900">Market Insights Today</h3>
                            </div>
                            {marketInsights.source && (
                                <span className="text-[10px] bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full font-bold">
                                    {marketInsights.source}
                                </span>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Top News */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 uppercase tracking-wider">
                                    <Newspaper size={14} />
                                    Latest News
                                </div>
                                {marketInsights.news.slice(0, 2).map(news => (
                                    <div key={news.id} className="bg-white/50 p-2 rounded-lg border border-indigo-50">
                                        <p className="text-xs font-bold text-gray-800 line-clamp-1">{news.title}</p>
                                        <p className="text-[10px] text-gray-500 mt-1">{news.source} • {news.date}</p>
                                    </div>
                                ))}
                            </div>

                            {/* Commodity Spotlight */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 uppercase tracking-wider">
                                    <Sparkles size={14} />
                                    Price Spotlight
                                </div>
                                <div className="bg-white/50 p-3 rounded-lg border border-indigo-50 flex justify-between items-center">
                                    <div>
                                        <p className="text-sm font-bold text-gray-800">{marketInsights.topGainer.name}</p>
                                        <div className="flex items-center gap-1 text-[10px] text-gray-500">
                                            <MapPin size={10} />
                                            {marketInsights.topGainer.region}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-bold text-green-600">₹{marketInsights.topGainer.price}</p>
                                        <div className="flex flex-col items-end">
                                            <p className="text-[10px] text-green-500 font-medium">↑ {marketInsights.topGainer.trend}</p>
                                            {marketInsights.topGainer.lastUpdated && (
                                                <p className="text-[8px] text-gray-400">
                                                    {new Date(marketInsights.topGainer.lastUpdated).toLocaleDateString()}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-3 pt-3 border-t border-indigo-100 flex justify-between items-center">
                            <p className="text-[10px] text-indigo-700 italic">"{marketInsights.marketSentiment}"</p>
                            <button className="text-[10px] font-bold text-indigo-600 flex items-center gap-1 hover:underline">
                                View Full Report <ExternalLink size={10} />
                            </button>
                        </div>
                    </div>
                )}

                {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`flex max-w-[80%] ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                            {/* Avatar */}
                            <div className={`flex-shrink-0 h-10 w-10 rounded-full flex items-center justify-center ml-2 mr-2 ${msg.sender === 'user' ? 'bg-indigo-100' : 'bg-terracotta/10'}`}>
                                {msg.sender === 'user' ? <User size={20} className="text-indigo-600" /> : <Bot size={20} className="text-terracotta" />}
                            </div>

                            {/* Bubble */}
                            <div className={`p-4 rounded-2xl shadow-sm ${msg.sender === 'user'
                                ? 'bg-indigo-600 text-white rounded-tr-none'
                                : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
                                }`}>
                                <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                                {msg.type === 'voice' && <span className="text-xs opacity-70 mt-2 block italic">🎤 Voice Query</span>}
                                {msg.type === 'image' && <span className="text-xs opacity-70 mt-2 block italic">🖼️ Image Analysis</span>}
                            </div>
                        </div>
                    </div>
                ))}

                {isThinking && (
                    <div className="flex justify-start">
                        <div className="flex flex-row ml-14">
                            <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm flex items-center gap-2">
                                <Loader2 className="animate-spin text-terracotta" size={16} />
                                <span className="text-sm text-gray-500">AI is thinking...</span>
                            </div>
                        </div>
                    </div>
                )}

                {isListening && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                        <div className="bg-white p-8 rounded-full animate-pulse">
                            <Mic className="text-red-500 h-12 w-12" />
                        </div>
                        <p className="absolute mt-32 text-white font-bold text-lg">Listening...</p>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="bg-white border-t p-4">
                <div className="max-w-4xl mx-auto relative flex items-center gap-2">
                    {/* Image Upload */}
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="p-3 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition"
                        title="Upload Image"
                    >
                        <ImageIcon size={22} />
                    </button>
                    <input
                        type="file"
                        ref={fileInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={handleImageUpload}
                    />

                    {/* Text Input */}
                    <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={handleKeyPress}
                        placeholder="Ask about pricing, trends, or upload a photo..."
                        className="flex-1 bg-gray-50 border-gray-200 text-gray-900 rounded-full py-3 px-6 focus:ring-2 focus:ring-terracotta focus:border-transparent outline-none transition"
                    />

                    {/* Voice Input */}
                    <button
                        onClick={handleVoiceInput}
                        className="p-3 text-gray-400 hover:text-terracotta hover:bg-orange-50 rounded-full transition"
                        title="Voice Input"
                    >
                        <Mic size={22} />
                    </button>

                    {/* Send Button */}
                    <button
                        onClick={() => handleSendMessage()}
                        disabled={!inputText.trim() || isThinking}
                        className={`p-3 rounded-full transition shadow-md ${inputText.trim() && !isThinking
                            ? 'bg-terracotta text-white hover:bg-orange-600'
                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            }`}
                    >
                        <Send size={20} />
                    </button>
                </div>
                <div className="max-w-4xl mx-auto mt-2 text-center">
                    <p className="text-xs text-gray-400">
                        Try asking: "How do I ship fragile items?" or "Suggest a caption for this saree"
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AiAssistant;
