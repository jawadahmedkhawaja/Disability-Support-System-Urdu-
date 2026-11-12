# AI Presentation Prompt & Project Specification: Disability Support and Resource Donation System (AJ&K Social Welfare Portal)

> **How to use this file:** Copy the entire contents of this file (or specific sections) and paste it into any AI Presentation Generator (e.g., Gamma, ChatGPT, Claude, Microsoft Copilot, Beautiful.ai, or Canva Magic Design) to generate a complete, technical, and visually structured slide deck.

---

## Prompt for the AI Presentation Model

```text
Act as an expert Software Engineering & System Architecture presenter. Using the complete project specification, architecture, database schema, UML Class Diagram, and UML Sequence Diagrams provided below, generate a comprehensive, professional 14-slide presentation for the "Disability Support and Resource Donation System" developed for the Department of Social Welfare & Women Development, Government of Azad Jammu & Kashmir (AJ&K).

Presentation Guidelines:
1. Structure the presentation into 14 clear, engaging slides following the Slide-by-Slide Outline below.
2. Highlight both the real-world social impact (connecting persons with disabilities to assistive resources and donor contributions with 100% transparency) and the software engineering rigor (Next.js 16 App Router, TypeScript, Prisma ORM, JWT RBAC security, client/server input validations, and UML design).
3. Include the Mermaid UML Class Diagram and UML Sequence Diagrams in dedicated architecture/workflow slides, accompanied by concise bullet-point explanations.
4. Use a clean, authoritative government theme palette: Deep Emerald Green (#1e462b / #2d5f3e), Soft Mint (#f1f9f4), Warm Gold Accent (#d4c34a), and Crisp White (#ffffff).
5. Include speaker notes for every slide.
```

---

## 1. Project Overview & Identity

- **Project Title:** Disability Support and Resource Donation System
- **Localized Portal Identity:** حکومت آزاد جموں و کشمیر — محکمہ سماجی بہبود و ترقی خواتین (معذور افراد کے لیے مفت معاون آلات کی فراہمی اور عطیات کا مربوط نظام)
- **Target Organization:** Department of Social Welfare & Women Development, Government of the State of Azad Jammu & Kashmir (AJ&K)
- **Live Deployment Platform:** Vercel Serverless Cloud (`https://disability-support-system-urdu.vercel.app`)
- **Language & Typography:** Full Right-to-Left (RTL) Urdu User Interface powered by **Jameel Noori Nastaleeq** (`Jameel Noori Nastaleeq`, `Gulzar`, `Noto Nastaliq Urdu`) for authentic government portal readability.

### 1.1 Purpose & Problem Statement
Persons with disabilities in Azad Jammu & Kashmir require timely access to assistive devices (wheelchairs, tricycles, hearing aids, white canes, crutches, walkers, and sewing machines for livelihood). Traditional paper-based processes suffer from:
1. Lack of real-time visibility into available assistive inventory.
2. Delays in verifying disability certificates and CNIC/Form-B documents.
3. No direct traceability for donors to see how their monetary or physical contributions are allocated to deserving beneficiaries.
4. Risk of duplicate allocations or issuing items when stock is insufficient.

### 1.2 Core Objectives
1. **Centralized Urdu RTL Portal:** Provide an accessible, intuitive Urdu interface where beneficiaries can click any listed resource on their dashboard and immediately submit a request.
2. **Visual Document Verification:** Allow beneficiaries to upload images of their Social Welfare Disability Certificate and CNIC/Form-B directly (without tedious manual certificate number forms) for administrator visual inspection and lightbox review.
3. **Donor-to-Beneficiary Traceability:** Allow donors to contribute either physical assistive devices or monetary funds, and track exactly which beneficiaries received devices from their donations.
4. **Inventory Integrity & Lifecycle Tracking:** Prevent issuing resources when stock is insufficient (`quantity_available <= 0`) and track returned items (`reusable`, `damaged`, `lost`) to automatically adjust inventory.
5. **Automated In-App & SMS-Style Alerts:** Notify beneficiaries and donors at every stage (verification decision, donation acceptance, request approval, resource issuance, and return recording).

