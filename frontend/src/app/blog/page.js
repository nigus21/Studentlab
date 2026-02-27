'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Calendar, ArrowRight, BookOpen } from 'lucide-react';
import { fetchBlogs } from '@/utils/api';

export default function BlogListPage() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await fetchBlogs();
                setPosts(data);
            } catch (err) { console.error(err); }
            finally { setLoading(false); }
        };
        load();
    }, []);

    return (
        <div style={{ minHeight: '100vh', padding: '10rem 2rem 6rem', background: '#020617', color: 'white' }}>
            <div className="container">
                <div style={{ marginBottom: '6rem' }}>
                    <motion.h1
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        style={{ fontSize: 'calc(2.5rem + 1vw)', fontWeight: '900', marginBottom: '1.5rem', letterSpacing: '-2px' }}
                    >
                        Academic <span style={{ color: 'var(--primary)' }}>Insights</span>
                    </motion.h1>
                    <p style={{ color: '#94a3b8', fontSize: '1.2rem', maxWidth: '600px' }}>The latest shifts in Ethiopian education, exam tips, and AI technology updates.</p>
                </div>

                {loading ? (
                    <div style={{ textAlign: 'center', padding: '10rem' }}><div className="spinner"></div></div>
                ) : (
                    <div style={{ display: 'flex', gap: '2rem', overflowX: 'auto', paddingBottom: '4rem', scrollSnapType: 'x mandatory', WebkitOverflowScrolling: 'touch' }} className="hide-scrollbar">
                        {posts.map((post, i) => (
                            <Link href={`/blog/${post.id}`} key={post.id} style={{ minWidth: '400px', scrollSnapAlign: 'start' }}>
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    whileHover={{ y: -10 }}
                                    className="premium-card"
                                    style={{ height: '550px', display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}
                                >
                                    <div style={{ height: '240px', position: 'relative', overflow: 'hidden' }}>
                                        {post.image_url ? (
                                            <img src={post.image_url} alt={post.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        ) : (
                                            <div style={{ width: '100%', height: '100%', background: 'linear-gradient(45deg, #0f172a, #1e293b)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <BookOpen size={60} color="var(--primary)" opacity={0.3} />
                                            </div>
                                        )}
                                        <div style={{ position: 'absolute', top: '1.5rem', left: '1.5rem', background: 'rgba(0,99,65,0.9)', color: 'white', padding: '0.4rem 1rem', borderRadius: '30px', fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase' }}>
                                            Education
                                        </div>
                                    </div>

                                    <div style={{ padding: '2.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#64748b', fontSize: '0.85rem', marginBottom: '1rem', fontWeight: 600 }}>
                                            <Calendar size={14} />
                                            {new Date(post.created_at).toLocaleDateString()}
                                        </div>
                                        <h3 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '1.5rem', lineHeight: 1.2 }}>{post.title}</h3>
                                        <p style={{ color: '#94a3b8', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '2rem' }}>
                                            {post.excerpt || (post.content.substring(0, 100) + '...')}
                                        </p>
                                        <div style={{ marginTop: 'auto', fontWeight: 800, color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            READ STORY <ArrowRight size={18} />
                                        </div>
                                    </div>
                                </motion.div>
                            </Link>
                        ))}
                    </div>
                )}

                {posts.length === 0 && !loading && (
                    <div style={{ padding: '8rem', textAlign: 'center', background: 'rgba(255,255,255,0.02)', borderRadius: '30px', border: '1px dashed rgba(255,255,255,0.1)' }}>
                        <p style={{ color: '#64748b', fontSize: '1.2rem' }}>Our pens are resting. New insights coming soon.</p>
                    </div>
                )}
            </div>

            <style jsx>{`
                .hide-scrollbar::-webkit-scrollbar { display: none; }
                .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </div>
    );
}
