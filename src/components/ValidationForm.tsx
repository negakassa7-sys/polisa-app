import { useState } from 'react';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { AnalysisResult } from '../lib/supabase';

interface ValidationFormProps {
  analysis: AnalysisResult;
  onConfirm: (validatedData: AnalysisResult) => void;
  onCancel: () => void;
}

export default function ValidationForm({ analysis, onConfirm, onCancel }: ValidationFormProps) {
  const [formData, setFormData] = useState<AnalysisResult>({
    ...analysis,
    management_fee_percentage: analysis.management_fee_percentage,
    monthly_cost: analysis.monthly_cost,
    premium_fee: analysis.premium_fee || undefined,
    asset_fee: analysis.asset_fee || undefined,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(formData);
  };

  const handleInputChange = (field: string, value: number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleFeeBreakdownChange = (field: string, value: number) => {
    setFormData((prev) => ({
      ...prev,
      fee_breakdown: {
        ...prev.fee_breakdown,
        [field]: value,
      },
    }));
  };

  return (
    <div dir="rtl" className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-lg max-w-2xl w-full max-h-screen overflow-y-auto">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <AlertCircle className="w-6 h-6 text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-900">
              אימות נתונים שנחלצו
            </h2>
          </div>

          <p className="text-gray-600 mb-6 leading-relaxed">
            בדוק ותקן את הנתונים שנחלצו מהמסמך לפני יצירת הדוח הסופי.
            עדכן כל ערך שאינו נכון.
          </p>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="bg-blue-50 rounded-lg p-6">
              <h3 className="font-bold text-gray-900 mb-4">דמי ניהול</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    דמי ניהול כללי (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.management_fee_percentage}
                    onChange={(e) =>
                      handleInputChange('management_fee_percentage', parseFloat(e.target.value))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {formData.premium_fee !== undefined && formData.premium_fee !== null && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      דמי ניהול מהפקדה (%)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.premium_fee}
                      onChange={(e) =>
                        handleInputChange('premium_fee', parseFloat(e.target.value))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}

                {formData.asset_fee !== undefined && formData.asset_fee !== null && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      דמי ניהול מצבירה (%)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.asset_fee}
                      onChange={(e) =>
                        handleInputChange('asset_fee', parseFloat(e.target.value))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    עלות חודשית משוערת (₪)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.monthly_cost}
                    onChange={(e) =>
                      handleInputChange('monthly_cost', parseFloat(e.target.value))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="font-bold text-gray-900 mb-4">פרוק דמים</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    דמי ניהול (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.fee_breakdown.managementFee}
                    onChange={(e) =>
                      handleFeeBreakdownChange('managementFee', parseFloat(e.target.value))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    עמלת הפקדה (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.fee_breakdown.depositFee}
                    onChange={(e) =>
                      handleFeeBreakdownChange('depositFee', parseFloat(e.target.value))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    דמי הנהלה (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.fee_breakdown.administrationFee}
                    onChange={(e) =>
                      handleFeeBreakdownChange('administrationFee', parseFloat(e.target.value))
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-green-900 mb-1">הפסד פוטנציאלי ל-30 שנים</p>
                  <p className="text-2xl font-bold text-green-700">
                    ₪{formData.lifetime_loss_30_years.toLocaleString('he-IL')}
                  </p>
                  <p className="text-sm text-green-800 mt-2 leading-relaxed">
                    אם תעבור לתכנית עם דמים ממוצעים, תוכל לחסוך סכום זה לאורך 30 שנים של חיסכון.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex gap-4 justify-end">
              <button
                type="button"
                onClick={onCancel}
                className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
              >
                ביטול
              </button>
              <button
                type="submit"
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                אשר ויצור דוח
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
