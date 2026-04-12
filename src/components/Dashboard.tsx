import { useState, useEffect } from 'react';
import { Shield, Upload, FileText, TrendingDown, AlertCircle, LogOut, Lock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Document, AnalysisResult } from '../lib/supabase';
import { extractTextFromPDF } from '../lib/pdfExtract';
import ValidationForm from './ValidationForm';

interface DashboardProps {
  onViewResults: (documentId: string) => void;
  onViewAlerts: () => void;
}

export default function Dashboard({ onViewResults, onViewAlerts }: DashboardProps) {
  const { user, signOut } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedType, setSelectedType] = useState<'pension' | 'insurance' | 'savings'>('pension');

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    try {
      setLoading(true);
      // שליפת מסמכים עם שמות העמודות החדשים
      const { data: docsData, error: docsError } = await supabase
        .from('documents')
        .select('*')
        .order('created_at', { ascending: false });

      if (docsError) throw docsError;

      const { data: analysesData, error: analError } = await supabase
        .from('analysis_results')
        .select('*');

      if (analError) throw analError;

      setDocuments(docsData || []);
      setAnalyses(analysesData || []);
    } catch (error) {
      console.error('[DASHBOARD_LOAD_ERROR]', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (file.type !== 'application/pdf') {
      alert('אנא העלה קובץ PDF בלבד');
      return;
    }

    setUploading(true);
    try {
      // תיקון: שימוש בשמות העמודות name ו-type כפי שהגדרנו ב-SQL
      const { data: docData, error: docError } = await supabase
        .from('documents')
        .insert([{
          user_id: user.id,
          type: selectedType,
          name: file.name,
          status: 'pending',
        }])
        .select().single();

      if (docError) throw docError;

      alert('הקובץ הועלה בהצלחה וממתין לניתוח');
      loadData();
    } catch (error: any) {
      console.error('[UPLOAD_ERROR]', error);
      alert(error.message || 'שגיאה בהעלאת הקובץ');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center" dir="rtl">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">מעבד נתונים...</p>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50 font-sans">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Shield className="w-8 h-8 text-blue-600" />
            <span className="text-xl font-bold text-gray-900">פוליסה</span>
          </div>
          <button 
            onClick={() => signOut()}
            className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>התנתק</span>
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <header className="mb-10">
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">שלום, נגה</h1>
          <p className="text-gray-600 text-lg">נהל את הפוליסות שלך ובדוק היכן ניתן לחסוך בעמלות.</p>
        </header>

        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100 mb-10">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Upload className="w-6 h-6 text-blue-500" />
            העלאת דוח פוליסה חדש
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">סוג הקופה / ביטוח</label>
              <select 
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as any)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-gray-50 transition-all"
              >
                <option value="pension">קרן פנסיה</option>
                <option value="insurance">ביטוח מנהלים / חיים</option>
                <option value="savings">קופת גמל / השתלמות</option>
              </select>
            </div>
            
            <div className="flex items-end">
              <label className="w-full flex flex-col items-center px-4 py-3 bg-blue-600 text-white rounded-lg shadow-md tracking-wide uppercase border border-blue cursor-pointer hover:bg-blue-700 transition-all gap-2">
                {uploading ? <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" /> : <Upload className="w-5 h-5" />}
                <span className="text-base font-semibold">{uploading ? 'מעלה...' : 'בחר קובץ PDF'}</span>
                <input type="file" className="hidden" accept=".pdf" onChange={handleFileUpload} disabled={uploading} />
              </label>
            </div>
          </div>
        </div>

        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <FileText className="w-6 h-6 text-blue-500" />
            המסמכים שלי
          </h2>
          
          {documents.length === 0 ? (
            <div className="bg-white rounded-xl p-12 text-center border-2 border-dashed border-gray-200">
              <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">עדיין לא הועלו מסמכים. העלה את הדוח הראשון שלך למעלה.</p>
            </div>
          ) : (
            <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-100">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">שם קובץ</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">סוג</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">סטטוס</th>
                    <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">פעולות</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {documents.map((doc) => (
                    <tr key={doc.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{doc.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{doc.type === 'pension' ? 'פנסיה' : doc.type === 'insurance' ? 'ביטוח' : 'גמל'}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${doc.status === 'processed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                          {doc.status === 'processed' ? 'נותח' : 'בטיפול'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button 
                          onClick={() => onViewResults(doc.id)}
                          className="text-blue-600 hover:text-blue-900 font-bold"
                        >
                          צפה בתוצאות
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}