import "./globals.css";
import Header from "@/components/Header";
import Notification from "@/components/Notification";
import GlobalLoader from "@/components/GlobalLoader";

export const metadata = {
  title: "EthioExamHub | National Student Exam Resource Platform",
  description: "Dynamic access to Exit Exams, National Exams, and Model Exams in Ethiopia. Secure and centralized study resources.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <div className="academic-bg">
          <div className="floating-icon" style={{ top: '10%', left: '5%' }}>📚</div>
          <div className="floating-icon" style={{ top: '20%', right: '10%' }}>🎓</div>
          <div className="floating-icon" style={{ bottom: '15%', left: '15%' }}>📝</div>
          <div className="floating-icon" style={{ bottom: '25%', right: '8%' }}>🏛️</div>
          <div className="floating-icon" style={{ top: '50%', left: '2%' }}>📓</div>
        </div>
        <Notification />
        <GlobalLoader />
        <Header />
        <main style={{ minHeight: 'calc(100vh - 70px)' }}>
          {children}
        </main>
        <footer style={{ padding: '2rem 2rem', textAlign: 'center', borderTop: '1px solid var(--border)', marginTop: '4rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>&copy; 2026 EthioExamHub Ethiopia. Supporting Students with Quality Resources.</p>
        </footer>
      </body>
    </html>
  );
}
