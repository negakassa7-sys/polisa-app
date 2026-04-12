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
  
  // משתנה עזר למניעת קפיצות טעינה לאחר הטעינה הראשונית
  const [hasFinishedInitialLoad, setHasFinishedInitialLoad] = useState(false);

  useEffect(() => {
    if (!loading) {
      setHasFinishedInitialLoad(true);
      
      if (user) {
        // אם מחובר ובדף נחיתה/לוגין - רק אז תעביר לדשבורד
        if (currentPage === 'landing' || currentPage === 'login' || currentPage === 'register') {
          console.log("User detected, moving to dashboard");
          setCurrentPage('dashboard');
        }
      } else {
        // אם לא מחובר ובדף פנימי - החזר לנחיתה
        if (['dashboard', 'results', 'alerts'].includes(currentPage)) {
          setCurrentPage('landing');
        }
      }
    }
  }, [user, loading]); // הסרנו את currentPage מהתלויות כדי למנוע לולאת רענון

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

  const renderCurrentPage = () => {
    console.log("Current App State:", { currentPage, user: !!user });
    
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