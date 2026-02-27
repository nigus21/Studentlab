"use client";
import { FileText } from "lucide-react";
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { Book, GraduationCap, PenTool, Layout, ClipboardList, TrendingUp, ArrowRight, Menu, X, Rocket, Zap, Clock, ShieldCheck, ChevronRight } from 'lucide-react';
import * as api from '@/utils/api';

export default function LandingPage() {
    const [categories, setCategories] = useState([]);
    const [blogs, setBlogs] = useState([]);
    const [stats, setStats] = useState({ total_users: 0, total_files: 0 });
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [role, setRole] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showStartup, setShowStartup] = useState(true);

    const { scrollYProgress } = useScroll();
    const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
    const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        setIsLoggedIn(!!token);
        setRole(localStorage.getItem('role'));

        // Handle Startup Animation Only Once per Session
        const hasSeenStartup = sessionStorage.getItem('hasSeenStartup');
        if (hasSeenStartup) {
            setShowStartup(false);
        } else {
            const timer = setTimeout(() => {
                setShowStartup(false);
                sessionStorage.setItem('hasSeenStartup', 'true');
            }, 2500);
            return () => clearTimeout(timer);
        }

        const loadInitialData = async () => {
            try {
                const [catData, statsData, blogData] = await Promise.all([
                    api.fetchCategories(),
                    api.fetchPublicStats(),
                    api.fetchBlogs()
                ]);
                setCategories(catData.slice(0, 6));
                setStats(statsData);
                setBlogs(blogData.slice(0, 3)); // Only show top 3 on landing
            } catch (err) { console.error(err); }
            finally { setLoading(false); }
        };
        loadInitialData();
    }, []);

    const LogoIcon = ({ label }) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', padding: '0 2rem' }}>
            <div style={{ width: '45px', height: '45px', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', fontWeight: '900', fontSize: '0.9rem', backdropFilter: 'blur(5px)' }}>
                {label.charAt(0)}
            </div>
            <span style={{ fontWeight: '700', fontSize: '0.9rem', whiteSpace: 'nowrap', color: 'var(--text-muted)' }}>{label} University</span>
        </div>
    );

    return (
        <div style={{ minHeight: '100vh', background: '#020617', color: 'white', overflowX: 'hidden' }}>
            {/* 1. STARTUP INTRO */}
            <AnimatePresence>
                {showStartup && (
                    <motion.div
                        exit={{ opacity: 0, y: -20, filter: 'blur(20px)' }}
                        style={{ position: 'fixed', inset: 0, background: '#020617', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}
                    >
                        <div style={{ position: 'relative', width: '100px', height: '100px' }}>
                            <motion.div initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
                                <Book size={60} color="var(--primary)" />
                            </motion.div>
                            <motion.div initial={{ y: 50, opacity: 0, rotate: -45 }} animate={{ y: 0, opacity: 1, rotate: 0 }} transition={{ delay: 0.5 }} style={{ position: 'absolute', top: 20, right: -40 }}>
                                <PenTool size={40} color="#06b6d4" />
                            </motion.div>
                        </div>
                        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} style={{ marginTop: '2rem', fontSize: '2rem', letterSpacing: '4px', fontWeight: '900' }}>
                            ETHIO<span style={{ color: 'var(--primary)' }}>HUB</span>
                        </motion.h1>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* 2. HERO SECTION */}
            <section style={{ position: 'relative', paddingTop: '8rem', paddingBottom: '8rem', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {/* Background effects */}
                <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 50%, rgba(0, 99, 65, 0.15) 0%, transparent 50%)', pointerEvents: 'none' }} />

                <div className="container" style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', padding: '0.5rem 1rem', borderRadius: '30px', marginBottom: '2rem', fontSize: 'min(0.85rem, 3.5vw)' }}>
                            <Zap size={14} fill="var(--primary)" color="var(--primary)" />
                            <span style={{ color: '#94a3b8', fontWeight: 600 }}>The Future of National Exams is Here</span>
                        </div>
                        <h1 style={{ fontSize: 'clamp(2.5rem, 8vw, 5rem)', fontWeight: '900', lineHeight: 1.1, letterSpacing: '-0.05em', marginBottom: '1.5rem', position: 'relative' }}>
                            Master Your <br />
                            <span style={{ color: 'var(--primary)', position: 'relative' }}>
                                Exit Exams
                                <svg style={{ position: 'absolute', bottom: -10, left: 0, width: '100%' }} height="12" viewBox="0 0 400 12" fill="none">
                                    <path d="M1 10C50.5 3.5 150.5 1.5 399 10" stroke="#006341" strokeWidth="3" strokeLinecap="round" />
                                </svg>
                            </span> With AI.
                        </h1>
                        <p style={{ maxWidth: '350px', marginInline: 'auto', fontSize: 'clamp(1rem, 4vw, 1.25rem)', color: '#94a3b8', marginBottom: '3rem', lineHeight: 1.6 }}>
                            Transform static PDFs into interactive, AI-powered national digital exams. Secure, centralized, and precision-built for academic excellence.
                        </p>

                        <div className="flex gap-1 justify-center flex-row-mobile-column">
                            {!isLoggedIn ? (
                                <>
                                    <Link href="/register">
                                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="modern-btn" style={{ padding: '1.2rem 3rem', fontSize: '1.1rem' }}>
                                            Start Practicing <Rocket size={20} />
                                        </motion.button>
                                    </Link>
                                    <Link href="/login">
                                        <motion.button whileHover={{ scale: 1.05 }} className="modern-btn" style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', boxShadow: 'none' }}>
                                            Candidate Login
                                        </motion.button>
                                    </Link>
                                </>
                            ) : (
                                <Link href={role === 'admin' ? '/admin' : '/dashboard'}>
                                    <motion.button whileHover={{ scale: 1.05 }} className="modern-btn" style={{ padding: '1.2rem 3rem', fontSize: '1.1rem' }}>
                                        Access Dashboard <ArrowRight size={20} />
                                    </motion.button>
                                </Link>
                            )}
                        </div>
                    </motion.div>

                    {/* Horizontal Marquee */}
                    <div style={{ marginTop: '8rem', opacity: 0.6 }}>
                        <div style={{ fontSize: '0.8rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '4px', color: '#475569', marginBottom: '3rem' }}>Powering Students From</div>
                        <div style={{ display: 'flex', overflow: 'hidden', maskImage: 'linear-gradient(to right, transparent, black 15%, black 85%, transparent)' }}>
                            <motion.div
                                animate={{ x: [0, -1500] }}
                                transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
                                style={{ display: 'flex', whiteSpace: 'nowrap' }}
                            >
                                {["AAU", "ASTU", "BDU", "JU", "HU", "MU", "AMU", "DDU", "DBU", "WU", "WCU", "BU"].map(u => <LogoIcon key={u} label={u} />)}
                                {["AAU", "ASTU", "BDU", "JU", "HU", "MU", "AMU", "DDU", "DBU", "WU", "WCU", "BU"].map(u => <LogoIcon key={u + '2'} label={u} />)}
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. AI TRANSFORMATION SHOWCASE (Fully Responsive & Staggered) */}
            <section style={{ padding: '8rem 2rem', background: '#020617', overflow: 'hidden' }}>
                <div className="container">
                    <motion.div
                        initial={{ opacity: 0, y: 50 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        style={{ textAlign: 'center', marginBottom: '6rem' }}
                    >
                        <span style={{ color: 'var(--primary)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '4px', fontSize: '0.8rem' }}>Revolutionary Technology</span>
                        <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 900, marginTop: '1.5rem', letterSpacing: '-2px', lineHeight: 1.1 }}>
                            From Static Paper to <br className="hide-mobile" /> <span style={{ color: 'var(--primary)' }}>Interactive Intelligence</span>
                        </h2>
                        <p style={{ color: '#64748b', marginTop: '1.5rem', maxWidth: '600px', marginInline: 'auto', fontSize: '1.1rem' }}>Our AI engine deeply analyzes complex PDFs and images to generate a perfect computer-based exam environment.</p>
                    </motion.div>

                    <div style={{ position: 'relative', maxWidth: '1100px', marginInline: 'auto' }}>
                        <div style={{
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            width: 'min(400px, 80vw)',
                            height: 'min(400px, 80vw)',
                            background: 'radial-gradient(circle, rgba(0, 99, 65, 0.1) 0%, transparent 70%)',
                            filter: 'blur(60px)',
                            zIndex: 0
                        }} />

                        <div className="flex align-center justify-between flex-row-mobile-column" style={{ position: 'relative', zIndex: 1, gap: '2rem' }}>
                            {/* Input Phase */}
                            <motion.div
                                initial={{ opacity: 0, x: -50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: 0.1 }}
                                className="premium-card w-full-mobile"
                                style={{ padding: '2.5rem 1.5rem', textAlign: 'center', flex: 1 }}
                            >
                                <motion.div animate={{ y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 4 }}>
                                    <div style={{ width: '60px', height: '60px', background: 'rgba(255,255,255,0.05)', borderRadius: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
                                        <FileText size={30} color="#94a3b8" />
                                    </div>
                                </motion.div>
                                <h4 style={{ fontWeight: 900, fontSize: '1.2rem', marginBottom: '0.8rem' }}>Static Content</h4>
                                <p style={{ fontSize: '0.85rem', color: '#64748b' }}>Any PDF or phone-photo of any exam paper.</p>
                            </motion.div>

                            {/* Connection Engine */}
                            <motion.div
                                initial={{ opacity: 0, scale: 0.5 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ type: "spring", stiffness: 100, delay: 0.4 }}
                                style={{ position: 'relative', width: '100px', height: '100px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                                className="hide-mobile"
                            >
                                <div style={{ width: '90px', height: '90px', background: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 30px rgba(0,99,65,0.4)' }}>
                                    <Zap size={36} color="white" />
                                </div>
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ repeat: Infinity, duration: 10, ease: 'linear' }}
                                    style={{ position: 'absolute', inset: -10, border: '2px dashed rgba(0,99,65,0.3)', borderRadius: '50%' }}
                                />
                            </motion.div>

                            {/* Output Phase */}
                            <motion.div
                                initial={{ opacity: 0, x: 50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: 0.7 }}
                                className="premium-card w-full-mobile"
                                style={{ padding: '2.5rem 1.5rem', border: '1px solid var(--primary)', background: 'rgba(0, 99, 65, 0.05)', flex: 1 }}
                            >
                                <div style={{ marginBottom: '1.5rem' }}>
                                    {[1, 2, 3].map(i => (
                                        <motion.div key={i} animate={{ scaleX: [0, 1] }} transition={{ delay: 1 + (i * 0.1) }} style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', marginBottom: '0.5rem', overflow: 'hidden' }}>
                                            <motion.div animate={{ x: ['-100%', '100%'] }} transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }} style={{ width: '50%', height: '100%', background: 'var(--primary)' }} />
                                        </motion.div>
                                    ))}
                                </div>
                                <h4 style={{ fontWeight: 900, fontSize: '1.2rem', marginBottom: '0.8rem' }}>Interactive System</h4>
                                <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Ready-to-take simulation with scoring insights.</p>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </section>



            {/* 4. CATEGORIES SECTION (Unique Scroll) */}
            <section style={{ padding: '8rem 2rem' }} className="container">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '4rem', gap: '2rem' }} className="flex-row-mobile-column">
                    <div>
                        <motion.h2
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            style={{ fontSize: 'calc(2rem + 1vw)', fontWeight: 900, letterSpacing: '-1.5px' }}
                        >
                            Explore <span style={{ color: 'var(--primary)' }}>Exam Streams</span>
                        </motion.h2>
                        <p style={{ color: '#94a3b8', marginTop: '0.5rem' }}>Dynamic categories updated for all departments</p>
                    </div>
                    <Link href="/dashboard" style={{ color: 'var(--primary)', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>Explore All <ArrowRight size={18} /></Link>
                </div>

                <div className="grid grid-3 grid-mobile-single">
                    {categories.map((cat, i) => (
                        <motion.div
                            key={cat.id}
                            initial={{ opacity: 0, scale: 0.8 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            whileHover={{ y: -12, borderColor: 'var(--primary)' }}
                            transition={{
                                delay: i * 0.1,
                                type: "spring",
                                stiffness: 200
                            }}
                            viewport={{ once: true }}
                            style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '28px', padding: '3.5rem 2rem', position: 'relative', overflow: 'hidden' }}
                        >
                            <div style={{ position: 'absolute', top: -30, right: -30, fontSize: '8rem', opacity: 0.03, pointerEvents: 'none' }}>🎓</div>
                            <h3 style={{ fontSize: '1.6rem', fontWeight: 900, marginBottom: '1rem', position: 'relative' }}>{cat.name}</h3>
                            <p style={{ color: '#64748b', lineHeight: 1.6, marginBottom: '2.5rem', fontSize: '0.95rem' }}>Verified resources including Exit Exams, Model tests and Department-specific papers.</p>
                            <Link href="/register" className="modern-btn" style={{ background: 'rgba(255,255,255,0.05)', boxShadow: 'none', padding: '0.8rem 1.5rem', border: '1px solid rgba(255,255,255,0.05)' }}>
                                Browse <ChevronRight size={16} />
                            </Link>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* 5. RECENT BLOGS (Newly Added) */}
            <section style={{ padding: '8rem 2rem', background: 'rgba(255,255,255,0.01)' }}>
                <div className="container">
                    <div style={{ textAlign: 'center', marginBottom: '5rem' }}>
                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            style={{ fontSize: 'calc(2rem + 1vw)', fontWeight: 900, letterSpacing: '-1.5px' }}
                        >
                            Academic <span style={{ color: 'var(--primary)' }}>Insights</span>
                        </motion.h2>
                        <p style={{ color: '#94a3b8', marginTop: '0.8rem' }}>Stay updated with the latest exam strategies and university news.</p>
                    </div>

                    <div className="grid grid-3 grid-mobile-single">
                        {blogs.map((post, i) => (
                            <motion.div
                                key={post.id}
                                initial={{ opacity: 0, y: 50 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.2 }}
                                viewport={{ once: true }}
                                className="premium-card"
                                style={{ padding: '2rem', display: 'flex', flexDirection: 'column' }}
                            >
                                <div style={{ height: '200px', background: 'linear-gradient(135deg, #0f172a, #006341)', borderRadius: '16px', marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Layout size={48} color="rgba(255,255,255,0.1)" />
                                </div>
                                <span style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '0.8rem', display: 'block' }}>Update</span>
                                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1.2rem', lineHeight: 1.4 }}>{post.title}</h3>
                                <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '2rem', flexGrow: 1 }}>{post.content?.substring(0, 100)}...</p>
                                <Link href="/blog" style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'white' }}>
                                    Read Article <ArrowRight size={16} color="var(--primary)" />
                                </Link>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* 5. FINAL CTA */}
            <section style={{ py: '10rem', position: 'relative' }}>
                <div className="container" style={{ textAlign: 'center' }}>
                    <div style={{ background: 'linear-gradient(135deg, #006341 0%, #064e3b 100%)', padding: '6rem 2rem', borderRadius: '40px', position: 'relative', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.4)' }}>
                        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'url("https://www.transparenttextures.com/patterns/cubes.png")', opacity: 0.1 }} />
                        <h2 style={{ fontSize: 'calc(2rem + 2vw)', fontWeight: 900, marginBottom: '2rem' }}>Ready to Crush Your Exams?</h2>
                        <p style={{ maxWidth: '600px', marginInline: 'auto', opacity: 0.8, fontSize: '1.2rem', marginBottom: '3rem' }}>Join 10,000+ students already mastering their future with the nation's smartest exam resource platform.</p>
                        <div className="flex gap-1 justify-center">
                            <Link href="/register">
                                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} className="modern-btn" style={{ background: 'white', color: 'var(--primary)', padding: '1.2rem 3rem' }}>
                                    Create My Account <Rocket size={20} />
                                </motion.button>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Mobile Sticky CTA */}
            <div className="show-mobile" style={{ position: 'fixed', bottom: '2rem', left: '1rem', right: '1rem', zIndex: 100 }}>
                <Link href="/register">
                    <button style={{ width: '100%', padding: '1.2rem', borderRadius: '16px', background: 'var(--primary)', color: 'white', fontWeight: 900, fontSize: '1.1rem', boxShadow: '0 10px 30px rgba(0,99,65,0.5)', border: 'none' }}>
                        Start Practicing Now ⚡
                    </button>
                </Link>
            </div>
        </div>
    );
}
