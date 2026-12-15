# Software Requirements Specification (SRS)
## Disability Support and Resource Donation System
### Department of Social Welfare & Women Development — Government of Azad Jammu & Kashmir (AJ&K)

| Document Attribute | Details |
| :--- | :--- |
| **Document Standard** | IEEE Std 830 / ISO/IEC/IEEE 29148 |
| **Project Title** | Disability Support and Resource Donation System |
| **Target Organization** | Department of Social Welfare & Women Development, Government of Azad Jammu & Kashmir (AJ&K) |
| **Pilot Region Focus** | District Neelum & AJ&K Social Welfare Portal |
| **Version** | 1.0 |
| **Date** | December 2026 |
| **Language** | English (Technical Specification for Urdu RTL Portal) |

---

## Table of Contents

1. [Introduction](#1-introduction)
   - [1.1 Purpose](#11-purpose)
   - [1.2 Scope](#12-scope)
   - [1.3 Definitions, Acronyms, and Abbreviations](#13-definitions-acronyms-and-abbreviations)
   - [1.4 References](#14-references)
   - [1.5 Document Overview](#15-document-overview)
2. [Overall Description](#2-overall-description)
   - [2.1 Product Perspective & System Architecture](#21-product-perspective--system-architecture)
   - [2.2 Product Functions](#22-product-functions)
   - [2.3 User Classes and Characteristics](#23-user-classes-and-characteristics)
   - [2.4 Operating Environment](#24-operating-environment)
   - [2.5 Design and Implementation Constraints](#25-design-and-implementation-constraints)
   - [2.6 Assumptions and Dependencies](#26-assumptions-and-dependencies)
3. [System Analysis & Essential Documentation Diagrams](#3-system-analysis--essential-documentation-diagrams)
   - [3.1 Use Case Diagram & Specifications](#31-use-case-diagram--specifications)
   - [3.2 Context Diagram (Data Flow Diagram — Level 0)](#32-context-diagram-data-flow-diagram--level-0)
   - [3.3 Data Flow Diagram (DFD — Level 1)](#33-data-flow-diagram-dfd--level-1)
   - [3.4 Entity-Relationship Diagram (ERD)](#34-entity-relationship-diagram-erd)
   - [3.5 UML Class Diagram](#35-uml-class-diagram)
   - [3.6 UML Sequence Diagrams](#36-uml-sequence-diagrams)
   - [3.7 UML Activity Diagram](#37-uml-activity-diagram)
   - [3.8 UML State Machine Diagrams](#38-uml-state-machine-diagrams)
   - [3.9 Component & Deployment Diagram](#39-component--deployment-diagram)
4. [Specific Requirements](#4-specific-requirements)
   - [4.1 External Interface Requirements](#41-external-interface-requirements)
   - [4.2 Functional Requirements](#42-functional-requirements)
   - [4.3 Data Catalog & Seeded Assistive Resources](#43-data-catalog--seeded-assistive-resources)
   - [4.4 Non-Functional Requirements](#44-non-functional-requirements)
5. [Verification, Traceability & Test Accounts](#5-verification-traceability--test-accounts)
   - [5.1 Requirements Traceability Matrix (RTM)](#51-requirements-traceability-matrix-rtm)
   - [5.2 Pre-Seeded Demonstration Accounts](#52-pre-seeded-demonstration-accounts)

---

## 1. Introduction

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the functional behavior, non-functional qualities, system architecture, data model, and user interfaces of the **Disability Support and Resource Donation System**. The document serves as a shared reference for project evaluators, academic reviewers, software engineers, database designers, testers, and department staff of the **Department of Social Welfare & Women Development, Government of Azad Jammu & Kashmir (AJ&K)**.

### 1.2 Scope
Historically, distributing free assistive equipment—such as wheelchairs, crutches, hearing aids, and white canes—relied on manual paper files. Applicants had to visit physical offices merely to check equipment availability, verification officers reviewed loose paper photocopies, and charitable donors lacked proof of how their contributions helped citizens.

The **Disability Support and Resource Donation System** replaces these manual workflows with a centralized, web-based platform featuring:
- A public landing page displaying **9 assistive device categories** and clear eligibility rules.
- Role-based self-registration and authentication for **Beneficiaries** and **Donors**, plus restricted access for **Administrators**.
- Image-based document submission (Disability Certificate and CNIC / Form-B) with an Admin full-screen lightbox viewer.
- Controlled assistive device request and stock allocation that prevents over-allocation when inventory reaches zero.
- Donor contribution submission (office drop-off or pickup request, plus monetary procurement support on the administrative side) with end-to-end beneficiary allocation traceability.
- Return condition inspection (`reusable`, `damaged`, `lost`) that automatically restores reusable equipment to inventory.
- Persistent in-app notifications with periodic background synchronization, light/dark themes, and skeleton loaders.

### 1.3 Definitions, Acronyms, and Abbreviations

| Term / Acronym | Meaning in This Document |
| :--- | :--- |
| **AJ&K** | Azad Jammu & Kashmir |
| **CNIC** | Computerized National Identity Card (or Juvenile Form-B) |
| **DFD** | Data Flow Diagram (models how information moves through system processes) |
| **ERD** | Entity-Relationship Diagram (models database tables and their relationships) |
| **FR** | Functional Requirement |
| **JWT** | JSON Web Token (digitally signed session token stored in an HTTP-only cookie) |
| **NFR** | Non-Functional Requirement |
| **ORM** | Object-Relational Mapping (Prisma Client layer connecting TypeScript to SQLite) |
| **PK / FK / UK** | Primary Key / Foreign Key / Unique Key |
| **RBAC** | Role-Based Access Control (`admin`, `donor`, `beneficiary`) |
| **RTL** | Right-to-Left layout direction used by the Urdu web interface |
| **SRS** | Software Requirements Specification |
| **UML** | Unified Modeling Language |

### 1.4 References
1. IEEE Std 830-1998 / ISO/IEC/IEEE 29148: *Systems and Software Engineering — Life Cycle Processes — Requirements Engineering*.
2. Application Database Schema: `prisma/schema.prisma` (Prisma ORM 5.22.0 / SQLite).
3. Application Seed & Initial Catalog: `prisma/seed.ts`.
4. Backend Route Specifications: Next.js App Router API handlers under `src/app/api/*`.
5. Frontend Component & Theme Architecture: `src/app/*`, `src/components/*`, and `src/lib/*`.

### 1.5 Document Overview
- **Section 2** explains the software context, architecture, user roles, constraints, and technical environment.
- **Section 3** presents the full suite of standard academic and professional engineering diagrams (Use Case, Context/DFD-0, DFD-1, ERD, Class, Sequence, Activity, State Machine, and Component/Deployment).
- **Section 4** specifies testable Functional Requirements, External Interfaces, REST API contracts, the Resource Catalog, and Non-Functional Requirements.
- **Section 5** provides a Requirements Traceability Matrix (RTM) and pre-seeded test credentials for system evaluation.

---

## 2. Overall Description

### 2.1 Product Perspective & System Architecture
The application is a standalone, full-stack web system built with **Next.js 16 (App Router)** and **React 18**. A single Next.js deployment hosts both the Right-to-Left (RTL) client dashboards and the RESTful backend API routes (`/api/*`), communicating directly with a relational **SQLite** database via **Prisma ORM**.

```mermaid
flowchart TB
    subgraph ClientTier["Presentation Layer (Web Browser - RTL Urdu UI)"]
        UI1["Public Landing Page (/) & Eligibility Rules"]
        UI2["Authentication Pages (/login, /signup)"]
        UI3["Beneficiary Portal (/beneficiary, /beneficiary/request)"]
        UI4["Donor Portal (/donate, /donate/submit)"]
        UI5["Admin Control Center (/admin)"]
        UIX["Shared UI: AjkHeader, ThemeProvider, SkeletonLoader, ResourceIcons"]
    end

    subgraph AppTier["Application & Security Layer (Next.js 16 Route Handlers)"]
        AUTH["Auth & Session Service (src/lib/auth.ts: jose HS256 JWT + bcryptjs)"]
        API1["/api/auth/* (register, login, logout, me)"]
        API2["/api/dashboard & /api/notifications"]
        API3["/api/verifications & /api/verifications/[id]"]
        API4["/api/requests & /api/requests/[id]"]
        API5["/api/donations & /api/donations/[id]"]
        API6["/api/resources, /api/issues & /api/issues/[id]/return"]
    end

    subgraph DataTier["Data Persistence Layer"]
        PRISMA["Prisma Client ORM (src/lib/prisma.ts)"]
        DB[("SQLite Database (prisma/dev.db or /tmp/dev.db in Serverless)")]
    end

    UI1 & UI2 & UI3 & UI4 & UI5 --> UIX
    UI2 --> API1
    UI3 --> API2 & API3 & API4
    UI4 --> API2 & API5
    UI5 --> API2 & API3 & API4 & API5 & API6

    API1 & API2 & API3 & API4 & API5 & API6 --> AUTH
    AUTH --> PRISMA
    API1 & API2 & API3 & API4 & API5 & API6 --> PRISMA
    PRISMA --> DB
```

### 2.2 Product Functions
In simple terms, the system performs seven core functions:
1. **Public Catalog Presentation:** Displays 9 official assistive devices and citizen eligibility conditions before login.
2. **Secure Authentication & Access Control:** Registers donors and beneficiaries, validates user input strictly, hashes passwords, and issues tamper-resistant HTTP-only session cookies.
3. **Document Photo Verification:** Lets beneficiaries upload image files (Disability Certificate and CNIC/Form-B) and lets administrators inspect them in a lightbox before approving or rejecting accounts.
4. **Assistive Device Request Processing:** Allows verified beneficiaries to select a needed device, request quantities, track status, or cancel pending requests.
5. **Donation Management & Impact Traceability:** Lets donors pledge assistive equipment (office drop-off or team pickup) and view the names of beneficiaries helped by their contributions.
6. **Warehouse Inventory, Issuance & Returns:** Enables administrators to update stock counts, fulfill approved requests with atomic stock deduction, procure stock from cash funds, and log returned items as `reusable`, `damaged`, or `lost`.
7. **In-App Notifications:** Automatically notifies users when registrations succeed, documents are verified, requests change status, items are issued, donations are accepted, or returns are recorded.

### 2.3 User Classes and Characteristics

| User Class | Portal Access | Primary Responsibilities | Technical Proficiency |
| :--- | :--- | :--- | :--- |
| **Public Visitor** | `/` | Browses the 9 assistive devices and eligibility rules; prompted to sign in or register on item click. | Basic web/mobile user |
| **Beneficiary** | `/beneficiary`, `/beneficiary/request` | Uploads Disability Certificate and CNIC/Form-B images; views verification status; submits resource requests once verified; cancels pending requests; views issued items and notifications. | Low to moderate (uses large RTL Urdu cards, icons, and 1-click navigation) |
| **Donor** | `/donate`, `/donate/submit` | Selects assistive equipment to donate via office drop-off or pickup; tracks review status (`pending`, `accepted`, `rejected`); monitors beneficiaries assisted by their donation. | Low to moderate |
| **Administrator** | `/admin` | Reviews uploaded document photos in a zoom lightbox; approves/rejects verifications and requests; accepts donations or procures stock from cash donations; issues equipment linked to donor records; logs returns; adjusts catalog quantities. | Moderate (departmental welfare officer) |

### 2.4 Operating Environment
- **Server Runtime:** Node.js (`v18.17+` or `v20+`) running Next.js `16.4.5` and TypeScript `5.6.3`.
- **Frontend Stack:** React `18.3.1`, Tailwind CSS `3.4.14`, Lucide React icons, custom inline SVG icons (`ResourceIcons.tsx`), and RTL Urdu typography (`Jameel Noori Nastaleeq`, fallback `Gulzar` / `Noto Nastaliq Urdu`).
- **Database Engine:** SQLite accessed via Prisma Client `5.22.0`. In read-only/serverless Linux environments (`VERCEL` or non-Windows production), `src/lib/prisma.ts` automatically copies a pre-seeded `prisma/dev.db` file into writable `/tmp/dev.db`.
- **Client Browsers:** Any modern desktop or mobile browser (Chrome, Edge, Firefox, Safari) supporting ES2020+, `localStorage`, and CSS Flexbox/Grid.

### 2.5 Design and Implementation Constraints
1. **Restricted Self-Signup:** Public registration at `/api/auth/register` is strictly restricted to `"beneficiary"` and `"donor"`. Administrator accounts cannot be created via public signup.
2. **Verification Prerequisite:** Only beneficiaries whose `User.is_verified` flag is `true` are permitted to submit a resource request (`POST /api/requests`).
3. **Document Storage Format:** Uploaded verification photos are encoded on the client as Base64 Data URIs and serialized as a JSON array string inside `BeneficiaryVerifications.document_url` so no external cloud storage service is required.
4. **Online Monetary Payment Gateway:** While the backend (`/api/donations` and `/api/donations/[id]`) supports monetary donations (`donation_type = "money"`) and stock procurement from funds, the Donor Dashboard UI card for cash donations is intentionally marked **"Coming Soon"** until an online payment gateway is integrated.
5. **Mandatory Rejection Reason:** Administrators cannot reject a verification, resource request, or donation without providing written justification in `notes`.
6. **Zero Raw SQL Queries:** All data access uses Prisma Client parameterized operations inside atomic `prisma.$transaction(...)` blocks where multiple tables change together.

### 2.6 Assumptions and Dependencies
- **Client JavaScript Enabled:** Interactive dashboards, image preview uploads, theme toggling, and notification polling depend on JavaScript being enabled in the user's browser.
- **System Clock & Environment Secrets:** JWT signing relies on `process.env.JWT_SECRET` (with a fallback development secret in `src/lib/auth.ts`).
- **Single-Node SQLite Concurrency:** SQLite is suited for departmental deployments and demonstration workloads; migration to PostgreSQL is supported cleanly by Prisma should nationwide concurrent traffic grow.

---

## 3. System Analysis & Essential Documentation Diagrams

This section includes all standard diagrams required for complete Software Engineering academic and professional project documentation.

### 3.1 Use Case Diagram & Specifications

#### Use Case Diagram

```mermaid
flowchart LR
    Visitor(["Public Visitor"])
    Ben(["Beneficiary"])
    Don(["Donor"])
    Adm(["Administrator"])

    subgraph SystemBoundary["Disability Support & Resource Donation System"]
        UC1(["UC-01: Browse Public Catalog & Eligibility"])
        UC2(["UC-02: Register Account (Beneficiary / Donor)"])
        UC3(["UC-03: Authenticate Login & Logout"])
        UC4(["UC-04: Upload Disability & ID Photos"])
        UC5(["UC-05: Review & Verify Beneficiary Documents"])
        UC6(["UC-06: Request Assistive Device"])
        UC7(["UC-07: Cancel Pending Request"])
        UC8(["UC-08: Approve / Reject Resource Request"])
        UC9(["UC-09: Issue Equipment & Link Donation"])
        UC10(["UC-10: Submit Equipment Donation"])
        UC11(["UC-11: Accept Donation / Procure from Funds"])
        UC12(["UC-12: View Donor Impact History"])
        UC13(["UC-13: Record Returned Item Condition"])
        UC14(["UC-14: Manage Warehouse Stock & View Alerts"])
    end

    Visitor --> UC1
    Visitor --> UC2
    Visitor --> UC3

    Ben --> UC3
    Ben --> UC4
    Ben --> UC6
    Ben --> UC7
    Ben --> UC14

    Don --> UC3
    Don --> UC10
    Don --> UC12
    Don --> UC14

    Adm --> UC3
    Adm --> UC5
    Adm --> UC8
    Adm --> UC9
    Adm --> UC11
    Adm --> UC13
    Adm --> UC14

    UC6 -. "«include» Account Verified" .-> UC5
    UC9 -. "«include» Request Approved" .-> UC8
    UC9 -. "«extend» Decrement Stock" .-> UC14
    UC11 -. "«extend» Increment Stock" .-> UC14
    UC13 -. "«extend» Restore if Reusable" .-> UC14
```

#### Summary Use Case Specifications

| ID | Use Case Name | Primary Actor(s) | Precondition | Postcondition |
| :--- | :--- | :--- | :--- | :--- |
| **UC-01** | Browse Public Catalog | Public Visitor | None (no login required) | Displays 9 assistive device categories and AJ&K eligibility criteria. |
| **UC-02** | Register Account | Public Visitor | Valid unique username (`3-25` chars), name, `03XX` mobile number, and password (`>=6` chars with letter & digit). | User created (`Beneficiary` with `is_verified=false` or `Donor` with `is_verified=true`); JWT cookie set; welcome notification added. |
| **UC-04** | Upload Document Photos | Beneficiary | Logged in as unverified Beneficiary with no active pending/approved verification. | JSON array of Base64 photos saved in `BeneficiaryVerifications` with status `pending`. |
| **UC-05** | Verify Documents | Administrator | Pending verification record exists. | Verification marked `approved` or `rejected`; `User.is_verified` updated; beneficiary notified. |
| **UC-06** | Request Assistive Device | Beneficiary | Logged in as Beneficiary with `is_verified == true`. | `ResourceRequest` created with `pending` status; confirmation notification stored. |
| **UC-09** | Issue Equipment | Administrator | Target request has `status == "approved"` and `Resource.quantity_available >= issueQty`. | Stock decremented, request marked `fulfilled`, `ResourceIssue` saved, beneficiary & linked donor notified. |
| **UC-10** | Submit Donation | Donor | Logged in user visits `/donate/submit`. | Physical donation saved as `pending` with delivery method notes (`office_drop` or `pickup`). |
| **UC-11** | Review / Procure Donation | Administrator | Pending resource donation or accepted cash donation exists. | Resource donation status updated; `Resource.quantity_available` incremented; donor notified. |
| **UC-13** | Record Returned Item | Administrator | `ResourceIssue` exists with remaining unreturned quantity. | `returned_quantity` & `return_condition` saved; stock restored only if `reusable`. |

---

### 3.2 Context Diagram (Data Flow Diagram — Level 0)

The Level-0 Context Diagram shows the entire system as a single central process (**Process 0**) communicating with its three external human actors.

```mermaid
flowchart LR
    B["Beneficiary (External Entity)"]
    D["Donor (External Entity)"]
    A["Administrator (External Entity)"]

    SYS(("0.0 Disability Support & Resource Donation System"))

    B -- "Registration Data, Certificate/CNIC Photos, Device Requests, Cancellation" --> SYS
    SYS -- "Live Stock Catalog, Verification Status, Request Updates, Issue Alerts" --> B

    D -- "Registration Data, Resource/Cash Donation Pledges, Delivery Info" --> SYS
    SYS -- "Catalog Items, Donation Status, Beneficiary Impact Allocation History" --> D

    A -- "Login Credentials, Verification Decisions, Approvals/Rejections, Issuance, Returns, Stock Updates" --> SYS
    SYS -- "Document Lightbox Previews, Pending Queues, Inventory Counts, Issue Logs" --> A
```

---

### 3.3 Data Flow Diagram (DFD — Level 1)

The Level-1 DFD decomposes Process `0.0` into six functional processes (`P1` through `P6`) interacting with the seven persistent SQLite data stores (`D1` through `D7`).

```mermaid
flowchart TB
    B["Beneficiary"]
    D["Donor"]
    A["Administrator"]

    P1(("P1: Auth & Session Manager"))
    P2(("P2: Beneficiary Verification"))
    P3(("P3: Request & Stock Allocation"))
    P4(("P4: Donation & Procurement"))
    P5(("P5: Return & Catalog Manager"))
    P6(("P6: Notification Engine"))

    D1[("D1: Users")]
    D2[("D2: Resources")]
    D3[("D3: BeneficiaryVerifications")]
    D4[("D4: ResourceRequests")]
    D5[("D5: Donations")]
    D6[("D6: ResourceIssues")]
    D7[("D7: Notifications")]

    B -- "Signup / Login Credentials" --> P1
    D -- "Signup / Login Credentials" --> P1
    A -- "Login Credentials" --> P1
    P1 <--> D1

    B -- "Document Images (Cert & CNIC)" --> P2
    P2 <--> D3
    A -- "Approve / Reject + Notes" --> P2
    P2 -- "Update is_verified" --> D1
    P2 -- "Trigger Alert" --> P6

    B -- "Device Request" --> P3
    P3 -- "Check is_verified" --> D1
    P3 <--> D4
    A -- "Approve / Reject / Issue Item" --> P3
    P3 <--> D2
    P3 -- "Link Donation" --> D5
    P3 -- "Save Issue Record" --> D6
    P3 -- "Trigger Alert" --> P6

    D -- "Donation Pledge" --> P4
    P4 <--> D5
    A -- "Accept / Reject / Procure" --> P4
    P4 -- "Increment Stock" --> D2
    P4 -- "Trigger Alert" --> P6

    A -- "Log Return Condition / Adjust Stock" --> P5
    P5 <--> D6
    P5 <--> D2
    P5 -- "Trigger Return Alert" --> P6

    P6 --> D7
    D7 -- "Unread Banner & Drawer Alerts" --> B
    D7 -- "Donation & Impact Alerts" --> D
    D7 -- "Dashboard Sync" --> A
```

---

### 3.4 Entity-Relationship Diagram (ERD)

The relational schema in `prisma/schema.prisma` consists of **7 normalized tables**. Multiple foreign keys reference `Users` to preserve full audit trails (tracking who requested/donated, who reviewed/verified, who issued, and who recorded a return).

```mermaid
erDiagram
    USERS {
        int user_id PK
        string username UK
        string name
        string email UK
        string password_hash
        string role
        string phone_number
        boolean is_verified
        datetime created_at
    }

    RESOURCES {
        int resource_id PK
        string resource_name
        string resource_type
        int quantity_available
        datetime created_at
    }

    DONATIONS {
        int donation_id PK
        int donor_id FK
        string donation_type
        int resource_id FK
        float amount
        int quantity
        string status
        string notes
        datetime donated_at
        int reviewed_by FK
        datetime reviewed_at
    }

    BENEFICIARY_VERIFICATIONS {
        int verification_id PK
        int beneficiary_id FK
        string disability_details
        string document_url
        string status
        string notes
        int verified_by FK
        datetime verified_at
        datetime created_at
    }

    RESOURCE_REQUESTS {
        int request_id PK
        int beneficiary_id FK
        int resource_id FK
        int quantity
        string status
        string notes
        datetime requested_at
        int reviewed_by FK
        datetime reviewed_at
    }

    RESOURCE_ISSUES {
        int issue_id PK
        int request_id FK
        int resource_id FK
        int donation_id FK
        int beneficiary_id FK
        int issued_by FK
        int quantity
        datetime issued_at
        int returned_quantity
        string return_condition
        int return_recorded_by FK
        datetime returned_at
    }

    NOTIFICATIONS {
        int notification_id PK
        int user_id FK
        string title
        string message
        boolean is_read
        datetime created_at
    }

    USERS ||--o{ DONATIONS : "donor submits"
    USERS o|--o{ DONATIONS : "admin reviews"
    RESOURCES o|--o{ DONATIONS : "supplies stock"

    USERS ||--o{ BENEFICIARY_VERIFICATIONS : "beneficiary uploads"
    USERS o|--o{ BENEFICIARY_VERIFICATIONS : "admin verifies"

    USERS ||--o{ RESOURCE_REQUESTS : "beneficiary submits"
    USERS o|--o{ RESOURCE_REQUESTS : "admin reviews"
    RESOURCES ||--o{ RESOURCE_REQUESTS : "targets item"

    RESOURCE_REQUESTS ||--o{ RESOURCE_ISSUES : "fulfilled by"
    RESOURCES ||--o{ RESOURCE_ISSUES : "adjusts quantity"
    DONATIONS o|--o{ RESOURCE_ISSUES : "traces donor allocation"
    USERS ||--o{ RESOURCE_ISSUES : "beneficiary receives"
    USERS ||--o{ RESOURCE_ISSUES : "admin issues"
    USERS o|--o{ RESOURCE_ISSUES : "admin records return"

    USERS ||--o{ NOTIFICATIONS : "receives"
```

---

### 3.5 UML Class Diagram

The UML Class Diagram models the domain entities, role specialization from `User`, attributes, core business operations, and relationship multiplicities.

```mermaid
classDiagram
    class User {
        +int user_id
        +string username
        +string name
        +string email
        +string password_hash
        +string role
        +string phone_number
        +boolean is_verified
        +DateTime created_at
        +register(username, name, phone, password, role) User
        +login(username, password) SessionToken
        +logout() void
        +getCurrentUser() User
    }

    class Admin {
        +verifyBeneficiary(verificationId, status, notes) void
        +reviewRequest(requestId, status, notes) void
        +issueResource(requestId, donationId, quantity) ResourceIssue
        +recordReturn(issueId, returnedQty, condition) void
        +reviewDonation(donationId, status, notes) void
        +procureFromMoneyDonation(donationId, resourceId, qty) void
        +updateResourceStock(resourceId, qty) void
    }

    class Donor {
        +donateResource(resourceId, quantity, deliveryMethod, notes) Donation
        +donateMoney(amount, resourceId, notes) Donation
        +viewMyImpactHistory() DonationList
    }

    class Beneficiary {
        +uploadDocumentPhotos(documentImages, details) BeneficiaryVerification
        +requestResource(resourceId, quantity, notes) ResourceRequest
        +cancelPendingRequest(requestId) void
        +viewMyRequestsAndIssues() DashboardData
    }

    class Resource {
        +int resource_id
        +string resource_name
        +string resource_type
        +int quantity_available
        +DateTime created_at
        +incrementStock(qty) void
        +decrementStock(qty) void
        +hasSufficientStock(qty) boolean
    }

    class Donation {
        +int donation_id
        +int donor_id
        +string donation_type
        +int resource_id
        +float amount
        +int quantity
        +string status
        +string notes
        +DateTime donated_at
        +int reviewed_by
        +DateTime reviewed_at
        +accept(adminId) void
        +reject(adminId, reason) void
        +procureStock(resourceId, qty) void
    }

    class BeneficiaryVerification {
        +int verification_id
        +int beneficiary_id
        +string disability_details
        +string document_url
        +string status
        +string notes
        +int verified_by
        +DateTime verified_at
        +DateTime created_at
        +approve(adminId, notes) void
        +reject(adminId, reason) void
    }

    class ResourceRequest {
        +int request_id
        +int beneficiary_id
        +int resource_id
        +int quantity
        +string status
        +string notes
        +DateTime requested_at
        +int reviewed_by
        +DateTime reviewed_at
        +approve(adminId, notes) void
        +reject(adminId, reason) void
        +cancel() void
        +markFulfilled() void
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
        +string return_condition
        +int return_recorded_by
        +DateTime returned_at
        +recordReturn(adminId, returnedQty, condition) void
    }

    class Notification {
        +int notification_id
        +int user_id
        +string title
        +string message
        +boolean is_read
        +DateTime created_at
        +markAsRead() void
        +markAllAsRead(userId) void
    }

    User <|-- Admin
    User <|-- Donor
    User <|-- Beneficiary
    User "1" --> "0..*" Notification : receives
    Donor "1" --> "0..*" Donation : submits
    Admin "0..1" --> "0..*" Donation : reviews
    Donation "0..*" --> "0..1" Resource : supplies
    Donation "0..1" --> "0..*" ResourceIssue : linked to
    Beneficiary "1" --> "0..*" BeneficiaryVerification : uploads
    Admin "0..1" --> "0..*" BeneficiaryVerification : verifies
    Beneficiary "1" --> "0..*" ResourceRequest : creates
    ResourceRequest "0..*" --> "1" Resource : requests
    Admin "0..1" --> "0..*" ResourceRequest : reviews
    ResourceRequest "1" --> "0..*" ResourceIssue : fulfilled by
    Beneficiary "1" --> "0..*" ResourceIssue : receives
    ResourceIssue "0..*" --> "1" Resource : updates stock
    Admin "1" --> "0..*" ResourceIssue : issues and logs return
```

---

### 3.6 UML Sequence Diagrams

#### Sequence Diagram A: User Registration & Authentication Flow

```mermaid
sequenceDiagram
    actor User as Visitor (Beneficiary or Donor)
    participant UI as Signup / Login Page
    participant AuthAPI as /api/auth/register or /login
    participant Security as bcryptjs & jose JWT
    participant DB as Prisma SQLite DB

    User->>UI: Enter username, name, phone, password, role
    UI->>UI: Run client-side field validation
    UI->>AuthAPI: POST credentials
    AuthAPI->>AuthAPI: Enforce server-side regex and length rules
    alt Valid Registration (donor or beneficiary)
        AuthAPI->>Security: Hash password with bcrypt (10 rounds)
        AuthAPI->>DB: Insert User and welcome Notification
        AuthAPI->>Security: Sign HS256 JWT (7-day expiry)
        AuthAPI-->>UI: Set HTTP-only cookie ajk_sw_token and return User
        UI-->>User: Redirect to /beneficiary or /donate
    else Validation Error or Duplicate Username
        AuthAPI-->>UI: Return HTTP 400 or 409 error in Urdu
        UI-->>User: Highlight invalid input field
    end
```

#### Sequence Diagram B: Beneficiary Document Upload & Admin Lightbox Verification

```mermaid
sequenceDiagram
    actor Beneficiary
    actor Admin
    participant UI as Beneficiary / Admin Portal
    participant API as /api/verifications
    participant DB as Prisma SQLite DB

    Beneficiary->>UI: Select Disability Certificate & CNIC/Form-B images
    UI->>UI: Read files via FileReader into Base64 Data URIs
    Beneficiary->>UI: Click Submit Verification Documents
    UI->>API: POST /api/verifications (document_images)
    API->>DB: Check no active pending or approved verification exists
    API->>DB: Save BeneficiaryVerification (pending) & Notification
    API-->>UI: HTTP 201 Created

    Admin->>UI: Open Verification Tab & click image to open Lightbox
    Admin->>UI: Click Approve or Reject (with mandatory reason if rejected)
    UI->>API: PATCH /api/verifications/:id (status, notes)
    API->>DB: Begin Atomic Transaction
    alt Admin Approves
        API->>DB: Set verification=approved and User.is_verified=true
        API->>DB: Create Notification ("Documents Approved")
    else Admin Rejects
        API->>DB: Set verification=rejected and User.is_verified=false
        API->>DB: Create Notification ("Documents Rejected with Reason")
    end
    DB-->>API: Transaction Committed
    API-->>Beneficiary: Reflected on next dashboard poll / page load
```

#### Sequence Diagram C: Assistive Resource Request, Approval & Stock Issuance

```mermaid
sequenceDiagram
    actor Beneficiary
    actor Admin
    participant UI as Request Form & Admin Portal
    participant ReqAPI as /api/requests
    participant IssueAPI as /api/issues
    participant DB as Prisma SQLite DB

    Beneficiary->>UI: Click device card on /beneficiary
    UI->>UI: Navigate to /beneficiary/request?resource_id=X
    Beneficiary->>ReqAPI: POST /api/requests (resource_id, quantity, notes)
    ReqAPI->>DB: Verify User.is_verified == true
    alt User is Verified
        ReqAPI->>DB: Save ResourceRequest (status = pending) & Notification
        ReqAPI-->>Beneficiary: HTTP 201 Created
    else User is Unverified
        ReqAPI-->>Beneficiary: HTTP 403 Forbidden (Verification required)
    end

    Admin->>ReqAPI: PATCH /api/requests/:id (status = approved)
    ReqAPI->>DB: Update request status to approved & notify Beneficiary

    Admin->>IssueAPI: POST /api/issues (request_id, donation_id, quantity)
    IssueAPI->>DB: Check request status == approved & quantity_available >= issueQty
    alt Stock Sufficient
        IssueAPI->>DB: Transaction: Decrement stock, set request=fulfilled, create ResourceIssue
        IssueAPI->>DB: Notify Beneficiary ("Item issued, collect with original CNIC")
        opt Linked to Donor Donation
            IssueAPI->>DB: Notify Donor ("Your donation assisted this beneficiary")
        end
        IssueAPI-->>Admin: HTTP 201 Created
    else Insufficient Stock
        IssueAPI-->>Admin: HTTP 400 Error (Prevent over-allocation)
    end
```

#### Sequence Diagram D: Donation Submission, Acceptance & Return Lifecycle

```mermaid
sequenceDiagram
    actor Donor
    actor Beneficiary
    actor Admin
    participant DonAPI as /api/donations
    participant RetAPI as /api/issues/:id/return
    participant DB as Prisma SQLite DB

    Donor->>DonAPI: POST /api/donations (resource_id, quantity, pickup or drop-off notes)
    DonAPI->>DB: Create Donation (status = pending)
    Admin->>DonAPI: PATCH /api/donations/:id (status = accepted)
    DonAPI->>DB: Transaction: Set Donation accepted, increment Resource stock, notify Donor

    Note over Beneficiary,Admin: Later, if an issued item is returned to the office
    Beneficiary->>Admin: Return physical assistive item
    Admin->>RetAPI: PATCH /api/issues/:id/return (returned_quantity, return_condition)
    RetAPI->>DB: Update ResourceIssue.returned_quantity & condition
    alt Condition is "reusable"
        RetAPI->>DB: Increment Resource.quantity_available by returned_quantity
    else Condition is "damaged" or "lost"
        RetAPI->>DB: Record condition for audit (do not increment stock)
    end
    RetAPI->>DB: Notify Beneficiary ("Return recorded")
```

---

### 3.7 UML Activity Diagram

The Activity Diagram illustrates the complete operational workflow from the time a citizen opens the portal until an assistive device is issued or returned.

```mermaid
flowchart TD
    Start(["Start: Visitor Opens Portal"]) --> Browse["Browse 9 Assistive Devices & Eligibility Rules"]
    Browse --> ClickItem["Click Desired Device Card"]
    ClickItem --> HasAccount{"Already Registered?"}
    HasAccount -- "No" --> Signup["Register as Beneficiary or Donor (/signup)"]
    HasAccount -- "Yes" --> Login["Login via Credentials (/login)"]
    Signup --> CheckRole
    Login --> CheckRole{"Determine User Role"}

    CheckRole -- "Donor" --> DonorDash["Open Donor Dashboard (/donate)"]
    DonorDash --> SubmitDon["Submit Equipment Donation (/donate/submit)"]
    SubmitDon --> WaitAdmDon["Wait for Admin Acceptance & View Impact"]
    WaitAdmDon --> StopNode

    CheckRole -- "Admin" --> AdminDash["Open 5-Tab Admin Control Center (/admin)"]
    AdminDash --> StopNode

    CheckRole -- "Beneficiary" --> IsVer{"Is Account Verified?"}
    IsVer -- "No" --> UploadDocs["Upload Certificate & CNIC Images"]
    UploadDocs --> AdminInspect["Admin Inspects Images in Lightbox"]
    AdminInspect --> VerDecision{"Documents Valid?"}
    VerDecision -- "Rejected" --> NotifyRej["Beneficiary Notified with Reason"] --> UploadDocs
    VerDecision -- "Approved" --> MarkVer["User.is_verified = true & Notify"] --> SelectItem

    IsVer -- "Yes" --> SelectItem["Click Available Device & Submit Request"]
    SelectItem --> AdminReviewReq{"Admin Approves Request?"}
    AdminReviewReq -- "No" --> ReqRej["Mark Request Rejected & Notify"] --> StopNode
    AdminReviewReq -- "Yes" --> CheckStock{"Stock Available >= Qty?"}
    CheckStock -- "No" --> BlockIssue["Block Issuance (Wait for Stock/Donation)"] --> AdminDash
    CheckStock -- "Yes" --> IssueItem["Decrement Stock, Fulfill Request, Log Issue & Notify"]
    IssueItem --> ItemReturned{"Item Returned Later?"}
    ItemReturned -- "No" --> StopNode(["End"])
    ItemReturned -- "Yes" --> CheckCond{"Return Condition?"}
    CheckCond -- "reusable" --> RestoreStock["Restore Quantity to Resource Stock"] --> StopNode
    CheckCond -- "damaged or lost" --> AuditOnly["Log Audit Status Only"] --> StopNode
```

---

### 3.8 UML State Machine Diagrams

#### Resource Request Lifecycle States (`ResourceRequest.status`)

```mermaid
stateDiagram-v2
    [*] --> pending : Beneficiary submits request
    pending --> cancelled : Beneficiary cancels pending request
    pending --> approved : Admin approves request
    pending --> rejected : Admin rejects request with notes
    approved --> fulfilled : Admin issues device and decrements stock
    rejected --> [*]
    cancelled --> [*]
    fulfilled --> [*]
```

#### Verification & Donation States (`BeneficiaryVerification.status` & `Donation.status`)

```mermaid
stateDiagram-v2
    [*] --> pending : Record submitted (Images or Resource Donation)
    pending --> approved : Admin approves Beneficiary Verification (sets is_verified = true)
    pending --> rejected : Admin rejects with mandatory reason notes
    approved --> [*]

    state "Donation Review" as DonFlow {
        [*] --> don_pending : Physical donation submitted
        [*] --> money_accepted : Monetary donation auto-accepted on intake
        don_pending --> don_accepted : Admin accepts (increments stock)
        don_pending --> don_rejected : Admin rejects with reason
        money_accepted --> stock_procured : Admin buys equipment using funds
    }
```

#### Resource Return Inspection States (`ResourceIssue.return_condition`)

```mermaid
stateDiagram-v2
    [*] --> Issued : Equipment handed to Beneficiary
    Issued --> Reusable : Admin logs return as reusable (Restores Stock)
    Issued --> Damaged : Admin logs return as damaged (Audit Only)
    Issued --> Lost : Admin logs return as lost (Audit Only)
    Reusable --> [*]
    Damaged --> [*]
    Lost --> [*]
```

---

### 3.9 Component & Deployment Diagram

This diagram illustrates the physical runtime components, static assets, Next.js build boundaries, and SQLite persistence strategy (including the read-only serverless fallback).

```mermaid
flowchart TB
    subgraph ClientNode["Client Environment (Web Browser)"]
        Browser["Modern Browser (Desktop / Mobile RTL)"]
        LS[("localStorage: ajk_sw_theme")]
        CookieStore[("HTTP-Only Cookie: ajk_sw_token")]
        Browser --- LS
        Browser --- CookieStore
    end

    subgraph AppServer["Web Application Server (Next.js 16 + Node.js)"]
        StaticAssets["Public Static Assets (/ajk-logo.png, /ajk-background.jpg, /disability-support-icon.png)"]
        Pages["App Router Pages (/, /login, /signup, /beneficiary, /donate, /admin)"]
        API["REST Route Handlers (/api/auth, /dashboard, /verifications, /requests, /donations, /issues, /resources, /notifications)"]
        SecLib["lib/auth.ts (jose JWT Sign/Verify, getCurrentUser)"]
        PrismaLib["lib/prisma.ts (Prisma Client Singleton)"]
        Pages --> API
        API --> SecLib
        API --> PrismaLib
        SecLib --> PrismaLib
    end

    subgraph StorageNode["Database Persistence Node"]
        LocalDB[("Local Windows / Dev: prisma/dev.db")]
        ServerlessDB[("Read-Only Linux / Vercel: /tmp/dev.db auto-copied from prisma/dev.db")]
        PrismaLib --> LocalDB
        PrismaLib -. "Fallback if read-only OS" .-> ServerlessDB
    end

    Browser <-->|"HTTPS / JSON and RSC"| Pages
    Browser <-->|"REST JSON + Base64 Images"| API
    Browser <-->|"Static Media"| StaticAssets
```

---

## 4. Specific Requirements

### 4.1 External Interface Requirements

#### 4.1.1 User Interfaces
- **UI-01 (RTL Urdu Layout):** The root HTML element (`src/app/layout.tsx`) enforces `lang="ur"` and `dir="rtl"` with **Jameel Noori Nastaleeq** web fonts and uniform typography across all pages (`16px` mobile / `17px` desktop base, `1.125rem` body scale matching Login and Signup screens).
- **UI-02 (Three-Zone Government Navbar):** `AjkHeader.tsx` arranges the top bar in RTL order: (Right) AJ&K Seal Logo (`public/ajk-logo.png`) + largest Department Title heading; (Center) Dashboard owner's full name and role badge pill; (Left) role-appropriate action buttons, `ThemeToggle`, Notification Bell drawer toggle, and Logout button.
- **UI-03 (Background & Theme Switcher):** A fixed full-viewport background layer renders `public/ajk-background.jpg` behind translucent surfaces. Users can toggle between Light Mode and Dark Mode (`ajk_sw_theme`), persisted across reloads via pre-hydration script in `layout.tsx`.
- **UI-04 (Skeleton Loading States):** `SkeletonLoader.tsx` (`BeneficiaryDashboardSkeleton`, `DonorDashboardSkeleton`, `FormPageSkeleton`, `AdminDashboardSkeleton`) renders shimmering placeholders tailored to each screen during initial fetch or route loading (`src/app/loading.tsx`).
- **UI-05 (Prominent Notification Banner & Drawer):** Unread notifications render inside an alert banner at the top of dashboards immediately below `AjkHeader`, supplemented by a slide-over notifications history drawer.

#### 4.1.2 Software Interfaces
- **Prisma ORM (`@prisma/client` 5.22.0):** Handles relational schema synchronization (`prisma db push`), seeding (`tsx prisma/seed.ts`), and typed SQLite queries.
- **Password Hashing (`bcryptjs` 2.4.3):** Hashes and verifies credentials using salted bcrypt (`10` cost factor).
- **JWT Engine (`jose` 5.9.6):** Signs and verifies `HS256` tokens containing `{ user_id, email, role, name }` with a `7d` lifetime.

#### 4.1.3 Communications Interfaces (REST API Matrix)

All client-server mutations communicate over HTTP/HTTPS using `application/json`. Role protection is enforced server-side inside each route handler via `getCurrentUser()`.

| Endpoint | Methods | Permitted Roles | Primary Function |
| :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | Public (`beneficiary`, `donor`) | Validates inputs, creates account, seeds welcome notification, sets JWT cookie. |
| `/api/auth/login` | `POST` | Public (`admin`, `donor`, `beneficiary`) | Authenticates username/email and password; sets `ajk_sw_token` cookie. |
| `/api/auth/logout` | `POST`, `GET` | Authenticated Users | Expires `ajk_sw_token` cookie with `no-store` cache headers. |
| `/api/auth/me` | `GET` | Authenticated Users | Returns sanitized logged-in user profile (`user` or `null`). |
| `/api/dashboard` | `GET` | Authenticated / Public | Returns resources catalog plus role-scoped records, notifications, and response time. |
| `/api/resources` | `GET`, `POST` | `GET`: All; `POST`: `admin` | Lists available assistive resources or creates a new resource entry. |
| `/api/resources/[id]` | `PATCH` | `admin` | Updates resource stock quantity (`>= 0`) or display name. |
| `/api/verifications` | `GET`, `POST` | `beneficiary`, `admin` | Submits uploaded verification image Data URIs or lists verification records. |
| `/api/verifications/[id]` | `PATCH` | `admin` | Approves or rejects a verification, toggles `User.is_verified`, notifies beneficiary. |
| `/api/requests` | `GET`, `POST` | `beneficiary`, `admin` | Creates new device request (if `is_verified`) or lists role-scoped requests. |
| `/api/requests/[id]` | `PATCH` | `beneficiary` (cancel), `admin` | Admin approves/rejects request; beneficiary cancels own request (`status = "cancelled"`). |
| `/api/donations` | `GET`, `POST` | Authenticated (`donor`, `beneficiary`, `admin`) | Submits physical/monetary donation or retrieves donation history with allocations. |
| `/api/donations/[id]` | `PATCH` | `admin` | Accepts/rejects physical donation (increments stock) or procures stock from cash funds. |
| `/api/issues` | `GET`, `POST` | `GET`: `admin`, `beneficiary`; `POST`: `admin` | Issues equipment for approved request, decrements stock, links donor, creates notifications. |
| `/api/issues/[id]/return` | `PATCH` | `admin` | Records returned quantity and condition (`reusable`, `damaged`, `lost`); restores reusable stock. |
| `/api/notifications` | `GET`, `PATCH` | Authenticated Users | Fetches user notifications and marks single or all notifications as read. |

---

### 4.2 Functional Requirements

#### 4.2.1 Authentication & Account Registration
- **FR-01 (Role-Restricted Registration):** The system shall allow visitors on `/signup` to register only as `"beneficiary"` or `"donor"`. Any attempt to register with `"admin"` via `/api/auth/register` shall be rejected with HTTP `400`.
- **FR-02 (Input Validation):** The system shall validate signup inputs on both client and server:
  - `username`: 3 to 25 characters, starting with an English letter (`a-zA-Z`), containing only letters, digits, or `_`.
  - `name`: 3 to 60 characters containing only Urdu or English letters, spaces, `.`, `-`, or parentheses.
  - `phone_number`: Valid 11-digit Pakistani/AJ&K mobile format starting with `03` (`^03\d{9}$`), normalized to `03XX-XXXXXXX`.
  - `password`: 6 to 64 characters containing at least one letter and one digit.
- **FR-03 (Derived Official Email):** The system shall normalize `username` to lowercase and assign unique institutional identifiers `<username>@ajk.gov.pk` when creating user accounts.
- **FR-04 (Default Verification State):** Newly registered Donors shall default to `is_verified = true`, while newly registered Beneficiaries shall default to `is_verified = false` until reviewed by an Administrator.
- **FR-05 (Login Flexibility):** Users shall be able to authenticate on `/login` using either their `username` or full `email` alongside their password. Invalid credentials shall return HTTP `401`.
- **FR-06 (Clean Session Termination):** Clicking Logout shall call `POST /api/auth/logout` with `no-store` cache directives, expire `ajk_sw_token`, and navigate cleanly to `/`.

#### 4.2.2 Public Catalog & Eligibility Portal
- **FR-07 (Catalog Display):** The public homepage (`/`) shall display all 9 seeded assistive devices in a responsive 3-column grid without requiring login.
- **FR-08 (Eligibility Notice):** The public landing page shall clearly display AJ&K residency, certificate validity (or 20-day issuance note), and CNIC/Form-B eligibility rules.
- **FR-09 (Auth Prompt Modal):** Clicking any device card on `/` shall open a modal prompting the visitor to proceed to `/login` or `/signup`.

#### 4.2.3 Beneficiary Document Verification
- **FR-10 (Image Upload Submission):** Authenticated unverified Beneficiaries shall be able to select and upload one or more images (`JPG`, `PNG`, `WEBP`) of their Disability Certificate and CNIC / Form-B directly from `/beneficiary`.
- **FR-11 (Duplicate Submission Guard):** The system shall reject new verification submissions (HTTP `400`) if the Beneficiary is already verified or has an existing `"pending"` or `"approved"` verification record.
- **FR-12 (Lightbox Document Inspection):** Administrators shall be able to preview and zoom into any uploaded document image in a full-screen lightbox inside the Admin Dashboard (`/admin`).
- **FR-13 (Atomic Verification Decision):** When an Administrator approves or rejects a verification (`PATCH /api/verifications/[id]`), the system shall atomically update the verification status, set `User.is_verified` (`true` on approval, `false` on rejection), require non-empty `notes` on rejection, and create a Notification for the Beneficiary.

#### 4.2.4 Resource Request Management
- **FR-14 (Verification Gate):** Unverified Beneficiaries (`is_verified == false`) shall be blocked from submitting resource requests (`HTTP 403`).
- **FR-15 (Pre-Selected Request Form):** Clicking any device card on `/beneficiary` shall route to `/beneficiary/request?resource_id=<id>` with that device pre-selected and positive quantity enforced (`qty > 0`).
- **FR-16 (Self-Cancellation):** Beneficiaries shall be permitted to cancel their own pending requests (`status = "cancelled"`).
- **FR-17 (Admin Request Review):** Administrators shall be able to approve or reject pending requests (`PATCH /api/requests/[id]`), provided that approval is blocked (`HTTP 400`) if the requesting Beneficiary is unverified and rejection includes mandatory reason notes.
- **FR-18 (Request Audit Trail):** Each review action shall record `reviewed_by` and `reviewed_at` and dispatch an immediate status notification to the Beneficiary.

#### 4.2.5 Donation & Procurement Management
- **FR-19 (Equipment Donation Workflow):** Donors clicking any equipment card on `/donate` shall navigate to `/donate/submit?resource_id=<id>`, specify quantity (`> 0`), select delivery method (`office_drop` or `pickup` with mandatory street address), and submit a `"pending"` donation record.
- **FR-20 (Cash Donation Card Placeholder & Backend Support):** The Donor Dashboard shall display a dedicated cash donation card labeled **"Coming Soon"** for future online payment integration, while `/api/donations` continues to support `"money"` donations for administrative recording and procurement.
- **FR-21 (Donation Review & Stock Increment):** When an Administrator accepts a pending `"resource"` donation, the system shall atomically mark it `"accepted"`, increment `Resource.quantity_available` by `donation.quantity`, and notify the Donor. When an Administrator procures equipment from a `"money"` donation (`procure_resource_id`, `procure_quantity`), the system shall increment target resource stock and notify the Donor.
- **FR-22 (Donor Impact Traceability):** Each Donor's dashboard shall list all beneficiaries who received items from `ResourceIssue` records linked to their `donation_id`.

#### 4.2.6 Inventory Issuance & Return Lifecycle
- **FR-23 (Approved-Only Issuance):** Equipment issuance (`POST /api/issues`) shall only succeed for requests whose status is strictly `"approved"`.
- **FR-24 (Zero-Stock / Over-Allocation Protection):** The system shall verify `Resource.quantity_available >= issueQty` before creating an issuance record and return HTTP `400` if stock is insufficient.
- **FR-25 (Atomic Issuance Transaction):** Issuing a device shall execute in a single database transaction: decrement `Resource.quantity_available`, update `ResourceRequest.status` to `"fulfilled"`, insert `ResourceIssue` (optionally linked to `donation_id`), notify the Beneficiary with collection instructions, and notify the linked Donor if `donation_id` is provided.
- **FR-26 (Return Condition Recording & Stock Restoration):** Administrators shall record full or partial equipment returns (`PATCH /api/issues/[id]/return`) validating `1 <= returned_quantity <= (quantity - returned_quantity)` and condition (`"reusable"`, `"damaged"`, `"lost"`). Only `"reusable"` returns shall increment `Resource.quantity_available`.
- **FR-27 (Manual Warehouse Stock Control):** Administrators shall be able to add new assistive resource types (`POST /api/resources`) and adjust stock quantities (`PATCH /api/resources/[id]`, non-negative integers only) from the Stock tab.

#### 4.2.7 Notifications & Dashboard Synchronization
- **FR-28 (Automatic Event Alerts):** Every registration, verification upload/decision, request creation/decision, donation approval/procurement, equipment issuance, and return recording shall persist a targeted row in `Notifications`.
- **FR-29 (Real-Time Dashboard Polling):** `AjkHeader` shall refresh dashboard data automatically every 8 seconds while the browser tab is active and immediately upon `visibilitychange` back to visible.
- **FR-30 (Notification Read Tracking):** Users shall be able to mark individual notifications or all unread notifications as read via `PATCH /api/notifications`.

---

### 4.3 Data Catalog & Seeded Assistive Resources

The database is initialized by `prisma/seed.ts` with 7 relational models (`Users`, `Resources`, `Donations`, `BeneficiaryVerifications`, `ResourceRequests`, `ResourceIssues`, `Notifications`) and **9 assistive resource categories**:

| ID | Resource Key (`resource_type`) | English Description | Localized UI Name | Seeded Initial Stock |
| :---: | :--- | :--- | :--- | :---: |
| 1 | `electric_wheelchair` | Electric Wheelchair | الیکٹرک وہیل چیئر | 8 |
| 2 | `tricycle` | Hand/Pedal Tricycle | ٹرائی سائیکل | 12 |
| 3 | `wheelchair` | Standard Manual Wheelchair | وہیل چیئر | 25 |
| 4 | `walker` | Mobility Walker | واکر | 18 |
| 5 | `crutches` | Crutches | بیساکھی | 30 |
| 6 | `listening_device` | Hearing Aid / Listening Device | سماعت کا آلہ | 15 |
| 7 | `white_stick` | White Cane (Visually Impaired) | سفید چھڑی | 40 |
| 8 | `sewing_machine` | Sewing Machine (Livelihood Support) | سلائی مشین | 10 |
| 9 | `artificial_limb` | Prosthetic / Artificial Limb | مصنوعی اعضاء | 14 |

---

### 4.4 Non-Functional Requirements

| ID | Category | Requirement Specification |
| :--- | :--- | :--- |
| **NFR-01** | **Security (Hashing & Tokens)** | Passwords shall be stored exclusively as salted `bcrypt` hashes (`cost = 10`). Session JWTs shall use `HS256`, `httpOnly: true`, `sameSite: "lax"`, and `maxAge: 7 days`. |
| **NFR-02** | **Authorization (RBAC)** | Every protected endpoint shall validate `getCurrentUser()` and user `role` server-side before returning or mutating records. Client-side routing checks shall never be treated as the sole security barrier. |
| **NFR-03** | **Data Integrity** | Multi-table workflows (verification updates, request reviews, donation procurement, issuance, and returns) shall execute inside atomic Prisma `$transaction` blocks to prevent partial updates. |
| **NFR-04** | **SQL Injection Prevention** | All database reads and writes shall use Prisma Client parameterized APIs rather than interpolated SQL strings. |
| **NFR-05** | **Performance & Concurrency** | `/api/dashboard` shall execute independent queries in parallel using `Promise.all(...)` and return telemetry (`responseTimeMs`) with response caching disabled via `force-dynamic`. |
| **NFR-06** | **Perceived Responsiveness** | Every dashboard and sub-form shall render layout-matched shimmer skeletons (`SkeletonLoader.tsx`) immediately while async requests complete. |
| **NFR-07** | **Usability & Accessibility** | Forms shall provide inline Urdu error validation messages on blur/submit, eye toggles on password inputs, high-contrast button states, and consistent typography scale across all views. |
| **NFR-08** | **Theme Support** | The interface shall support instantaneous switching between Light and Dark themes without flash of incorrect theme on initial load (via pre-hydration inline script). |
| **NFR-09** | **Portability & Deployment Resilience** | In read-only deployment environments (such as Vercel serverless functions), `src/lib/prisma.ts` shall automatically bootstrap a writable SQLite copy at `/tmp/dev.db` and initialize missing schema/seed rows automatically. |
| **NFR-10** | **Maintainability & Type Safety** | The codebase shall pass strict TypeScript compilation (`npx tsc --noEmit`) with zero errors and keep UI components modular inside `src/components/`. |

---

## 5. Verification, Traceability & Test Accounts

### 5.1 Requirements Traceability Matrix (RTM)

| Requirement Group | Use Cases | API Endpoints | UI Pages / Components | Database Tables |
| :--- | :--- | :--- | :--- | :--- |
| **FR-01 – FR-06 (Auth)** | UC-02, UC-03 | `/api/auth/register`, `/login`, `/logout`, `/me` | `/login`, `/signup`, `AjkHeader.tsx` | `Users`, `Notifications` |
| **FR-07 – FR-09 (Catalog)** | UC-01 | `/api/resources`, `/api/dashboard` | `src/app/page.tsx`, `PublicLandingPage.tsx`, `ResourceIcons.tsx` | `Resources` |
| **FR-10 – FR-13 (Verification)** | UC-04, UC-05 | `/api/verifications`, `/api/verifications/[id]` | `/beneficiary`, `/admin` (Tab 1 & Lightbox) | `BeneficiaryVerifications`, `Users`, `Notifications` |
| **FR-14 – FR-18 (Requests)** | UC-06, UC-07, UC-08 | `/api/requests`, `/api/requests/[id]` | `/beneficiary`, `/beneficiary/request`, `/admin` (Tab 2) | `ResourceRequests`, `Users`, `Resources`, `Notifications` |
| **FR-19 – FR-22 (Donations)** | UC-10, UC-11, UC-12 | `/api/donations`, `/api/donations/[id]` | `/donate`, `/donate/submit`, `/admin` (Tab 3) | `Donations`, `Resources`, `ResourceIssues`, `Notifications` |
| **FR-23 – FR-27 (Issuance & Returns)** | UC-09, UC-13, UC-14 | `/api/issues`, `/api/issues/[id]/return`, `/api/resources/[id]` | `/admin` (Tabs 2, 4, 5), `/beneficiary` | `ResourceIssues`, `Resources`, `ResourceRequests`, `Notifications` |
| **FR-28 – FR-30 (Alerts & UI)** | UC-14 | `/api/notifications`, `/api/dashboard` | `AjkHeader.tsx`, `ThemeProvider.tsx`, `SkeletonLoader.tsx` | `Notifications` |

### 5.2 Pre-Seeded Demonstration Accounts

To support academic testing and user acceptance verification without manual data setup, `prisma/seed.ts` populates the following demonstration accounts:

| Role | Username | Password | Full Name | Initial State |
| :--- | :--- | :--- | :--- | :--- |
| **Administrator** | `admin` | `admin123` | محمد طارق خان (ایڈمنسٹریٹر آزاد کشمیر) | Verified Administrator (`is_verified = true`) |
| **Donor** | `donor` | `donor123` | سردار میر آفتاب علی خان | Verified Donor with sample donation & allocation (`is_verified = true`) |
| **Verified Beneficiary** | `ali` | `user123` | احمد علی کشمیری (مظفرآباد) | Verified with sample Certificate + CNIC SVG documents (`is_verified = true`) |
| **Pending Beneficiary** | `fatima` | `user123` | فاطمہ بی بی (راولاکوٹ) | Unverified with sample Certificate + CNIC SVG documents pending Admin review (`is_verified = false`) |
