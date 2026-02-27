import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Timer, Flag, ChevronLeft, ChevronRight, Save, CheckCircle2, AlertCircle, Award } from 'lucide-react';
import { fetchFileQuestions, startExamAttempt, updateExamProgress, submitExamAttempt } from '@/utils/api';

export default function InteractiveExamViewer({ fileId }) {
    const [questions, setQuestions] = useState([]);
    const [attemptId, setAttemptId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState({});
    const [markedReview, setMarkedReview] = useState([]);
    const [timeRemaining, setTimeRemaining] = useState(0); // in seconds
    const [submitted, setSubmitted] = useState(false);
    const [score, setScore] = useState(0);
    const [error, setError] = useState(null);

    const timerRef = useRef(null);

    useEffect(() => {
        initializeExam();
        return () => clearInterval(timerRef.current);
    }, [fileId]);

    const initializeExam = async () => {
        try {
            // 1. Fetch Questions
            const qs = await fetchFileQuestions(fileId);
            setQuestions(qs);

            // 2. Start or Resume Attempt
            const attempt = await startExamAttempt(fileId);
            setAttemptId(attempt.id);

            if (attempt.status === 'completed') {
                setSubmitted(true);
                setScore(attempt.score);
            } else {
                // Resume state
                setCurrentIndex(attempt.current_question_index || 0);
                setAnswers(JSON.parse(attempt.answers || '{}'));
                setMarkedReview(JSON.parse(attempt.marked_review || '[]'));
                setTimeRemaining(attempt.time_remaining || 7200); // default 2 hours fallback

                // Start timer
                startTimer(attempt.time_remaining || 7200);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const startTimer = (initialTime) => {
        clearInterval(timerRef.current);
        let time = initialTime;
        timerRef.current = setInterval(() => {
            time -= 1;
            setTimeRemaining(time);

            if (time <= 0) {
                clearInterval(timerRef.current);
                handleFinalSubmit(); // Auto submit
            } else if (time % 60 === 0) {
                // Background sync every minute
                syncProgress(time);
            }
        }, 1000);
    };

    const syncProgress = async (currentTime = timeRemaining, customAnswers = answers, customMarked = markedReview, customIndex = currentIndex) => {
        if (!attemptId || submitted) return;
        try {
            await updateExamProgress(attemptId, {
                time_remaining: currentTime,
                current_question_index: customIndex,
                answers: JSON.stringify(customAnswers),
                marked_review: JSON.stringify(customMarked)
            });
        } catch (e) {
            console.error("Auto-save failed", e);
        }
    };

    const handleSelectOption = (index, option) => {
        if (submitted) return;
        const newAnswers = { ...answers, [index]: option };
        setAnswers(newAnswers);
        syncProgress(timeRemaining, newAnswers, markedReview, currentIndex);
    };

    const toggleMarkReview = () => {
        if (submitted) return;
        const newMarked = markedReview.includes(currentIndex)
            ? markedReview.filter(i => i !== currentIndex)
            : [...markedReview, currentIndex];
        setMarkedReview(newMarked);
        syncProgress(timeRemaining, answers, newMarked, currentIndex);
    };

    const jumpToQuestion = (index) => {
        setCurrentIndex(index);
        syncProgress(timeRemaining, answers, markedReview, index);
    };

    const handleNext = () => {
        if (currentIndex < questions.length - 1) {
            jumpToQuestion(currentIndex + 1);
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            jumpToQuestion(currentIndex - 1);
        }
    };

    const handleFinalSubmit = async () => {
        clearInterval(timerRef.current);
        try {
            const finalRes = await submitExamAttempt(attemptId, {
                time_remaining: timeRemaining,
                current_question_index: currentIndex,
                answers: JSON.stringify(answers),
                marked_review: JSON.stringify(markedReview)
            });
            setScore(finalRes.score || 0);
            setSubmitted(true);
        } catch (e) {
            alert("Submission failed: " + e.message);
        }
    };

    const formatTime = (seconds) => {
        if (seconds <= 0) return "00:00";
        const h = Math.floor(seconds / 3600);
        const m = Math.floor((seconds % 3600) / 60);
        const s = seconds % 60;
        if (h > 0) {
            return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        }
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '2rem' }}>
                <div className="spinner"></div>
                <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>Loading CBT Environment...</p>
            </div>
        );
    }

    if (error) return <div style={{ padding: '2rem', textAlign: 'center', color: '#e11d48' }}>Error: {error}</div>;
    if (questions.length === 0) return <div style={{ padding: '2rem', textAlign: 'center' }}>No questions available.</div>;

    if (submitted) {
        const percentage = Math.round((score / questions.length) * 100);
        return (
            <div style={{ padding: '6rem 2rem', textAlign: 'center', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#020617', color: 'white' }}>
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", damping: 12 }}
                >
                    <Award size={80} color="var(--primary)" style={{ marginBottom: '2rem', filter: 'drop-shadow(0 0 20px rgba(0, 99, 65, 0.4))' }} />
                    <h2 style={{ fontSize: '3rem', fontWeight: 900, marginBottom: '1rem', letterSpacing: '-2px' }}>Exam <span style={{ color: 'var(--primary)' }}>Completed</span></h2>

                    <div style={{
                        width: '200px',
                        height: '200px',
                        borderRadius: '50%',
                        border: `12px solid ${percentage >= 50 ? 'var(--primary)' : '#ef4444'}`,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '3rem 0',
                        position: 'relative',
                        boxShadow: `0 0 40px ${percentage >= 50 ? 'rgba(0, 99, 65, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`
                    }}>
                        <div style={{ fontSize: '4.5rem', fontWeight: 900, color: percentage >= 50 ? 'var(--primary)' : '#ef4444' }}>{percentage}<span style={{ fontSize: '2rem' }}>%</span></div>
                        <div style={{ fontSize: '0.9rem', fontWeight: 800, textTransform: 'uppercase', color: '#94a3b8', letterSpacing: '2px' }}>Total Score</div>
                    </div>

                    <p style={{ fontSize: '1.2rem', marginBottom: '3rem', color: '#94a3b8' }}>
                        You correctly answered <span style={{ color: 'white', fontWeight: 800 }}>{score}</span> out of <span style={{ fontWeight: 800 }}>{questions.length}</span> questions.
                    </p>

                    <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
                        <button onClick={() => window.location.href = '/dashboard'} className="modern-btn" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem' }}>
                            Go to My Results
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    const currentQuestion = questions[currentIndex];

    // Timer Color Logic
    let timerColor = '#10b981'; // green
    if (timeRemaining < 600) timerColor = '#f59e0b'; // yellow last 10 mins
    if (timeRemaining < 120) timerColor = '#ef4444'; // red last 2 mins

    return (
        <div style={{ display: 'flex', height: '100%', flexDirection: 'row', background: '#020617', color: 'white' }}>

            {/* Left Area: Main Question Container */}
            <div style={{ flex: 1, padding: '3rem', display: 'flex', flexDirection: 'column', overflowY: 'auto', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <span style={{ background: 'rgba(0, 99, 65, 0.1)', color: 'var(--primary)', padding: '0.4rem 1rem', borderRadius: '30px', fontSize: '0.75rem', fontWeight: 800 }}>QUESTION {currentIndex + 1} OF {questions.length}</span>
                        {markedReview.includes(currentIndex) && (
                            <span style={{ color: '#f59e0b', fontSize: '0.75rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <Flag size={14} fill="#f59e0b" /> REVIEW
                            </span>
                        )}
                    </div>
                    <button
                        onClick={toggleMarkReview}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '0.5rem',
                            background: markedReview.includes(currentIndex) ? 'rgba(245, 158, 11, 0.1)' : 'rgba(255,255,255,0.03)',
                            color: markedReview.includes(currentIndex) ? '#f59e0b' : '#94a3b8',
                            border: `1px solid ${markedReview.includes(currentIndex) ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255,255,255,0.05)'}`,
                            padding: '0.5rem 1.2rem', borderRadius: '30px', fontWeight: 800, cursor: 'pointer', transition: '0.2s', fontSize: '0.8rem'
                        }}
                    >
                        {markedReview.includes(currentIndex) ? 'UNMARK' : 'MARK FOR REVIEW'}
                    </button>
                </div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentIndex}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                        style={{ flex: 1 }}
                    >
                        <h3 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '3.5rem', lineHeight: 1.5, letterSpacing: '-0.5px' }}>
                            {currentQuestion.question_text}
                        </h3>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                            {['A', 'B', 'C', 'D'].map((letter) => {
                                const optionText = currentQuestion[`option_${letter.toLowerCase()}`];
                                if (!optionText) return null;

                                const isSelected = answers[currentIndex] === letter;

                                return (
                                    <motion.div
                                        key={letter}
                                        whileHover={{ x: 5 }}
                                        onClick={() => handleSelectOption(currentIndex, letter)}
                                        style={{
                                            padding: '1.5rem',
                                            borderRadius: '16px',
                                            border: `2px solid ${isSelected ? 'var(--primary)' : 'rgba(255,255,255,0.05)'}`,
                                            background: isSelected ? 'rgba(0, 99, 65, 0.05)' : 'rgba(255,255,255,0.02)',
                                            color: isSelected ? 'white' : '#94a3b8',
                                            cursor: 'pointer',
                                            transition: 'border-color 0.2s, background 0.2s',
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: '1.5rem',
                                            fontSize: '1.15rem',
                                            position: 'relative',
                                            overflow: 'hidden'
                                        }}
                                    >
                                        <div style={{
                                            fontWeight: 900,
                                            background: isSelected ? 'var(--primary)' : 'rgba(255,255,255,0.08)',
                                            color: isSelected ? 'white' : '#64748b',
                                            width: '32px',
                                            height: '32px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            borderRadius: '8px',
                                            fontSize: '0.9rem',
                                            flexShrink: 0
                                        }}>
                                            {letter}
                                        </div>
                                        <div style={{ paddingTop: '2px', fontWeight: isSelected ? 600 : 500 }}>{optionText}</div>
                                        {isSelected && <div style={{ position: 'absolute', right: '1.5rem', top: '1.7rem' }}><CheckCircle2 size={18} color="var(--primary)" /></div>}
                                    </motion.div>
                                );
                            })}
                        </div>
                    </motion.div>
                </AnimatePresence>

                <div style={{ marginTop: '3rem', display: 'flex', justifyContent: 'space-between', paddingTop: '2rem', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                    <button
                        onClick={handlePrev}
                        disabled={currentIndex === 0}
                        style={{
                            padding: '1rem 2rem',
                            background: 'rgba(255,255,255,0.03)',
                            color: currentIndex === 0 ? '#475569' : 'white',
                            border: '1px solid rgba(255,255,255,0.05)',
                            borderRadius: '12px',
                            fontWeight: 800,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.8rem',
                            cursor: currentIndex === 0 ? 'default' : 'pointer'
                        }}
                    >
                        <ChevronLeft size={20} /> PREVIOUS
                    </button>

                    <button
                        onClick={handleNext}
                        disabled={currentIndex === questions.length - 1}
                        style={{
                            padding: '1rem 2rem',
                            background: 'rgba(255,255,255,0.03)',
                            color: currentIndex === questions.length - 1 ? '#475569' : 'white',
                            border: '1px solid rgba(255,255,255,0.05)',
                            borderRadius: '12px',
                            fontWeight: 800,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.8rem',
                            cursor: currentIndex === questions.length - 1 ? 'default' : 'pointer'
                        }}
                    >
                        NEXT <ChevronRight size={20} />
                    </button>
                </div>
            </div>

            {/* Right Area: Control Panel */}
            <div style={{ width: '380px', background: 'rgba(255,255,255,0.01)', borderLeft: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column' }}>

                {/* Timer Control */}
                <div style={{ padding: '2.5rem 2rem', borderBottom: '1px solid rgba(255,255,255,0.05)', textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.8rem', marginBottom: '1.2rem' }}>
                        <Timer size={20} color={timerColor} />
                        <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', letterSpacing: '2px' }}>Time Status</span>
                    </div>
                    <div style={{ fontSize: '3.5rem', fontWeight: 900, color: timerColor, fontFamily: 'Outfit, monospace', letterSpacing: '-2px' }}>
                        {formatTime(timeRemaining)}
                    </div>
                </div>

                {/* Navigation Center */}
                <div style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>Navigation</span>
                        <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: '#94a3b8' }}>
                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--primary)' }}></div> {Object.keys(answers).length}
                            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b' }}></div> {markedReview.length}
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.6rem' }}>
                        {questions.map((_, i) => {
                            const isAnswered = !!answers[i];
                            const isMarked = markedReview.includes(i);
                            const isCurrent = currentIndex === i;

                            return (
                                <button
                                    key={i}
                                    onClick={() => jumpToQuestion(i)}
                                    style={{
                                        aspectRatio: '1',
                                        borderRadius: '10px',
                                        border: `2px solid ${isCurrent ? 'var(--primary)' : isMarked ? '#f59e0b' : isAnswered ? 'rgba(0, 99, 65, 0.3)' : 'rgba(255,255,255,0.05)'}`,
                                        background: isCurrent ? 'rgba(0, 99, 65, 0.1)' : isMarked ? 'rgba(245, 158, 11, 0.1)' : isAnswered ? 'rgba(0, 99, 65, 0.05)' : 'transparent',
                                        color: isCurrent ? 'var(--primary)' : isMarked ? '#f59e0b' : isAnswered ? 'var(--primary)' : '#475569',
                                        fontWeight: 900,
                                        fontSize: '0.9rem',
                                        cursor: 'pointer',
                                        transition: '0.2s',
                                        position: 'relative'
                                    }}
                                >
                                    {i + 1}
                                    {isMarked && <div style={{ position: 'absolute', top: '4px', right: '4px', width: '5px', height: '5px', background: '#f59e0b', borderRadius: '50%' }}></div>}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div style={{ padding: '2rem', background: 'rgba(255,255,255,0.02)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', color: '#94a3b8', fontSize: '0.75rem', marginBottom: '1.5rem', background: 'rgba(0,0,0,0.2)', padding: '0.8rem', borderRadius: '10px' }}>
                        <Save size={14} /> Autosave active - cloud connected
                    </div>
                    <button
                        onClick={() => {
                            if (confirm("Are you sure you want to completely SUBMIT this exam? You cannot modify your answers later.")) {
                                handleFinalSubmit();
                            }
                        }}
                        className="modern-btn"
                        style={{
                            width: '100%',
                            height: '60px',
                            fontSize: '1.1rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.8rem'
                        }}
                    >
                        <CheckCircle2 size={20} /> FINISH & SUBMIT
                    </button>
                </div>

            </div>
        </div>
    );
}