---

## 2. Technology Stack & System Architecture

| Layer | Technology Used | Purpose in Project |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js 16.4.5 (App Router, React 18) | Server & Client Components, responsive Urdu RTL layouts, role-specific dashboards |
| **Language** | TypeScript 5.6 | End-to-end static type safety across UI components, API routes, and Prisma models |
| **Styling & UI** | Tailwind CSS 3.4 + Lucide Icons + Custom SVG Icons | Official AJ&K green-and-gold government aesthetic, custom assistive device icons (`ResourceIcons.tsx`), Jameel Noori Nastaleeq typography |
| **Backend API** | Next.js Serverless Route Handlers (`/api/*`) | RESTful JSON endpoints for Auth, Dashboard, Resources, Verifications, Requests, Donations, Issues, and Notifications |
| **Database & ORM** | SQLite + Prisma ORM 5.22 | Relational data modeling, foreign-key integrity, and Vercel `/tmp/dev.db` auto-initialization & seeding middleware |
| **Authentication & Security** | `jose` (HS256 JWT) + `bcryptjs` | HTTP-only cookie sessions (`ajk_sw_token`), password hashing (10 salt rounds), and Role-Based Access Control (RBAC) |

---

## 3. Stakeholders, User Roles & Portal Capabilities

### 3.1 Beneficiary (`role = "beneficiary"`)
- **Interactive Dashboard (`/beneficiary`):**
  - Displays all 8 categories of assistive devices with live available stock counts (`quantity_available`).
  - **One-Click Resource Request:** Clicking any assistive item card on the dashboard shifts the user directly to the Resource Request page (`/beneficiary/request?resource_id=...`) with that item pre-selected.
  - **Visual Document Upload Only:** Beneficiaries upload photos (`JPG`, `PNG`, `WEBP`) of their Social Welfare Disability Certificate and CNIC/Form-B with instant thumbnail preview and full-screen lightbox inspection (no manual certificate number input required).
  - **Request & Issued Item History:** Tracks status (`pending`, `approved`, `rejected`, `fulfilled`) and collection notifications.

### 3.2 Donor (`role = "donor"`)
- **Donor Dashboard & Contribution Portal (`/donate` & `/donate/submit`):**
  - **Physical Resource Donation:** Donate specific quantities of wheelchairs, tricycles, crutches, sewing machines, etc.
  - **Monetary Donation:** Contribute funds (PKR) with bank/transfer reference notes that administrators can allocate toward procuring assistive stock.
  - **Allocation Transparency:** View complete history of submitted donations and see which approved beneficiaries were issued assistive devices linked to their donation.

### 3.3 Administrator (`role = "admin"`)
- **Admin Control Center (`/admin`):**
  - **Document Verification Review:** Inspect beneficiary uploaded certificate/CNIC photos in a full-screen lightbox and approve or reject with remarks.
  - **Donation Review & Procurement:** Accept/reject physical donations (auto-incrementing stock) or link monetary donations to procured assistive devices.
  - **Request Review & Resource Issuance:** Approve/reject beneficiary requests, issue resources from available stock, link the issuance to a specific donor's donation (`donation_id`), and trigger collection notifications.
  - **Return Management:** Record returned assistive devices (`reusable`, `damaged`, `lost`) and automatically increment `quantity_available` if the returned item is `reusable`.
  - **Inventory Catalog Management:** Add new assistive items or increment existing stock quantities.

---

## 4. Assistive Resource Catalog (8 Official Categories)

