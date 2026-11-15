# Disability Support and Resource Donation System
### حکومت آزاد جموں و کشمیر — محکمہ سماجی بہبود و ترقی خواتین
*(معذور افراد کے لیے مفت معاون آلات کی فراہمی اور عطیات کا مربوط نظام)*

A full-stack, Right-to-Left (RTL) Urdu web application developed for the **Department of Social Welfare & Women Development, Government of Azad Jammu & Kashmir (AJ&K)**. The platform connects persons with disabilities requiring assistive devices with donors who contribute physical equipment or monetary funds, ensuring transparent verification, real-time inventory control, donor-to-beneficiary traceability, and automated notifications.

---

## 1. Project Overview

### 1.1 Purpose
Persons with disabilities across the districts of Azad Jammu & Kashmir require timely access to essential assistive devices (such as electric and manual wheelchairs, tricycles, mobility walkers, crutches, hearing aids, white canes, and sewing machines for livelihood support). This system replaces manual, paper-bound workflows with a centralized digital portal supporting three primary stakeholders: **Beneficiaries (`مستحق افراد`)**, **Donors (`عطیہ دہندگان`)**, and **Administrators (`ایڈمنسٹریٹر`)**.

### 1.2 Key Highlights & Features
- **Public Landing Portal (`/`)**: Showcases the official AJ&K Social Welfare banner, all 8 assistive resource categories, official eligibility criteria (`اہم شرائط اور اہلیت`), and direct prompts to log in or register when clicking any listed resource.
- **Authentic Urdu Typography (RTL)**: Styled in Right-to-Left layout using **Jameel Noori Nastaleeq** and an official green-and-gold government color palette.
- **Visual Document Verification**: Beneficiaries upload photos (`JPG`, `PNG`, `WEBP`) of their Social Welfare Disability Certificate and CNIC / Form-B directly from their dashboard. Administrators inspect these documents in a full-screen lightbox before approving or rejecting verification.
- **One-Click Resource Request**: Clicking any assistive device card on the Beneficiary Dashboard navigates directly to the request form (`/beneficiary/request?resource_id=...`) with that item pre-selected.
- **Donor-to-Beneficiary Traceability**: Donors can contribute physical resources or monetary funds (`PKR`) and track exactly which verified beneficiaries received assistive devices linked to their contributions.
- **Inventory Integrity & Return Lifecycle**: Prevents over-allocation when `quantity_available` is insufficient, automatically increments stock when physical donations are accepted or procured from monetary funds, and handles returned items (`reusable`, `damaged`, `lost`) by restoring `reusable` stock automatically.
- **Automated In-App & SMS-Style Notifications**: Sends real-time Urdu alerts for account verification decisions, donation reviews, request approvals/rejections, resource issuance/collection instructions, and return confirmations.
- **Light / Dark Theme Switcher (`روشن موڈ / ڈارک موڈ`)**: Persistent theme switcher across the header, public landing page, and authentication screens with emerald-slate dark mode styling.
- **Shimmering Skeleton Loaders**: Role-specific and form-specific skeleton loading states (`BeneficiaryDashboardSkeleton`, `DonorDashboardSkeleton`, `FormPageSkeleton`, `AdminDashboardSkeleton`) during data fetching and route transitions.
- **Multi-Layer Input Validation & Security**: Enforces both client-side and server-side validations on Login (`/login`) and Signup (`/signup`), coupled with `bcryptjs` password hashing and HTTP-only `jose` JWT session cookies (`ajk_sw_token`).

---

