# 📱 مشكلة الاتصال من الموبايل - Network Error

**المشكلة:** الموبايل لا يستطيع الاتصال بالـ Backend

---

## ❌ المشكلة المكتشفة

### 1. **IP Address خاطئ في `.env`**
```
كان: http://192.168.1.107:5000/api
الصحيح: http://192.168.1.103:5000/api
```

### 2. **Windows Firewall يحظر المنفذ 5000**
Backend يستمع على `0.0.0.0:5000` لكن Firewall يمنع الاتصالات الخارجية

---

## ✅ الحل

### الخطوة 1: إضافة قاعدة Firewall

**شغّل ملف:** `ADD_FIREWALL_RULE.bat`

أو يدوياً في **Command Prompt (As Administrator)**:
```cmd
netsh advfirewall firewall add rule name="Reema Library Backend" dir=in action=allow protocol=TCP localport=5000
```

---

### الخطوة 2: تحديث `.env` بالـ IP الصحيح

**تم التحديث تلقائياً إلى:**
```
EXPO_PUBLIC_API_URL=http://192.168.1.103:5000/api
```

---

### الخطوة 3: إعادة تشغيل Expo

السيرفرات شغالة الآن مع الإعدادات الجديدة.

---

## 🧪 اختبار الاتصال

### من PowerShell:
```powershell
Invoke-RestMethod -Uri "http://192.168.1.103:5000/health"
```

**يجب أن يرجع:**
```json
{
  "status": "healthy",
  "service": "ReemaLibraryAPI"
}
```

---

## 📱 على الموبايل

1. أغلق التطبيق تماماً
2. أعد فتحه من Expo Go
3. جرب تسجيل الدخول:
   - Email: `karim@test.sy`
   - Password: `Test@456`

---

## ⚠️ إذا لم ينجح

### تحقق من:

1. **Firewall Rule تم إضافتها:**
   ```powershell
   Get-NetFirewallRule -DisplayName "*Reema*"
   ```

2. **Antivirus لا يحظر المنفذ**

3. **الموبايل والكمبيوتر على نفس WiFi**

4. **IP Address صحيح:**
   ```powershell
   ipconfig | Select-String "IPv4"
   ```

---

## 🔄 الحل البديل: استخدام ngrok

إذا Firewall ما زال يحظر، استخدم **ngrok** لعمل tunnel:

```bash
ngrok http 5000
```

ثم حدّث `.env`:
```
EXPO_PUBLIC_API_URL=https://xxxx-xx-xx-xx-xx.ngrok.io/api
```

---

**تم التحديث:** IP Address → `192.168.1.103`  
**السيرفرات:** قيد التشغيل الآن