| Resource Type Key | Urdu Name | English Name | Initial Seeded Stock |
| :--- | :--- | :--- | :--- |
| `electric_wheelchair` | الیکٹرک وہیل چیئر | Electric Wheelchair | 8 |
| `tricycle` | ٹرائی سائیکل | Tricycle | 12 |
| `wheelchair` | وہیل چیئر | Standard Wheelchair | 25 |
| `walker` | واکر | Mobility Walker | 18 |
| `crutches` | بیساکھی | Crutches | 30 |
| `listening_device` | سماعت کا آلہ | Hearing Aid / Listening Device | 15 |
| `white_stick` | سفید چھڑی | White Cane (for Visually Impaired) | 40 |
| `sewing_machine` | سلائی مشین | Sewing Machine (Livelihood Support) | 10 |

---

## 5. Input Validation & Security Architecture

Both **Client-Side (`/login`)** and **Server-Side (`/api/auth/login` & `/api/auth/register`)** enforce strict multi-layer input validations with field-specific Urdu feedback:

1. **Login Validations:**
   - **Username (`username`):** Required, 3–50 characters, restricted to valid alphanumeric/identifier characters (`/^[a-zA-Z0-9_.-]+(@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})?$/`), no whitespace.
   - **Password (`password`):** Required, 6–64 characters, with interactive show/hide toggle (`Eye` / `EyeOff`).
2. **Signup / Registration Validations:**
   - **Role Selection (`role`):** Strictly validated against `["beneficiary", "donor"]` (prevents privilege escalation to `admin`).
   - **Username (`regUsername`):** Required, 3–25 characters, must start with an English letter (`/^[a-zA-Z][a-zA-Z0-9_]*$/`), checked for uniqueness in the database.
   - **Full Name (`name`):** Required, 3–60 characters, allows only Urdu (`\u0600-\u06FF`) and English letters and spaces (blocks numbers and special symbols).
   - **Mobile Number (`phone_number`):** Required, validates 11-digit Pakistani/AJ&K mobile numbers starting with `03` (`/^03\d{9}$/`) and automatically formats as `03XX-XXXXXXX`.
   - **Password (`regPassword`) & Confirm Password:** Required, 6–64 characters, enforces complexity (`/(?=.*[A-Za-z])(?=.*\d)/` — at least one letter and one number) with a live visual checklist and confirmation match check.

---

## 6. Database Schema (7 Relational Tables)

### 6.1 `Users` (`model User`)
| Column | Type | Constraints / Description |
| :--- | :--- | :--- |
| `user_id` | `Int` | Primary Key, Auto-increment |
| `username` | `String` | Unique, Not Null |
| `name` | `String` | Not Null (Full Name in Urdu/English) |
| `email` | `String` | Unique, Not Null (`<username>@ajk.gov.pk`) |
| `password_hash` | `String` | Not Null (`bcrypt` hash) |
| `role` | `String` | `"admin"` \| `"donor"` \| `"beneficiary"` |
| `phone_number` | `String` | Not Null (`03XX-XXXXXXX`) |
| `is_verified` | `Boolean` | Default `false` (`true` for verified beneficiaries/donors/admin) |
| `created_at` | `DateTime` | Default `now()` |

### 6.2 `Resources` (`model Resource`)
| Column | Type | Constraints / Description |
| :--- | :--- | :--- |
| `resource_id` | `Int` | Primary Key, Auto-increment |
| `resource_name` | `String` | Not Null (Urdu name of assistive device) |
| `resource_type` | `String` | One of the 8 assistive device category keys |
| `quantity_available` | `Int` | Default `0` (Non-negative inventory count) |
| `created_at` | `DateTime` | Default `now()` |

### 6.3 `Donations` (`model Donation`)
| Column | Type | Constraints / Description |
| :--- | :--- | :--- |
| `donation_id` | `Int` | Primary Key, Auto-increment |
| `donor_id` | `Int` | Foreign Key -> `Users(user_id)` |
| `donation_type` | `String` | `"money"` \| `"resource"` |
| `resource_id` | `Int?` | Foreign Key -> `Resources(resource_id)` (nullable until procured) |
| `amount` | `Float?` | Monetary amount in PKR (for `"money"` donations) |
| `quantity` | `Int?` | Item quantity (for `"resource"` donations or procured stock) |
| `status` | `String` | `"pending"` \| `"accepted"` \| `"rejected"` |
| `notes` | `String?` | Payment reference, delivery details, or admin remarks |
| `donated_at` | `DateTime` | Default `now()` |
| `reviewed_by` | `Int?` | Foreign Key -> `Users(user_id)` (Admin) |
| `reviewed_at` | `DateTime?` | Timestamp of admin review |

