import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Loader2, Plus, Sparkles } from 'lucide-react';
import { chatWithDietitian } from '../services/aiService';
import { addMeal } from '../services/healthService';

export default function Chatbot() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'ai', text: 'Hi! I am Revline, your AI Dietitian. How can I help you with your meals or fitness today?' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage = { role: 'user', text: input };
        const newHistory = [...messages, userMessage];
        setMessages(newHistory);
        setInput('');
        setIsLoading(true);

        try {
            const aiResponse = await chatWithDietitian(newHistory);
            setMessages((prev) => [
                ...prev,
                { role: 'ai', text: aiResponse.reply, suggestedMeals: aiResponse.suggestedMeals }
            ]);
        } catch (error) {
            setMessages((prev) => [
                ...prev,
                { role: 'ai', text: 'Sorry, I encountered an error. Please check your API key and try again.' }
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogMeal = (meal) => {
        addMeal(meal);
        // Dispatch an event or trigger a refresh in Nutrition if they are on that page
        window.dispatchEvent(new Event('nutrition-updated'));
        
        // Show confirmation inside chat
        setMessages(prev => [
            ...prev,
            { role: 'ai', text: `✅ Successfully logged **${meal.name}** for ${meal.mealType}!` }
        ]);
    };

    return (
        <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999 }}>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 20, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 20, scale: 0.95 }}
                        style={{
                            width: 360,
                            height: 500,
                            background: '#0a1424',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: 16,
                            marginBottom: 16,
                            display: 'flex',
                            flexDirection: 'column',
                            boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                            overflow: 'hidden'
                        }}
                    >
                        {/* Header */}
                        <div style={{ padding: '16px 20px', background: 'rgba(56, 189, 248, 0.1)', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <div style={{ background: 'var(--cyan)', padding: 6, borderRadius: '50%' }}>
                                    <Sparkles size={16} color="#fff" />
                                </div>
                                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>AI Dietitian</h3>
                            </div>
                            <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                                <X size={20} />
                            </button>
                        </div>

                        {/* Messages */}
                        <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {messages.map((msg, index) => (
                                <div key={index} style={{
                                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                    maxWidth: '85%'
                                }}>
                                    <div style={{
                                        background: msg.role === 'user' ? 'var(--cyan)' : 'rgba(255,255,255,0.05)',
                                        color: msg.role === 'user' ? '#fff' : 'var(--text-primary)',
                                        padding: '10px 14px',
                                        borderRadius: 16,
                                        borderBottomRightRadius: msg.role === 'user' ? 4 : 16,
                                        borderBottomLeftRadius: msg.role === 'ai' ? 4 : 16,
                                        fontSize: '0.9rem',
                                        lineHeight: 1.5,
                                        wordBreak: 'break-word',
                                        whiteSpace: 'pre-wrap'
                                    }}>
                                        {msg.text.replace(/\*\*/g, '')}
                                    </div>

                                    {/* Meal Suggestions */}
                                    {msg.suggestedMeals && msg.suggestedMeals.length > 0 && (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
                                            {msg.suggestedMeals.map((meal, i) => (
                                                <div key={i} style={{
                                                    background: 'rgba(56, 189, 248, 0.05)',
                                                    border: '1px solid rgba(56, 189, 248, 0.2)',
                                                    borderRadius: 12,
                                                    padding: 12
                                                }}>
                                                    <p style={{ fontSize: '0.75rem', color: 'var(--cyan)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 4 }}>{meal.mealType}</p>
                                                    <p style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: 8 }}>{meal.name}</p>
                                                    
                                                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                                                        <span className="badge badge-amber">{meal.calories} kcal</span>
                                                        <span className="badge" style={{ background: 'rgba(255,255,255,0.1)' }}>P: {meal.protein}g</span>
                                                    </div>

                                                    <button onClick={() => handleLogMeal(meal)} className="btn-primary" style={{ width: '100%', padding: '6px', fontSize: '0.8rem', display: 'flex', justifyContent: 'center', gap: 6 }}>
                                                        <Plus size={14} /> Log Meal
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                            {isLoading && (
                                <div style={{ alignSelf: 'flex-start', background: 'rgba(255,255,255,0.05)', padding: '10px 14px', borderRadius: 16, borderBottomLeftRadius: 4 }}>
                                    <Loader2 size={16} style={{ animation: 'spin 1s linear infinite', color: 'var(--cyan)' }} />
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div style={{ padding: 16, borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', gap: 10, background: 'rgba(255,255,255,0.02)' }}>
                            <input
                                type="text"
                                placeholder="Ask for a meal..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                style={{
                                    flex: 1, padding: '10px 14px', background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: 20, color: 'white', fontSize: '0.9rem', outline: 'none'
                                }}
                            />
                            <button
                                onClick={handleSend}
                                disabled={!input.trim() || isLoading}
                                style={{
                                    background: input.trim() && !isLoading ? 'var(--cyan)' : 'rgba(255,255,255,0.1)',
                                    color: 'white', border: 'none', borderRadius: '50%', width: 40, height: 40,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: input.trim() && !isLoading ? 'pointer' : 'not-allowed',
                                    transition: 'all 0.2s'
                                }}
                            >
                                <Send size={16} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Toggle Button */}
            {!isOpen && (
                <motion.button
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsOpen(true)}
                    style={{
                        width: 60,
                        height: 60,
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--cyan), var(--blue))',
                        color: 'white',
                        border: 'none',
                        boxShadow: '0 8px 24px rgba(56, 189, 248, 0.4)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    <MessageSquare size={28} />
                </motion.button>
            )}
        </div>
    );
}
