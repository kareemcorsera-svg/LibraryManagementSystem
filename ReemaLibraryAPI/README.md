# Reema Library API — Authentication Module

## Project Structure

```
ReemaLibraryAPI/
├── ReemaLibrary.sln
├── ReemaLibrary.Core/              ← Entities, DTOs, Interfaces
│   ├── Entities/
│   │   ├── User.cs
│   │   └── Role.cs
│   ├── DTOs/
│   │   ├── Auth/
│   │   │   ├── LoginRequest.cs
│   │   │   ├── RegisterRequest.cs
│   │   │   └── AuthResponse.cs
│   │   └── Common/
│   │       └── ApiResponse.cs
│   └── Interfaces/
│       ├── IAuthRepository.cs
│       ├── IAuthService.cs
│       └── IJwtService.cs
│
├── ReemaLibrary.Infrastructure/    ← DB + JWT implementation
│   ├── Repositories/
│   │   └── AuthRepository.cs      ← Calls SQL Stored Procedures via Dapper
│   ├── Services/
│   │   ├── AuthService.cs         ← BCrypt + token orchestration
│   │   └── JwtService.cs          ← JWT generation & validation
│   └── DependencyInjection.cs
│
└── ReemaLibrary.API/               ← ASP.NET Core 8 Web API
    ├── Controllers/
    │   └── AuthController.cs
    ├── Program.cs
    ├── appsettings.json
    └── appsettings.Development.json
```

## Prerequisites

- .NET 8 SDK
- SQL Server 2019+ (or SQL Server Express)
- SQL Server Management Studio (SSMS)

## Setup Steps

### 1. Run the SQL Scripts

In SSMS, run in order:
```
ReemaLibraryDB/01_Auth_Module.sql      ← Creates DB + tables + seed data
ReemaLibraryDB/02_Auth_Procedures.sql  ← Creates stored procedures
```

### 2. Update Connection String

Edit `ReemaLibrary.API/appsettings.json`:
```json
"ConnectionStrings": {
  "ReemaLibraryDB": "Server=YOUR_SERVER;Database=ReemaLibraryDB;Trusted_Connection=True;TrustServerCertificate=True;"
}
```

### 3. Run the API

```bash
cd ReemaLibraryAPI
dotnet restore
dotnet run --project ReemaLibrary.API
```

Swagger UI opens at: **http://localhost:5000**

---

## API Endpoints

| Method | Endpoint                    | Auth     | Description             |
|--------|-----------------------------|----------|-------------------------|
| POST   | /api/auth/login             | Public   | تسجيل الدخول            |
| POST   | /api/auth/register          | Public*  | إنشاء حساب جديد         |
| POST   | /api/auth/logout            | Required | تسجيل الخروج            |
| POST   | /api/auth/refresh           | Public   | تجديد الـ Access Token  |
| POST   | /api/auth/change-password   | Required | تغيير كلمة المرور       |
| GET    | /api/auth/me                | Required | بيانات المستخدم الحالي  |
| GET    | /health                     | Public   | فحص حالة الخادم         |

*يمكن تقييد التسجيل للـ Admin فقط بتغيير `[AllowAnonymous]` إلى `[Authorize(Roles = "Administrator")]`

---

## Login Flow

```
POST /api/auth/login
{
  "usernameOrEmail": "admin",
  "password": "Admin@123"
}

Response:
{
  "success": true,
  "message": "تم تسجيل الدخول بنجاح",
  "data": {
    "accessToken": "eyJ...",
    "expiresAt": "2024-06-21T12:00:00Z",
    "user": {
      "userId": 1,
      "fullName": "مدير النظام",
      "username": "admin",
      "email": "admin@reema-library.sy",
      "roleName": "Administrator",
      "roleId": 1
    }
  }
}
```

The `refreshToken` is stored in an **HttpOnly cookie** automatically.

---

## Security Notes

- Passwords hashed with **BCrypt** (work factor 12)
- Refresh tokens hashed with **SHA-256** before DB storage
- Refresh token in **HttpOnly + Secure + SameSite=Strict** cookie
- Access token expires in 60 minutes (dev: 24 hours)
- All sessions revoked on password change
