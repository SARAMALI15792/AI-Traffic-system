"use client";

interface DetectionResult {
    violation_detected: boolean;
    confidence: number;
    plate_number?: string;
    owner_name?: string;
    violation_type?: string;
    notification_sent: boolean;
    agent_analysis?: string;
}

export default function ViolationResult({ result }: { result: DetectionResult }) {
    const isViolation = result.violation_detected;

    return (
        <div className="glass-card" style={{
            padding: '24px',
            borderLeft: `6px solid ${isViolation ? 'var(--error)' : 'var(--success)'}`,
            background: isViolation ? 'rgba(218, 54, 51, 0.05)' : 'rgba(35, 134, 54, 0.05)'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <h3 style={{ margin: 0 }}>Detection Results</h3>
                <span style={{
                    padding: '4px 12px',
                    borderRadius: '20px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    background: isViolation ? 'var(--error)' : 'var(--success)',
                    color: 'white'
                }}>
                    {isViolation ? "VIOLATION DETECTED" : "COMPLIANT"}
                </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div className="data-item">
                    <label style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Type</label>
                    <div style={{ fontWeight: 600 }}>{result.violation_type || "No Violation"}</div>
                </div>
                <div className="data-item">
                    <label style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Confidence</label>
                    <div style={{ fontWeight: 600 }}>{(result.confidence * 100).toFixed(2)}%</div>
                </div>
                <div className="data-item">
                    <label style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Plate Number</label>
                    <div style={{ fontWeight: 700, color: 'var(--accent-primary)', fontSize: '1.2rem' }}>{result.plate_number || "---"}</div>
                </div>
                <div className="data-item">
                    <label style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', textTransform: 'uppercase' }}>Notification</label>
                    <div style={{ fontWeight: 600, color: result.notification_sent ? 'var(--success)' : 'var(--text-secondary)' }}>
                        {result.notification_sent ? "✓ Sent to Owner" : "Pending"}
                    </div>
                </div>
            </div>

            {result.agent_analysis && (
                <div style={{
                    marginTop: '20px',
                    padding: '15px',
                    background: 'rgba(59, 130, 246, 0.1)',
                    borderRadius: '12px',
                    borderLeft: '4px solid var(--accent-primary)'
                }}>
                    <label style={{ color: 'var(--accent-primary)', fontSize: '0.75rem', fontWeight: 700, display: 'block', marginBottom: '8px' }}>
                        🤖 AI AGENT ANALYSIS
                    </label>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', fontStyle: 'italic', margin: 0 }}>
                        "{result.agent_analysis}"
                    </p>
                </div>
            )}
        </div>
    );
}