## 2. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js 16 (App Router), React 18 | Server & Client Components, role-based routing, responsive RTL Urdu interface |
| **Language** | TypeScript 5.6 | End-to-end static type safety across UI components, API handlers, and database models |
| **Styling & UI** | Tailwind CSS 3.4, Lucide Icons, Custom SVGs | Official AJ&K green-and-gold government theme, custom assistive device icons, Jameel Noori Nastaleeq font |
| **Backend API** | Next.js Route Handlers (`/api/*`) | RESTful JSON endpoints for authentication, dashboard aggregation, verifications, donations, requests, issues, and notifications |
| **Database & ORM** | SQLite + Prisma ORM 5.22 | Relational data modeling, foreign-key integrity, and serverless `/tmp/dev.db` auto-initialization & seeding |
| **Authentication & Security** | `jose` (HS256 JWT) + `bcryptjs` | HTTP-only cookie sessions (`ajk_sw_token`), password hashing, and Role-Based Access Control (RBAC) |

---

## 3. Stakeholders & User Roles

| Role | Urdu Title | Key Responsibilities & Portal Access |
| :--- | :--- | :--- |
| **Beneficiary** (`beneficiary`) | مستحق فرد | Registers via `/signup`, uploads Disability Certificate & CNIC/Form-B images for verification, views live stock across 8 assistive device categories, submits resource requests (`/beneficiary` & `/beneficiary/request`), and receives collection notifications. |
| **Donor** (`donor`) | عطیہ دہندہ | Registers via `/signup`, submits physical resource donations or monetary contributions (`PKR`), tracks review status, and views exact beneficiary allocations funded by their donations (`/donate` & `/donate/submit`). |
| **Administrator** (`admin`) | ایڈمنسٹریٹر | Logs in via `/login`, inspects uploaded beneficiary verification documents in a lightbox, approves/rejects verifications and resource requests, accepts donations or procures stock from monetary funds, issues assistive devices linked to donor contributions, records returned items, and manages the resource catalog (`/admin`). |

---

## 4. Assistive Resource Catalog

The system is pre-seeded with the 8 official assistive device categories offered by the Department of Social Welfare & Women Development:

| Resource Type Key | Urdu Name | English Name | Initial Seeded Stock |
| :--- | :--- | :--- | :---: |
| `electric_wheelchair` | الیکٹرک وہیل چیئر | Electric Wheelchair | 8 |
| `tricycle` | ٹرائی سائیکل | Tricycle | 12 |
| `wheelchair` | وہیل چیئر | Standard Wheelchair | 25 |
| `walker` | واکر | Mobility Walker | 18 |
| `crutches` | بیساکھی | Crutches | 30 |
| `listening_device` | سماعت کا آلہ | Hearing Aid / Listening Device | 15 |
| `white_stick` | سفید چھڑی | White Cane (for Visually Impaired) | 40 |
| `sewing_machine` | سلائی مشین | Sewing Machine (Livelihood Support) | 10 |

---

## 5. Database Schema

The relational database (`prisma/schema.prisma`) consists of **7 core tables**:

### 5.1 `Users` (`model User`)
| Column | Type | Constraints / Description |
| :--- | :--- | :--- |
| `user_id` | `Int` | Primary Key, Auto-increment |
| `username` | `String` | Unique, Not Null |
| `name` | `String` | Not Null (Full Name in Urdu or English) |
| `email` | `String` | Unique, Not Null (`<username>@ajk.gov.pk`) |
| `password_hash` | `String` | Not Null (`bcrypt` hash) |
| `role` | `String` | `"admin"` \| `"donor"` \| `"beneficiary"` |
| `phone_number` | `String` | Not Null (`03XX-XXXXXXX`) |
| `is_verified` | `Boolean` | Default `false` (`true` once verified by Admin) |
| `created_at` | `DateTime` | Default `now()` |

### 5.2 `Resources` (`model Resource`)
| Column | Type | Constraints / Description |
| :--- | :--- | :--- |
| `resource_id` | `Int` | Primary Key, Auto-increment |
| `resource_name` | `String` | Not Null (Urdu name of assistive device) |
| `resource_type` | `String` | One of the 8 assistive device category keys |
| `quantity_available` | `Int` | Default `0` (Non-negative available stock count) |
| `created_at` | `DateTime` | Default `now()` |

