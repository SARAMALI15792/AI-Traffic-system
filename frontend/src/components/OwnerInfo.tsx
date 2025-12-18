"use client";

interface DetectionResult {
    plate_number?: string;
    owner_name?: string;
}

export default function OwnerInfo({ result }: { result: DetectionResult }) {
    return (
        <div className="glass-card" style={{ padding: '24px', background: 'rgba(255, 255, 255, 0.02)' }}>
            <h3 style={{ marginBottom: '15px', fontSize: '1rem', color: 'var(--text-secondary)' }}>Owner Information</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    background: 'var(--border-color)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1.5rem'
                }}>
                    👤
                </div>
                <div>
                    <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{result.owner_name}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Registered Owner of {result.plate_number}</div>
                </div>
            </div>
        </div>
    );
}