### 6.4 `BeneficiaryVerifications` (`model BeneficiaryVerification`)
| Column | Type | Constraints / Description |
| :--- | :--- | :--- |
| `verification_id` | `Int` | Primary Key, Auto-increment |
| `beneficiary_id` | `Int` | Foreign Key -> `Users(user_id)` |
| `disability_details` | `String` | Summary description of uploaded verification submission |
| `document_url` | `String` | JSON array of uploaded certificate & CNIC image Data URIs |
| `status` | `String` | `"pending"` \| `"approved"` \| `"rejected"` |
| `notes` | `String?` | Admin verification remarks or rejection reason |
| `verified_by` | `Int?` | Foreign Key -> `Users(user_id)` (Admin) |
| `verified_at` | `DateTime?` | Timestamp of verification decision |
| `created_at` | `DateTime` | Default `now()` |

### 6.5 `ResourceRequests` (`model ResourceRequest`)
| Column | Type | Constraints / Description |
| :--- | :--- | :--- |
| `request_id` | `Int` | Primary Key, Auto-increment |
| `beneficiary_id` | `Int` | Foreign Key -> `Users(user_id)` |
| `resource_id` | `Int` | Foreign Key -> `Resources(resource_id)` |
| `quantity` | `Int` | Positive integer requested |
| `status` | `String` | `"pending"` \| `"approved"` \| `"rejected"` \| `"fulfilled"` \| `"cancelled"` |
| `notes` | `String?` | District, need description, or admin remarks |
| `requested_at` | `DateTime` | Default `now()` |
| `reviewed_by` | `Int?` | Foreign Key -> `Users(user_id)` (Admin) |
| `reviewed_at` | `DateTime?` | Timestamp of review |

### 6.6 `ResourceIssues` (`model ResourceIssue`)
| Column | Type | Constraints / Description |
| :--- | :--- | :--- |
| `issue_id` | `Int` | Primary Key, Auto-increment |
| `request_id` | `Int` | Foreign Key -> `ResourceRequests(request_id)` |
| `resource_id` | `Int` | Foreign Key -> `Resources(resource_id)` |
| `donation_id` | `Int?` | Foreign Key -> `Donations(donation_id)` (Donor traceability link) |
| `beneficiary_id` | `Int` | Foreign Key -> `Users(user_id)` |
| `issued_by` | `Int` | Foreign Key -> `Users(user_id)` (Admin) |
| `quantity` | `Int` | Quantity issued |
| `issued_at` | `DateTime` | Default `now()` |
| `returned_quantity` | `Int` | Default `0` |
| `return_condition` | `String?` | `"reusable"` \| `"damaged"` \| `"lost"` |
| `return_recorded_by` | `Int?` | Foreign Key -> `Users(user_id)` (Admin) |
| `returned_at` | `DateTime?` | Timestamp when return was recorded |

### 6.7 `Notifications` (`model Notification`)
| Column | Type | Constraints / Description |
| :--- | :--- | :--- |
| `notification_id` | `Int` | Primary Key, Auto-increment |
| `user_id` | `Int` | Foreign Key -> `Users(user_id)` |
| `title` | `String` | Notification heading in Urdu |
| `message` | `String` | Detailed SMS/in-app notification message |
| `is_read` | `Boolean` | Default `false` |
| `created_at` | `DateTime` | Default `now()` |

---

## 7. UML Class Diagram

The following Mermaid Class Diagram models all domain entities, attributes, methods, inheritance hierarchies (`User <|-- Admin`, `Donor`, `Beneficiary`), and multiplicity associations in the system:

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

---

## 8. UML Sequence Diagrams (Core System Workflows)

