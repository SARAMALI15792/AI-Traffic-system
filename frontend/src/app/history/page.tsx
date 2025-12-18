"use client";

import { useEffect, useState } from "react";

export default function HistoryPage() {
    const [violations, setViolations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchHistory = async () => {
        try {
            const response = await fetch("http://127.0.0.1:8000/api/violations/");
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            setViolations(data);
        } catch (e: any) {
            console.error("Fetch error:", e);
            setError(e.message || "Failed to connect to the backend server.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();

        // Listen for analysis completion to refresh history
        const handleAnalysisCompletion = (event: Event) => {
            // Add a small delay to ensure DB transaction is complete
            setTimeout(() => {
                fetchHistory(); // Refresh the history data
            }, 1000); // Wait 1 second to ensure DB commit is complete
        };

        window.addEventListener('analysisCompleted', handleAnalysisCompletion);

        // Also poll for updates every 5 seconds while on this page
        // This ensures that records appear even if events don't fire properly
        const intervalId = setInterval(fetchHistory, 5000);

        // Cleanup listener and interval on component unmount
        return () => {
            window.removeEventListener('analysisCompleted', handleAnalysisCompletion);
            clearInterval(intervalId);
        };
    }, []);

    const refreshHistory = () => {
        setLoading(true);
        fetchHistory();
    };

    return (
        <div className="fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h1>AI Agent <span style={{ color: 'var(--accent-primary)' }}>Evaluation</span> History</h1>
                <button
                    className="btn-secondary"
                    onClick={refreshHistory}
                    disabled={loading}
                    style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                >
                    {loading ? 'Refreshing...' : 'Refresh'}
                </button>
            </div>

            {error && (
                <div className="glass-card" style={{ padding: '24px', borderLeft: '4px solid #ff4d4d', marginBottom: '30px' }}>
                    <p style={{ color: '#ff4d4d', margin: 0 }}><strong>Connection Error:</strong> {error}</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '5px' }}>
                        Ensure the backend server is running at http://127.0.0.1:8000
                    </p>
                </div>
            )}

            {loading ? (
                <div style={{ textAlign: 'center', padding: '50px' }}>
                    <div className="spinner" style={{ margin: '0 auto 20px' }} />
                    <p>Loading global records...</p>
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '10px',
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        borderRadius: '8px',
                        marginBottom: '10px'
                    }}>
                        <span style={{
                            color: violations.length > 0 ? '#4ade80' : '#fbbf24'
                        }}>
                            ●
                        </span>
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            {violations.length} record{violations.length !== 1 ? 's' : ''} • Auto-updating when new analysis completes
                        </span>
                    </div>
                    {violations.length === 0 ? (
                        <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
                            <p style={{ color: 'var(--text-secondary)' }}>No evaluations recorded yet. Start by uploading an image on the Dashboard.</p>
                        </div>
                    ) : (
                        violations.map((v, i) => (
                            <div key={v.violation_id} className="glass-card" style={{ padding: '24px', borderLeft: v.violation_type ? '4px solid #ef4444' : '4px solid #10b981' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                                    <div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '5px' }}>
                                            <span style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>ID:</span> #{v.violation_id} •
                                            <span style={{ marginLeft: '8px', fontWeight: 600, color: 'var(--accent-primary)' }}>Date:</span> {new Date(v.timestamp).toLocaleString()}
                                        </div>
                                        <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>
                                            <span style={{ fontWeight: 600 }}>Plate:</span> <span style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>{v.plate_number}</span>
                                        </h3>
                                    </div>
                                    <span style={{
                                        padding: '6px 16px',
                                        borderRadius: '24px',
                                        fontSize: '0.8rem',
                                        fontWeight: 700,
                                        background: v.violation_type ? 'var(--error)' : 'var(--success)',
                                        color: 'white',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.5px'
                                    }}>
                                        {v.violation_type ? `⚠️ ${v.violation_type}` : "✅ No Violation"}
                                    </span>
                                </div>

                                {/* Display uploaded image */}
                                {v.image_path && (
                                    <div style={{ marginBottom: '20px' }}>
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            marginBottom: '8px'
                                        }}>
                                            <label style={{
                                                fontSize: '0.8rem',
                                                color: 'var(--accent-primary)',
                                                fontWeight: 700,
                                                textTransform: 'uppercase',
                                                display: 'flex',
                                                alignItems: 'center'
                                            }}>
                                                📷 Uploaded Image
                                            </label>
                                        </div>
                                        <img
                                            src={`/uploads/${v.image_path}`}
                                            alt={`Violation image for ${v.plate_number}`}
                                            style={{
                                                maxWidth: '100%',
                                                maxHeight: '300px',
                                                borderRadius: '12px',
                                                border: '1px solid var(--border-color)',
                                                objectFit: 'contain',
                                                background: 'white'
                                            }}
                                        />
                                    </div>
                                )}

                                <div style={{
                                    padding: '20px',
                                    background: 'rgba(255,255,255,0.03)',
                                    borderRadius: '16px',
                                    border: '1px solid var(--border-color)',
                                    marginBottom: '20px'
                                }}>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        marginBottom: '10px'
                                    }}>
                                        <label style={{
                                            fontSize: '0.8rem',
                                            color: 'var(--accent-primary)',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            display: 'flex',
                                            alignItems: 'center'
                                        }}>
                                            🤖 AI Agent Analysis
                                        </label>
                                    </div>
                                    <p style={{
                                        fontSize: '0.95rem',
                                        margin: 0,
                                        lineHeight: '1.6',
                                        color: 'var(--text-primary)'
                                    }}>
                                        "{v.agent_analysis || "No detailed analysis available for this record."}"
                                    </p>
                                </div>

                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                    gap: '15px',
                                    marginTop: '15px'
                                }}>
                                    <div className="data-item" style={{
                                        padding: '12px',
                                        background: 'rgba(255,255,255,0.02)',
                                        borderRadius: '12px',
                                        border: '1px solid var(--border-color)'
                                    }}>
                                        <label style={{
                                            fontSize: '0.75rem',
                                            color: 'var(--text-secondary)',
                                            textTransform: 'uppercase',
                                            display: 'block',
                                            marginBottom: '5px'
                                        }}>
                                            Status
                                        </label>
                                        <div style={{
                                            fontWeight: 700,
                                            color: v.violation_type ? 'var(--error)' : 'var(--success)',
                                            fontSize: '1rem'
                                        }}>
                                            {v.violation_type ? "⚠️ VIOLATION" : "✅ COMPLIANT"}
                                        </div>
                                    </div>

                                    <div className="data-item" style={{
                                        padding: '12px',
                                        background: 'rgba(255,255,255,0.02)',
                                        borderRadius: '12px',
                                        border: '1px solid var(--border-color)'
                                    }}>
                                        <label style={{
                                            fontSize: '0.75rem',
                                            color: 'var(--text-secondary)',
                                            textTransform: 'uppercase',
                                            display: 'block',
                                            marginBottom: '5px'
                                        }}>
                                            Notification
                                        </label>
                                        <div style={{
                                            fontWeight: 600,
                                            color: v.notification_sent ? 'var(--success)' : 'var(--text-secondary)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '5px'
                                        }}>
                                            {v.notification_sent ? (
                                                <>
                                                    <span style={{ color: '#10b981' }}>✓</span> Sent
                                                </>
                                            ) : (
                                                <>
                                                    <span style={{ color: '#f59e0b' }}>⏳</span> Pending
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
