import { useState, useEffect } from 'react';
import { ArrowRight, AlertTriangle, FileText } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Document, AnalysisResult } from '../lib/supabase';

interface AlertsPageProps {
  onBack: () => void;
  onViewResult: (documentId: string) => void;
}

type AlertItem = {
  document: Document;
  analysis: AnalysisResult;
};

export default function AlertsPage({ onBack, onViewResult }: AlertsPageProps) {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAlerts();
  }, [user]);

  const loadAlerts = async () => {
    if (!user) return;

    try {
      const { data: analysesData } = await supabase
        .from('analysis_results')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_high_fee', true);

      if (analysesData && analysesData.length > 0) {
        const documentIds = analysesData.map(a => a.document_id);
        const { data: documentsData } = await supabase
          .from('documents')
          .select('*')
          .in('id', documentIds);

        const alertItems: AlertItem[] = analysesData.map(analysis => ({
          document: documentsData?.find(d => d.id === analysis.document_id)!,
          analysis,
        })).filter(item => item.document);

        setAlerts(alertItems);
      }
    } catch (error) {
      console.error('Error loading alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDocumentTypeName = (type: string) => {
    switch (type) {
      case 'pension': return 'פנסיה';
      case 'insurance': return 'ביטוח';
      case 'savings': return 'חיסכון';
      default: return type;
    }
  };

  if (loading) {
    return (
      <div dir="rtl" className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">טוען התראות...</p>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <ArrowRight className="w-5 h-5" />
            חזור לדשבורד
          </button>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <AlertTriangle className="w-8 h-8 text-red-600" />
            <h1 className="text-3xl font-bold text-gray-900">התראות על עמלות גבוהות</h1>
          </div>
          <p className="text-gray-600 text-lg">
            זיהינו {alerts.length} {alerts.length === 1 ? 'מסמך' : 'מסמכים'} עם עמלות גבוהות מהממוצע
          </p>
        </div>

        {alerts.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-8 h-8 text-green-600" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">אין התראות כרגע</h2>
            <p className="text-gray-600 max-w-md mx-auto">
              כל העמלות שלך נמצאות בטווח סביר ביחס לממוצע השוק. נעדכן אותך אם נזהה משהו חריג.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {alerts.map(({ document, analysis }) => {
              const feeComparison = ((analysis.management_fee_percentage - analysis.market_average) / analysis.market_average) * 100;
              const potentialMonthlySavings = analysis.monthly_cost * (feeComparison / 100);
              const potentialYearlySavings = potentialMonthlySavings * 12;

              return (
                <div
                  key={document.id}
                  className="bg-white rounded-xl shadow-sm border-r-4 border-red-500 overflow-hidden hover:shadow-md transition-shadow"
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <FileText className="w-6 h-6 text-red-600" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900 mb-1">
                            {document.file_name}
                          </h3>
                          <p className="text-gray-600">
                            {getDocumentTypeName(document.document_type)} • {new Date(document.upload_date).toLocaleDateString('he-IL')}
                          </p>
                        </div>
                      </div>
                      <div className="text-left">
                        <span className="inline-flex items-center gap-2 bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-medium">
                          <AlertTriangle className="w-4 h-4" />
                          עמלה גבוהה
                        </span>
                      </div>
                    </div>

                    <div className="bg-red-50 rounded-lg p-4 mb-4">
                      <div className="grid md:grid-cols-3 gap-4 text-center">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">דמי הניהול שלך</p>
                          <p className="text-2xl font-bold text-red-700">{analysis.management_fee_percentage}%</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-1">ממוצע השוק</p>
                          <p className="text-2xl font-bold text-gray-900">{analysis.market_average}%</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-1">הפרש</p>
                          <p className="text-2xl font-bold text-red-700">+{feeComparison.toFixed(1)}%</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-blue-50 rounded-lg p-4 mb-4">
                      <h4 className="font-semibold text-gray-900 mb-2">חיסכון פוטנציאלי</h4>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-gray-600">חודשי</p>
                          <p className="text-xl font-bold text-blue-700">₪{potentialMonthlySavings.toFixed(2)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">שנתי</p>
                          <p className="text-xl font-bold text-blue-700">₪{potentialYearlySavings.toFixed(2)}</p>
                        </div>
                        <div className="text-left text-sm text-gray-600 max-w-xs leading-relaxed">
                          על ידי מעבר לתכנית עם דמי ניהול של {analysis.market_average}%
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                      <p className="text-sm text-gray-600">
                        <strong className="font-semibold">המלצה:</strong> כדאי לבדוק אפשרויות לתכניות עם עמלות נמוכות יותר
                      </p>
                      <button
                        onClick={() => onViewResult(document.id)}
                        className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                      >
                        צפה בניתוח המלא
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-xl p-6">
          <p className="text-sm text-gray-700 leading-relaxed">
            <strong className="font-semibold">הערה חשובה:</strong> ההתראות והמידע המוצגים כאן הם למטרות מידע בלבד,
            ואינם מהווים ייעוץ פיננסי או המלצה לביצוע פעולה כלשהי. החיסכון הפוטנציאלי הוא הערכה בלבד.
            אנו ממליצים להתייעץ עם יועץ פיננסי מוסמך לפני קבלת החלטות פיננסיות.
          </p>
        </div>
      </main>
    </div>
  );
}
