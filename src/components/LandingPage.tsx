import { Shield, TrendingDown, AlertCircle, FileText } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Shield className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">פוליסה</h1>
            </div>
            <button
              onClick={onGetStarted}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              התחל עכשיו
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            שקיפות פיננסית שמגיעה לך
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed mb-8">
            פוליסה עוזרת לך להבין את העמלות והדמי הניהול שאתה משלם על הפנסיה, הביטוח וקרנות החיסכון שלך.
            קבל תמונה ברורה של העלויות שלך והשווה אותן לממוצע השוק.
          </p>
          <button
            onClick={onGetStarted}
            className="bg-blue-600 text-white px-8 py-4 rounded-lg hover:bg-blue-700 transition-colors text-lg font-semibold shadow-lg hover:shadow-xl"
          >
            בדוק את העמלות שלך בחינם
          </button>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          <FeatureCard
            icon={<FileText className="w-12 h-12 text-blue-600" />}
            title="העלאת מסמכים פשוטה"
            description="העלה את קבצי ה-PDF של הפנסיה, הביטוח וקרנות החיסכון שלך"
          />
          <FeatureCard
            icon={<TrendingDown className="w-12 h-12 text-blue-600" />}
            title="ניתוח עמלות מפורט"
            description="קבל פירוט מדויק של דמי הניהול והעמלות שאתה משלם"
          />
          <FeatureCard
            icon={<AlertCircle className="w-12 h-12 text-blue-600" />}
            title="התראות על עמלות גבוהות"
            description="גלה אם אתה משלם יותר מדי בהשוואה לממוצע השוק"
          />
          <FeatureCard
            icon={<Shield className="w-12 h-12 text-blue-600" />}
            title="מידע בלבד, לא ייעוץ"
            description="אנחנו מספקים מידע כדי שתוכל לקבל החלטות מושכלות"
          />
        </div>

        <div className="bg-blue-50 rounded-2xl p-8 md:p-12">
          <h3 className="text-3xl font-bold text-gray-900 mb-6 text-center">
            למה פוליסה?
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h4 className="text-xl font-semibold text-gray-900 mb-3">שקיפות מלאה</h4>
              <p className="text-gray-600 leading-relaxed">
                הבן בדיוק כמה אתה משלם בעמלות ודמי ניהול על החיסכון שלך
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h4 className="text-xl font-semibold text-gray-900 mb-3">השוואה לשוק</h4>
              <p className="text-gray-600 leading-relaxed">
                ראה איך העמלות שלך משתוות לממוצע השוק הישראלי
              </p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm">
              <h4 className="text-xl font-semibold text-gray-900 mb-3">חיסכון אפשרי</h4>
              <p className="text-gray-600 leading-relaxed">
                זהה הזדמנויות לחיסכון על ידי מעבר לתכניות עם עמלות נמוכות יותר
              </p>
            </div>
          </div>
        </div>

        <div className="mt-16 text-center">
          <p className="text-sm text-gray-500 max-w-2xl mx-auto leading-relaxed">
            <strong className="font-semibold">הערה חשובה:</strong> פוליסה מספקת מידע בלבד ואינה מהווה ייעוץ פיננסי או המלצה לביצוע פעולה כלשהי.
            המידע המוצג הוא לצורכי השוואה והבנה בלבד. אנו ממליצים להתייעץ עם יועץ פיננסי מוסמך לפני קבלת החלטות פיננסיות.
          </p>
        </div>
      </main>

      <footer className="bg-gray-50 border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-gray-600">
            © 2026 פוליסה - כל הזכויות שמורות
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex justify-center mb-4">{icon}</div>
      <h3 className="text-xl font-semibold text-gray-900 mb-3 text-center">{title}</h3>
      <p className="text-gray-600 text-center leading-relaxed">{description}</p>
    </div>
  );
}
