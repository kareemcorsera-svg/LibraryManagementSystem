# دليل النشر والإطلاق - Deployment Guide
# مكتبة ريما

---

## 📅 التاريخ: 24 يوليو 2026
## 🎯 الهدف: نشر النظام في بيئة الإنتاج

---

## 📋 قائمة التحقق قبل النشر

### ✅ Database
- [ ] تشغيل جميع SQL Scripts بالترتيب
- [ ] إنشاء Backup للبيانات
- [ ] التحقق من Indexes
- [ ] اختبار Stored Procedures
- [ ] إعداد Database User للإنتاج

### ✅ Backend
- [ ] تحديث Connection String
- [ ] تعيين Environment إلى Production
- [ ] تفعيل HTTPS
- [ ] إعداد JWT Secret قوي
- [ ] تفعيل CORS للدومين المحدد
- [ ] اختبار جميع API Endpoints
- [ ] إعداد Logging (Sentry/ELK)
- [ ] تفعيل Rate Limiting

### ✅ Frontend
- [ ] تحديث API Base URL
- [ ] بناء Production Build
- [ ] اختبار على أجهزة مختلفة
- [ ] التحقق من الصلاحيات
- [ ] اختبار Offline Mode
- [ ] تحسين الصور والأصول
- [ ] إعداد App Icons & Splash Screen

### ✅ الأمان
- [ ] تشفير Connection Strings
- [ ] إخفاء API Keys
- [ ] تفعيل SSL Certificate
- [ ] إعداد Firewall Rules
- [ ] مراجعة الصلاحيات
- [ ] Penetration Testing

### ✅ الاختبار
- [ ] جميع Test Cases نجحت
- [ ] اختبار الأداء
- [ ] اختبار الحمل (Load Testing)
- [ ] اختبار الأمان
- [ ] UAT (User Acceptance Testing)

---

## 🗄️ نشر قاعدة البيانات

### 1. إعداد SQL Server

```sql
-- إنشاء قاعدة بيانات الإنتاج
CREATE DATABASE ReemaLibraryDB_Prod;
GO

-- إنشاء مستخدم خاص بالإنتاج
CREATE LOGIN ReemaAppUser WITH PASSWORD = 'StrongPassword123!@#';
GO

USE ReemaLibraryDB_Prod;
GO

CREATE USER ReemaAppUser FOR LOGIN ReemaAppUser;
GO

-- منح الصلاحيات المطلوبة فقط
GRANT SELECT, INSERT, UPDATE, DELETE ON SCHEMA::dbo TO ReemaAppUser;
GRANT EXECUTE ON SCHEMA::dbo TO ReemaAppUser;
GO
```

### 2. تشغيل Scripts بالترتيب

```bash
# في SQL Server Management Studio أو Azure Data Studio
# قم بتشغيل الملفات بالترتيب:

01_Categories_Module.sql
02_Products_Module.sql
03_Customers_Module.sql
04_Suppliers_Module.sql
05_Sales_Module.sql
06_Reports_Module.sql
07_Roles_Module.sql
08_DetailedReports_StoredProcedures.sql
09_ProductImages_Module.sql
```

### 3. Backup Plan

```sql
-- إعداد Backup تلقائي يومي
BACKUP DATABASE ReemaLibraryDB_Prod
TO DISK = 'D:\Backups\ReemaLibrary\Daily_Backup.bak'
WITH FORMAT, NAME = 'Daily Full Backup';

-- Backup كل ساعة (Transaction Log)
BACKUP LOG ReemaLibraryDB_Prod
TO DISK = 'D:\Backups\ReemaLibrary\Hourly_Log_Backup.trn';
```

---

## 🔧 نشر Backend (ASP.NET Core)

### 1. إعداد appsettings.Production.json

```json
{
  "ConnectionStrings": {
    "ReemaLibraryDB": "Server=production-server;Database=ReemaLibraryDB_Prod;User Id=ReemaAppUser;Password=***;Encrypt=True;TrustServerCertificate=False;"
  },
  "Jwt": {
    "Key": "YOUR_VERY_STRONG_SECRET_KEY_HERE_MIN_32_CHARS",
    "Issuer": "https://api.reemalibrary.com",
    "Audience": "https://reemalibrary.com"
  },
  "Logging": {
    "LogLevel": {
      "Default": "Warning",
      "Microsoft": "Warning"
    }
  },
  "AllowedOrigins": [
    "https://reemalibrary.com",
    "https://app.reemalibrary.com"
  ]
}
```

### 2. بناء وNشر

