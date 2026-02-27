'use client';
import { useState, useEffect } from 'react';

let notificationCallback = null;

export const showNotification = (message, type = 'success') => {
    if (notificationCallback) {
        notificationCallback(message, type);
    } else {
        alert(message); // Fallback
    }
};

export default function Notification() {
    const [notification, setNotification] = useState(null);

    useEffect(() => {
        notificationCallback = (message, type) => {
            setNotification({ message, type });
            setTimeout(() => setNotification(null), 4000);
        };
        return () => { notificationCallback = null; };
    }, []);

    if (!notification) return null;

    const bg = notification.type === 'error' ? '#fee2e2' : '#ecfdf5';
    const color = notification.type === 'error' ? '#991b1b' : '#065f46';
    const border = notification.type === 'error' ? '#fecaca' : '#a7f3d0';

    return (
        <div style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            zIndex: 9999,
            padding: '1rem 2rem',
            borderRadius: 'var(--radius)',
            backgroundColor: bg,
            color: color,
            border: `1px solid ${border}`,
            boxShadow: 'var(--shadow)',
            animation: 'slideIn 0.3s ease-out forwards',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontWeight: '600'
        }}>
            <span>{notification.type === 'error' ? '❌' : '✅'}</span>
            {notification.message}
            <style jsx>{`
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            `}</style>
        </div>
    );
}
