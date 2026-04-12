import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Shield } from 'lucide-react';

interface RegisterPageProps {
  onBack: () => void;
  onLogin: () => void;
}

export default function RegisterPage({ onBack, onLogin }: RegisterPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. רישום המשתמש ב-Auth של Supabase
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) throw authError;

      if (authData.user) {
        // 2. יצירת הפרופיל בטבלה שלנו
        const { error: profileError } = await supabase
          .from('profiles')
          .insert([
            { id: authData.user.id, full_name: fullName, email: email }
          ]);

        if (profileError) {
          console.warn("Profile creation failed, but user was created:", profileError);
        }
        
        alert('נרשמת בהצלחה! עכשיו אפשר להתחבר.');
        onLogin();
      }
    } catch (error: any) {
      alert(error.message || 'שגיאה בתהליך הרישום');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-6 lg:px-8" dir="rtl">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Shield className="mx-auto h-12 w-12 text-blue-600" />
        <h2 className="mt-6 text-3xl font-extrabold text-gray-900">יצירת חשבון חדש</h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-gray-100">
          <form className="space-y-6" onSubmit={handleRegister}>
            <div>
              <label className="block text-sm font-medium text-gray-700">שם מלא</label>
              <input
                type="text"
                required
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">אימייל</label>
              <input
                type="email"
                required
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">סיסמה</label>
              <input
                type="password"
                required
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none disabled:bg-blue-300"
            >
              {loading ? 'רושם משתמש...' : 'הירשם עכשיו'}
            </button>
          </form>

          <div className="mt-6 flex justify-between text-sm">
            <button onClick={onBack} className="text-gray-600 hover:text-gray-900">חזור</button>
            <button onClick={onLogin} className="text-blue-600 hover:text-blue-500 font-bold">יש לי כבר חשבון</button>
          </div>
        </div>
      </div>
    </div>
  );
}