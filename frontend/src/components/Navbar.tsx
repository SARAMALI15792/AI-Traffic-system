"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [user, setUser] = useState<string | null>(null);
    const [showDropdown, setShowDropdown] = useState(false);

    useEffect(() => {
        const checkToken = () => {
            const token = localStorage.getItem("token");
            const username = localStorage.getItem("username");
            setIsLoggedIn(!!token);
            setUser(username || "Member");
        };

        checkToken();
        // Listen for storage changes (works across tabs)
        window.addEventListener('storage', checkToken);
        return () => window.removeEventListener('storage', checkToken);
    }, [pathname]);

    const handleSignOut = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("username");
        setIsLoggedIn(false);
        router.push("/login");
    };

    const navLinks = [
        { name: "Dashboard", path: "/" },
        { name: "History", path: "/history" },
        { name: "Owners", path: "/owners" },
    ];

    return (
        <header className="glass" style={{
            position: 'sticky',
            top: 0,
            zIndex: 100,
            margin: '20px auto',
            maxWidth: '1200px',
            width: 'calc(100% - 40px)',
            padding: '12px 30px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
        }}>
            <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                    width: '32px',
                    height: '32px',
                    background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
                    borderRadius: '8px'
                }} />
                <span className="title-font" style={{ fontSize: '1.2rem', color: 'var(--text-primary)', letterSpacing: '1px' }}>
                    AI TRAFFIC <span style={{ color: 'var(--accent-primary)' }}>MONITOR</span>
                </span>
            </Link>

            <nav style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
                {navLinks.map((link) => (
                    <Link
                        key={link.path}
                        href={link.path}
                        style={{
                            color: pathname === link.path ? 'var(--text-primary)' : 'var(--text-secondary)',
                            textDecoration: 'none',
                            fontSize: '0.9rem',
                            fontWeight: 500,
                            transition: 'color 0.3s ease'
                        }}
                    >
                        {link.name}
                    </Link>
                ))}

                {isLoggedIn ? (
                    <div
                        onMouseEnter={() => setShowDropdown(true)}
                        onMouseLeave={() => setShowDropdown(false)}
                        style={{ position: 'relative', cursor: 'pointer' }}
                    >
                        <div style={{
                            width: '32px',
                            height: '32px',
                            background: 'var(--accent-primary)',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.9rem',
                            fontWeight: 800,
                            color: 'white',
                            boxShadow: '0 0 15px rgba(0, 243, 255, 0.3)',
                            border: '2px solid rgba(255,255,255,0.1)',
                            transition: 'transform 0.2s ease'
                        }}>
                            {user?.[0]?.toUpperCase() || "M"}
                        </div>

                        {showDropdown && (
                            <div className="glass-card fade-in" style={{
                                position: 'absolute',
                                top: 'calc(100% + 15px)',
                                right: 0,
                                width: '220px',
                                padding: '20px',
                                background: 'rgba(10, 15, 25, 0.95)',
                                backdropFilter: 'blur(20px)',
                                border: '1px solid var(--border-color)',
                                boxShadow: '0 10px 40px rgba(0,0,0,0.6)',
                                zIndex: 101,
                                borderRadius: '16px'
                            }}>
                                <div style={{ marginBottom: '15px', borderBottom: '1px solid var(--border-color)', paddingBottom: '15px' }}>
                                    <div style={{ fontSize: '0.7rem', color: 'var(--accent-primary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '4px' }}>
                                        Authenticated As
                                    </div>
                                    <div style={{ fontSize: '1rem', color: 'var(--text-primary)', fontWeight: 700 }}>
                                        {user}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                        Traffic Officer
                                    </div>
                                </div>
                                <button
                                    onClick={handleSignOut}
                                    style={{
                                        width: '100%',
                                        padding: '10px',
                                        background: 'rgba(255, 77, 77, 0.1)',
                                        border: '1px solid rgba(255, 77, 77, 0.2)',
                                        borderRadius: '8px',
                                        color: '#ff4d4d',
                                        fontSize: '0.85rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease',
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        gap: '8px'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.background = 'rgba(255, 77, 77, 0.2)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.background = 'rgba(255, 77, 77, 0.1)';
                                    }}
                                >
                                    Sign Out
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <Link href="/login" className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.8rem' }}>
                        Sign In
                    </Link>
                )}
            </nav>
        </header>
    );
}
