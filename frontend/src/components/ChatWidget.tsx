"use client";

import { useState, useRef, useEffect } from "react";

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<{ id: string, role: 'user' | 'assistant', content: string }[]>([]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const bottomRef = useRef<HTMLDivElement>(null);

    // Scroll to bottom when messages change, but debounce to avoid excessive calls
    useEffect(() => {
        const timer = setTimeout(() => {
            bottomRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 10); // Small delay to ensure DOM has updated

        return () => clearTimeout(timer);
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = input;
        const userMessageId = Date.now().toString(); // Unique ID for the user message
        setMessages(prev => [...prev, { id: userMessageId, role: 'user', content: userMsg }]);
        setInput("");
        setIsTyping(true);

        try {
            const response = await fetch("http://127.0.0.1:8000/api/chat/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Cache-Control": "no-cache"
                },
                body: JSON.stringify({ message: userMsg }),
            });

            // Initialize empty assistant message with a unique ID
            const assistantMessageId = `assistant-${Date.now()}`;
            setMessages(prev => [...prev, { id: assistantMessageId, role: 'assistant', content: "" }]);

            const reader = response.body?.getReader();
            const decoder = new TextDecoder();

            if (!reader) throw new Error("No reader");

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value);
                const lines = chunk.split("\n\n");

                for (const line of lines) {
                    if (line.startsWith("data: ")) {
                        const dataStr = line.replace("data: ", "");
                        if (dataStr === "[DONE]") break;

                        try {
                            const data = JSON.parse(dataStr);
                            if (data.event === "token") {
                                // Update the specific assistant message using its ID
                                setMessages(prev => {
                                    return prev.map(msg => {
                                        if (msg.id === assistantMessageId && msg.role === 'assistant') {
                                            return { ...msg, content: msg.content + data.data };
                                        }
                                        return msg;
                                    });
                                });
                            } else if (data.event === "error") {
                                // Update the specific assistant message with error
                                setMessages(prev => {
                                    return prev.map(msg => {
                                        if (msg.id === assistantMessageId && msg.role === 'assistant') {
                                            return { ...msg, content: data.message };
                                        }
                                        return msg;
                                    });
                                });
                            }
                        } catch (e) {
                            // ignore json parse errors for partial chunks
                        }
                    }
                }
            }
        } catch (error) {
            console.error("Chat error:", error);
            const errorMessageId = `error-${Date.now()}`;
            setMessages(prev => [...prev, { id: errorMessageId, role: 'assistant', content: "Sorry, I'm having trouble connecting to the traffic grid." }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div style={{ position: 'fixed', bottom: '30px', right: '30px', zIndex: 1000, fontFamily: 'var(--font-inter)' }}>
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="btn-primary"
                    style={{
                        width: '60px',
                        height: '60px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.5rem',
                        boxShadow: '0 8px 30px rgba(0, 243, 255, 0.3)',
                        transition: 'transform 0.2s'
                    }}
                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.1)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                >
                    💬
                </button>
            )}

            {isOpen && (
                <div className="glass-card fade-in" style={{
                    width: '350px',
                    height: '500px',
                    display: 'flex',
                    flexDirection: 'column',
                    background: 'rgba(10, 15, 25, 0.95)',
                    border: '1px solid var(--border-color)',
                    borderRadius: '20px',
                    boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                    overflow: 'hidden'
                }}>
                    {/* Header */}
                    <div style={{
                        padding: '20px',
                        background: 'rgba(255,255,255,0.03)',
                        borderBottom: '1px solid var(--border-color)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{ width: '10px', height: '10px', background: '#22c55e', borderRadius: '50%', boxShadow: '0 0 10px #22c55e' }} />
                            <span style={{ fontWeight: 600, letterSpacing: '0.5px' }}>Traffic Assistant</span>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.2rem' }}
                        >
                            ×
                        </button>
                    </div>

                    {/* Messages */}
                    <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {messages.length === 0 && (
                            <div style={{ textAlign: 'center', marginTop: '100px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                <div style={{ fontSize: '2rem', marginBottom: '10px' }}>👋</div>
                                Ask me about traffic laws, violation codes, or system status.
                            </div>
                        )}

                        {messages.map((msg) => (
                            <div key={msg.id} style={{
                                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                maxWidth: '85%',
                                padding: '12px 16px',
                                borderRadius: '16px',
                                borderBottomRightRadius: msg.role === 'user' ? '4px' : '16px',
                                borderBottomLeftRadius: msg.role === 'assistant' ? '4px' : '16px',
                                background: msg.role === 'user' ? 'var(--accent-primary)' : 'rgba(255,255,255,0.05)',
                                color: msg.role === 'user' ? 'black' : 'var(--text-primary)',
                                fontWeight: msg.role === 'user' ? 600 : 400,
                                fontSize: '0.9rem',
                                lineHeight: '1.4'
                            }}>
                                {msg.content}
                            </div>
                        ))}

                        {isTyping && (
                            <div style={{ alignSelf: 'flex-start', color: 'var(--text-secondary)', fontSize: '0.8rem', marginLeft: '10px' }}>
                                Agent is typing...
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Input */}
                    <div style={{ padding: '20px', borderTop: '1px solid var(--border-color)' }}>
                        <form
                            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
                            style={{ display: 'flex', gap: '10px' }}
                        >
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Type your query..."
                                style={{
                                    flex: 1,
                                    padding: '12px',
                                    borderRadius: '12px',
                                    background: 'rgba(255,255,255,0.05)',
                                    border: '1px solid var(--border-color)',
                                    color: 'white',
                                    outline: 'none'
                                }}
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || isTyping}
                                className="btn-primary"
                                style={{
                                    borderRadius: '12px',
                                    padding: '0 15px',
                                    opacity: (!input.trim() || isTyping) ? 0.5 : 1
                                }}
                            >
                                ➤
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
