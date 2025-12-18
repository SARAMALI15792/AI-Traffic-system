"use client";

import { useEffect, useState } from "react";

export default function OwnersPage() {
    const [owners, setOwners] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("http://localhost:8000/api/owners/")
            .then(res => res.json())
            .then(data => setOwners(data))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="fade-in">
            <h1 style={{ marginBottom: '30px' }}>Registered <span style={{ color: 'var(--accent-primary)' }}>Vehicle</span> Owners</h1>

            {loading ? (
                <p>Loading database...</p>
            ) : (
                <div className="glass-card" style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <th style={{ padding: '20px' }}>Plate Number</th>
                                <th style={{ padding: '20px' }}>Owner Name</th>
                                <th style={{ padding: '20px' }}>Email</th>
                                <th style={{ padding: '20px' }}>Phone</th>
                            </tr>
                        </thead>
                        <tbody>
                            {owners.map((owner, i) => (
                                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    <td style={{ padding: '20px', fontWeight: 700, color: 'var(--accent-primary)' }}>{owner.plate_number}</td>
                                    <td style={{ padding: '20px' }}>{owner.owner_name}</td>
                                    <td style={{ padding: '20px', color: 'var(--text-secondary)' }}>{owner.email}</td>
                                    <td style={{ padding: '20px', color: 'var(--text-secondary)' }}>{owner.phone_number}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