### 5.3 `Donations` (`model Donation`)
| Column | Type | Constraints / Description |
| :--- | :--- | :--- |
| `donation_id` | `Int` | Primary Key, Auto-increment |
| `donor_id` | `Int` | Foreign Key $\rightarrow$ `Users(user_id)` |
| `donation_type` | `String` | `"money"` \| `"resource"` |
| `resource_id` | `Int?` | Foreign Key $\rightarrow$ `Resources(resource_id)` (nullable until procured) |
| `amount` | `Float?` | Monetary amount in PKR (for `"money"` donations) |
| `quantity` | `Int?` | Item quantity (for `"resource"` donations or procured stock) |
| `status` | `String` | `"pending"` \| `"accepted"` \| `"rejected"` |
| `notes` | `String?` | Payment reference, delivery details, or admin review remarks |
| `donated_at` | `DateTime` | Default `now()` |
| `reviewed_by` | `Int?` | Foreign Key $\rightarrow$ `Users(user_id)` |
| `reviewed_at` | `DateTime?` | Timestamp of admin review |

### 5.4 `BeneficiaryVerifications` (`model BeneficiaryVerification`)
| Column | Type | Constraints / Description |
| :--- | :--- | :--- |
| `verification_id` | `Int` | Primary Key, Auto-increment |
| `beneficiary_id` | `Int` | Foreign Key $\rightarrow$ `Users(user_id)` |
| `disability_details` | `String` | Summary description of verification submission |
| `document_url` | `String` | JSON array of uploaded Disability Certificate & CNIC image Data URIs |
| `status` | `String` | `"pending"` \| `"approved"` \| `"rejected"` |
| `notes` | `String?` | Admin verification remarks or rejection reason |
| `verified_by` | `Int?` | Foreign Key $\rightarrow$ `Users(user_id)` |
| `verified_at` | `DateTime?` | Timestamp of verification decision |
| `created_at` | `DateTime` | Default `now()` |

### 5.5 `ResourceRequests` (`model ResourceRequest`)
| Column | Type | Constraints / Description |
| :--- | :--- | :--- |
| `request_id` | `Int` | Primary Key, Auto-increment |
| `beneficiary_id` | `Int` | Foreign Key $\rightarrow$ `Users(user_id)` |
| `resource_id` | `Int` | Foreign Key $\rightarrow$ `Resources(resource_id)` |
| `quantity` | `Int` | Positive integer requested |
| `status` | `String` | `"pending"` \| `"approved"` \| `"rejected"` \| `"fulfilled"` \| `"cancelled"` |
| `notes` | `String?` | District, need description, or admin decision remarks |
| `requested_at` | `DateTime` | Default `now()` |
| `reviewed_by` | `Int?` | Foreign Key $\rightarrow$ `Users(user_id)` |
| `reviewed_at` | `DateTime?` | Timestamp of review |

### 5.6 `ResourceIssues` (`model ResourceIssue`)
| Column | Type | Constraints / Description |
| :--- | :--- | :--- |
| `issue_id` | `Int` | Primary Key, Auto-increment |
| `request_id` | `Int` | Foreign Key $\rightarrow$ `ResourceRequests(request_id)` |
| `resource_id` | `Int` | Foreign Key $\rightarrow$ `Resources(resource_id)` |
| `donation_id` | `Int?` | Foreign Key $\rightarrow$ `Donations(donation_id)` (links issuance to donor donation) |
| `beneficiary_id` | `Int` | Foreign Key $\rightarrow$ `Users(user_id)` |
| `issued_by` | `Int` | Foreign Key $\rightarrow$ `Users(user_id)` |
| `quantity` | `Int` | Quantity issued |
| `issued_at` | `DateTime` | Default `now()` |
| `returned_quantity` | `Int` | Default `0` |
| `return_condition` | `String?` | `"reusable"` \| `"damaged"` \| `"lost"` |
| `return_recorded_by` | `Int?` | Foreign Key $\rightarrow$ `Users(user_id)` |
| `returned_at` | `DateTime?` | Timestamp when return was recorded |

