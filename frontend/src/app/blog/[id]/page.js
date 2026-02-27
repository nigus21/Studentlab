'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

export default function BlogPostDetail() {
    const params = useParams();
    const router = useRouter();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const API_URL = "http://127.0.0.1:8000";

    useEffect(() => {
        fetch(`${API_URL}/blog/${params.id}`)
            .then(res => {
                if (!res.ok) throw new Error("Post not found");
                return res.json();
            })
            .then(data => {
                setPost(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                router.push('/blog');
            });
    }, [params.id]);

    if (loading) return <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Loading post...</div>;

    return (
        <article style={{ minHeight: '80vh', padding: '6rem 2rem' }}>
            <div className="container" style={{ maxWidth: '800px' }}>
                <Link href="/blog" style={{ color: 'var(--primary)', fontWeight: '700', marginBottom: '2rem', display: 'inline-block' }}>← Back to Blog</Link>

                <header style={{ marginBottom: '3rem' }}>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                        Published on {new Date(post.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </div>
                    <h1 style={{ fontSize: '3rem', fontWeight: '900', lineHeight: '1.2', marginBottom: '1.5rem' }}>{post.title}</h1>
                    {post.image_url && (
                        <img src={post.image_url} alt={post.title} style={{ width: '100%', borderRadius: '12px', marginTop: '1rem' }} />
                    )}
                </header>

                <div style={{
                    fontSize: '1.1rem',
                    lineHeight: '1.8',
                    color: '#334155',
                    whiteSpace: 'pre-wrap'
                }}>
                    {post.content}
                </div>

                <div style={{ marginTop: '4rem', padding: '2rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <small style={{ color: 'var(--text-muted)' }}>Share this article</small>
                        <div className="flex gap-1" style={{ marginTop: '0.5rem' }}>
                            <div style={{ width: '32px', height: '32px', background: '#e2e8f0', borderRadius: '50%', cursor: 'pointer' }}></div>
                            <div style={{ width: '32px', height: '32px', background: '#e2e8f0', borderRadius: '50%', cursor: 'pointer' }}></div>
                            <div style={{ width: '32px', height: '32px', background: '#e2e8f0', borderRadius: '50%', cursor: 'pointer' }}></div>
                        </div>
                    </div>
                    <Link href="/dashboard" className="glass" style={{ padding: '0.8rem 1.5rem', backgroundColor: 'var(--primary)', color: 'white', borderRadius: '8px', fontWeight: '700' }}>Study Resources</Link>
                </div>
            </div>
        </article>
    );
}