### 8.1 Sequence Diagram 1: Authentication & Multi-Layer Input Validation (Login & Signup)

```mermaid
sequenceDiagram
    actor User as User (Beneficiary / Donor / Admin)
    participant UI as Login & Signup Page (/login)
    participant API as Auth API (/api/auth/login | /register)
    participant DB as Prisma SQLite DB

    User->>UI: Enter credentials / registration details
    UI->>UI: Run real-time client validations (Username, Name, 03XX-XXXXXXX Phone, Password rules)
    alt Client Validation Fails
        UI-->>User: Highlight field in red & show Urdu validation error
    else Client Validation Passes
        UI->>API: POST credentials JSON
        API->>API: Run server-side input validation & sanitization
        alt Server Validation Fails
            API-->>UI: HTTP 400 with { error, field }
            UI-->>User: Display targeted field error
        else Server Validation Passes
            API->>DB: Query / Create User & verify bcrypt password hash
            DB-->>API: Return User record
            API->>API: Sign HS256 JWT (jose) & set HTTP-Only Cookie (ajk_sw_token)
            API-->>UI: HTTP 200/201 with User profile & role
            UI-->>User: Redirect to role dashboard (/beneficiary, /donate, or /admin)
        end
    end
```

### 8.2 Sequence Diagram 2: Beneficiary Document Image Upload & Verification Workflow

```mermaid
sequenceDiagram
    actor Beneficiary
    actor Admin
    participant UI as Beneficiary / Admin UI
    participant API as Verifications API (/api/verifications)
    participant DB as Prisma SQLite DB

    Beneficiary->>UI: Select Disability Certificate & CNIC/Form-B images
    UI->>UI: Validate image MIME types & generate Base64 Data URI thumbnails
    Beneficiary->>UI: Click "Send Document Images to Admin"
    UI->>API: POST /api/verifications { document_images }
    API->>DB: Create BeneficiaryVerification (status = "pending")
    DB-->>API: Verification saved
    API-->>Beneficiary: Show confirmation toast ("Images sent for inspection")

    Admin->>UI: Open Admin Dashboard & inspect uploaded images in Lightbox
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

### 8.3 Sequence Diagram 3: One-Click Resource Selection, Request, Approval & Issuance

```mermaid
sequenceDiagram
    actor Beneficiary
    actor Admin
    participant Dash as Beneficiary Dashboard (/beneficiary)
    participant ReqPage as Request Page (/beneficiary/request)
    participant API as Requests & Issues API (/api/requests, /api/issues)
    participant DB as Prisma SQLite DB

    Beneficiary->>Dash: Click on any listed Resource Card (e.g., Wheelchair - 25 available)
    Dash->>ReqPage: Navigate to /beneficiary/request?resource_id=X (pre-selected)
    Beneficiary->>ReqPage: Enter quantity & district/need notes, click Submit
    ReqPage->>API: POST /api/requests { resource_id, quantity, notes }
    API->>DB: Save ResourceRequest (status = "pending")
    API->>DB: Create Notification for Beneficiary
    API-->>Beneficiary: Request recorded in history

    Admin->>API: Review request -> PATCH /api/requests/:id { status: "approved" }
    API->>DB: Update ResourceRequest status & notify Beneficiary
    Admin->>API: Allocate & Issue -> POST /api/issues { request_id, donation_id, quantity }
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

### 8.4 Sequence Diagram 4: Donor Physical & Monetary Donation and Procurement Workflow