### 5.7 `Notifications` (`model Notification`)
| Column | Type | Constraints / Description |
| :--- | :--- | :--- |
| `notification_id` | `Int` | Primary Key, Auto-increment |
| `user_id` | `Int` | Foreign Key $\rightarrow$ `Users(user_id)` |
| `title` | `String` | Notification heading in Urdu |
| `message` | `String` | Detailed SMS/in-app notification body |
| `is_read` | `Boolean` | Default `false` |
| `created_at` | `DateTime` | Default `now()` |

---

## 6. System Architecture & UML Diagrams

### 6.1 UML Class Diagram

```mermaid
classDiagram
    class User {
        +int user_id
        +string username
        +string name
        +string email
        +string password_hash
        +Role role
        +string phone_number
        +bool is_verified
        +DateTime created_at
        +register(username, name, phone, password, role)
        +login(username, password)
        +logout()
    }

    class Admin {
        +verifyBeneficiary(verificationId, status, notes)
        +reviewRequest(requestId, status, notes)
        +issueResource(requestId, donationId, quantity)
        +recordReturn(issueId, returnedQuantity, returnCondition)
        +reviewDonation(donationId, status, resourceId, quantity, notes)
        +manageResourceCatalog(resourceName, resourceType, quantity)
    }

    class Donor {
        +donateMoney(amount, resourceId, notes)
        +donateResource(resourceId, quantity, notes)
        +viewAllocationHistory()
    }

    class Beneficiary {
        +uploadVerificationImages(documentImages)
        +requestResource(resourceId, quantity, notes)
        +viewDashboardAndRequests()
    }

    class Resource {
        +int resource_id
        +string resource_name
        +ResourceType resource_type
        +int quantity_available
        +DateTime created_at
        +increaseStock(quantity)
        +decreaseStock(quantity)
    }

    class Donation {
        +int donation_id
        +int donor_id
        +DonationType donation_type
        +int resource_id
        +float amount
        +int quantity
        +DonationStatus status
        +string notes
        +DateTime donated_at
        +int reviewed_by
        +DateTime reviewed_at
        +accept()
        +reject(reason)
    }

    class BeneficiaryVerification {
        +int verification_id
        +int beneficiary_id
        +string disability_details
        +string document_url
        +VerificationStatus status
        +string notes
        +int verified_by
        +DateTime verified_at
        +DateTime created_at
        +approve(adminId, notes)
        +reject(adminId, reason)
    }

    class ResourceRequest {
        +int request_id
        +int beneficiary_id
        +int resource_id
        +int quantity
        +RequestStatus status
        +string notes
        +DateTime requested_at
        +int reviewed_by
        +DateTime reviewed_at
        +submit()
        +approve(adminId, notes)
        +reject(adminId, reason)
        +markFulfilled()
    }

    class ResourceIssue {
        +int issue_id
        +int request_id
        +int resource_id
        +int donation_id
        +int beneficiary_id
        +int issued_by
        +int quantity
        +DateTime issued_at
        +int returned_quantity
        +ReturnCondition return_condition
        +int return_recorded_by
        +DateTime returned_at
        +issueToBeneficiary()
        +recordReturn(quantity, condition)
    }

    class Notification {
        +int notification_id
        +int user_id
        +string title
        +string message
        +bool is_read
        +DateTime created_at
        +markAsRead()
    }

    User <|-- Admin
    User <|-- Donor
    User <|-- Beneficiary
    User "1" --> "0..*" Notification : receives
    Donor "1" --> "0..*" Donation : submits
    Admin "0..1" --> "0..*" Donation : reviews
    Donation "0..*" --> "0..1" Resource : supplies / procures
    Donation "0..1" --> "0..*" ResourceIssue : funds / allocates
    Beneficiary "1" --> "0..*" BeneficiaryVerification : uploads
    Admin "0..1" --> "0..*" BeneficiaryVerification : verifies
    Beneficiary "1" --> "0..*" ResourceRequest : submits
    ResourceRequest "*" --> "1" Resource : targets
    Admin "0..1" --> "0..*" ResourceRequest : reviews
    ResourceRequest "1" --> "0..*" ResourceIssue : fulfilled by
    Beneficiary "1" --> "0..*" ResourceIssue : receives
    ResourceIssue "*" --> "1" Resource : decrements
    Admin "1" --> "0..*" ResourceIssue : issues & records return
```

