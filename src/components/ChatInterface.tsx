import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Bot, User, Sparkles } from 'lucide-react'
import { invoke } from '@tauri-apps/api/core'
import clsx from 'clsx'

interface Message {
    id: string
    role: 'user' | 'assistant'
    text: string
    timestamp: Date
}

export function ChatInterface() {
    const [input, setInput] = useState('')
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '0',
            role: 'assistant',
            text: "Hello! I'm Hider AI. I can help optimize your connection or mask your traffic. Try saying 'I need privacy for banking'.",
            timestamp: new Date()
        }
    ])
    const [isTyping, setIsTyping] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const handleSend = async () => {
        if (!input.trim()) return

        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            text: input,
            timestamp: new Date()
        }

        setMessages(prev => [...prev, userMsg])
        setInput('')
        setIsTyping(true)

        try {
            const response = await invoke<string>('send_ai_message', { message: userMsg.text })

            const aiMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                text: response,
                timestamp: new Date()
            }
            setMessages(prev => [...prev, aiMsg])
        } catch (err) {
            console.error(err)
            const errorMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                text: "Sorry, I had trouble connecting to my neural core. Please try again.",
                timestamp: new Date()
            }
            setMessages(prev => [...prev, errorMsg])
        } finally {
            setIsTyping(false)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            handleSend()
        }
    }

    return (
        <div className="flex flex-col h-full bg-zinc-900/30 border-l border-white/5">
            {/* Header */}
            <div className="p-4 border-b border-white/5 flex items-center gap-2">
                <Sparkles size={16} className="text-purple-400" />
                <span className="text-sm font-semibold text-white">AI Assistant</span>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
                <AnimatePresence>
                    {messages.map((msg) => (
                        <motion.div
                            key={msg.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={clsx(
                                "flex gap-3 max-w-[90%]",
                                msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                            )}
                        >
                            <div className={clsx(
                                "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                                msg.role === 'user' ? "bg-blue-500/20 text-blue-400" : "bg-purple-500/20 text-purple-400"
                            )}>
                                {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                            </div>
                            <div className={clsx(
                                "p-3 rounded-2xl text-sm leading-relaxed",
                                msg.role === 'user'
                                    ? "bg-blue-500/10 text-blue-100 rounded-tr-none"
                                    : "bg-zinc-800 text-zinc-300 rounded-tl-none"
                            )}>
                                {msg.text}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {isTyping && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex gap-3 mr-auto"
                    >
                        <div className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
                            <Bot size={14} />
                        </div>
                        <div className="bg-zinc-800 p-3 rounded-2xl rounded-tl-none flex items-center gap-1">
                            <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" />
                            <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce delay-75" />
                            <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce delay-150" />
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-white/5">
                <div className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask Hider..."
                        className="w-full bg-zinc-800/50 border border-white/10 rounded-xl pl-4 pr-12 py-3 text-sm text-white focus:outline-none focus:border-purple-500/50 focus:bg-zinc-800 transition-all placeholder:text-zinc-600"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim()}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-zinc-400 hover:text-purple-400 hover:bg-purple-500/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <Send size={16} />
                    </button>
                </div>
                <div className="mt-2 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {['Bank Mode', 'Streaming JP', 'Max Privacy'].map(chip => (
                        <button
                            key={chip}
                            onClick={() => { setInput(chip); }} /* Ideally auto-send */
                            className="px-3 py-1 bg-zinc-800/50 border border-white/5 rounded-full text-xs text-zinc-500 whitespace-nowrap hover:bg-zinc-800 hover:text-zinc-300 transition-colors"
                        >
                            {chip}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    )
}