```mermaid
sequenceDiagram
    actor Donor
    actor Admin
    participant UI as Donor / Admin Portal
    participant API as Donations API (/api/donations)
    participant DB as Prisma SQLite DB

    Donor->>UI: Choose Donation Type ("resource" or "money")
    Donor->>API: POST /api/donations { donation_type, resource_id, quantity / amount, notes }
    API->>DB: Create Donation record (status = "pending")
    API-->>Donor: Confirmation notification created

    Admin->>UI: Review pending donation in Admin Dashboard
    Admin->>API: PATCH /api/donations/:id { status, resource_id, quantity, notes }
    alt Donation Accepted (Physical Resource or Procured from Money)
        API->>DB: Update Donation (status = "accepted", reviewed_by = Admin)
        API->>DB: Increment Resource.quantity_available by quantity
        API->>DB: Create Donor Notification ("Donation accepted & added to stock")
        DB-->>Donor: Notification delivered
    else Donation Rejected
        API->>DB: Update Donation (status = "rejected", notes = reason)
        API->>DB: Create Donor Notification ("Donation declined with reason")
        DB-->>Donor: Notification delivered
    end
```

### 8.5 Sequence Diagram 5: Issued Resource Return & Inventory Condition Adjustment

```mermaid
sequenceDiagram
    actor Beneficiary
    actor Admin
    participant API as Return API (/api/issues/:id/return)
    participant DB as Prisma SQLite DB

    Beneficiary->>Admin: Return previously issued assistive resource
    Admin->>API: PATCH /api/issues/:id/return { returned_quantity, return_condition }
    API->>DB: Update ResourceIssue (returned_quantity, return_condition, returned_at)
    alt return_condition == "reusable"
        API->>DB: Increment Resource.quantity_available by returned_quantity
    else return_condition == "damaged" or "lost"
        API->>DB: Do not increment available stock (log condition for audit)
    end
    API->>DB: Create Notification for Beneficiary ("Resource return recorded")
    DB-->>Beneficiary: Notification delivered
```

### 8.6 Sequence Diagram 6: Donor Allocation History & Impact Tracking

```mermaid
sequenceDiagram
    actor Donor
    participant UI as Donor Portal (/donate)
    participant API as Dashboard API (/api/dashboard)
    participant DB as Prisma SQLite DB

    Donor->>UI: Open Donor Dashboard
    UI->>API: GET /api/dashboard
    API->>DB: Query Donations where donor_id = Donor.user_id
    API->>DB: Include linked ResourceIssues -> Beneficiary (name) & Resource (resource_name)
    DB-->>API: Return Donations with Beneficiary Allocation records
    API-->>UI: Render Donation Summary & Beneficiary Allocation Cards
    UI-->>Donor: View exact beneficiaries and assistive items funded by each donation
```

---

## 9. REST API Endpoints & Role-Based Access Control Matrix

| Endpoint | HTTP Method | Permitted Roles | Key Functionality |
| :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | Public (`donor`, `beneficiary`) | Validates inputs, hashes password, creates user & welcome notification, sets JWT cookie |
| `/api/auth/login` | `POST` | All (`admin`, `donor`, `beneficiary`) | Validates identifier & password, verifies `bcrypt` hash, sets `ajk_sw_token` cookie |
| `/api/auth/logout` | `POST` | Authenticated Users | Clears the `ajk_sw_token` session cookie |
| `/api/auth/me` | `GET` | Authenticated Users | Returns current logged-in user profile from JWT session |
| `/api/dashboard` | `GET` | All | Aggregates role-appropriate resources, verifications, requests, donations, issues, and notifications in `< 500ms` |
| `/api/resources` | `GET` / `POST` | `GET`: All, `POST`: `admin` | Lists available assistive devices or adds/increments stock in catalog |
| `/api/verifications` | `GET` / `POST` | `beneficiary`, `admin` | Uploads disability certificate/CNIC images (`POST`) or lists verification records (`GET`) |
| `/api/verifications/[id]` | `PATCH` | `admin` | Approves or rejects beneficiary document verification and updates `User.is_verified` |
| `/api/requests` | `GET` / `POST` | `beneficiary`, `admin` | Submits an assistive resource request (`POST`) or lists requests (`GET`) |
| `/api/requests/[id]` | `PATCH` | `admin`, `beneficiary` | Admin approves/rejects request; Beneficiary can cancel pending request |
| `/api/donations` | `GET` / `POST` | `donor`, `admin` | Submits monetary or physical resource donation (`POST`) or views donations (`GET`) |
| `/api/donations/[id]` | `PATCH` | `admin` | Accepts/rejects donation, procures stock from money donations, updates `quantity_available` |
| `/api/issues` | `GET` / `POST` | `admin` | Issues approved resource to verified beneficiary, links `donation_id`, decrements stock |
| `/api/issues/[id]/return` | `PATCH` | `admin` | Records returned quantity and condition (`reusable`, `damaged`, `lost`), restores reusable stock |
| `/api/notifications` | `GET` / `PATCH` | Authenticated Users | Fetches user notifications and marks notifications as read |

