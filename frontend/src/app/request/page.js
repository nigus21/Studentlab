'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import * as api from '@/utils/api';
import { showNotification } from '@/components/Notification';

export default function RequestFilePage() {
    const router = useRouter();
    const [formData, setFormData] = useState({
        exam_type_name: '',
        year_name: '',
        details: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!localStorage.getItem('token')) {
            showNotification("Please login to request a file", "error");
            router.push('/login');
        }
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const userId = localStorage.getItem('user_id');
            await api.createFileRequest({
                ...formData,
                user_id: parseInt(userId)
            });

            showNotification("Request submitted! Admins will look for it.");
            setFormData({ exam_type_name: '', year_name: '', details: '' });
            router.push('/dashboard');
        } catch (err) {
            showNotification(err.message || "Failed to submit request", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: '#020617', padding: '10rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="premium-card" style={{ width: '100%', maxWidth: '600px' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '0.8rem', letterSpacing: '-1.5px' }}>Request <span style={{ color: 'var(--primary)' }}>Resource</span></h1>
                <p style={{ color: '#94a3b8', fontSize: '1.1rem', marginBottom: '3rem', fontWeight: 500 }}>Can't find a paper? Our team will source it for you.</p>

                <form onSubmit={handleSubmit} className="flex gap-1" style={{ flexDirection: 'column' }}>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.8rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Exam Title</label>
                        <input
                            type="text"
                            className="modern-input"
                            placeholder="e.g. Computer Science Exit Exam"
                            value={formData.exam_type_name}
                            onChange={(e) => setFormData({ ...formData, exam_type_name: e.target.value })}
                            required
                        />
                    </div>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.8rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Resource Year</label>
                        <input
                            type="text"
                            className="modern-input"
                            placeholder="e.g. 2024"
                            value={formData.year_name}
                            onChange={(e) => setFormData({ ...formData, year_name: e.target.value })}
                            required
                        />
                    </div>
                    <div style={{ marginBottom: '2rem' }}>
                        <label style={{ display: 'block', fontSize: '0.8rem', marginBottom: '0.8rem', fontWeight: '800', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Specific Details</label>
                        <textarea
                            className="modern-input"
                            placeholder="e.g. Looking for the Afternoon Session (Technical Skills)"
                            value={formData.details}
                            onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                            style={{ minHeight: '120px', resize: 'vertical' }}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="modern-btn"
                        style={{ height: '60px', fontSize: '1.1rem' }}
                    >
                        {loading ? 'Submitting...' : 'Submit Request'}
                    </button>
                    <button type="button" onClick={() => router.back()} style={{ background: 'none', border: 'none', color: '#64748b', marginTop: '1.5rem', fontWeight: 700, cursor: 'pointer' }}>Cancel & Return</button>
                </form>
            </div>
        </div>
    );
}
