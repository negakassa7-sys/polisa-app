/**
 * הופך קובץ PDF למחרוזת Base64.
 * הסיבה לשינוי: קריאת PDF כטקסט רגיל (ASCII) נכשלת בקבצים מקודדים/בעברית
 * וגורמת לשגיאות 500 בשרת. Base64 שומר על שלמות הקובץ.
 */
export async function extractTextFromPDF(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        // הסרת הקידומת data:application/pdf;base64, מהמחרוזת
        const base64String = reader.result.split(',')[1];
        if (!base64String) {
          reject(new Error('Failed to parse Base64 string'));
          return;
        }
        resolve(base64String);
      } else {
        reject(new Error('Failed to read file as DataURL'));
      }
    };

    reader.onerror = (error) => {
      console.error('FileReader error:', error);
      reject(new Error('Error reading PDF file'));
    };

    reader.readAsDataURL(file);
  });
}