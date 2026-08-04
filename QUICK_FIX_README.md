# 🔧 إصلاح سريع لمشكلة تسجيل الدخول
## Quick Fix for Authentication Issue

---

## المشكلة
❌ الـ Stored Procedures للمصادقة مفقودة من قاعدة البيانات

## الحل السريع (طريقتان)

### 🎯 الطريقة 1: تشغيل السكريبت التلقائي (موصى به)

**خطوة واحدة فقط:**
```bash
FIX_AUTH_ISSUE.bat
```

✅ سيقوم السكريبت تلقائيًا بـ:
- التحقق من قاعدة البيانات
- تنفيذ الـ Stored Procedures
- التحقق من النتيجة

---

### 🛠️ الطريقة 2: يدويًا

**الخطوة 1: تنفيذ سكريبت SQL**
```bash
sqlcmd -S .\SQLEXPRESS -d ReemaLibraryDB -i "ReemaLibraryDB\02_Auth_Procedures.sql"
```

**الخطوة 2: التحقق**
```sql
SELECT SCHEMA_NAME(schema_id) + '.' + name 
FROM sys.procedures 
WHERE schema_id = SCHEMA_ID('auth');
```

يجب أن ترى:
```
auth.usp_ChangePassword
auth.usp_Login
auth.usp_Register
auth.usp_RevokeSession
auth.usp_SaveSession
auth.usp_UpdateLastLogin
```

---

## 🚀 بعد الإصلاح

### تشغيل Backend
```bash
cd ReemaLibraryAPI\ReemaLibrary.API
dotnet run
```

### تشغيل Frontend
```bash
cd reema-app
npx expo start
```

### بيانات تسجيل الدخول
```
Username: admin
Password: Admin@123
```

أو

```
Email: admin@reema-library.sy
Password: Admin@123
```

---

## 📱 اختبار على الموبايل

إذا كنت تستخدم موبايل حقيقي (ليس Emulator):

1. **احصل على IP جهازك:**
   ```bash
   ipconfig
   ```
   ابحث عن `IPv4 Address` (مثلاً: `192.168.1.107`)

2. **حدّث ملف `.env` في مجلد `reema-app`:**
   ```
   EXPO_PUBLIC_API_URL=http://192.168.1.107:5000/api
   ```
   غيّر `192.168.1.107` إلى IP جهازك

3. **أعد تشغيل Expo:**
   ```bash
   cd reema-app
   npx expo start --clear
   ```

---

## ✅ التحقق من نجاح الإصلاح

### 1. اختبر من Swagger
- افتح: `http://localhost:5000`
- جرب `POST /api/auth/login`
- إذا نجح → المشكلة محلولة ✅

### 2. اختبر من التطبيق
- افتح التطبيق
- أدخل username وpassword
- إذا نجح تسجيل الدخول → المشكلة محلولة ✅

---

## 🆘 إذا لم ينجح الإصلاح

### تحقق من:

1. **SQL Server يعمل:**
   ```bash
   sqlcmd -S .\SQLEXPRESS -Q "SELECT @@VERSION"
   ```

2. **قاعدة البيانات موجودة:**
   ```bash
   sqlcmd -S .\SQLEXPRESS -Q "SELECT name FROM sys.databases WHERE name = 'ReemaLibraryDB'"
   ```

3. **راجع التقرير التفصيلي:**
   - افتح ملف: `AUTHENTICATION_ISSUES_REPORT.md`
   - يحتوي على تفاصيل كاملة عن المشاكل والحلول

---

## 📞 معلومات إضافية

- **التقرير الكامل:** `AUTHENTICATION_ISSUES_REPORT.md`
- **سجل الأخطاء:** `backend-error.log`
- **وثائق النظام:** `README.md`

---

**آخر تحديث:** 2026-07-25
