"use client";

import { useState, useRef } from "react";
import ViolationResult from "./ViolationResult";
import OwnerInfo from "./OwnerInfo";
import AgentTimeline from "./AgentTimeline";

export default function ImageUpload() {
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [logs, setLogs] = useState<{ message: string, type: string }[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setPreview(URL.createObjectURL(selectedFile));
            setResult(null);
            setLogs([]);
        }
    };

    const startAnalysis = async () => {
        if (!file) return;

        setIsUploading(true);
        setResult(null);
        setLogs([{ message: "Initiating cloud connection...", type: "status" }]);

        const formData = new FormData();
        formData.append("file", file);

        try {
            // 1. Start the task
            const initRes = await fetch("http://127.0.0.1:8000/api/detect/", {
                method: "POST",
                body: formData,
            });
            const { task_id } = await initRes.json();

            // 2. Connect to SSE
            const eventSource = new EventSource(`http://127.0.0.1:8000/api/detect/stream/${task_id}`);

            eventSource.onmessage = (event) => {
                const data = JSON.parse(event.data);

                if (data.event === "final_result") {
                    setResult(data.data);

                    // Notify other components/pages that a new record was added
                    if (typeof window !== 'undefined') {
                        window.dispatchEvent(new CustomEvent('analysisCompleted', {
                            detail: data.data
                        }));
                    }
                } else if (data.event === "end") {
                    eventSource.close();
                    setIsUploading(false);
                    return;
                } else {
                    setLogs(prev => [...prev, { message: data.message, type: data.event }]);
                }
            };

            eventSource.onerror = (err) => {
                console.error("SSE Error:", err);
                eventSource.close();
                setIsUploading(false);
            };

        } catch (error) {
            console.error("Upload error:", error);
            setIsUploading(false);
            alert("Error processing image. Please ensure the backend is running.");
        }
    };

    return (
        <div className="upload-container" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div
                onClick={() => !isUploading && fileInputRef.current?.click()}
                style={{
                    border: '2px dashed var(--border-color)',
                    borderRadius: '16px',
                    padding: '40px',
                    textAlign: 'center',
                    cursor: isUploading ? 'wait' : 'pointer',
                    background: 'rgba(255, 255, 255, 0.02)',
                    transition: 'all 0.3s ease',
                    position: 'relative',
                    overflow: 'hidden'
                }}
                onMouseOver={(e) => !isUploading && (e.currentTarget.style.borderColor = 'var(--accent-primary)')}
                onMouseOut={(e) => !isUploading && (e.currentTarget.style.borderColor = 'var(--border-color)')}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                    accept="image/*"
                />

                {!preview ? (
                    <div>
                        <div style={{ fontSize: '3rem', marginBottom: '10px' }}>📁</div>
                        <p style={{ color: 'var(--text-secondary)' }}>Click or drag vehicle image here</p>
                        <p style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.3)', marginTop: '5px' }}>Supported: JPG, PNG, WEBP</p>
                    </div>
                ) : (
                    <img
                        src={preview}
                        alt="Preview"
                        style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '12px', display: 'block', margin: '0 auto' }}
                    />
                )}
            </div>

            {!result && (
                <div style={{ textAlign: 'center' }}>
                    <button
                        className="btn-primary"
                        onClick={startAnalysis}
                        disabled={!file || isUploading}
                        style={{ width: '100%', padding: '15px' }}
                    >
                        {isUploading ? "Analysing Workflow..." : "Process AI Detection"}
                    </button>
                </div>
            )}

            {/* Container for AgentTimeline - prevent layout shifts with transform-based visibility */}
            <div style={{
                marginTop: '20px',
                transform: isUploading ? 'scaleY(1)' : 'scaleY(0)',
                transformOrigin: 'top',
                opacity: isUploading ? '1' : '0',
                overflow: 'hidden',
                transition: 'transform 0.3s ease, opacity 0.2s ease'
            }}>
                {isUploading && <AgentTimeline logs={logs} />}
            </div>

            {/* Container for results - prevent layout shifts with transform-based visibility */}
            <div style={{
                marginTop: '10px',
                transform: result ? 'scaleY(1)' : 'scaleY(0)',
                transformOrigin: 'top',
                opacity: result ? '1' : '0',
                overflow: 'hidden',
                transition: 'transform 0.3s ease, opacity 0.2s ease'
            }}>
                {result && (
                    <div className="fade-in" style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '20px'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0 }}>Analysis Result</h3>
                            <button
                                className="btn-secondary"
                                onClick={() => {
                                    // Notify history page to refresh and then navigate
                                    if (typeof window !== 'undefined') {
                                        window.dispatchEvent(new CustomEvent('analysisCompleted', {
                                            detail: result
                                        }));
                                    }
                                    window.location.href = '/history';
                                }}
                                style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                            >
                                View in History →
                            </button>
                        </div>
                        <ViolationResult result={result} />
                        {result.owner_name && result.owner_name !== "Unknown Owner" && (
                            <div className="glass-card" style={{ padding: '24px' }}>
                                <h3 style={{ marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <span style={{ color: 'var(--accent-primary)' }}>👤</span> Dynamic Owner Profile
                                </h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                    <div>
                                        <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Full Name</label>
                                        <div style={{ fontWeight: 600 }}>{result.owner_name}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Verified Plate</label>
                                        <div style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{result.plate_number}</div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
