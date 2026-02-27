"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, LogOut, LayoutDashboard, User, Shield, Info, BookOpen, GraduationCap } from 'lucide-react';
import * as api from '@/utils/api';

export default function Header() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState(null);
  const [settings, setSettings] = useState({ platform_name: 'EthioExamHub', platform_logo: null });
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('role');
    setIsLoggedIn(!!token);
    setRole(userRole);

    const loadSettings = async () => {
      try {
        const data = await api.fetchPublicSettings();
        setSettings(data);
        if (data.platform_favicon) {
          let link = document.querySelector("link[rel~='icon']");
          if (!link) {
            link = document.createElement('link');
            link.rel = 'icon';
            document.getElementsByTagName('head')[0].appendChild(link);
          }
          link.href = `${process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'}/${data.platform_favicon}`;
        }
      } catch (err) {
        console.error("Failed to load branding", err);
      }
    };
    loadSettings();
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    setIsLoggedIn(false);
    setRole(null);
    setIsMenuOpen(false);
    router.push('/');
    window.location.reload();
  };

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

  return (
    <header style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 1000,
      height: '80px',
      display: 'flex',
      alignItems: 'center',
      background: 'rgba(2, 6, 23, 0.7)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(255,255,255,0.05)'
    }}>
      <div className="container flex justify-between align-center" style={{ width: '100%', flexDirection: 'row' }}>
        <Link href="/" onClick={() => setIsMenuOpen(false)} style={{
          fontSize: '1.4rem',
          fontWeight: '900',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          gap: '0.8rem',
          textDecoration: 'none'
        }}>
          {settings.platform_logo ? (
            <img src={`${API_BASE}/${settings.platform_logo}`} alt="Logo" style={{ height: '40px', objectFit: 'contain' }} />
          ) : (
            <div style={{ background: 'var(--primary)', padding: '6px', borderRadius: '10px' }}><Shield size={24} /></div>
          )}
          <span style={{ letterSpacing: '-1px', textTransform: 'uppercase', fontStyle: 'italic', fontSize: '1.1rem' }}>
            Ethio<span style={{ color: 'var(--primary)' }}>Hub</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="flex gap-2 align-center hide-mobile">
          {['Exams', 'Categories', 'Blog'].map((item) => (
            <Link key={item} href={`/${item.toLowerCase()}`} style={{ fontWeight: '600', color: '#94a3b8', fontSize: '0.95rem' }} className="hover-link">
              {item}
            </Link>
          ))}
          <div style={{ width: '1px', height: '20px', backgroundColor: 'rgba(255,255,255,0.1)', margin: '0 0.5rem' }}></div>
          {isLoggedIn ? (
            <div className="flex align-center gap-1">
              <Link href={role === 'admin' ? "/admin" : "/dashboard"} style={{
                padding: '0.6rem 1.5rem',
                borderRadius: '30px',
                background: 'var(--primary)',
                color: 'white',
                fontWeight: '700',
                fontSize: '0.9rem',
                boxShadow: '0 10px 20px rgba(0,99,65,0.2)'
              }}>
                Dashboard
              </Link>
              <button onClick={handleLogout} style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '0.6rem', borderRadius: '50%', color: '#ef4444' }}><LogOut size={18} /></button>
            </div>
          ) : (
            <>
              <Link href="/login" style={{ fontWeight: '700', color: 'white', fontSize: '0.95rem' }}>Login</Link>
              <Link href="/register" className="modern-btn" style={{ padding: '0.6rem 1.5rem', fontSize: '0.9rem' }}>Get Started</Link>
            </>
          )}
        </nav>

        {/* Mobile Burger */}
        <button
          className="show-mobile"
          onClick={() => setIsMenuOpen(true)}
          style={{ background: 'none', color: 'white' }}
        >
          <Menu size={28} />
        </button>

        {/* Framer Mobile Drawer */}
        <AnimatePresence>
          {isMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMenuOpen(false)}
                style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', zIndex: 1999 }}
              />
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                style={{
                  position: 'fixed',
                  top: 0,
                  right: 0,
                  width: '300px',
                  height: '100vh',
                  background: '#020617',
                  zIndex: 2000,
                  padding: '2.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  borderLeft: '1px solid rgba(255,255,255,0.1)'
                }}
              >
                <div className="flex justify-between align-center" style={{ marginBottom: '4rem' }}>
                  <span style={{ fontWeight: '900', color: 'white', fontSize: '1.2rem' }}>Menu</span>
                  <button onClick={() => setIsMenuOpen(false)} style={{ background: 'none', color: '#94a3b8' }}><X size={24} /></button>
                </div>

                <nav className="flex gap-2" style={{ flexDirection: 'column' }}>
                  {isLoggedIn ? (
                    /* Dashboard Specific Links */
                    <>
                      {[
                        { name: 'Overview', href: '/dashboard?tab=dashboard', icon: <LayoutDashboard size={20} /> },
                        { name: 'Browse Exams', href: '/dashboard?tab=library', icon: <BookOpen size={20} /> },
                        { name: 'My Progress', href: '/dashboard?tab=history', icon: <GraduationCap size={20} /> },
                        { name: 'Public Site', href: '/', icon: <Shield size={20} /> },
                      ].map(item => (
                        <Link key={item.name} href={item.href} onClick={() => setIsMenuOpen(false)} style={{
                          fontSize: '1.2rem',
                          fontWeight: '600',
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '1rem',
                          padding: '1rem 0'
                        }}>
                          <span style={{ color: 'var(--primary)' }}>{item.icon}</span>
                          {item.name}
                        </Link>
                      ))}
                    </>
                  ) : (
                    /* Public Links */
                    [
                      { name: 'Home', href: '/', icon: <Shield size={20} /> },
                      { name: 'Exams', href: '/dashboard', icon: <BookOpen size={20} /> },
                      { name: 'Categories', href: '/dashboard', icon: <LayoutDashboard size={20} /> },
                      { name: 'Blog', href: '/blog', icon: <Info size={20} /> },
                    ].map(item => (
                      <Link key={item.name} href={item.href} onClick={() => setIsMenuOpen(false)} style={{
                        fontSize: '1.2rem',
                        fontWeight: '600',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        padding: '1rem 0'
                      }}>
                        <span style={{ color: 'var(--primary)' }}>{item.icon}</span>
                        {item.name}
                      </Link>
                    ))
                  )}
                </nav>

                <div style={{ marginTop: 'auto' }}>
                  {isLoggedIn ? (
                    <div className="flex gap-1" style={{ flexDirection: 'column' }}>
                      <Link href="/profile" onClick={() => setIsMenuOpen(false)} style={{ padding: '1rem', textAlign: 'center', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: 'white', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                        <User size={18} /> Profile Settings
                      </Link>
                      <button onClick={handleLogout} className="modern-btn w-full" style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>Sign Out</button>
                    </div>
                  ) : (
                    <div className="flex gap-1" style={{ flexDirection: 'column' }}>
                      <Link href="/login" onClick={() => setIsMenuOpen(false)} style={{ padding: '1rem', textAlign: 'center', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: 'white', fontWeight: 700 }}>Login</Link>
                      <Link href="/register" onClick={() => setIsMenuOpen(false)} className="modern-btn" style={{ padding: '1rem' }}>Join Free</Link>
                    </div>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
