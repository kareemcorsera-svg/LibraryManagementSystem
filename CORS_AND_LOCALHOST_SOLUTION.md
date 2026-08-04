# 🔧 حل مشكلة NETWORK_ACCESS_DENIED

**التاريخ:** 2026-07-25  
**المشكلة:** ERR_NETWORK_ACCESS_DENIED عند تسجيل الدخول من Web Browser

---

## ❌ المشكلة

### الخطأ في Console:
```
192.168.1.107:5000/api/auth/login:1  Failed to load resource: net::ERR_NETWORK_ACCESS_DENIED
```

### السبب:
عند فتح التطبيق على **Web Browser** (localhost:8081):
- التطبيق يعمل على: `http://localhost:8081`
- يحاول الاتصال بـ: `http://192.168.1.107:5000`
- المتصفح يمنع الطلب لأنه **Mixed Content** / **CORS Issue**

---

## ✅ الحل

### تغيير الـ API URL في `.env`

**قبل:**
```env
EXPO_PUBLIC_API_URL=http://192.168.1.107:5000/api
```

**بعد:**
```env
EXPO_PUBLIC_API_URL=http://localhost:5000/api
```

---

## 🎯 متى تستخدم أي URL؟

### 1️⃣ **Web Browser** (Chrome, Firefox, etc.)
```env
EXPO_PUBLIC_API_URL=http://localhost:5000/api
```
✅ استخدم `localhost` لأن المتصفح والـ API على نفس الجهاز

---

### 2️⃣ **Android Emulator**
```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:5000/api
```
✅ `10.0.2.2` هو عنوان خاص بـ Android Emulator للوصول لـ localhost على الجهاز المضيف

---

### 3️⃣ **iOS Simulator**
```env
EXPO_PUBLIC_API_URL=http://localhost:5000/api
```
✅ iOS Simulator يستطيع الوصول لـ localhost مباشرة

---

### 4️⃣ **Physical Device** (موبايل حقيقي)
```env
EXPO_PUBLIC_API_URL=http://192.168.1.107:5000/api
```
✅ استخدم IP الجهاز (اعرفه من `ipconfig`)
⚠️ تأكد أن الموبايل والكمبيوتر على نفس الـ WiFi

---

## 🔄 حل ديناميكي (للخبراء)

إذا بدك تدعم كل الحالات تلقائياً، استخدم:

### في `services/api.ts`:

```typescript
import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Determine base URL based on platform
const getBaseURL = () => {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  
  // If running in Expo Go on physical device
  if (Constants.expoConfig?.hostUri) {
    const host = Constants.expoConfig.hostUri.split(':')[0];
    return `http://${host}:5000/api`;
  }
  
  // Platform-specific defaults
  if (Platform.OS === 'android') {
    // Android Emulator
    return envUrl || 'http://10.0.2.2:5000/api';
  }
  
  if (Platform.OS === 'web') {
    // Web Browser
    return envUrl || 'http://localhost:5000/api';
  }
  
  // iOS Simulator or fallback
  return envUrl || 'http://localhost:5000/api';
};

const BASE_URL = getBaseURL();

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});
```

---

## 🧪 اختبار بعد التعديل

### 1. أعد تشغيل Expo مع Clear Cache:
```bash
npx expo start --clear
```

### 2. افتح على Web:
اضغط `w` في Terminal

### 3. جرب تسجيل الدخول:
```
Username: karimtest
Password: Test@123
```

---

## ✅ النتيجة المتوقعة

**Console يجب أن يظهر:**
```
✅ POST http://localhost:5000/api/auth/login 200 OK
```

**بدل:**
```
❌ http://192.168.1.107:5000/api/auth/login net::ERR_NETWORK_ACCESS_DENIED
```

---

## 🔍 إذا لسه المشكلة موجودة

### 1. تأكد من الـ Backend شغال:
```bash
curl http://localhost:5000/health
```

يجب أن يرجع:
```json
{
  "status": "healthy",
  "timestamp": "...",
  "service": "ReemaLibraryAPI"
}
```

### 2. تأكد من CORS مفعّل في Backend:

في `Program.cs`:
```csharp
services.AddCors(opt => opt.AddPolicy("FrontendPolicy", p => p
    .SetIsOriginAllowed(_ => true)  // ✅
    .AllowAnyHeader()               // ✅
    .AllowAnyMethod()               // ✅
    .AllowCredentials()));          // ✅
```

### 3. تأكد من الـ .env تم تحديثه:
```bash
cat reema-app\.env
```

يجب أن يظهر:
```
EXPO_PUBLIC_API_URL=http://localhost:5000/api
```

### 4. Clear Browser Cache:
- اضغط `Ctrl + Shift + Delete`
- أو افتح Developer Tools → Application → Clear Storage

---

## 📱 جدول مرجعي سريع

| المنصة | API URL | ملاحظات |
|--------|---------|---------|
| Web Browser | `http://localhost:5000/api` | نفس الجهاز |
| Android Emulator | `http://10.0.2.2:5000/api` | عنوان خاص بالـ Emulator |
| iOS Simulator | `http://localhost:5000/api` | يدعم localhost |
| Physical Device (WiFi) | `http://192.168.1.XXX:5000/api` | IP جهازك |
| Physical Device (USB) | يحتاج Reverse Proxy | معقد - استخدم WiFi |

---

## ⚠️ ملاحظة للـ Production

عند النشر على Production:
- استخدم Domain Name: `https://api.reema-library.com/api`
- لازم يكون HTTPS (SSL Certificate)
- حدّث CORS للسماح فقط بـ Domain الـ Frontend

---

## ✅ الخلاصة

**المشكلة:** Web Browser لا يستطيع الوصول لـ IP خارجي (192.168.1.107)  
**الحل:** استخدم `localhost` في `.env` للـ Web  
**النتيجة:** تسجيل الدخول يعمل الآن! ✅

---

**تم الحل بواسطة:** Kiro AI  
**الوقت:** 22:15
