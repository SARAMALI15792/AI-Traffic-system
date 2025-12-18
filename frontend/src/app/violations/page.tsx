"use client";

import { useEffect, useState } from "react";

export default function ViolationsPage() {
    const [violations, setViolations] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("http://localhost:8000/api/violations/")
            .then(res => res.json())
            .then(data => setViolations(data))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="fade-in">
            <h1 style={{ marginBottom: '30px' }}>Violation <span style={{ color: 'var(--error)' }}>History</span> Log</h1>

            {loading ? (
                <p>Loading records...</p>
            ) : (
                <div className="glass-card" style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <th style={{ padding: '20px' }}>ID</th>
                                <th style={{ padding: '20px' }}>Plate</th>
                                <th style={{ padding: '20px' }}>Type</th>
                                <th style={{ padding: '20px' }}>Timestamp</th>
                                <th style={{ padding: '20px' }}>Notify Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {violations.length === 0 ? (
                                <tr>
                                    <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                        No violations recorded yet.
                                    </td>
                                </tr>
                            ) : (
                                violations.map((v, i) => (
                                    <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '20px', color: 'var(--text-secondary)' }}>#{v.violation_id}</td>
                                        <td style={{ padding: '20px', fontWeight: 600 }}>{v.plate_number}</td>
                                        <td style={{ padding: '20px' }}>{v.violation_type}</td>
                                        <td style={{ padding: '20px', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                                            {new Date(v.timestamp).toLocaleString()}
                                        </td>
                                        <td style={{ padding: '20px' }}>
                                            <span style={{
                                                color: v.notification_sent ? 'var(--success)' : 'var(--warning)',
                                                fontSize: '0.8rem',
                                                fontWeight: 600
                                            }}>
                                                {v.notification_sent ? "✓ SENT" : "PENDING"}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
