# Free Deployment Guide — KrishiKavach (.NET 10 + React + TiDB Cloud + Render)

> **Demo Data Notice:** This free-tier deployment setup is for portfolio/demonstration use. Always seed **synthetic test data** (never real Aadhaar numbers, bank details, or personal customer records).

---

## 1. Database Setup — TiDB Cloud Starter (Free MySQL-Compatible Cloud DB)

1. Create a free **TiDB Cloud Starter** cluster at [tidbcloud.com](https://tidbcloud.com/).
2. Create a database named `sci` and set a strong DB password.
3. Open the **SQL Editor** in TiDB Cloud and run the schema below:

```sql
CREATE DATABASE IF NOT EXISTS sci;
USE sci;

CREATE TABLE IF NOT EXISTS users (
    user_id BIGINT NOT NULL AUTO_INCREMENT,
    username VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('ADMIN','FARMER','INSPECTOR','INSURER') NOT NULL,
    enabled BIT(1) NOT NULL DEFAULT b'1',
    email_verified BIT(1) NOT NULL DEFAULT b'0',
    deleted BIT(1) NOT NULL DEFAULT b'0',
    otp VARCHAR(255) DEFAULT NULL,
    otp_expiry DATETIME(6) DEFAULT NULL,
    reset_token VARCHAR(255) DEFAULT NULL,
    token_expiry DATETIME(6) DEFAULT NULL,
    created_at DATETIME(6) DEFAULT NULL,
    updated_at DATETIME(6) DEFAULT NULL,
    PRIMARY KEY (user_id),
    UNIQUE KEY uk_users_email (email),
    UNIQUE KEY uk_users_username (username)
);

CREATE TABLE IF NOT EXISTS farmers (
    farmer_id BIGINT NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(255) NOT NULL,
    phone_number BIGINT NOT NULL,
    aadhar_number BIGINT DEFAULT NULL,
    village VARCHAR(255) DEFAULT NULL,
    district VARCHAR(255) DEFAULT NULL,
    state VARCHAR(255) DEFAULT NULL,
    account_number VARCHAR(255) NOT NULL,
    ifsc_code VARCHAR(11) NOT NULL,
    pincode VARCHAR(255) DEFAULT NULL,
    land_area DOUBLE DEFAULT NULL,
    gender ENUM('FEMALE','MALE','OTHER') DEFAULT NULL,
    user_id BIGINT NOT NULL,
    created_at DATETIME(6) DEFAULT NULL,
    updated_at DATETIME(6) DEFAULT NULL,
    deleted BIT(1) NOT NULL DEFAULT b'0',
    PRIMARY KEY (farmer_id),
    UNIQUE KEY uk_farmers_phone (phone_number),
    UNIQUE KEY uk_farmers_user (user_id),
    UNIQUE KEY uk_farmers_account (account_number),
    UNIQUE KEY uk_farmers_aadhar (aadhar_number),
    CONSTRAINT fk_farmers_user FOREIGN KEY (user_id) REFERENCES users (user_id)
);

CREATE TABLE IF NOT EXISTS insurers (
    insurer_id BIGINT NOT NULL AUTO_INCREMENT,
    company_name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255) NOT NULL,
    phone_number VARCHAR(255) NOT NULL,
    user_id BIGINT NOT NULL,
    created_at DATETIME(6) DEFAULT NULL,
    updated_at DATETIME(6) DEFAULT NULL,
    deleted BIT(1) NOT NULL DEFAULT b'0',
    PRIMARY KEY (insurer_id),
    UNIQUE KEY uk_insurers_user (user_id),
    UNIQUE KEY uk_insurers_phone (phone_number),
    CONSTRAINT fk_insurers_user FOREIGN KEY (user_id) REFERENCES users (user_id)
);

CREATE TABLE IF NOT EXISTS inspectors (
    inspector_id BIGINT NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(255) NOT NULL,
    phone_number BIGINT NOT NULL,
    district VARCHAR(255) NOT NULL,
    state VARCHAR(255) NOT NULL,
    user_id BIGINT NOT NULL,
    created_at DATETIME(6) DEFAULT NULL,
    updated_at DATETIME(6) DEFAULT NULL,
    deleted BIT(1) NOT NULL DEFAULT b'0',
    PRIMARY KEY (inspector_id),
    UNIQUE KEY uk_inspectors_phone (phone_number),
    UNIQUE KEY uk_inspectors_user (user_id),
    CONSTRAINT fk_inspectors_user FOREIGN KEY (user_id) REFERENCES users (user_id)
);

CREATE TABLE IF NOT EXISTS crops (
    crop_id BIGINT NOT NULL AUTO_INCREMENT,
    crop_name VARCHAR(255) NOT NULL,
    crop_type ENUM('COMMERCIAL','KHARIF','RABI') NOT NULL,
    survey_number BIGINT NOT NULL,
    season ENUM('RAINY','SUMMER','WINTER') NOT NULL,
    area_cultivated DOUBLE NOT NULL,
    sowing_date DATE DEFAULT NULL,
    farmer_id BIGINT NOT NULL,
    created_at DATETIME(6) DEFAULT NULL,
    updated_at DATETIME(6) DEFAULT NULL,
    deleted BIT(1) NOT NULL DEFAULT b'0',
    PRIMARY KEY (crop_id),
    UNIQUE KEY uk_crops_survey (survey_number),
    CONSTRAINT fk_crops_farmer FOREIGN KEY (farmer_id) REFERENCES farmers (farmer_id)
);

CREATE TABLE IF NOT EXISTS insurance_plans (
    plan_id BIGINT NOT NULL AUTO_INCREMENT,
    plan_name VARCHAR(255) NOT NULL,
    season ENUM('RAINY','SUMMER','WINTER') NOT NULL,
    crop_type ENUM('COMMERCIAL','KHARIF','RABI') NOT NULL,
    coverage_per_hectare DOUBLE NOT NULL,
    premium_rate DOUBLE NOT NULL,
    validity_days INT NOT NULL,
    description VARCHAR(1000) DEFAULT NULL,
    status ENUM('ACTIVE','INACTIVE','PENDING','REJECTED') NOT NULL,
    insurer_id BIGINT NOT NULL,
    created_at DATETIME(6) DEFAULT NULL,
    updated_at DATETIME(6) DEFAULT NULL,
    deleted BIT(1) NOT NULL DEFAULT b'0',
    PRIMARY KEY (plan_id),
    CONSTRAINT fk_plans_insurer FOREIGN KEY (insurer_id) REFERENCES insurers (insurer_id)
);

CREATE TABLE IF NOT EXISTS insurance_applications (
    application_id BIGINT NOT NULL AUTO_INCREMENT,
    farmer_id BIGINT NOT NULL,
    crop_id BIGINT NOT NULL,
    plan_id BIGINT NOT NULL,
    insurer_id BIGINT NOT NULL,
    coverage_amount DOUBLE NOT NULL,
    premium_rate DOUBLE NOT NULL,
    premium_amount DOUBLE NOT NULL,
    application_status ENUM('APPROVED','PENDING','REJECTED') NOT NULL,
    payment_status ENUM('FAILED','PENDING','REFUNDED','SUCCESS') NOT NULL,
    application_date DATE NOT NULL,
    aadhaar_document VARCHAR(255) DEFAULT NULL,
    land_document VARCHAR(255) DEFAULT NULL,
    crop_photo VARCHAR(255) DEFAULT NULL,
    created_at DATETIME(6) DEFAULT NULL,
    updated_at DATETIME(6) DEFAULT NULL,
    deleted BIT(1) NOT NULL DEFAULT b'0',
    PRIMARY KEY (application_id),
    CONSTRAINT fk_apps_farmer FOREIGN KEY (farmer_id) REFERENCES farmers (farmer_id),
    CONSTRAINT fk_apps_crop FOREIGN KEY (crop_id) REFERENCES crops (crop_id),
    CONSTRAINT fk_apps_plan FOREIGN KEY (plan_id) REFERENCES insurance_plans (plan_id),
    CONSTRAINT fk_apps_insurer FOREIGN KEY (insurer_id) REFERENCES insurers (insurer_id)
);

CREATE TABLE IF NOT EXISTS policies (
    policy_id BIGINT NOT NULL AUTO_INCREMENT,
    policy_number VARCHAR(255) NOT NULL,
    application_id BIGINT DEFAULT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    coverage_amount DOUBLE NOT NULL,
    premium_amount DOUBLE NOT NULL,
    status ENUM('ACTIVE','CANCELLED','EXPIRED') NOT NULL,
    created_at DATETIME(6) DEFAULT NULL,
    updated_at DATETIME(6) DEFAULT NULL,
    deleted BIT(1) NOT NULL DEFAULT b'0',
    PRIMARY KEY (policy_id),
    UNIQUE KEY uk_policies_number (policy_number),
    UNIQUE KEY uk_policies_app (application_id),
    CONSTRAINT fk_policies_app FOREIGN KEY (application_id) REFERENCES insurance_applications (application_id)
);

CREATE TABLE IF NOT EXISTS claims (
    claim_id BIGINT NOT NULL AUTO_INCREMENT,
    policy_id BIGINT NOT NULL,
    inspector_id BIGINT DEFAULT NULL,
    claim_date DATE NOT NULL,
    damage_amount DOUBLE NOT NULL,
    compensation_amount DOUBLE DEFAULT NULL,
    claim_status ENUM('PAYMENT_PROCESSING','PENDING','REJECTED','SETTLED','UNDER_INSPECTION','UNDER_REVIEW','VERIFIED') NOT NULL,
    remark VARCHAR(1000) DEFAULT NULL,
    damage_photo VARCHAR(255) DEFAULT NULL,
    claim_document VARCHAR(255) DEFAULT NULL,
    inspection_report VARCHAR(255) DEFAULT NULL,
    created_at DATETIME(6) DEFAULT NULL,
    updated_at DATETIME(6) DEFAULT NULL,
    deleted BIT(1) NOT NULL DEFAULT b'0',
    PRIMARY KEY (claim_id),
    UNIQUE KEY uk_claims_policy (policy_id),
    CONSTRAINT fk_claims_policy FOREIGN KEY (policy_id) REFERENCES policies (policy_id),
    CONSTRAINT fk_claims_inspector FOREIGN KEY (inspector_id) REFERENCES inspectors (inspector_id)
);

CREATE TABLE IF NOT EXISTS payments (
    payment_id BIGINT NOT NULL AUTO_INCREMENT,
    application_id BIGINT NOT NULL,
    razorpay_order_id VARCHAR(100) NOT NULL,
    razorpay_payment_id VARCHAR(100) DEFAULT NULL,
    amount DOUBLE NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    payment_method VARCHAR(50) NOT NULL DEFAULT 'RAZORPAY',
    payment_status ENUM('PENDING','SUCCESS','FAILED','REFUNDED') NOT NULL DEFAULT 'PENDING',
    payment_date DATETIME(6) NOT NULL,
    created_at DATETIME(6) DEFAULT NULL,
    updated_at DATETIME(6) DEFAULT NULL,
    PRIMARY KEY (payment_id),
    UNIQUE KEY uk_payments_order (razorpay_order_id),
    UNIQUE KEY uk_payments_razorpay (razorpay_payment_id),
    CONSTRAINT fk_payments_app FOREIGN KEY (application_id) REFERENCES insurance_applications (application_id)
);
```

4. Copy your TiDB Cloud connection string (use `SslMode=Required;` for MySQL EF Core):
   ```text
   Server=YOUR_TIDB_HOST;Port=4000;Database=sci;User=YOUR_TIDB_USER;Password=YOUR_TIDB_PASSWORD;SslMode=Required;
   ```

---

## 2. Deploy Microservice 1 — `KrishiKavach.NotificationService` (Render Web Service)

1. In [Render](https://render.com/), click **New → Web Service** → connect your `KrishiKavach-DotNet` GitHub repo.
2. Settings:
   - **Name:** `krishikavach-notification`
   - **Language / Runtime:** `Docker`
   - **Root Directory:** `backend/KrishiKavach.NotificationService`
   - **Instance Type:** `Free`
   - **Health Check Path:** `/api/health`
3. Environment Variables:
   - `ASPNETCORE_ENVIRONMENT` = `Production`
   - `InternalAuth__ApiKey` = `<generate-strong-random-key>`
   - `Email__ResendApiKey` = `<your-resend-api-key-optional>`
   - `Email__FromAddress` = `KrishiKavach <onboarding@resend.dev>`
   - `Frontend__BaseUrl` = `https://krishikavach-ui.onrender.com` *(update after deploying frontend)*
4. Deploy and copy the service URL (e.g., `https://krishikavach-notification.onrender.com`).

---

## 3. Deploy Main API — `KrishiKavach.Api` (Render Web Service)

1. Click **New → Web Service** → select your `KrishiKavach-DotNet` repo.
2. Settings:
   - **Name:** `krishikavach-api`
   - **Language / Runtime:** `Docker`
   - **Root Directory:** `backend/KrishiKavach.Api`
   - **Instance Type:** `Free`
   - **Health Check Path:** `/api/health`
3. Environment Variables:
   - `ASPNETCORE_ENVIRONMENT` = `Production`
   - `ConnectionStrings__DefaultConnection` = `<TiDB Cloud connection string with SslMode=Required;>`
   - `Jwt__Key` = `<generate-fresh-64-char-random-key>`
   - `Razorpay__KeyId` = `<your-razorpay-test-key-id>`
   - `Razorpay__KeySecret` = `<your-razorpay-test-key-secret>`
   - `NotificationService__BaseUrl` = `https://krishikavach-notification.onrender.com`
   - `NotificationService__ApiKey` = `<exact-same-InternalAuth__ApiKey-from-step-2>`
   - `Cors__AllowedOrigins` = `https://krishikavach-ui.onrender.com,http://localhost:5173`
4. Deploy and verify `https://krishikavach-api.onrender.com/api/health/db` returns `200 OK`.

---

## 4. Deploy React Frontend — Render Static Site (Free)

1. Click **New → Static Site** → select your `KrishiKavach-DotNet` repo.
2. Settings:
   - **Name:** `krishikavach-ui`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `dist`
3. Environment Variables:
   - `VITE_API_BASE_URL` = `https://krishikavach-api.onrender.com`
4. Under **Redirects / Rewrites**, add a SPA fallback rule so React Router refreshes work:
   - **Source:** `/*`
   - **Destination:** `/index.html`
   - **Action:** `Rewrite`
5. Deploy, then double-check `Cors__AllowedOrigins` on `krishikavach-api` and `Frontend__BaseUrl` on `krishikavach-notification` match your live frontend URL.

---

## 5. Free-Tier Notes
- **Render Cold Starts:** Free services sleep after 15 minutes of inactivity and take ~45–60 seconds on the first request.
- **Ephemeral Disk:** Render's free container resets local disk on restart. For persistent document uploads across restarts, plug an `R2FileStorageService` (Cloudflare R2 S3-compatible free tier) into `IFileStorageService` in `KrishiKavach.Api`.
- **Creating an Admin Account in Cloud DB:** Register a user or generate a BCrypt hash, then set `role = 'ADMIN'` and `email_verified = 1` in TiDB SQL Editor (public `POST /users` blocks `ADMIN` signups by design).
