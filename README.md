# KrishiKavach — Smart Crop Insurance & Claim Settlement Portal (.NET 10)

Full-stack migration of an existing Spring Boot + React crop insurance platform to **C# / ASP.NET Core Web API (.NET 10 LTS)**, **Entity Framework Core**, **MySQL 8 / TiDB**, and a dedicated **.NET 10 Notification Microservice**.

## Live Demo (Deployed on Render + TiDB Cloud)
- **Live Portal (React Static Site):** https://krishikavach-yrxz.onrender.com
- **Main API (`.NET 10` Docker):** https://krishikavach-api.onrender.com/api/health
- **Notification Microservice (`.NET 10` Docker):** https://krishikavach-notification.onrender.com/api/health

> **Free-tier note:** Render free web services sleep after 15 minutes of inactivity, so the first request may take ~30–50 seconds to wake up. All demo accounts below use **synthetic demo data** and **Razorpay Test Mode** (no real customer data or real payments).

### Synthetic Demo Credentials
| Role | Username | Password | Scope |
|---|---|---|---|
| **Farmer** | `farmer_demo` | `Demo@2026` | Crops, Applications, Razorpay Test Payments, Policies, Claims |
| **Insurer** | `insurer_demo` | `Demo@2026` | Approve/Reject Applications, Insurance Plans, Claim Settlements |
| **Inspector** | `inspector_demo` | `Demo@2026` | Field Claim Inspection & Verification Reports |

*(An `ADMIN` governance account is also seeded for live interview walkthroughs.)*

## Architecture

```text
+-----------------------+       HTTPS / JWT       +------------------------------+
|  React 19 + Vite UI   | ----------------------> |       KrishiKavach.Api       |
|  (Bootstrap 5, Axios) |                         |   (.NET 10 Web API + EF Core)|
+-----------------------+                         +--------------+---------------+
                                                                 |
                              +----------------------------------+----------------------------------+
                              |                                  |                                  |
                              v                                  v                                  v
               +-----------------------------+    +-----------------------------+    +-----------------------------+
               |     MySQL 8 / TiDB Cloud    |    |  Razorpay Orders & Verify   |    | KrishiKavach.Notification   |
               |   (Core Relational Schema)  |    |   (HMAC-SHA256 Signature)   |    |    Service (.NET 10 API)    |
               +-----------------------------+    +-----------------------------+    +--------------+--------------+
                                                                                                    |
                                                                                                    v
                                                                                     +-----------------------------+
                                                                                     |   Resend HTTPS Email API    |
                                                                                     |   (or Dev Console Logger)   |
                                                                                     +-----------------------------+
```

### Why This Microservice Split?
- **ACID Payments & Policy Issuance (`KrishiKavach.Api`):** Razorpay order creation, constant-time HMAC-SHA256 signature verification, `payments` persistence, `insurance_applications` updates, and `policies` issuance execute inside a single atomic database transaction.
- **Decoupled Notifications (`KrishiKavach.NotificationService`):** OTP verification and password-reset emails run in an independent `.NET 10` microservice secured via an `X-Internal-Key` header, using HTTPS email delivery (Resend API) so cloud hosts that block SMTP ports work cleanly.

## Tech Stack
- **Backend:** C#, ASP.NET Core Web API (`.NET 10 LTS`), Entity Framework Core (`MySql.EntityFrameworkCore`), Swagger / OpenAPI
- **Microservice:** `KrishiKavach.NotificationService` (`.NET 10`, `IHttpClientFactory`, `X-Internal-Key` middleware, Resend HTTPS API)
- **Authentication & Security:** JWT Bearer (`Microsoft.AspNetCore.Authentication.JwtBearer`), Spring-compatible BCrypt (`BCrypt.Net-Next`), Role-Based Access Control (`ADMIN`, `FARMER`, `INSURER`, `INSPECTOR`), .NET User Secrets
- **Database:** MySQL 8.0 (local) / TiDB Cloud Starter (MySQL-compatible cloud DB)
- **Payments & Storage:** Razorpay Orders API + HMAC-SHA256 verification, path-traversal-safe & ownership-checked `/documents/{fileName}` downloads
- **Frontend:** React 19, Vite, Bootstrap 5, Axios, React Router

