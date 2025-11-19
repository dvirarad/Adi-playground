# 🛒 רשימת קניות משפחתית

אפליקציה לניהול רשימת קניות משותפת למשפחה, עם מעקב היסטוריה, תקציב ומועדפים.

## ✨ פיצ'רים

- ✅ רשימת קניות פעילה משותפת
- ✅ סימון פריטים שנקנו
- ✅ סגירת רשימה עם מחיר כולל והערות
- ✅ מערכת מועדפים להוספה מהירה
- ✅ היסטוריית קניות מלאה
- ✅ מעקב תקציב עם התראות
- ✅ ניהול משתמשים פשוט (ללא סיסמאות)
- 📧 התראות במייל (בהמשך)

## 🚀 התקנה מהירה

### 1. הגדרת Supabase

1. היכנס ל-[Supabase](https://supabase.com) וצור פרויקט חדש
2. עבור ל-SQL Editor ב-Dashboard
3. הרץ את הקוד מהקובץ `supabase-schema.sql`
4. העתק את Project URL ואת anon key

### 2. הרצה לוקלית

```bash
# Clone the repository
git clone <repo-url>
cd Adi-playground

# Install dependencies
cd frontend
npm install

# Start development server
npm run dev
```

האפליקציה תרוץ ב-`http://localhost:5173`

### 3. Build לפרודקשן

```bash
cd frontend
npm run build
```

הקבצים יהיו ב-`frontend/dist`

## 🏗️ טכנולוגיות

- **Frontend**: React + TypeScript + Vite
- **Database**: Supabase (PostgreSQL)
- **Styling**: CSS (מותאם אישית)
- **Routing**: React Router
- **Deployment**: GitHub Pages

## 📁 מבנה הפרויקט

```
Adi-playground/
├── frontend/
│   ├── src/
│   │   ├── components/       # כל הקומפוננטות
│   │   ├── contexts/         # UserContext
│   │   ├── lib/              # Supabase client
│   │   ├── App.tsx           # קומפוננטה ראשית
│   │   └── main.tsx          # נקודת כניסה
│   ├── package.json
│   └── vite.config.ts
├── supabase-schema.sql       # SQL schema
└── README.md
```

## 🎯 שימוש

### הוספת משתמש חדש
1. פתח את האפליקציה
2. לחץ על "משתמש חדש"
3. הזן שם ומייל
4. השם יישמר ב-localStorage לפעם הבאה

### ניהול רשימת קניות
1. הוסף פריטים לרשימה הפעילה
2. סמן פריטים שנקנו בזמן הקנייה
3. הוסף פריטים למועדפים לשימוש חוזר
4. כשסיימת - לחץ "סגור רשימה"
5. הזן סכום כולל והערות (אופציונלי)

### מעקב תקציב
1. עבור ללשונית "תקציב"
2. הגדר תקציב חודשי/שבועי
3. האפליקציה תתריע כשמגיעים ל-80%

### היסטוריה
1. עבור ללשונית "היסטוריה"
2. ראה את כל הקניות הקודמות
3. לחץ על רשימה לראות פרטים מלאים

## 📊 מבנה Database

### טבלאות

- **users** - משתמשים (שם + מייל)
- **shopping_lists** - רשימות קניות (active/completed)
- **shopping_items** - פריטים ברשימות
- **favorites** - פריטים מועדפים לכל משתמש
- **budget_settings** - הגדרות תקציב

## 🔒 אבטחה

- RLS (Row Level Security) מופעל אבל מאפשר גישה מלאה (household trust model)
- אין authentication - מתאים לשימוש משפחתי
- API keys נשמרים בקוד (public anon key - בטוח)

## 📱 Mobile Support

האפליקציה מותאמת למובייל בעיקר - רוב השימוש יהיה בזמן קניות.

## 🚧 המשך פיתוח

### בפיתוח:
- [ ] שליחת מיילים בסגירת רשימה (Supabase Edge Function)

### רעיונות לעתיד:
- [ ] Real-time sync (WebSockets)
- [ ] צילום קבלות עם OCR
- [ ] מעקב מחיר לפריט
- [ ] חיפוש וסינון בהיסטוריה
- [ ] ייצוא נתונים לExcel

## 📝 הערות

- הפרויקט פותח כפרויקט צדדי
- אופטימיזציה לשימוש משפחתי פשוט
- התמקדות ב-UX ובפשטות

## 🐛 בעיות ידועות

אין בעיות ידועות כרגע.

## 📄 רישיון

פרויקט פרטי לשימוש אישי.

---

**נבנה עם ❤️ על ידי Claude Code**