---

## 10. Recommended 14-Slide Presentation Outline (For the AI Generator)

1. **Slide 1 — Title Slide:**
   - *Title:* Disability Support and Resource Donation System
   - *Subtitle:* Government of Azad Jammu & Kashmir — Department of Social Welfare & Women Development
   - *Visuals:* Official green & gold header theme, assistive device icons, Urdu Nastaleeq branding.
2. **Slide 2 — Problem Statement & Social Impact:**
   - Challenges in manual disability resource distribution vs. our digital, transparent Urdu portal.
3. **Slide 3 — Core System Objectives & Key Innovations:**
   - One-click resource request from dashboard, image-only certificate/CNIC upload, real-time stock protection, and donor-to-beneficiary traceability.
4. **Slide 4 — Stakeholder Roles & Responsibilities:**
   - Three pillars: Beneficiary (مستحق فرد), Donor (عطیہ دہندہ), and Administrator (ایڈمنسٹریٹر).
5. **Slide 5 — Technology Stack & Cloud Architecture:**
   - Next.js 16 App Router, TypeScript, Tailwind CSS + Jameel Noori Nastaleeq, Prisma ORM, SQLite with Vercel `/tmp/dev.db` auto-seeding middleware, JWT + bcrypt security.
6. **Slide 6 — User Interface & Urdu Typography Design:**
   - Right-to-Left (RTL) layout, Jameel Noori Nastaleeq font integration, clickable 8-item assistive catalog (`الیکٹرک وہیل چیئر`, `ٹرائی سائیکل`, `وہیل چیئر`, `واکر`, `بیساکھی`, `سماعت کا آلہ`, `سفید چھڑی`, `سلائی مشین`).
7. **Slide 7 — Multi-Layer Input Validation & Security:**
   - Client-side & server-side validations on Login and Signup (username rules, Urdu/English name filter, `03XX-XXXXXXX` auto-formatted phone validation, password strength checklist, RBAC protection).
8. **Slide 8 — Relational Database Schema (7 Core Models):**
   - Overview of `Users`, `Resources`, `Donations`, `BeneficiaryVerifications`, `ResourceRequests`, `ResourceIssues`, and `Notifications`.
9. **Slide 9 — UML Class Diagram:**
   - Full object-oriented domain model showing inheritance (`Admin`, `Donor`, `Beneficiary` extending `User`) and associations.
10. **Slide 10 — Sequence Diagram: Beneficiary Verification Workflow:**
    - Visual document upload (`JPG/PNG`), admin lightbox inspection, approval/rejection, and automated notification.
11. **Slide 11 — Sequence Diagram: Resource Request, Approval & Issuance:**
    - Dashboard click-to-request flow, stock & verification checks, donor linking, and collection SMS/in-app alert.
12. **Slide 12 — Sequence Diagram: Donations, Procurement & Allocation Tracking:**
    - Physical vs. monetary donations, admin procurement into inventory, and donor impact visibility.
13. **Slide 13 — Sequence Diagram: Resource Return & Inventory Lifecycle:**
    - Handling `reusable`, `damaged`, and `lost` returns with automatic stock restoration for reusable items.
14. **Slide 14 — Live Deployment, Demo Accounts & Future Roadmap:**
    - Vercel cloud deployment details, seeded test accounts (`admin`, `donor`, `ali`, `fatima`), and future enhancements (SMS gateway integration, NADRA API verification, district-wise analytics).
