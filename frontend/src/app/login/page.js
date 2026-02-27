'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { loginUser } from '@/utils/api';
import { showNotification } from '@/components/Notification';

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [forgotMode, setForgotMode] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const result = await loginUser(email, password);
            if (result.access_token) {
                localStorage.setItem('token', result.access_token);
                localStorage.setItem('user_id', result.user_id);
                const payload = JSON.parse(atob(result.access_token.split('.')[1]));
                localStorage.setItem('role', payload.role);
                localStorage.setItem('user_email', payload.sub);

                showNotification(`Welcome back, ${payload.sub.split('@')[0]}!`);
                window.location.href = payload.role === 'admin' ? '/admin' : '/dashboard';
            }
        } catch (err) {
            const msg = err.message || 'Incorrect Email or Password.';
            showNotification(msg, "error");
            if (msg.includes("verify your email")) {
                router.push('/login?error=verify');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleForgot = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('http://127.0.0.1:8000/auth/forgot-password?email=' + email, { method: 'POST' });
            if (res.ok) {
                showNotification("Reset link sent! Please check your email.");
                setForgotMode(false);
            }
        } catch (err) {
            showNotification("Failed to send reset email.", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container animate-scale-in stagger-1 p-mobile-sm" style={{ maxWidth: '450px', marginTop: '6rem' }}>
            <div className="premium-card">
                {!forgotMode ? (
                    <>
                        <h1 style={{ textAlign: 'center', marginBottom: '1rem', fontSize: '2rem' }}>Welcome Back</h1>
                        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '2.5rem' }}>Login to access your university resources</p>

                        <form onSubmit={handleLogin} className="flex gap-1" style={{ flexDirection: 'column' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Email Address</label>
                                <input
                                    type="email"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="modern-input"
                                    required
                                />
                            </div>
                            <div>
                                <div className="flex justify-between" style={{ flexDirection: 'row' }}>
                                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Password</label>
                                    <button type="button" onClick={() => setForgotMode(true)} style={{ color: 'var(--primary)', border: 'none', background: 'none', cursor: 'pointer', fontSize: '0.85rem' }}>Forgot password?</button>
                                </div>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="modern-input"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="modern-btn w-full"
                                style={{
                                    marginTop: '1.5rem',
                                    opacity: loading ? 0.7 : 1
                                }}
                            >
                                {loading ? 'Logging in...' : 'Login'}
                            </button>
                        </form>
                    </>
                ) : (
                    <>
                        <h1 style={{ textAlign: 'center', marginBottom: '1rem', fontSize: '2rem' }}>Reset Password</h1>
                        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '2.5rem' }}>Enter your email to receive a reset link</p>

                        <form onSubmit={handleForgot} className="flex gap-1" style={{ flexDirection: 'column' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Email Address</label>
                                <input
                                    type="email"
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="modern-input"
                                    required
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={loading}
                                className="modern-btn w-full"
                                style={{
                                    marginTop: '1.5rem',
                                    opacity: loading ? 0.7 : 1
                                }}
                            >
                                {loading ? 'Sending link...' : 'Send Reset Link'}
                            </button>
                            <button type="button" onClick={() => setForgotMode(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Back to Login</button>
                        </form>
                    </>
                )}

                <p style={{ textAlign: 'center', marginTop: '2rem', color: 'var(--text-muted)' }}>
                    Don't have an account? <Link href="/register" style={{ color: 'var(--primary)', fontWeight: '600' }}>Register</Link>
                </p>
            </div>
        </div>
    );
}
