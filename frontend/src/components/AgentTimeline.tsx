"use client";

import { useEffect, useRef } from "react";

interface Log {
    message: string;
    type: string;
}

export default function AgentTimeline({ logs }: { logs: Log[] }) {
    const bottomRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // Only scroll to bottom if user is already at/near the bottom of the timeline container
        const container = containerRef.current;
        if (container) {
            // Check if user has scrolled to near the bottom (within 100px of bottom)
            const isAtBottom = container.scrollHeight - container.clientHeight <= container.scrollTop + 100;
            if (isAtBottom) {
                bottomRef.current?.scrollIntoView({ behavior: "smooth" });
            }
        }
    }, [logs]);

    const getIcon = (type: string) => {
        switch (type) {
            case 'agent_thought': return '🧠'; // Brain for thinking
            case 'plate_detected': return '🚗'; // Car for plate
            case 'error': return '❌';
            case 'completed': return '✅';
            default: return '⚡'; // Lightning for standard status
        }
    };

    const getColor = (type: string) => {
        switch (type) {
            case 'agent_thought': return 'var(--accent-secondary)';
            case 'plate_detected': return '#fbbf24';
            case 'error': return 'var(--error)';
            case 'completed': return 'var(--success)';
            default: return 'var(--accent-primary)';
        }
    };

    return (
        <div ref={containerRef} className="glass-card" style={{ padding: '25px', maxHeight: '300px', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '0.9rem', marginBottom: '20px', letterSpacing: '1px', color: 'var(--text-secondary)' }}>
                LIVE AGENT EXECUTION
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                {logs.map((log, index) => (
                    <div key={index} className="fade-in" style={{ display: 'flex', gap: '15px', position: 'relative', paddingBottom: '20px' }}>
                        {/* Timeline Line */}
                        {index !== logs.length - 1 && (
                            <div style={{
                                position: 'absolute',
                                left: '11px',
                                top: '24px',
                                bottom: '0',
                                width: '2px',
                                background: 'rgba(255,255,255,0.1)'
                            }} />
                        )}

                        {/* Icon Bubble */}
                        <div style={{
                            minWidth: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            background: `rgba(255,255,255,0.05)`,
                            border: `1px solid ${getColor(log.type)}`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.8rem',
                            zIndex: 1
                        }}>
                            {getIcon(log.type)}
                        </div>

                        {/* Content */}
                        <div style={{ paddingTop: '2px' }}>
                            <div style={{
                                fontSize: '0.9rem',
                                color: log.type === 'agent_thought' ? '#a0a0a0' : 'white',
                                fontStyle: log.type === 'agent_thought' ? 'italic' : 'normal',
                                fontWeight: log.type === 'plate_detected' ? 600 : 400
                            }}>
                                {log.message}
                            </div>
                        </div>
                    </div>
                ))}
                <div ref={bottomRef} />
            </div>
        </div>
    );
}