```bash
# بناء للإنتاج
cd ReemaLibraryAPI/ReemaLibrary.API
dotnet publish -c Release -o ./publish

# نشر على IIS
# انسخ محتوى مجلد publish إلى
# C:\inetpub\wwwroot\ReemaLibraryAPI\

# أو نشر على Linux Server
scp -r ./publish/* user@server:/var/www/reema-api/
```

### 3. إعداد IIS (Windows)

1. افتح IIS Manager
2. أنشئ Application Pool جديد:
   - Name: `ReemaLibraryAPI`
   - .NET CLR Version: `No Managed Code`
   - Pipeline Mode: `Integrated`
3. أنشئ Site جديد:
   - Site Name: `ReemaLibrary.API`
   - Physical Path: `C:\inetpub\wwwroot\ReemaLibraryAPI`
   - Binding: HTTPS - Port 443
4. ربط SSL Certificate
5. أعد تشغيل Application Pool

### 4. إعداد Linux (Ubuntu/CentOS)

```bash
# تثبيت .NET Runtime
wget https://dot.net/v1/dotnet-install.sh
bash dotnet-install.sh --runtime aspnetcore --version 8.0

# إنشاء Service
sudo nano /etc/systemd/system/reema-api.service

# محتوى الملف:
[Unit]
Description=Reema Library API

[Service]
WorkingDirectory=/var/www/reema-api
ExecStart=/usr/bin/dotnet /var/www/reema-api/ReemaLibrary.API.dll
Restart=always
RestartSec=10
User=www-data
Environment=ASPNETCORE_ENVIRONMENT=Production

[Install]
WantedBy=multi-user.target

# تفعيل وتشغيل
sudo systemctl enable reema-api
sudo systemctl start reema-api
```

### 5. إعداد Nginx Reverse Proxy

```nginx
server {
    listen 443 ssl http2;
    server_name api.reemalibrary.com;

    ssl_certificate /etc/ssl/certs/reemalibrary.crt;
    ssl_certificate_key /etc/ssl/private/reemalibrary.key;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection keep-alive;
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

---

## 📱 نشر Frontend (React Native)

### 1. تحديث الإعدادات

```typescript
// في reema-app/services/api.ts
const API_BASE_URL = __DEV__ 
  ? 'http://localhost:5000/api'
  : 'https://api.reemalibrary.com/api';
```

### 2. Android - Google Play Store

```bash
cd reema-app

# تحديث إصدار التطبيق في app.json
# "version": "1.0.0"

# بناء AAB للنشر
eas build --platform android --profile production

# أو بناء APK
eas build --platform android --profile preview

# الملف سيكون في:
# android/app/build/outputs/bundle/release/app-release.aab
```

**خطوات النشر على Google Play:**
1. افتح [Google Play Console](https://play.google.com/console)
2. أنشئ تطبيق جديد
3. املأ معلومات التطبيق
4. ارفع AAB file
5. أضف Screenshots
6. اكتب الوصف بالعربية
7. اختر الفئة: Business
8. أرسل للمراجعة

### 3. iOS - App Store

```bash
# بناء لـ iOS
eas build --platform ios --profile production

# الملف سيكون: .ipa
```

**خطوات النشر على App Store:**
1. افتح [App Store Connect](https://appstoreconnect.apple.com)
2. أنشئ تطبيق جديد
3. ارفع IPA file عبر Xcode أو Transporter
4. أضف Screenshots
5. اكتب الوصف
6. أرسل للمراجعة

### 4. إعداد OTA Updates (Expo)

```bash
# للتحديثات السريعة بدون إعادة النشر
eas update --branch production --message "Bug fixes"
```

---

## 🌐 إعداد الدومين والـ SSL

### 1. شراء الدومين
- اختر اسم نطاق: `reemalibrary.com`
- موصى به: Namecheap, GoDaddy

### 2. إعداد DNS Records

```
Type    Name    Value                       TTL
A       @       YOUR_SERVER_IP              3600
A       api     YOUR_SERVER_IP              3600
CNAME   www     reemalibrary.com            3600
```

### 3. SSL Certificate (Let's Encrypt - مجاني)

```bash
# على Ubuntu/Debian
sudo apt-get install certbot python3-certbot-nginx

# الحصول على Certificate
sudo certbot --nginx -d reemalibrary.com -d www.reemalibrary.com -d api.reemalibrary.com

# التجديد التلقائي
sudo certbot renew --dry-run
```

---

## 📊 Monitoring & Logging

### 1. إعداد Application Insights (Azure)

```json
// في appsettings.Production.json
{
  "ApplicationInsights": {
    "InstrumentationKey": "YOUR_KEY_HERE"
  }
}
```

### 2. إعداد Sentry (Frontend)

```bash
npm install @sentry/react-native

