import { useState, useEffect } from 'react';
import { ArrowRight, TrendingUp, TrendingDown, AlertTriangle, CheckCircle } from 'lucide-react';
import { supabase, Document, AnalysisResult } from '../lib/supabase';

interface ResultsPageProps {
  documentId: string;
  onBack: () => void;
}

export default function ResultsPage({ documentId, onBack }: ResultsPageProps) {
  const [document, setDocument] = useState<Document | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResults();
  }, [documentId]);

  const loadResults = async () => {
    try {
      const { data: docData } = await supabase
        .from('documents')
        .select('*')
        .eq('id', documentId)
        .single();

      const { data: analysisData } = await supabase
        .from('analysis_results')
        .select('*')
        .eq('document_id', documentId)
        .single();

      setDocument(docData);
      setAnalysis(analysisData);
    } catch (error) {
      console.error('Error loading results:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div dir="rtl" className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">טוען תוצאות...</p>
        </div>
      </div>
    );
  }

  if (!document || !analysis) {
    return (
      <div dir="rtl" className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">לא נמצאו תוצאות</p>
          <button onClick={onBack} className="mt-4 text-blue-600 hover:text-blue-700">
            חזור לדשבורד
          </button>
        </div>
      </div>
    );
  }

  const feeComparison = ((analysis.management_fee_percentage - analysis.market_average) / analysis.market_average) * 100;
  const isHighFee = analysis.is_high_fee;
  const potentialSavings = analysis.monthly_cost * (feeComparison / 100);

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
        <div className="bg-white rounded-xl shadow-sm p-8 mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{document.file_name}</h1>
          <p className="text-gray-600 mb-6">
            ניתוח עמלות • {new Date(analysis.created_at).toLocaleDateString('he-IL')}
          </p>

          {isHighFee ? (
            <div className="bg-red-50 border-r-4 border-red-500 p-6 rounded-lg flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-lg font-semibold text-red-900 mb-2">
                  העמלות שלך גבוהות מהממוצע
                </h3>
                <p className="text-red-800 leading-relaxed">
                  דמי הניהול שלך גבוהים בכ-{Math.abs(feeComparison).toFixed(1)}% מממוצע השוק.
                  יתכן שתוכל לחסוך כסף על ידי מעבר לתכנית עם עמלות נמוכות יותר.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-green-50 border-r-4 border-green-500 p-6 rounded-lg flex items-start gap-4">
              <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-lg font-semibold text-green-900 mb-2">
                  העמלות שלך סבירות
                </h3>
                <p className="text-green-800 leading-relaxed">
                  דמי הניהול שלך נמצאים בטווח סביר ביחס לממוצע השוק.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="bg-red-50 border border-red-200 rounded-xl p-8 mb-8">
          <h3 className="text-lg font-semibold text-red-900 mb-4">הפסד פוטנציאלי לאורך 30 שנה</h3>
          <p className="text-4xl font-bold text-red-700 mb-2">
            ₪{analysis.lifetime_loss_30_years.toLocaleString('he-IL')}
          </p>
          <p className="text-red-800 leading-relaxed">
            זה הסכום שתוכל להשלים על ידי מעבר לתכנית עם דמי ניהול בממוצע השוק, בהנחה של חיסכון קבוע של ₪500 לחודש ותשואה שנתית של 4%.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <MetricCard
            title="דמי ניהול"
            value={`${analysis.management_fee_percentage}%`}
            subtitle="אחוז שנתי"
            color="blue"
          />
          <MetricCard
            title="עלות חודשית"
            value={`₪${analysis.monthly_cost.toFixed(2)}`}
            subtitle="הערכה ממוצעת"
            color="blue"
          />
          <MetricCard
            title="ממוצע שוק"
            value={`${analysis.market_average}%`}
            subtitle="לסוג מסמך זה"
            color="gray"
          />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">השוואה לממוצע השוק</h2>

          <div className="space-y-6">
            <div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-700 font-medium">דמי הניהול שלך</span>
                <span className="font-bold text-gray-900">{analysis.management_fee_percentage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className={`h-3 rounded-full ${isHighFee ? 'bg-red-500' : 'bg-blue-500'}`}
                  style={{ width: `${Math.min(100, (analysis.management_fee_percentage / 5) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between mb-2">
                <span className="text-gray-700 font-medium">ממוצע השוק</span>
                <span className="font-bold text-gray-900">{analysis.market_average}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-green-500 h-3 rounded-full"
                  style={{ width: `${Math.min(100, (analysis.market_average / 5) * 100)}%` }}
                />
              </div>
            </div>

            <div className="bg-blue-50 p-6 rounded-lg">
              <div className="flex items-center gap-3 mb-3">
                {feeComparison > 0 ? (
                  <TrendingUp className="w-6 h-6 text-red-600" />
                ) : (
                  <TrendingDown className="w-6 h-6 text-green-600" />
                )}
                <h3 className="text-lg font-semibold text-gray-900">
                  {feeComparison > 0 ? 'גבוה' : 'נמוך'} ב-{Math.abs(feeComparison).toFixed(1)}%
                </h3>
              </div>
              <p className="text-gray-700 leading-relaxed">
                {feeComparison > 0 ? (
                  <>
                    אם תעבור לתכנית עם דמי ניהול של {analysis.market_average}%, תוכל לחסוך בממוצע{' '}
                    <strong>₪{Math.abs(potentialSavings).toFixed(2)}</strong> בחודש,
                    או <strong>₪{(Math.abs(potentialSavings) * 12).toFixed(2)}</strong> בשנה.
                  </>
                ) : (
                  <>
                    אתה משלם פחות מהממוצע, מה שמצוין! המשך לעקוב אחר העמלות שלך כדי לוודא שהן נשארות תחרותיות.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">פירוט עמלות</h2>

          <div className="space-y-4">
            <FeeBreakdownRow
              label="דמי ניהול"
              value={analysis.fee_breakdown.managementFee}
              percentage={(analysis.fee_breakdown.managementFee / analysis.management_fee_percentage) * 100}
            />
            <FeeBreakdownRow
              label="עמלת הפקדה"
              value={analysis.fee_breakdown.depositFee}
              percentage={(analysis.fee_breakdown.depositFee / analysis.management_fee_percentage) * 100}
            />
            <FeeBreakdownRow
              label="דמי הנהלה"
              value={analysis.fee_breakdown.administrationFee}
              percentage={(analysis.fee_breakdown.administrationFee / analysis.management_fee_percentage) * 100}
            />
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold text-gray-900">סה״כ</span>
              <span className="text-2xl font-bold text-gray-900">{analysis.management_fee_percentage}%</span>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-xl p-6">
          <p className="text-sm text-gray-700 leading-relaxed">
            <strong className="font-semibold">הערה חשובה:</strong> המידע המוצג כאן הוא למטרות השוואה והבנה בלבד,
            ואינו מהווה ייעוץ פיננסי או המלצה לביצוע פעולה כלשהי. אנו ממליצים להתייעץ עם יועץ פיננסי מוסמך
            לפני קבלת החלטות פיננסיות.
          </p>
        </div>
      </main>
    </div>
  );
}

function MetricCard({
  title,
  value,
  subtitle,
  color
}: {
  title: string;
  value: string;
  subtitle: string;
  color: 'blue' | 'gray';
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h3 className="text-sm font-medium text-gray-600 mb-2">{title}</h3>
      <p className={`text-3xl font-bold mb-1 ${color === 'blue' ? 'text-blue-600' : 'text-gray-900'}`}>
        {value}
      </p>
      <p className="text-sm text-gray-500">{subtitle}</p>
    </div>
  );
}

function FeeBreakdownRow({
  label,
  value,
  percentage
}: {
  label: string;
  value: number;
  percentage: number;
}) {
  return (
    <div>
      <div className="flex justify-between mb-2">
        <span className="text-gray-700">{label}</span>
        <span className="font-semibold text-gray-900">{value.toFixed(2)}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className="bg-blue-500 h-2 rounded-full"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
