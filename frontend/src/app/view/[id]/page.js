"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { LucideLayoutDashboard, LogOut, Loader2, FileText, Info } from 'lucide-react';
import { fetchFileById, trackView } from '@/utils/api';
import { showNotification } from '@/components/Notification';
import InteractiveExamViewer from '@/components/InteractiveExamViewer';

export default function PDFViewerPage() {
    const params = useParams();
    const router = useRouter();
    const [fileData, setFileData] = useState(null);
    const [loading, setLoading] = useState(true);
    const API_URL = "http://127.0.0.1:8000";

    useEffect(() => {
        if (!localStorage.getItem('token')) {
            router.push('/login');
            return;
        }
        loadFile();
    }, []);

    const loadFile = async () => {
        setLoading(true);
        try {
            const data = await fetchFileById(params.id);
            setFileData(data);
            await trackView(params.id);
        } catch (err) {
            console.error("View Fail:", err);
            showNotification("Failed to load document preview", "error");
        } finally {
            setLoading(false);
        }
    };

    if (fileData?.exam_status === 'ready') {
        return (
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999, background: '#020617', display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '1.2rem 2.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem' }}>
                        <div style={{ width: '45px', height: '45px', background: 'var(--primary)', color: 'white', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem', fontWeight: 900, boxShadow: '0 0 20px rgba(0, 99, 65, 0.3)' }}>
                            <FileText size={24} />
                        </div>
                        <div>
                            <h1 style={{ fontSize: '1.2rem', fontWeight: 900, margin: 0, color: 'white', letterSpacing: '-0.5px' }}>{fileData.title}</h1>
                            <div style={{ fontSize: '0.7rem', color: 'var(--primary)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '2px', marginTop: '2px' }}>Interactive CBT Environment</div>
                        </div>
                    </div>
                    <button
                        onClick={() => router.push('/dashboard')}
                        style={{
                            padding: '0.8rem 1.5rem',
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            borderRadius: '12px',
                            color: 'white',
                            fontWeight: 800,
                            cursor: 'pointer',
                            transition: '0.2s',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.8rem',
                            fontSize: '0.9rem'
                        }}
                    >
                        <LucideLayoutDashboard size={18} /> SAVE & EXIT
                    </button>
                </div>
                <div style={{ flex: 1, overflow: 'hidden' }}>
                    <InteractiveExamViewer fileId={fileData.id} />
                </div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', background: '#020617', color: 'white', padding: '10rem 2rem 6rem' }}>
            <div className="container" style={{ height: 'calc(100vh - 16rem)', display: 'flex', flexDirection: 'column' }}>
                <div style={{ marginBottom: '2.5rem' }}>
                    <Link href="/dashboard" style={{ color: 'var(--primary)', fontWeight: 800, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.2rem', fontSize: '0.9rem' }}>
                        ← RETURN TO HUB
                    </Link>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 900, letterSpacing: '-1.5px' }}>{fileData?.title || 'Preparing Session...'}</h1>
                </div>

                <div className="premium-card" style={{ flex: 1, padding: 0, overflow: 'hidden', position: 'relative', border: '1px solid rgba(255,255,255,0.05)' }}>
                    {fileData?.exam_status === 'processing' ? (
                        <div style={{ padding: '3rem', textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.01)' }}>
                            <Loader2 className="spinner" size={48} color="var(--primary)" />
                            <h2 style={{ fontSize: '2rem', marginTop: '2.5rem', fontWeight: 900 }}>AI Analysis Underway</h2>
                            <p style={{ color: '#94a3b8', marginTop: '1rem', maxWidth: '500px', lineHeight: 1.6 }}>We are extracting questions and generating the interactive CBT environment. This usually takes 15-30 seconds.</p>
                        </div>
                    ) : fileData?.file_url ? (
                        <iframe
                            src={`${API_URL}/${fileData.file_url.replace(/\\/g, '/')}#toolbar=0&navpanes=0&scrollbar=0`}
                            style={{ width: '100%', height: '100%', border: 'none', filter: 'invert(0.9) hue-rotate(180deg) brightness(1.2)' }}
                            key={fileData.file_url}
                        >
                            <p>Premium document hub requires a modern browser.</p>
                        </iframe>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '1.5rem', background: 'rgba(255,255,255,0.01)' }}>
                            <motion.div
                                animate={{ scale: [1, 1.1, 1] }}
                                transition={{ repeat: Infinity, duration: 2 }}
                            >
                                <FileText size={60} color="#1e293b" />
                            </motion.div>
                            <div style={{ fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.8rem' }}>Initializing Secure Stream...</div>
                        </div>
                    )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', color: '#64748b', fontSize: '0.85rem' }}>
                        <Info size={16} /> Secure viewing mode active. Screen recording is monitored.
                    </div>
                </div>
            </div>
        </div>
    );
}
