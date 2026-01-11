'use client';

import Card from './ui/Card';

/**
 * Example component showing Hebrew text usage
 * Add the "hebrew" class to any element containing Hebrew text
 */
export default function HebrewExample() {
  return (
    <Card variant="gradient" className="hebrew">
      <h2 className="text-2xl font-bold mb-4">דוגמה לעברית</h2>
      <p className="text-gray-300">
        זהו טקסט בעברית המשתמש בגופן Heebo מ-Google Fonts.
        <br />
        הגופן מוגדר אוטומטית עם כיוון RTL (מימין לשמאל).
      </p>
      <p className="text-gray-400 mt-4 text-sm">
        This is a mixed example - English text works normally, and Hebrew text uses the Heebo font.
      </p>
    </Card>
  );
}