### 6.2 Sequence Diagram — Beneficiary Document Upload & Verification

```mermaid
sequenceDiagram
    actor Beneficiary
    actor Admin
    participant UI as Beneficiary / Admin UI
    participant API as Verifications API (/api/verifications)
    participant DB as Prisma SQLite DB

    Beneficiary->>UI: Select Disability Certificate & CNIC/Form-B images
    UI->>UI: Validate image MIME types & generate Base64 Data URI previews
    Beneficiary->>UI: Submit verification images
    UI->>API: POST /api/verifications { document_images }
    API->>DB: Create BeneficiaryVerification (status = "pending")
    DB-->>API: Verification saved
    API-->>Beneficiary: Show confirmation notification

    Admin->>UI: Inspect uploaded images in Admin Lightbox
    Admin->>API: PATCH /api/verifications/:id { status, notes }
    alt Approved
        API->>DB: Update Verification (status = "approved") & User (is_verified = true)
        API->>DB: Create Notification ("Account & Certificate Verified")
        DB-->>Beneficiary: In-App / SMS Alert: Eligible to receive assistive devices
    else Rejected
        API->>DB: Update Verification (status = "rejected", notes = reason)
        API->>DB: Create Notification ("Verification Declined with Reason")
        DB-->>Beneficiary: In-App / SMS Alert: Re-upload clear documents
    end
```

### 6.3 Sequence Diagram — Resource Request, Approval, Allocation & Notification

```mermaid
sequenceDiagram
    actor Beneficiary
    actor Admin
    participant Dash as Beneficiary Dashboard (/beneficiary)
    participant ReqPage as Request Page (/beneficiary/request)
    participant API as Requests & Issues API (/api/requests, /api/issues)
    participant DB as Prisma SQLite DB

    Beneficiary->>Dash: Click on any listed Resource Card
    Dash->>ReqPage: Navigate to /beneficiary/request?resource_id=X (pre-selected)
    Beneficiary->>ReqPage: Enter quantity & district/need notes, click Submit
    ReqPage->>API: POST /api/requests { resource_id, quantity, notes }
    API->>DB: Save ResourceRequest (status = "pending") & create Notification
    API-->>Beneficiary: Request recorded in history

    Admin->>API: PATCH /api/requests/:id { status: "approved" }
    API->>DB: Update ResourceRequest status & notify Beneficiary
    Admin->>API: POST /api/issues { request_id, donation_id, quantity }
    API->>DB: Check Beneficiary is_verified == true & Resource quantity_available >= quantity
    alt Stock Sufficient & Beneficiary Verified
        API->>DB: Create ResourceIssue (linked to donor's donation_id)
        API->>DB: Decrement Resource.quantity_available by quantity
        API->>DB: Update ResourceRequest (status = "fulfilled")
        API->>DB: Create Collection Notification (with District Social Welfare Office details)
        DB-->>Beneficiary: SMS / In-App Alert: "Assistive device issued and ready for collection"
    else Insufficient Stock or Unverified
        API-->>Admin: HTTP 400 Error (Prevent over-allocation)
    end
```

### 6.4 Sequence Diagram — Donations, Procurement & Impact Tracking

