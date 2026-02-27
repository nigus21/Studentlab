'use client';
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import * as api from '@/utils/api';
import Link from 'next/link';

function VerifyEmailContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [status, setStatus] = useState('verifying'); // verifying, success, error
    const [message, setMessage] = useState('Verifying your email...');

    useEffect(() => {
        const token = searchParams.get('token');
        if (!token) {
            setStatus('error');
            setMessage('Invalid verification link. No token found.');
            return;
        }

        const verify = async () => {
            try {
                const res = await api.verifyEmail(token);
                setStatus('success');
                setMessage(res.message || 'Email verified successfully!');
                setTimeout(() => router.push('/login'), 3000);
            } catch (err) {
                setStatus('error');
                setMessage(err.message || 'Verification failed. The link may be expired.');
            }
        };

        verify();
    }, [searchParams, router]);

    return (
        <div style={{ maxWidth: '500px', margin: '100px auto', textAlign: 'center' }} className="card animate-fade-in">
            <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>
                {status === 'verifying' && '⏳'}
                {status === 'success' && '✅'}
                {status === 'error' && '❌'}
            </div>
            <h1 style={{ marginBottom: '1rem' }}>
                {status === 'verifying' && 'One Moment...'}
                {status === 'success' && 'Verified!'}
                {status === 'error' && 'Verification Error'}
            </h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>{message}</p>
            
            {status === 'success' && (
                <p style={{ fontSize: '0.9rem' }}>Redirecting you to login...</p>
            )}
            
            {status === 'error' && (
                <Link href="/login" className="glass" style={{
                    padding: '0.8rem 2rem',
                    backgroundColor: 'var(--primary)',
                    color: 'white',
                    borderRadius: 'var(--radius)',
                    textDecoration: 'none',
                    fontWeight: '700'
                }}>Go to Login</Link>
            )}
        </div>
    );
}

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <VerifyEmailContent />
        </Suspense>
    );
}
