import { useState, useEffect } from 'react';
import { Shield, Upload, FileText, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface DashboardProps {
  onViewResults: (documentId: string) => void;
  onViewAlerts: () => void;
}

export default function Dashboard({ onViewResults, onViewAlerts }: DashboardProps) {
  const { user, signOut } = useAuth();
  const [documents, setDocuments] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [selectedType, setSelectedType] = useState<'pension' | 'insurance' | 'savings'>('pension');

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    try {
      const { data: docsData } = await supabase
        .from('documents')
        .select('*')
        .order('created_at', { ascending: false });

      setDocuments(docsData || []);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    try {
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
      alert('הקובץ הועלה');
      loadData();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setUploading(false);
    }
  };

  // שים לב: אין כאן יותר if (loading) return...
  return (
    <div dir="rtl" className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b p-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Shield className="w-8 h-8 text-blue-600" />
          <span className="text-xl font-bold">פוליסה</span>
        </div>
        <button onClick={() => signOut()} className="flex items-center gap-2 text-gray-600">
          <LogOut className="w-5 h-5" />
          <span>התנתק</span>
        </button>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-6">שלום, נגה</h1>
        
        <div className="bg-white rounded-xl shadow-md p-6 mb-10">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Upload className="w-6 h-6 text-blue-500" />
            העלאת דוח חדש
          </h2>
          <div className="flex gap-4">
            <select 
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value as any)}
              className="flex-1 p-2 border rounded-lg"
            >
              <option value="pension">קרן פנסיה</option>
              <option value="insurance">ביטוח</option>
              <option value="savings">גמל</option>
            </select>
            <label className="bg-blue-600 text-white px-6 py-2 rounded-lg cursor-pointer">
              {uploading ? 'מעלה...' : 'בחר קובץ PDF'}
              <input type="file" className="hidden" accept=".pdf" onChange={handleFileUpload} />
            </label>
          </div>
        </div>

        <div className="bg-white shadow-md rounded-xl overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase">שם קובץ</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase">סטטוס</th>
                <th className="px-6 py-3 text-right text-xs font-bold text-gray-500 uppercase">פעולות</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {documents.length === 0 ? (
                <tr><td colSpan={3} className="px-6 py-10 text-center text-gray-400">אין מסמכים</td></tr>
              ) : (
                documents.map((doc) => (
                  <tr key={doc.id}>
                    <td className="px-6 py-4">{doc.name}</td>
                    <td className="px-6 py-4">{doc.status}</td>
                    <td className="px-6 py-4">
                      <button onClick={() => onViewResults(doc.id)} className="text-blue-600 font-bold">צפה</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}