# في app/_layout.tsx
import * as Sentry from '@sentry/react-native';

Sentry.init({
  dsn: 'YOUR_SENTRY_DSN',
  environment: 'production',
});
```

### 3. إعداد ELK Stack (Optional)

```yaml
# docker-compose.yml
version: '3'
services:
  elasticsearch:
    image: elasticsearch:8.0.0
    ports:
      - "9200:9200"
  
  logstash:
    image: logstash:8.0.0
    ports:
      - "5044:5044"
  
  kibana:
    image: kibana:8.0.0
    ports:
      - "5601:5601"
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions Example

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup .NET
        uses: actions/setup-dotnet@v1
        with:
          dotnet-version: 8.0.x
      
      - name: Build
        run: dotnet publish -c Release
      
      - name: Deploy
        run: |
          # Deploy commands here
  
  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Build
        run: |
          cd reema-app
          npm install
          eas build --platform android --non-interactive
```

---

## 📱 إعداد Push Notifications

### Firebase Cloud Messaging (FCM)

1. أنشئ مشروع في [Firebase Console](https://console.firebase.google.com)
2. أضف التطبيق (Android & iOS)
3. نزّل `google-services.json` و `GoogleService-Info.plist`
4. أضفهم للمشروع

```bash
# تثبيت
expo install expo-notifications

# إعداد في app.json
{
  "expo": {
    "android": {
      "googleServicesFile": "./google-services.json"
    },
    "ios": {
      "googleServicesFile": "./GoogleService-Info.plist"
    }
  }
}
```

---

## 🔒 أمان الإنتاج

### Checklist الأمان

- [ ] تشفير جميع Passwords
- [ ] استخدام HTTPS فقط
- [ ] تفعيل CORS محدد
- [ ] Rate Limiting على API
- [ ] SQL Injection Protection
- [ ] XSS Protection
- [ ] CSRF Protection
- [ ] Input Validation
- [ ] Error Handling (لا تكشف تفاصيل)
- [ ] Audit Logging
- [ ] Regular Security Updates
- [ ] Penetration Testing

---

## 📈 تحسين الأداء

### Database
```sql
-- إضافة Indexes المهمة
CREATE INDEX IX_Products_Barcode ON Products(Barcode);
CREATE INDEX IX_Sales_CreatedAt ON Sales(CreatedAt DESC);
CREATE INDEX IX_ProductImages_ProductId ON ProductImages(ProductId);
```

### Backend
```csharp
// تفعيل Response Caching
services.AddResponseCaching();

// تفعيل Compression
services.AddResponseCompression();
```

### Frontend
```typescript
// Lazy Loading للصور
<Image 
  source={{ uri: imageUrl }}
  resizeMode="cover"
  defaultSource={require('./placeholder.png')}
/>
```

---

## 🧪 الاختبار النهائي

### Checklist قبل الإطلاق

- [ ] Smoke Testing على Production
- [ ] جميع Features تعمل
- [ ] الأداء مقبول
- [ ] لا memory leaks
- [ ] Backup يعمل
- [ ] Monitoring يعمل
- [ ] SSL Certificate صالح
- [ ] DNS يعمل
- [ ] Push Notifications تعمل

---

## 🚀 الإطلاق!

### يوم الإطلاق

1. **صباحاً:**
   - ✅ Final backup للبيانات
   - ✅ تشغيل جميع Services
   - ✅ اختبار نهائي

2. **الظهر:**
   - ✅ إطلاق رسمي
   - ✅ مراقبة Logs
   - ✅ جاهز للدعم الفني

3. **مساءً:**
   - ✅ مراجعة Metrics
   - ✅ معالجة أي مشاكل
   - ✅ تحديث Documentation

---

## 📞 الدعم بعد الإطلاق

### فريق الدعم
- 📧 support@reemalibrary.com
- 📱 +963-XXX-XXXX
- 💬 Live Chat على الموقع

### صيانة دورية
- يومياً: مراجعة Logs
- أسبوعياً: Database Backup
- شهرياً: Security Updates
- ربع سنوي: Performance Review

---

## 🎉 الخلاصة

تم إعداد دليل شامل للنشر يشمل:
- ✅ Database Deployment
- ✅ Backend Deployment
- ✅ Frontend Deployment
- ✅ Security Setup
- ✅ Monitoring Setup
- ✅ CI/CD Pipeline
- ✅ Testing Checklist

**اتبع هذا الدليل خطوة بخطوة للنشر الآمن!**

---

<div align="center">

**🚀 حظاً موفقاً في الإطلاق! Good Luck! 🚀**

</div>
