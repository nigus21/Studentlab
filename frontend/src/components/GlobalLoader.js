'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

let globalShowLoader = () => { };

export const setGlobalLoading = (isLoading) => {
    globalShowLoader(isLoading);
};

export default function GlobalLoader() {
    const [isLoading, setIsLoading] = useState(false);
    const [activeIconIndex, setActiveIconIndex] = useState(0);
    const [startPosition, setStartPosition] = useState({ x: 0, y: 0 });

    const icons = ['📚', '🎓', '📝', '🏛️', '📓', '✏️', '🔬', '💡'];

    useEffect(() => {
        globalShowLoader = setIsLoading;
    }, []);

    /* ---------- AUTO STOP ---------- */
    useEffect(() => {
        if (!isLoading) return;

        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 2000); // 2 seconds duration as requested

        return () => clearTimeout(timer);
    }, [isLoading]);

    /* ---------- ICON FLOW ---------- */
    useEffect(() => {
        if (!isLoading) return;

        const interval = setInterval(() => {
            setActiveIconIndex(prev => (prev + 1) % icons.length);

            const directions = [
                { x: -800, y: -500 },
                { x: 800, y: -500 },
                { x: -800, y: 500 },
                { x: 800, y: 500 },
                { x: -900, y: 0 },
                { x: 900, y: 0 },
                { x: 0, y: -700 },
                { x: 0, y: 700 },
            ];

            setStartPosition(
                directions[Math.floor(Math.random() * directions.length)]
            );

        }, 400);

        return () => clearInterval(interval);
    }, [isLoading]);

    return (
        <AnimatePresence>
            {isLoading && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.8, ease: "easeInOut" } }}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(255,255,255,0.95)',
                        backdropFilter: 'blur(15px)',
                        zIndex: 99999,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden'
                    }}
                >
                    <motion.div
                        key={activeIconIndex}
                        initial={{
                            x: startPosition.x,
                            y: startPosition.y,
                            opacity: 0,
                            scale: 0.4,
                            rotate: -20,
                            filter: 'blur(10px)'
                        }}
                        animate={{
                            x: 0,
                            y: 0,
                            opacity: 1,
                            scale: 1.4,
                            rotate: 5,
                            filter: 'blur(0px)'
                        }}
                        transition={{
                            duration: 0.6,
                            ease: [0.22, 1, 0.36, 1]
                        }}
                        style={{
                            fontSize: '6rem',
                            position: 'absolute',
                        }}
                    >
                        {icons[activeIconIndex]}
                    </motion.div>

                    <motion.h2
                        animate={{ opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        style={{
                            position: 'absolute',
                            bottom: '15%',
                            fontWeight: 900,
                            letterSpacing: '4px',
                            color: 'var(--primary)',
                            fontSize: '1.2rem',
                            textTransform: 'uppercase'
                        }}
                    >
                        Loading Knowledge...
                    </motion.h2>
                </motion.div>
            )}
        </AnimatePresence>
    );
}