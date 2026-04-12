import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import Dashboard from './components/Dashboard';
import ResultsPage from './components/ResultsPage';
import AlertsPage from './components/AlertsPage';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<'landing' | 'login' | 'register' | 'dashboard' | 'results' | 'alerts'>('landing');
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(null);

  useEffect(() => {
    // ניווט אוטומטי רק כשמצב הטעינה מסתיים והמשתמש מזוהה
    if (!loading) {
      if (user) {
        if (['landing', 'login', 'register'].includes(currentPage)) {
          setCurrentPage('dashboard');
        }
      } else {
        if (['dashboard', 'results', 'alerts'].includes(currentPage)) {
          setCurrentPage('landing');
        }
      }
    }
  }, [user, loading]);

  // ביטלנו את ה-if (loading) שהיה תוקע את המסך
  // אם המערכת בטעינה, היא פשוט תציג את הדף הנוכחי (landing) עד שהיא תתחבר
  
  const renderPage = () => {
    switch (currentPage) {
      case 'login': return <LoginPage onBack={() => setCurrentPage('landing')} onRegister={() => setCurrentPage('register')} />;
      case 'register': return <RegisterPage onBack={() => setCurrentPage('landing')} onLogin={() => setCurrentPage('login')} />;
      case 'dashboard': return <Dashboard onViewResults={(id) => { setSelectedDocumentId(id); setCurrentPage('results'); }} onViewAlerts={() => setCurrentPage('alerts')} />;
      case 'results': return selectedDocumentId ? <ResultsPage documentId={selectedDocumentId} onBack={() => setCurrentPage('dashboard')} /> : <Dashboard onViewResults={(id) => { setSelectedDocumentId(id); setCurrentPage('results'); }} onViewAlerts={() => setCurrentPage('alerts')} />;
      case 'alerts': return <AlertsPage onBack={() => setCurrentPage('dashboard')} onViewResult={(id) => { setSelectedDocumentId(id); setCurrentPage('results'); }} />;
      default: return <LandingPage onGetStarted={() => setCurrentPage(user ? 'dashboard' : 'register')} />;
    }
  };

  return <div className="min-h-screen">{renderPage()}</div>;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}