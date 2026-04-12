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
  const { user, profile, signOut } = useAuth();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [analyses, setAnalyses] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedType, setSelectedType] = useState<'pension' | 'insurance' | 'savings'>('pension');
  const [alertCount, setAlertCount] = useState(0);
  const [pendingValidation, setPendingValidation] = useState<{ documentId: string; analysis: AnalysisResult } | null>(null);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    try {
      const { data: docsData } = await supabase
        .from('documents')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      const { data: analysesData } = await supabase
        .from('analysis_results')
        .select('*')
        .eq('user_id', user.id);

      setDocuments(docsData || []);
      setAnalyses(analysesData || []);
      setAlertCount((analysesData || []).filter(a => a.is_high_fee).length);
    } catch (error) {
      console.error('Error loading data:', error);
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
    let documentId: string | null = null;

    try {
      // 1. יצירת רשומה בבסיס הנתונים
      const { data: docData, error: docError } = await supabase
        .from('documents')
        .insert([{
          user_id: user.id,
          document_type: selectedType,
          file_name: file.name,
          status: 'pending',
        }])
        .select().single();

      if (docError) throw docError;
      documentId = docData.id;

      // 2. המרת הקובץ ל-Base64 (במקום חילוץ טקסט שבור)
      const base64File = await extractTextFromPDF(file);

      // 3. קבלת טוקן התחברות
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;

      if (!token) throw new Error('Session expired. Please login again.');

      // 4. שליחה לשרת (Edge Function)
      const analysisResponse = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-document`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            pdfBase64: base64File, // שינינו לשליחת הקובץ המלא
            documentType: selectedType,
          }),
        }
      );

      if (!analysisResponse.ok) {
        const errorData = await analysisResponse.json().catch(() => ({ error: 'Server Error 500' }));
        throw new Error(errorData.error || 'אירעה שגיאה בניתוח הקובץ');
      }

      const analysis = await analysisResponse.json();

      setPendingValidation({
        documentId: docData.id,
        analysis: {
          id: '',
          document_id: docData.id,
          user_id: user.id,
          ...analysis,
          created_at: new Date().toISOString(),
        },
      });
    } catch (error: any) {
      console.error('[DASHBOARD ERROR]', error);
      alert(error.message || 'שגיאה בעיבוד הקובץ');
      if (documentId) {
        await supabase.from('documents').update({ status: 'error' }).eq('id', documentId);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleValidationConfirm = async (validatedData: AnalysisResult) => {
    try {
      await supabase.from('analysis_results').insert([{
        document_id: validatedData.document_id,
        user_id: validatedData.user_id,
        management_fee_percentage: validatedData.management_fee_percentage,
        premium_fee: validatedData.premium_fee,
        asset_fee: validatedData.asset_fee,
        monthly_cost: validatedData.monthly_cost,
        market_average: validatedData.market_average,
        is_high_fee: validatedData.is_high_fee,
        lifetime_loss_30_years: validatedData.lifetime_loss_30_years,
        fee_breakdown: validatedData.fee_breakdown,
      }]);

      await supabase.from('documents').update({ status: 'processed' }).eq('id', validatedData.document_id);
      setPendingValidation(null);
      loadData();
    } catch (error) {
      console.error('Error saving data:', error);
      alert('אירעה שגיאה בשמירת הנתונים');
    }
  };

  // ... שאר ה-JSX נשאר אותו דבר (StatCards, Table וכו')
  // הוסף כאן את ה-Return של ה-JSX המקורי שלך
  return (
    <div dir="rtl" className="min-h-screen bg-gray-50">
       {/* UI Code here... */}
       {/* (שים לב להשתמש בקוד ה-UI מהקובץ הקודם ששלחת לי) */}
       <nav className="bg-white shadow-sm">...</nav>
       <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">...</main>
       {pendingValidation && (
         <ValidationForm
           analysis={pendingValidation.analysis}
           onConfirm={handleValidationConfirm}
           onCancel={() => setPendingValidation(null)}
         />
       )}
    </div>
  );
}

// StatCard Component...