```mermaid
sequenceDiagram
    actor Donor
    actor Admin
    participant UI as Donor / Admin Portal
    participant API as Donations API (/api/donations)
    participant DB as Prisma SQLite DB

    Donor->>UI: Select Donation Type ("resource" or "money")
    Donor->>API: POST /api/donations { donation_type, resource_id, quantity / amount, notes }
    API->>DB: Create Donation record (status = "pending")
    API-->>Donor: Confirmation notification created

    Admin->>UI: Review pending donation in Admin Dashboard
    Admin->>API: PATCH /api/donations/:id { status, resource_id, quantity, notes }
    alt Donation Accepted (Physical Resource or Procured from Money)
        API->>DB: Update Donation (status = "accepted", reviewed_by = Admin)
        API->>DB: Increment Resource.quantity_available by quantity
        API->>DB: Create Donor Notification ("Donation accepted & added to stock")
        DB-->>Donor: Notification delivered and allocation history updated
    else Donation Rejected
        API->>DB: Update Donation (status = "rejected", notes = reason)
        API->>DB: Create Donor Notification ("Donation declined with reason")
        DB-->>Donor: Notification delivered
    end
```

### 6.5 Sequence Diagram — Resource Return & Inventory Restoration

```mermaid
sequenceDiagram
    actor Beneficiary
    actor Admin
    participant API as Return API (/api/issues/:id/return)
    participant DB as Prisma SQLite DB

    Beneficiary->>Admin: Return issued assistive resource
    Admin->>API: PATCH /api/issues/:id/return { returned_quantity, return_condition }
    API->>DB: Update ResourceIssue (returned_quantity, return_condition, returned_at)
    alt return_condition == "reusable"
        API->>DB: Increment Resource.quantity_available by returned_quantity
    else return_condition == "damaged" or "lost"
        API->>DB: Keep stock unchanged (record condition for audit)
    end
    API->>DB: Create Notification for Beneficiary ("Resource return recorded")
    DB-->>Beneficiary: Notification delivered
```

---

## 7. REST API Endpoints & Role Permissions

| Endpoint | HTTP Method | Permitted Roles | Description |
| :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | Public (`donor`, `beneficiary`) | Validates signup fields, hashes password, creates user & welcome notification, sets JWT cookie |
| `/api/auth/login` | `POST` | All (`admin`, `donor`, `beneficiary`) | Validates username/email & password, verifies `bcrypt` hash, sets `ajk_sw_token` cookie |
| `/api/auth/logout` | `POST` | Authenticated Users | Clears the `ajk_sw_token` HTTP-only session cookie |
| `/api/auth/me` | `GET` | Authenticated Users | Returns the currently authenticated user profile |
| `/api/dashboard` | `GET` | Authenticated Users | Aggregates role-specific resources, verifications, requests, donations, issues, and notifications |
| `/api/resources` | `GET` / `POST` | `GET`: All, `POST`: `admin` | Lists available assistive devices or adds/increments stock in the catalog |
| `/api/resources/[id]` | `PATCH` | `admin` | Updates stock count or details of a specific assistive resource |
| `/api/verifications` | `GET` / `POST` | `beneficiary`, `admin` | Uploads disability certificate/CNIC images (`POST`) or lists verification records (`GET`) |
| `/api/verifications/[id]` | `PATCH` | `admin` | Approves or rejects beneficiary document verification and updates `User.is_verified` |
| `/api/requests` | `GET` / `POST` | `beneficiary`, `admin` | Submits an assistive resource request (`POST`) or lists requests (`GET`) |
| `/api/requests/[id]` | `PATCH` | `admin`, `beneficiary` | Admin approves/rejects request; Beneficiary can cancel a pending request |
| `/api/donations` | `GET` / `POST` | `donor`, `admin` | Submits monetary or physical resource donation (`POST`) or lists donations (`GET`) |
| `/api/donations/[id]` | `PATCH` | `admin` | Accepts/rejects donation, procures stock from monetary donations, increments `quantity_available` |
| `/api/issues` | `GET` / `POST` | `admin` | Issues approved resource to verified beneficiary, links `donation_id`, decrements available stock |
| `/api/issues/[id]/return` | `PATCH` | `admin` | Records returned quantity and condition (`reusable`, `damaged`, `lost`), restores reusable stock |
| `/api/notifications` | `GET` / `PATCH` | Authenticated Users | Fetches user notifications and marks notifications as read |

