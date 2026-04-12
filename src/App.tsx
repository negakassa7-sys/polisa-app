import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import Dashboard from './components/Dashboard';
import ResultsPage from './components/ResultsPage';
import AlertsPage from './components/AlertsPage';

type Page = 'landing' | 'login' | 'register' | 'dashboard' | 'results' | 'alerts';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(null);
  
  // מניעת מסך טעינה קופץ אחרי הכניסה הראשונית
  const [hasFinishedInitialLoad, setHasFinishedInitialLoad] = useState(false);

  useEffect(() => {
    if (!loading) {
      setHasFinishedInitialLoad(true);
      
      // לוגיקת ניווט מבוססת הרשאות בלבד
      if (user) {
        // אם המשתמש מחובר והוא בדף נחיתה/רישום - רק אז נעביר אותו פנימה
        if (['landing', 'login', 'register'].includes(currentPage)) {
          setCurrentPage('dashboard');
        }
      } else {
        // אם המשתמש התנתק - נחזיר אותו לנחיתה
        if (['dashboard', 'results', 'alerts'].includes(currentPage)) {
          setCurrentPage('landing');
        }
      }
    }
  }, [user, loading]); // הסרנו את currentPage מהתלויות כדי לעצור את הלולאה

  // הצגת Spinner רק בטעינה הראשונה של האתר
  if (loading && !hasFinishedInitialLoad) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">מתחבר למערכת...</p>
        </div>
      </div>
    );
  }

  const handleViewResults = (documentId: string) => {
    setSelectedDocumentId(documentId);
    setCurrentPage('results');
  };

  const handleViewAlerts = () => {
    setCurrentPage('alerts');
  };

  // פונקציית הרינדור - מקובעת למניעת קפיצות
  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'login':
        return <LoginPage onBack={() => setCurrentPage('landing')} onRegister={() => setCurrentPage('register')} />;
      case 'register':
        return <RegisterPage onBack={() => setCurrentPage('landing')} onLogin={() => setCurrentPage('login')} />;
      case 'dashboard':
        return <Dashboard onViewResults={handleViewResults} onViewAlerts={handleViewAlerts} />;
      case 'results':
        // תיקון קריטי: אם אין ID, נחזור לדשבורד בשקט בלי רענון
        if (!selectedDocumentId) {
          return <Dashboard onViewResults={handleViewResults} onViewAlerts={handleViewAlerts} />;
        }
        return <ResultsPage documentId={selectedDocumentId} onBack={() => setCurrentPage('dashboard')} />;
      case 'alerts':
        return <AlertsPage onBack={() => setCurrentPage('dashboard')} onViewResult={handleViewResults} />;
      case 'landing':
      default:
        return <LandingPage onGetStarted={() => setCurrentPage(user ? 'dashboard' : 'register')} />;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {renderCurrentPage()}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;