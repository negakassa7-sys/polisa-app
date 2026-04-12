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
  
  // משתנה שמוודא שרק בטעינה הראשונית המוחלטת נראה מסך טעינה
  const [initialLoadComplete, setInitialLoadComplete] = useState(false);

  useEffect(() => {
    if (!loading) {
      setInitialLoadComplete(true);
      
      if (user) {
        // ניווט פנימה רק אם המשתמש נמצא בדפי הרישום/נחיתה
        if (['landing', 'login', 'register'].includes(currentPage)) {
          setCurrentPage('dashboard');
        }
      } else {
        // ניווט החוצה רק אם המשתמש לא מחובר ונמצא בדפים פנימיים
        if (['dashboard', 'results', 'alerts'].includes(currentPage)) {
          setCurrentPage('landing');
        }
      }
    }
  }, [user, loading]);

  // פונקציות ניווט חלקות ללא רענון
  const handleViewResults = (documentId: string) => {
    setSelectedDocumentId(documentId);
    setCurrentPage('results');
  };

  const handleViewAlerts = () => {
    setCurrentPage('alerts');
  };

  // מניעת ה-Spinner המציק: אם כבר נטענו פעם אחת, לא נציג טעינה יותר לעולם
  if (loading && !initialLoadComplete) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">מתחבר למערכת...</p>
        </div>
      </div>
    );
  }

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'login':
        return <LoginPage onBack={() => setCurrentPage('landing')} onRegister={() => setCurrentPage('register')} />;
      case 'register':
        return <RegisterPage onBack={() => setCurrentPage('landing')} onLogin={() => setCurrentPage('login')} />;
      case 'dashboard':
        return <Dashboard onViewResults={handleViewResults} onViewAlerts={handleViewAlerts} />;
      case 'results':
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