---

## 8. Project Structure

```text
├── prisma/
│   ├── dev.db                         # Pre-seeded SQLite database (bundled for serverless cold starts)
│   ├── schema.prisma                  # Prisma relational database schema (7 models)
│   └── seed.ts                        # Database seed script with AJ&K accounts, resources & SVG certificates
├── public/
│   └── disability-support-icon.png    # Official portal emblem & favicon asset
├── src/
│   ├── app/
│   │   ├── admin/                     # Admin Control Center (/admin)
│   │   ├── api/                       # Next.js REST API Route Handlers (/api/*)
│   │   ├── beneficiary/               # Beneficiary Dashboard (/beneficiary) & Request Form (/beneficiary/request)
│   │   ├── donate/                    # Donor Dashboard (/donate) & Contribution Form (/donate/submit)
│   │   ├── login/                     # Centered Login Page with validation (/login)
│   │   ├── signup/                    # Centered Signup Page with validation (/signup)
│   │   ├── globals.css                # Global styles, RTL rules, dark mode & skeleton shimmer animations
│   │   ├── icon.png                   # App Router favicon
│   │   ├── layout.tsx                 # Root RTL Urdu layout (`lang="ur" dir="rtl"`) with ThemeProvider
│   │   ├── loading.tsx                # App Router route-transition skeleton loader
│   │   └── page.tsx                   # Root entry (renders PublicLandingPage or redirects by role)
│   ├── components/
│   │   ├── AjkHeader.tsx              # Official AJ&K green-and-gold header, theme toggle & notifications drawer
│   │   ├── PublicLandingPage.tsx      # Public landing page with assistive catalog & eligibility terms
│   │   ├── ResourceIcons.tsx          # Custom SVG icons for all 8 assistive device categories
│   │   ├── SkeletonLoader.tsx         # Shimmering skeleton loaders for dashboards and forms
│   │   └── ThemeProvider.tsx          # Light/Dark mode context provider and ThemeToggle button
│   └── lib/
│       ├── auth.ts                    # JWT creation, verification & RBAC session helpers
│       └── prisma.ts                  # Prisma client singleton with Vercel `/tmp/dev.db` auto-seeding
├── .env.example                       # Example environment configuration
├── next.config.mjs                    # Next.js configuration
├── package.json                       # Project dependencies and scripts
├── postcss.config.mjs                 # PostCSS configuration
├── tailwind.config.ts                 # Tailwind CSS theme & Urdu font configuration
└── tsconfig.json                      # TypeScript compiler configuration
```

---

## 9. Getting Started (Local Setup)

### 9.1 Prerequisites
- **Node.js** `v18.17+` or `v20+`
- **npm** `v9+`

### 9.2 Installation & Database Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` (if not already present):
   ```env
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="ajk-social-welfare-disability-support-secret-2026"
   ```

3. **Initialize & seed the SQLite database:**
   ```bash
   npm run setup
   ```
   *(This runs `prisma generate`, `prisma db push`, and `tsx prisma/seed.ts` to populate the 8 assistive resources, sample verifications, donations, and demo accounts).*

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

---

## 10. Pre-Seeded Demo Accounts

You can test every workflow immediately using the pre-seeded accounts on `/login`:

| Role | Username | Password | Account Holder Name | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Administrator** | `admin` | `admin123` | محمد طارق خان (ایڈمنسٹریٹر آزاد کشمیر) | Verified Admin |
| **Donor** | `donor` | `donor123` | سردار میر آفتاب علی خان | Verified Donor |
| **Beneficiary (Verified)** | `ali` | `user123` | احمد علی کشمیری (مظفرآباد) | Verified Beneficiary |
| **Beneficiary (Pending)** | `fatima` | `user123` | فاطمہ بی بی (راولاکوٹ) | Pending Verification |
