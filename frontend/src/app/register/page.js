'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import * as api from '@/utils/api';
import { showNotification } from '@/components/Notification';

export default function RegisterPage() {
    const router = useRouter();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [universities, setUniversities] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        university_id: '',
        department_id: '',
        year: '1',
        semester: '1'
    });
    const [userId, setUserId] = useState(null);

    useEffect(() => {
        const loadInitialData = async () => {
            try {
                const uData = await api.fetchUniversities();
                setUniversities(uData);
                const dData = await api.fetchGlobalDepartments();
                setDepartments(dData);
            } catch (err) {
                console.error("Failed to load initial data", err);
            }
        };
        loadInitialData();
    }, []);

    const handleUniversityChange = (e) => {
        setFormData({ ...formData, university_id: e.target.value });
    };

    const handleStep1Submit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const result = await api.registerUser({
                name: formData.name,
                email: formData.email,
                password: formData.password
            });
            if (result.id) {
                setUserId(result.id);
                localStorage.setItem('last_registered_id', result.id);
                setStep(2);
                showNotification("Account created! Now, let's add your academic details.");
            }
        } catch (err) {
            setError(err.message || 'Registration failed.');
        } finally {
            setLoading(false);
        }
    };

    const handleFinalSubmit = async (e) => {
        if (e) e.preventDefault();
        setLoading(true);
        setError('');

        const currentUserId = userId || localStorage.getItem('last_registered_id');

        if (!currentUserId) {
            setError("Session expired. Please try registering again.");
            setTimeout(() => router.push('/register'), 2000);
            setLoading(false);
            return;
        }

        try {
            await api.completeProfile(currentUserId, {
                university_id: formData.university_id ? parseInt(formData.university_id) : null,
                department_id: formData.department_id === 'other' ? null : (formData.department_id ? parseInt(formData.department_id) : null),
                year: parseInt(formData.year),
                semester: parseInt(formData.semester)
            });

            localStorage.removeItem('last_registered_id');
            showNotification("Profile updated! Please check your email for verification.");
            router.push('/login');
        } catch (err) {
            console.error("Profile update failed", err);
            setError('Account created, but failed to save profile. You can update it later from your dashboard.');
            setTimeout(() => router.push('/login'), 3000);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: '#020617', padding: '6rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="premium-card" style={{ width: '100%', maxWidth: '550px' }}>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '3rem', marginBottom: '3rem' }}>
                    <div style={{ fontWeight: '800', borderBottom: step === 1 ? '3px solid var(--primary)' : 'none', paddingBottom: '0.8rem', color: step === 1 ? 'white' : '#64748b', fontSize: '0.9rem', transition: '0.3s' }}>01. ACCOUNT</div>
                    <div style={{ fontWeight: '800', borderBottom: step === 2 ? '3px solid var(--primary)' : 'none', paddingBottom: '0.8rem', color: step === 2 ? 'white' : '#64748b', fontSize: '0.9rem', transition: '0.3s' }}>02. ACADEMIC</div>
                </div>

                {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '1rem', borderRadius: '12px', marginBottom: '2rem', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.2)', fontWeight: 600 }}>{error}</div>}

                {step === 1 ? (
                    <form onSubmit={handleStep1Submit} className="flex gap-1" style={{ flexDirection: 'column' }}>
                        <h1 style={{ textAlign: 'center', fontSize: '2.5rem', fontWeight: 900, marginBottom: '0.5rem', letterSpacing: '-1.5px' }}>Join <span style={{ color: 'var(--primary)' }}>Hub</span></h1>
                        <p style={{ textAlign: 'center', color: '#94a3b8', marginBottom: '2.5rem', fontWeight: 500 }}>The future of Ethiopian education starts here.</p>

                        <div>
                            <label style={{ display: 'block', marginBottom: '0.8rem', fontWeight: '800', fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Full Name</label>
                            <input
                                type="text"
                                className="modern-input"
                                placeholder="Abebe Bikila"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.8rem', fontWeight: '800', fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Email Address</label>
                            <input
                                type="email"
                                className="modern-input"
                                placeholder="name@example.com"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                required
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '0.8rem', fontWeight: '800', fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Create Password</label>
                            <input
                                type="password"
                                className="modern-input"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                            />
                        </div>
                        <button type="submit" disabled={loading} className="modern-btn" style={{ marginTop: '1rem', height: '60px', fontSize: '1.1rem' }}>
                            {loading ? 'Processing...' : 'Proceed to Next Step'}
                        </button>
                    </form>
                ) : (
                    <div className="flex gap-1" style={{ flexDirection: 'column' }}>
                        <h1 style={{ textAlign: 'center', fontSize: '2rem', fontWeight: 900, marginBottom: '0.5rem', letterSpacing: '-1px' }}>Academic Info</h1>
                        <p style={{ textAlign: 'center', color: '#94a3b8', marginBottom: '2.5rem' }}>Help us find the right exams for you.</p>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ display: 'block', marginBottom: '0.8rem', fontWeight: '800', fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Select Your University</label>
                                <select
                                    value={formData.university_id}
                                    onChange={handleUniversityChange}
                                    className="modern-input"
                                >
                                    <option value="">Search or Select University</option>
                                    {universities.map(u => <option key={u.id} value={u.id} style={{ background: '#0f172a' }}>{u.name}</option>)}
                                </select>
                            </div>
                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ display: 'block', marginBottom: '0.8rem', fontWeight: '800', fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Your Department</label>
                                <select
                                    value={formData.department_id}
                                    className="modern-input"
                                    onChange={(e) => setFormData({ ...formData, department_id: e.target.value })}
                                >
                                    <option value="">Select Department</option>
                                    {departments.map(d => <option key={d.id} value={d.id} style={{ background: '#0f172a' }}>{d.name}</option>)}
                                    <option value="other" style={{ background: '#0f172a' }}>Other Department (Not listed)</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.8rem', fontWeight: '800', fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Academic Year</label>
                                <select
                                    className="modern-input"
                                    value={formData.year}
                                    onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                                >
                                    {[1, 2, 3, 4, 5, 6].map(y => <option key={y} value={y} style={{ background: '#0f172a' }}>Year {y}</option>)}
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.8rem', fontWeight: '800', fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Semester</label>
                                <select
                                    className="modern-input"
                                    value={formData.semester}
                                    onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                                >
                                    {[1, 2, 3].map(s => <option key={s} value={s} style={{ background: '#0f172a' }}>Semester {s}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="flex gap-1" style={{ marginTop: '2.5rem' }}>
                            <button
                                onClick={handleFinalSubmit}
                                disabled={loading}
                                className="modern-btn"
                                style={{ flex: 1, padding: '1.2rem' }}
                            >
                                {loading ? 'Finalizing...' : 'Complete Registration'}
                            </button>
                        </div>
                        <button
                            onClick={() => router.push('/login')}
                            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', marginTop: '0.5rem', fontSize: '0.85rem' }}
                        >
                            Skip for now, I'll do this later
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
