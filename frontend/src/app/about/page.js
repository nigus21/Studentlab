import { motion } from 'framer-motion';
import { Target, Users, Zap, ShieldCheck, Award, Flag } from 'lucide-react';

export default function AboutPage() {
    return (
        <div style={{ minHeight: '100vh', background: '#020617', color: 'white' }}>
            {/* Hero Section */}
            <section style={{
                padding: '12rem 2rem 8rem',
                background: 'radial-gradient(circle at top right, rgba(0, 99, 65, 0.15), transparent 40%)',
                textAlign: 'center',
                position: 'relative'
            }}>
                <div className="container">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <span style={{
                            background: 'rgba(0, 99, 65, 0.1)',
                            color: 'var(--primary)',
                            padding: '0.5rem 1.5rem',
                            borderRadius: '30px',
                            fontSize: '0.8rem',
                            fontWeight: 800,
                            letterSpacing: '2px',
                            textTransform: 'uppercase'
                        }}>Our Mission</span>
                        <h1 style={{ fontSize: 'calc(3rem + 2vw)', fontWeight: 900, marginTop: '2rem', marginBottom: '2rem', letterSpacing: '-3px', lineHeight: 1 }}>
                            Democratizing <span style={{ color: 'var(--primary)' }}>Education</span>
                        </h1>
                        <p style={{ fontSize: '1.25rem', maxWidth: '800px', marginInline: 'auto', color: '#94a3b8', lineHeight: 1.6 }}>
                            We are building Ethiopia's first centralized, AI-powered platform for national exam resources, breaking the barriers to academic success.
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Values Grid */}
            <section style={{ padding: '8rem 2rem' }}>
                <div className="container">
                    <div className="grid grid-3 gap-2">
                        {[
                            { icon: <Target size={40} />, title: "Precision Focus", desc: "Tailored resources for every specific department and year in the Ethiopian curriculum." },
                            { icon: <ShieldCheck size={40} />, title: "Verified Hub", desc: "Every model exam and past paper is verified for accuracy by our expert academic team." },
                            { icon: <Zap size={40} />, title: "Instant Access", desc: "Zero-latency performance, optimized specifically for fast loading on mobile devices." }
                        ].map((item, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.2 }}
                                className="premium-card"
                                style={{ textAlign: 'center' }}
                            >
                                <div style={{ color: 'var(--primary)', marginBottom: '1.5rem', display: 'flex', justifyContent: 'center' }}>{item.icon}</div>
                                <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '1rem' }}>{item.title}</h3>
                                <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: 1.6 }}>{item.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Story Section */}
            <section style={{ padding: '8rem 2rem', background: 'rgba(255,255,255,0.01)' }}>
                <div className="container">
                    <div className="grid grid-2 gap-4 align-center">
                        <motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                        >
                            <h2 style={{ fontSize: '3rem', fontWeight: 900, marginBottom: '2rem', letterSpacing: '-2px' }}>Impact in <span style={{ color: 'var(--primary)' }}>Numbers</span></h2>
                            <p style={{ color: '#94a3b8', fontSize: '1.1rem', lineHeight: 1.8, marginBottom: '3rem' }}>
                                Ethio Exam Hub was founded with a single goal: to help the next generation of Ethiopian students succeed in their critical career milestones.
                                We've grown from a small project to a national platform trusted by thousands of students daily.
                            </p>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                                <div>
                                    <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'white' }}>50K+</div>
                                    <div style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase' }}>Active Students</div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '2.5rem', fontWeight: 900, color: 'white' }}>1.2M</div>
                                    <div style={{ color: 'var(--primary)', fontWeight: 800, fontSize: '0.8rem', textTransform: 'uppercase' }}>Resources Accessed</div>
                                </div>
                            </div>
                        </motion.div>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            style={{
                                height: '500px',
                                background: 'linear-gradient(135deg, #0f172a, #006341)',
                                borderRadius: '40px',
                                position: 'relative',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            <Award size={120} color="white" opacity={0.1} style={{ position: 'absolute' }} />
                            <div className="premium-card" style={{ width: '80%', padding: '2rem', textAlign: 'center', background: 'rgba(255,255,255,0.05)' }}>
                                <Users size={48} color="var(--primary)" style={{ marginBottom: '1rem' }} />
                                <p style={{ fontWeight: 800, fontSize: '1.2rem' }}>Supporting over 45 high-caliber institutions across the nation.</p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Roadmap/Closing */}
            <section style={{ padding: '8rem 2rem', textAlign: 'center' }}>
                <div className="container">
                    <Flag size={60} color="var(--primary)" style={{ marginInline: 'auto', marginBottom: '2rem' }} />
                    <h2 style={{ fontSize: '2.5rem', fontWeight: 900, marginBottom: '1.5rem', letterSpacing: '-1px' }}>Building the future of Ethiopian AI Learning.</h2>
                    <p style={{ color: '#94a3b8', marginBottom: '3rem' }}>Join us as we transform the national digital education landscape.</p>
                    <Link href="/register" className="modern-btn" style={{ padding: '1rem 3rem', fontSize: '1.1rem' }}>Start Your Journey</Link>
                </div>
            </section>
        </div>
    );
}
