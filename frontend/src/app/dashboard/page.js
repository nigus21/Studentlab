'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { fetchCategories, fetchFiles, fetchMyAttempts, getCurrentUser } from '@/utils/api';
import { showNotification } from '@/components/Notification';
import { LayoutDashboard, BookOpen, GraduationCap, Clock, CheckCircle, TrendingUp, LogOut, ChevronRight, FileText } from 'lucide-react';

export default function Dashboard() {
    const router = useRouter();
    const [user, setUser] = useState({ name: "Student", role: "student" });
    const [activeTab, setActiveTab] = useState('dashboard');

    // Browse library states
    const [examTypes, setExamTypes] = useState([]);
    const [files, setFiles] = useState([]);
    const [selectedET, setSelectedET] = useState(null);

    // Exam attempts
    const [attempts, setAttempts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!localStorage.getItem('token')) {
            router.push('/login');
            return;
        }
        setUser({
            name: localStorage.getItem('user_name') || "Student",
            role: localStorage.getItem('role') || "student"
        });
        loadInitialData();
    }, []);

    const loadInitialData = async () => {
        setLoading(true);
        try {
            const [me, typesData, attemptsData] = await Promise.all([
                getCurrentUser(),
                fetchCategories(),
                fetchMyAttempts()
            ]);
            setUser(me);
            setExamTypes(typesData);
            setAttempts(attemptsData);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleETClick = async (et) => {
        setSelectedET(et);
        setFiles([]);
        setLoading(true);
        try {
            const fetchedFiles = await fetchFiles({ category_id: et.id, department_id: user.department_id || '' });
            setFiles(fetchedFiles);
        } catch (err) {
            showNotification("Failed to load exams", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user_name');
        localStorage.removeItem('role');
        router.push('/login');
    };

    const inProgress = attempts.filter(a => a.status === 'in_progress');
    const completed = attempts.filter(a => a.status === 'completed');

    const renderSidebarItem = (id, icon, label) => (
        <div
            onClick={() => setActiveTab(id)}
            style={{
                padding: '1rem',
                margin: '0.5rem 0',
                borderRadius: '8px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                fontWeight: '700',
                background: activeTab === id ? '#eff6ff' : 'transparent',
                color: activeTab === id ? 'var(--primary)' : '#64748b',
                transition: '0.2s'
            }}
        >
            <span style={{ fontSize: '1.2rem' }}>{icon}</span>
            {label}
        </div>
    );

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#020617', paddingTop: '80px' }}>
            {/* Sticky Sidebar - Hidden on Mobile */}
            <div className="hide-mobile" style={{ width: '280px', background: '#0f172a', padding: '2.5rem 1.5rem', position: 'sticky', top: '80px', height: 'calc(100vh - 80px)', borderRight: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column' }}>
                <div style={{ paddingBottom: '2.5rem', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <h2 style={{ fontSize: '1.6rem', fontWeight: '900', color: 'white', margin: 0, letterSpacing: '-1.5px' }}>
                        EXAM <span style={{ color: 'var(--primary)' }}>HUB</span>
                    </h2>
                    <div style={{ fontSize: '0.7rem', color: '#64748b', fontWeight: 'bold', marginTop: '0.8rem', textTransform: 'uppercase', letterSpacing: '1.5px' }}>Candidate Portal</div>
                </div>

                <div style={{ flex: 1 }}>
                    {[
                        { id: 'dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
                        { id: 'library', icon: <BookOpen size={20} />, label: 'Browse Exams' },
                        { id: 'history', icon: <GraduationCap size={20} />, label: 'My Progress' }
                    ].map(item => (
                        <div
                            key={item.id}
                            onClick={() => {
                                setActiveTab(item.id);
                                router.push(`/dashboard?tab=${item.id}`);
                            }}
                            style={{
                                padding: '1rem',
                                margin: '0.5rem 0',
                                borderRadius: '12px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '1rem',
                                fontWeight: '700',
                                background: activeTab === item.id ? 'rgba(0, 99, 65, 0.1)' : 'transparent',
                                color: activeTab === item.id ? 'var(--primary)' : '#94a3b8',
                                transition: '0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                            }}
                        >
                            {item.icon}
                            {item.label}
                        </div>
                    ))}
                </div>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                        <div style={{ width: '45px', height: '45px', background: 'var(--primary)', color: 'white', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '900', fontSize: '1.1rem' }}>
                            {user.name.charAt(0)}
                        </div>
                        <div style={{ overflow: 'hidden' }}>
                            <div style={{ fontWeight: '800', color: 'white', fontSize: '0.9rem', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>{user.name}</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Verified Student</div>
                        </div>
                    </div>
                    <button onClick={handleLogout} style={{ width: '100%', padding: '0.8rem', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', fontWeight: '700', textAlign: 'center', cursor: 'pointer' }}>
                        Sign Out
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div style={{ flex: 1, padding: 'clamp(1rem, 5vw, 3rem)', overflowY: 'auto' }}>
                <div style={{ maxWidth: '1000px', margin: '0 auto' }}>

                    {/* Dashboard Tab */}
                    {activeTab === 'dashboard' && (
                        <div className="animate-slide-up">
                            <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #064e3b 100%)', color: 'white', padding: 'clamp(2rem, 5vw, 3.5rem)', borderRadius: '32px', marginBottom: '2.5rem', boxShadow: '0 20px 40px rgba(0,0,0,0.3)', position: 'relative', overflow: 'hidden' }}>
                                <div style={{ position: 'absolute', top: '-20%', right: '-10%', width: '300px', height: '300px', background: 'white', opacity: 0.05, borderRadius: '50%', filter: 'blur(60px)' }}></div>
                                <h1 style={{ fontSize: 'clamp(1.8rem, 5vw, 2.8rem)', fontWeight: '900', marginBottom: '0.5rem', letterSpacing: '-1.5px' }}>Welcome back, {user.name.split(' ')[0]}</h1>
                                <p style={{ fontSize: '1.1rem', opacity: 0.8, fontWeight: 500 }}>Your personal national digital exam suite.</p>
                            </div>

                            {/* Stats Cards */}
                            <div className="grid grid-3 grid-mobile-single" style={{ marginBottom: '3rem' }}>
                                {[
                                    { label: 'Total Attempts', val: attempts.length, icon: <LayoutDashboard size={40} />, color: 'white' },
                                    { label: 'Completed', val: completed.length, icon: <CheckCircle size={40} />, color: '#10b981' },
                                    { label: 'Pending', val: inProgress.length, icon: <Clock size={40} />, color: '#f59e0b' },
                                ].map((s, i) => (
                                    <div key={i} className="premium-card" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', padding: '2rem' }}>
                                        <div style={{ color: 'rgba(255,255,255,0.05)' }}>{s.icon}</div>
                                        <div>
                                            <div style={{ fontSize: '2rem', fontWeight: '900', color: s.color }}>{s.val}</div>
                                            <div style={{ color: '#64748b', fontWeight: '800', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '2px' }}>{s.label}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Browse Library Tab */}
                    {activeTab === 'library' && (
                        <div className="animate-slide-up">
                            <h2 style={{ fontSize: '2.5rem', fontWeight: '900', marginBottom: '2rem' }}>Browse Exams</h2>

                            {loading ? (
                                <div style={{ textAlign: 'center', padding: '5rem' }}><div className="spinner"></div></div>
                            ) : (
                                <div className="grid grid-3 grid-mobile-single">
                                    {!selectedET && examTypes.map((et, i) => (
                                        <div key={et.id} onClick={() => handleETClick(et)} className="premium-card" style={{ cursor: 'pointer', textAlign: 'center' }}>
                                            <div style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>🎓</div>
                                            <h3 style={{ fontWeight: '900', fontSize: '1.4rem' }}>{et.name}</h3>
                                            <p style={{ color: '#64748b', marginTop: '1rem' }}>Enter stream to see available papers</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {selectedET && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    <button onClick={() => setSelectedET(null)} style={{ background: 'none', color: 'var(--primary)', fontWeight: 800, textAlign: 'left', marginBottom: '1rem' }}>← Back to Categories</button>
                                    {files.map(file => (
                                        <div key={file.id} className="premium-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 2rem' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                                <div style={{ width: '50px', height: '50px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>📄</div>
                                                <div>
                                                    <h4 style={{ fontSize: '1.2rem', fontWeight: 800 }}>{file.title} {file.year && `(${file.year})`}</h4>
                                                    <p style={{ color: '#64748b', fontSize: '0.9rem' }}>{file.duration_minutes} Minutes • Smart Exam</p>
                                                </div>
                                            </div>
                                            <Link href={`/view/${file.id}`}><button className="modern-btn" style={{ padding: '0.6rem 1.5rem' }}>START</button></Link>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* History & Continue Tabs */}
                    {(activeTab === 'history' || activeTab === 'continue') && (
                        <div className="animate-slide-up">
                            <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '2rem' }}>
                                {activeTab === 'history' ? 'Exam History' : 'Exams In Progress'}
                            </h2>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                                {(activeTab === 'history' ? completed : inProgress).length === 0 && (
                                    <div style={{ padding: '3rem', textAlign: 'center', background: 'white', borderRadius: '16px', border: '1px dashed var(--border)', color: 'var(--text-muted)' }}>
                                        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</div>
                                        <div style={{ fontWeight: '700', fontSize: '1.2rem' }}>No exams found here.</div>
                                    </div>
                                )}

                                {(activeTab === 'history' ? completed : inProgress).map(attempt => {
                                    const date = new Date(attempt.start_time).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
                                    const passing = attempt.score && attempt.score > 5; // simplified passing dummy logic

                                    return (
                                        <div key={attempt.id} className="premium-card" style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div style={{ flex: 1 }}>
                                                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '0.8rem' }}>
                                                    <span style={{ background: attempt.status === 'completed' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(245, 158, 11, 0.1)', color: attempt.status === 'completed' ? '#10b981' : '#f59e0b', padding: '0.4rem 1rem', borderRadius: '30px', fontSize: '0.7rem', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '1px' }}>
                                                        {attempt.status.replace('_', ' ')}
                                                    </span>
                                                    <span style={{ color: '#64748b', fontSize: '0.85rem', fontWeight: '700' }}>{date}</span>
                                                </div>
                                                <h4 style={{ margin: 0, fontWeight: '800', fontSize: '1.2rem', color: 'white' }}>Smart Exam Paper ID: {attempt.file_id}</h4>

                                                {attempt.status === 'completed' && (
                                                    <div style={{ marginTop: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                        <TrendingUp size={16} color={passing ? '#10b981' : '#ef4444'} />
                                                        <span style={{ fontWeight: '800', fontSize: '1rem', color: passing ? '#10b981' : '#ef4444' }}>
                                                            Accuracy: {((attempt.score / 10) * 100).toFixed(0)}%
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                            <Link href={`/view/${attempt.file_id}`} style={{ textDecoration: 'none' }}>
                                                <button className="modern-btn" style={{ padding: '0.8rem 1.5rem', background: attempt.status === 'completed' ? 'rgba(255,255,255,0.05)' : 'var(--primary)', boxShadow: attempt.status === 'completed' ? 'none' : '0 10px 20px rgba(0, 99, 65, 0.2)' }}>
                                                    {attempt.status === 'completed' ? 'View Review' : 'Resume now'}
                                                </button>
                                            </Link>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
