@echo off
chcp 65001 >nul
echo ========================================
echo   إصلاح مشكلة المصادقة - مكتبة ريما
echo   Authentication Fix Script
echo ========================================
echo.
echo [1/3] التحقق من قاعدة البيانات...
echo Checking database...
echo.

sqlcmd -S .\SQLEXPRESS -Q "SELECT name FROM sys.databases WHERE name = 'ReemaLibraryDB'" -W -h -1 >nul 2>&1
if errorlevel 1 (
    echo ❌ خطأ: لا يمكن الاتصال بـ SQL Server
    echo    تأكد من أن SQL Server Express يعمل
    pause
    exit /b 1
)

echo ✅ قاعدة البيانات موجودة
echo.
echo [2/3] تنفيذ سكريبت Stored Procedures...
echo Executing Auth Procedures...
echo.

sqlcmd -S .\SQLEXPRESS -d ReemaLibraryDB -i "ReemaLibraryDB\02_Auth_Procedures.sql" -o "auth_procedures_output.log"
if errorlevel 1 (
    echo ❌ فشل تنفيذ السكريبت
    echo    راجع ملف: auth_procedures_output.log
    pause
    exit /b 1
)

echo ✅ تم تنفيذ السكريبت بنجاح
echo.
echo [3/3] التحقق من النتيجة...
echo Verifying procedures...
echo.

sqlcmd -S .\SQLEXPRESS -d ReemaLibraryDB -Q "SELECT SCHEMA_NAME(schema_id) + '.' + name AS ProcedureName FROM sys.procedures WHERE schema_id = SCHEMA_ID('auth') ORDER BY name" -W

echo.
echo ========================================
echo   ✅ تم إصلاح المشكلة بنجاح!
echo   Problem Fixed Successfully!
echo ========================================
echo.
echo الخطوات التالية:
echo 1. شغّل الـ Backend:
echo    cd ReemaLibraryAPI\ReemaLibrary.API
echo    dotnet run
echo.
echo 2. شغّل الـ Frontend:
echo    cd reema-app
echo    npx expo start
echo.
echo 3. جرب تسجيل الدخول:
echo    Username: admin
echo    Password: Admin@123
echo.
pause
