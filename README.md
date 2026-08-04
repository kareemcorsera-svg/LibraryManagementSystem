# Reema Library Management System

<div align="center">

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![Status](https://img.shields.io/badge/status-production-green.svg)
![Platform](https://img.shields.io/badge/platform-Android%20%7C%20Web-lightgrey.svg)
![Backend](https://img.shields.io/badge/backend-ASP.NET%20Core%208-purple.svg)
![Database](https://img.shields.io/badge/database-SQL%20Server-orange.svg)

**A full-stack retail management system for libraries and stationery stores.**

[Features](#features) • [Tech Stack](#tech-stack) • [Project Structure](#project-structure) • [Getting Started](#getting-started) • [API Overview](#api-overview)

</div>

---

## Overview

Reema Library Management System is a production-ready retail platform built for small-to-medium stationery and library shops. It includes a cross-platform mobile app (React Native / Expo), a RESTful backend (ASP.NET Core 8), and a SQL Server database with fully implemented stored procedures.

The system covers the complete retail workflow: point-of-sale, inventory management, customer loyalty, supplier tracking, financial reporting, and invoice generation.

---

## Features

### Point of Sale (POS)
- Fast product grid with real-time stock filtering
- Barcode scanner integration (camera + manual input)
- Multi-payment support: cash, card, bank transfer
- Customer picker with loyalty point attribution
- Automatic tax calculation (configurable rate)
- Cart persistence across app restarts (AsyncStorage)
- Stock validation — prevents selling more than available

### Inventory Management
- Real-time stock tracking with low-stock alerts
- Manual stock adjustments (add / remove / set absolute)
- Inventory movement logs with filter by type
- In-app notification banners on stock drop
- Low-stock threshold per product

### Sales & Invoices
- Full invoice lifecycle: created → completed → refunded
- Refund flow restores stock and reverses customer totals
- PDF generation and share sheet integration
- Invoice list with period filter (week / month / 3 months / all)
- Invoice number generated atomically via SQL SEQUENCE

### Customer Management
- Full CRUD with search (name, phone, email — case-insensitive)
- Membership tiers: new / silver / gold / platinum
- Loyalty points earned automatically on purchase
- Total purchase history per customer

### Supplier Management
- Full CRUD with contact person, phone, email, address
- Tags, status (active / inactive / suspended)
- Debt tracking per supplier

### Reporting & Analytics
- Dashboard KPIs: today's sales, monthly sales, profit, low-stock count
- Weekly sales trend bar chart
- Top products by quantity and revenue
- Category breakdown with percentage bars
- Period filter: today / week / month / year
- Detailed reports: sales, profit & loss, employee performance, top customers
- Low-stock report

### Product Management
- Full CRUD with SKU, barcode, category, price, cost, unit
- Multi-image gallery (up to 10 images per product)
- Main image + gallery + variant images
- Duplicate name/SKU prevention at database level
- Soft delete — products are never permanently removed

### User Management & Security
- Three roles: Administrator, Manager, Cashier (Inventory Manager)
- JWT authentication with refresh tokens
- Admin-only login via secret 5-tap gesture on logo
- Regular staff use standard login form
- Change password from profile screen
- Employee ID injected server-side from JWT — clients cannot spoof

### In-App Notifications
- Notification banner (slide-in, auto-dismiss) — no push services required
- Fires on low stock after every sale or manual adjustment
- Notification history with unread badge
- Mark-all-read on bell tap

### Exchange Rate Widget
- Live USD/SYP rate from public API (cached 30 minutes)
- Manual rate entry — persists indefinitely until cleared
- Currency converter (SYP ↔ USD) with quick-reference values

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile App | React Native 0.81, Expo SDK 54 |
| Language | TypeScript |
| State Management | Zustand (with AsyncStorage persistence) |
| Navigation | Expo Router (file-based) |
| Styling | NativeWind + custom theme system |
| HTTP Client | Axios |
| Backend | ASP.NET Core 8 (.NET 10) |
| ORM | Dapper |
| Database | SQL Server Express (47 stored procedures) |
| Authentication | JWT (access + refresh tokens), BCrypt |
| Image Upload | Local filesystem via ASP.NET static files |

---

## Project Structure

```
LibraryManagementSystem/
├── reema-app/                        # React Native mobile app
│   ├── app/                          # Expo Router screens
│   │   ├── (auth)/                   # Login, Register
│   │   ├── (tabs)/                   # Dashboard, Products, Sales, Customers, More
│   │   ├── invoices/                 # Invoice list & detail
│   │   ├── products/                 # Product detail & form
│   │   ├── customers/                # Customer detail & form
│   │   ├── suppliers/                # Supplier list, detail & form
│   │   ├── inventory.tsx             # Inventory management
│   │   ├── reports.tsx               # Reports screen
│   │   └── reports-detailed/         # Detailed report screens
│   ├── components/                   # Reusable UI components
│   ├── services/                     # API service layer
│   ├── store/                        # Zustand stores
│   ├── theme/                        # Colors, spacing, typography, dark mode
│   ├── hooks/                        # Custom hooks
│   └── utils/                        # Helpers (currency, date, stock)
│
├── ReemaLibraryAPI/                  # ASP.NET Core backend
│   ├── ReemaLibrary.API/             # Controllers, middleware, program entry
│   ├── ReemaLibrary.Core/            # Entities, DTOs, interfaces
│   └── ReemaLibrary.Infrastructure/ # Repositories, services (Dapper)
│
├── ReemaLibraryDB/                   # SQL Server scripts
│   ├── 01_Auth_Module.sql
│   ├── 05_Products_Module.sql
│   ├── 06_Customers_Module.sql
│   ├── 07_Suppliers_Module.sql
│   ├── 08_Sales_Module.sql
│   ├── 09_Reports_Module.sql
│   ├── 10_Inventory_Module.sql
│   └── fix_*.sql                     # Incremental fix scripts
│
└── rima-library-system/              # React web app (in development)
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- .NET 8 SDK
- SQL Server Express 2019+
- Expo Go app (for development) or Android Studio (for APK build)

### 1. Database Setup

Run all scripts in `ReemaLibraryDB/` in order (01 through 11) against your SQL Server instance.

```sql
-- Example using sqlcmd:
sqlcmd -S .\SQLEXPRESS -d master -i ReemaLibraryDB/01_Auth_Module.sql
-- Repeat for each numbered script
```

Then run the fix scripts to apply stored procedure improvements:

```bash
# Run all fix_*.sql files for production-ready stored procedures
```

### 2. Backend

```bash
cd ReemaLibraryAPI
dotnet restore
dotnet run --project ReemaLibrary.API --launch-profile http
# API listens on http://0.0.0.0:5000
```

Update the connection string in `ReemaLibraryAPI/ReemaLibrary.API/appsettings.json`:

```json
{
  "ConnectionStrings": {
    "ReemaLibraryDB": "Server=.\\SQLEXPRESS;Database=ReemaLibraryDB;Trusted_Connection=True;TrustServerCertificate=True;"
  }
}
```

### 3. Mobile App

```bash
cd reema-app
npm install --legacy-peer-deps
```

Set the API URL in `reema-app/.env`:

```env
EXPO_PUBLIC_API_URL=http://<YOUR_LAN_IP>:5000/api
```

> **Tip:** Run `reema-app/update-ip.ps1` to auto-detect your LAN IP and update `.env`.

```bash
npx expo start
# Scan QR code with Expo Go, or:
npx expo run:android   # for a full development build
```

### Default Credentials

| Username | Password | Role |
|----------|----------|------|
| `admin` | `Admin@123` | Administrator |
| `reema` | *(set in DB)* | Cashier |

> The `admin` account is only accessible via the **secret login** (tap the logo 5 times on the login screen).

---

## API Overview

The backend exposes a RESTful API at `/api`. All endpoints require a JWT bearer token except `/api/auth/login` and `/api/auth/register`.

| Resource | Endpoints |
|----------|-----------|
| Auth | `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `POST /auth/change-password` |
| Products | `GET/POST /products`, `GET/PUT/DELETE /products/{id}`, `GET /products/categories` |
| Customers | `GET/POST /customers`, `GET/PUT/DELETE /customers/{id}` |
| Suppliers | `GET/POST /suppliers`, `GET/PUT/DELETE /suppliers/{id}` |
| Sales | `GET/POST /sales`, `GET /sales/{id}`, `POST /sales/{id}/refund` |
| Inventory | `GET /inventory/products`, `GET /inventory/logs`, `POST /inventory/adjust` |
| Reports | `GET /reports/dashboard`, `GET /reports/sales-trend`, `GET /reports/top-products`, `GET /reports/category-stats`, `GET /reports/profit-loss`, `GET /reports/employees`, `GET /reports/low-stock` |
| Images | `GET/POST /products/{id}/images`, `DELETE /products/{id}/images/{imageId}` |

---

## Database Design

The database uses **47 stored procedures** for all data access — no raw SQL in application code. Key design decisions:

- Soft deletes on all entities (`IsDeleted` flag)
- UTC timestamps via `SYSUTCDATETIME()`
- Atomic invoice numbering via `CREATE SEQUENCE`
- Stock validation inside `usp_CreateSale` — overselling is impossible at the database level
- Full refund support via `usp_RefundSale` — restores stock and reverses customer totals atomically

---

## Role Permissions

| Action | Administrator | Manager | Cashier |
|--------|:---:|:---:|:---:|
| Create sale | ✅ | ✅ | ✅ |
| View all data | ✅ | ✅ | ✅ |
| Add/edit products | ✅ | ✅ | ❌ |
| Adjust inventory | ✅ | ✅ | ✅ |
| Delete products/customers/suppliers | ✅ | ❌ | ❌ |
| Refund invoices | ✅ | ✅ | ❌ |
| Update sale status | ✅ | ✅ | ❌ |

---

## Roadmap

- [ ] Web dashboard (React, in progress — `rima-library-system/`)
- [ ] Android APK build via `expo run:android`
- [ ] Push notifications (requires EAS / development build)
- [ ] Barcode label printing
- [ ] Automatic daily sales summary
- [ ] Multi-store / multi-branch support

---

## License

This project is proprietary software developed for **Reema Library**, Al-Sweida, Syria.  
All rights reserved.

---

<div align="center">

Built with ❤️ · React Native · ASP.NET Core · SQL Server

</div>
