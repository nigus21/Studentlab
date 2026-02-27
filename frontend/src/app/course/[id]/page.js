import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { showNotification } from '@/components/Notification';

export default function CoursePage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id;

    useEffect(() => {
        if (!localStorage.getItem('token')) {
            showNotification("Please login to access courses", "error");
            router.push('/login');
        }
    }, []);

    const course = {
        id: id,
        name: "Data Structures",
        university: "Addis Ababa University",
        department: "Computer Science",
        year: 2,
        semester: 1
    };

    const files = [
        { id: 1, title: "Lecture 1: Introduction", type: "lecture", date: "2023-10-01", size: "2.4 MB", downloads: 120 },
        { id: 2, title: "Midterm Exam 2022", type: "exam", date: "2023-11-15", size: "1.1 MB", downloads: 450 },
        { id: 3, title: "Assignment 1: Linked Lists", type: "assignment", date: "2023-10-10", size: "0.5 MB", downloads: 85 },
        { id: 4, title: "Lab 3: Binary Trees", type: "lab", date: "2023-10-25", size: "1.8 MB", downloads: 92 },
        { id: 5, title: "Lecture 5: Stacks & Queues", type: "lecture", date: "2023-10-15", size: "3.2 MB", downloads: 110 }
    ];

    const getTypeIcon = (type) => {
        switch (type) {
            case 'lecture': return '📖';
            case 'exam': return '📝';
            case 'assignment': return '📄';
            case 'lab': return '💻';
            default: return '📁';
        }
    };

    return (
        <div style={{ minHeight: '100vh', background: '#020617', color: 'white', padding: '10rem 2rem 6rem' }}>
            <div className="container">
                <div style={{ marginBottom: '4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                    >
                        <Link href="/dashboard" style={{ color: 'var(--primary)', fontWeight: 800, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                            ← RETURN TO DASHBOARD
                        </Link>
                        <h1 style={{ fontSize: '3.5rem', fontWeight: 900, marginBottom: '0.5rem', letterSpacing: '-2px' }}>{course.name}</h1>
                        <p style={{ color: '#94a3b8', fontSize: '1.2rem', fontWeight: 500 }}>{course.university} • {course.department} • Year {course.year}</p>
                    </motion.div>

                    <Link href="/request" className="modern-btn" style={{ padding: '0.8rem 1.5rem', fontSize: '0.9rem' }}>
                        Request missing files
                    </Link>
                </div>

                <div className="premium-card" style={{ padding: 0, overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <th style={{ padding: '1.5rem 2rem', color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 800 }}>Resource Name</th>
                                <th style={{ padding: '1.5rem 1rem', color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 800 }}>Type</th>
                                <th style={{ padding: '1.5rem 2rem', textAlign: 'right', color: '#64748b', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 800 }}>Access</th>
                            </tr>
                        </thead>
                        <tbody>
                            {files.map((file, i) => (
                                <motion.tr
                                    key={file.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: '0.2s' }}
                                >
                                    <td style={{ padding: '1.5rem 2rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                                            <div style={{ width: '45px', height: '45px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
                                                {getTypeIcon(file.type)}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'white' }}>{file.title}</div>
                                                <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.2rem' }}>Added {file.date} • {file.size}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '1.5rem 1rem' }}>
                                        <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--primary)', background: 'rgba(0,99,65,0.1)', padding: '0.3rem 0.8rem', borderRadius: '30px', textTransform: 'uppercase' }}>
                                            {file.type}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1.5rem 2rem', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                                            <button style={{ background: 'none', border: 'none', color: '#94a3b8', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' }}>Preview</button>
                                            <button className="modern-btn" style={{ padding: '0.5rem 1.2rem', fontSize: '0.85rem' }}>Get File</button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