## Repository Structure
```text
KrishiKavach-DotNet/
├── backend/
│   ├── KrishiKavach.Api/                  # Main ASP.NET Core 10 Web API + Dockerfile
│   ├── KrishiKavach.NotificationService/  # .NET 10 Notification Microservice + Dockerfile
│   └── .dockerignore
├── frontend/                              # React + Vite portal
├── docs/
│   └── deployment-guide.md                # TiDB Cloud + Render free deployment guide & schema
├── .gitignore
└── README.md
```

## Core API Modules
| Module | Key Endpoints | Access Roles |
|---|---|---|
| Auth & OTP | `POST /auth/login`, `GET /auth/me`, `POST /otp/send`, `POST /otp/verify` | Public / Authenticated |
| Users | `POST /users`, `GET/PUT /users/{id}`, `PUT /users/{id}/change-password`, `POST /users/forgot-password`, `POST /users/reset-password` | Public / Owner / Admin |
| Farmers | `/farmers`, `/farmers/{id}`, `/farmers/username/{username}`, `/farmers/search/...` | `FARMER`, `ADMIN` |
| Crops | `/crops`, `/crops/farmer/{id}`, `/crops/season/{season}`, `/crops/type/{type}` | `FARMER`, `ADMIN` |
| Insurance Plans | `/insurance-plans`, `/insurance-plans/search`, `PATCH /insurance-plans/{id}/status` | `FARMER`, `INSURER`, `ADMIN` |
| Applications | `/insurance-applications`, `/with-documents`, `/{id}/documents`, `/{id}/status` | `FARMER`, `INSURER`, `ADMIN` |
| Payments | `POST /payments/create-order`, `POST /payments/verify`, `GET /payments/application/{id}` | `FARMER`, `INSURER`, `ADMIN` |
| Policies | `/policies`, `/policies/farmer/{id}`, `/policies/insurer/{id}`, `/policies/application/{id}` | `FARMER`, `INSURER`, `ADMIN` |
| Claims | `/claims`, `/claims/with-documents`, `/{id}/assign/{inspectorId}`, `/{id}/approve`, `/{id}/reject`, `/{id}/settle`, `/{id}/insurer-reject` | `FARMER`, `INSPECTOR`, `INSURER`, `ADMIN` |
| Documents | `GET /documents/{fileName}` (ownership-verified streaming download) | Authenticated participant / `ADMIN` |

## Local Development Setup

### 1. Configure User Secrets (`KrishiKavach.Api`)
Right-click `KrishiKavach.Api` in Visual Studio → **Manage User Secrets** (or use `dotnet user-secrets`):
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=3306;Database=sci;User=root;Password=YOUR_MYSQL_PASSWORD;"
  },
  "Jwt": {
    "Key": "REPLACE_WITH_64_PLUS_CHARACTER_RANDOM_SECRET_KEY"
  },
  "Razorpay": {
    "KeyId": "YOUR_RAZORPAY_TEST_KEY_ID",
    "KeySecret": "YOUR_RAZORPAY_TEST_KEY_SECRET"
  },
  "NotificationService": {
    "BaseUrl": "https://localhost:7055",
    "ApiKey": "OPTIONAL_LOCAL_SHARED_KEY"
  }
}
```
*(Optional)* In `KrishiKavach.NotificationService` User Secrets, set the matching `"InternalAuth": { "ApiKey": "..." }` and `"Email": { "ResendApiKey": "..." }` (when omitted locally, notifications log cleanly to the console).

### 2. Run Backend Services
Open `backend/KrishiKavach.Api/KrishiKavach.Api.slnx` in Visual Studio, set **Multiple startup projects** (`KrishiKavach.Api` + `KrishiKavach.NotificationService`), and press **Ctrl + F5**:
- Main API Swagger: `https://localhost:7024/swagger`
- Notification Service Swagger: `https://localhost:7055/swagger`

### 3. Run React Frontend
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

## Free Cloud Deployment
See [docs/deployment-guide.md](docs/deployment-guide.md) for the complete step-by-step guide to deploying on **TiDB Cloud Starter** + **Render** (Docker web services + static site) + **Resend** using synthetic demo data.
