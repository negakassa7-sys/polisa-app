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

  // לוגיקת ניווט אקטיבית
  useEffect(() => {
    if (!loading) {
      if (user) {
        // אם מחובר ובדפים הלא נכונים - דחוף לדשבורד
        if (currentPage === 'landing' || currentPage === 'login' || currentPage === 'register') {
          console.log("User detected, redirecting to dashboard...");
          setCurrentPage('dashboard');
        }
      } else {
        // אם לא מחובר ובדפים פנימיים - החזר לנחיתה
        if (currentPage === 'dashboard' || currentPage === 'results' || currentPage === 'alerts') {
          setCurrentPage('landing');
        }
      }
    }
  }, [user, loading, currentPage]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">טוען נתונים...</p>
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

  // פונקציית עזר למניעת דף ריק - Fallback
  const renderCurrentPage = () => {
    console.log("Rendering page:", currentPage); // לוג לדיבאג
    
    switch (currentPage) {
      case 'login':
        return <LoginPage onBack={() => setCurrentPage('landing')} onRegister={() => setCurrentPage('register')} />;
      case 'register':
        return <RegisterPage onBack={() => setCurrentPage('landing')} onLogin={() => setCurrentPage('login')} />;
      case 'dashboard':
        return <Dashboard onViewResults={handleViewResults} onViewAlerts={handleViewAlerts} />;
      case 'results':
        return selectedDocumentId ? 
          <ResultsPage documentId={selectedDocumentId} onBack={() => setCurrentPage('dashboard')} /> : 
          <Dashboard onViewResults={handleViewResults} onViewAlerts={handleViewAlerts} />;
      case 'alerts':
        return <AlertsPage onBack={() => setCurrentPage('dashboard')} onViewResult={handleViewResults} />;
      case 'landing':
      default:
        return <LandingPage onGetStarted={() => setCurrentPage(user ? 'dashboard' : 'register')} />;
    }
  };

  return (
    <div className="min-h-screen">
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