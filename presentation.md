# Presentation Deck (17 Slides): Disability Support and Resource Donation System
### Department of Social Welfare & Women Development — Government of Azad Jammu & Kashmir (AJ&K)

> **How to use this file:** This is a clean, simple, beginner-friendly **17-slide presentation** in English. Every slide uses short, clear bullet points and plain-English speaker notes so anyone can present it confidently, while still including the full **Entity-Relationship Diagram (ERD)**, **UML Class Diagram**, and **Sequence Diagrams**.

---

## Slide 1 — Title Slide

- **Project Name:** Disability Support and Resource Donation System
- **Purpose:** Online Platform for Free Assistive Devices & Donations
- **Department:** Department of Social Welfare & Women Development, Government of Azad Jammu & Kashmir (AJ&K)
- **Built With:** Next.js, React, TypeScript, Tailwind CSS, Prisma & SQLite

**Speaker Notes:**  
Hello everyone. Today I am presenting the Disability Support and Resource Donation System for the Social Welfare Department of Azad Jammu & Kashmir. It is an online website that helps persons with disabilities request free assistive equipment—like wheelchairs and hearing aids—and allows donors to contribute items transparently.

---

## Slide 2 — The Problem We Are Solving

Right now, handling support requests on paper creates four common problems:
1. **No Live Stock Count:** People do not know which items are available in the office store.
2. **Slow Document Checks:** Checking paper Disability Certificates and ID cards takes a lot of time.
3. **Donors Cannot See Their Impact:** People who donate items do not know who actually received their help.
4. **Stock Mistakes:** Paper records can accidentally promise an item that is already out of stock.

**Speaker Notes:**  
Before this system, everything was tracked on paper. Applicants had to visit offices just to check if wheelchairs were available, staff spent days sorting files, and donors had no proof of who got their donated items. Our website fixes all of these issues.

---

## Slide 3 — Our Goals

1. **Easy Website for Everyone:** Simple layout with clear, large text and a helpful Urdu interface for local citizens.
2. **Photo-Based Verification:** Applicants just upload photos of their certificates instead of filling out long forms.
3. **Protect Store Inventory:** The system automatically blocks giving out an item when stock reaches zero.
4. **Clear Donor Tracking:** Donors can see the exact person who received the item they donated.
5. **Instant Alerts:** Users see clear messages on their screen whenever their documents or requests are approved or rejected.

**Speaker Notes:**  
Our goal is to make the process fast, fair, and easy for everyone—using clear photo uploads, automatic stock checks, and instant updates on the website.

---

## Slide 4 — Who Uses the System? (3 User Roles)

| User Type | What They Can Do |
| :--- | :--- |
| **Beneficiary** *(Person in Need)* | Create an account, upload certificate & ID photos, check available items, request an item in one click, and view updates. |
| **Donor** *(Person Helping)* | Create an account, donate assistive items (drop off at office or request pickup), and track who received their donation. |
| **Admin** *(Department Staff)* | View uploaded document photos, approve or reject requests, accept donations, hand out items, record returns, and manage stock. |

**Speaker Notes:**  
There are three types of users on our website: the Beneficiary who needs an item, the Donor who wants to help, and the Admin from the Social Welfare Department who checks documents and manages the store. Each user gets their own dashboard.

---

## Slide 5 — Tools Used to Build the Project

| Part of Website | Tool Used | What It Does (In Simple Terms) |
| :--- | :--- | :--- |
| **Website Pages** | Next.js 16 & React 18 | Displays the fast pages, buttons, and dashboards for each user. |
| **Programming Language** | TypeScript | Keeps our code organized and catches typing mistakes early. |
| **Design & Colors** | Tailwind CSS | Gives the website its clean green-and-gold government theme and dark mode. |
| **Database** | SQLite & Prisma | Stores all user accounts, items, photos, requests, donations, and alerts safely. |
| **Login Safety** | Passwords & Login Cookies | Scrambles passwords so no one can read them and keeps logins secure. |

**Speaker Notes:**  
We built the website using modern web tools. Next.js handles both the pages users see and the backend server logic. Prisma and SQLite safely store all records, and passwords are always stored in scrambled form for safety.

---

## Slide 6 — Website Design & User Comfort

- **Clean Header Bar:** Displays the official AJ&K logo and department title on the right, the logged-in user's name in the center, and quick action buttons on the left.
- **Readable Text Size:** All pages use the same comfortable, easy-to-read font sizes as the Login and Sign Up screens.
- **Scenic Background:** Features a calming view of Neelum Valley behind clean white and soft-green content cards.
- **Light & Dark Mode Switcher:** Users can switch between Light Mode and Dark Mode anytime using one button at the top, and the website remembers their choice.

**Speaker Notes:**  
We paid special attention to making the website pleasant and easy to read. The header clearly shows whose dashboard is open, the font size is large enough to read without straining, and users can switch to Dark Mode whenever they prefer.

---

## Slide 7 — Welcome Page & Available Support Items

The home page displays **9 assistive items** in a clean 3-by-3 grid:

| Item Name | Starting Stock | Item Name | Starting Stock |
| :--- | :---: | :--- | :---: |
| Electric Wheelchair | 8 | Hearing Aid | 15 |
| Tricycle | 12 | White Cane | 40 |
| Standard Wheelchair | 25 | Sewing Machine | 10 |
| Mobility Walker | 18 | Artificial Limbs | 14 |
| Crutches | 30 | | |

- **Clear Eligibility Rules:** Shows the basic requirements right on the page (AJ&K residency, Disability Certificate, and ID card / Form-B).
- **Simple Action Prompt:** Clicking any item asks the visitor to Log In or Sign Up to apply.

**Speaker Notes:**  
When anyone opens the website, they immediately see all nine assistive items offered by the department along with the eligibility rules. Clicking any item guides them straight to log in or create an account.

---

## Slide 8 — Simple & Safe Sign Up and Login

- **Helpful Form Checks:** Both the page and the server check every field so users enter valid information:
  - **Username:** Simple letters, numbers, or underscores (`3` to `25` characters).
  - **Full Name:** Only valid letters (`3` to `60` characters).
  - **Mobile Number:** Automatically checks and formats 11-digit numbers (`03XX-XXXXXXX`).
  - **Password:** At least 6 characters with both a letter and a number.
- **Safe Account Types:** Visitors can only sign up as a **Beneficiary** or **Donor**—nobody can make themselves an Admin.
- **Clean Logout:** Clicking Logout ends the session right away and returns cleanly to the home page.

**Speaker Notes:**  
If a user types a wrong phone number or a weak password, the form shows a clear message immediately. Also, new sign-ups are strictly limited to Beneficiaries and Donors so Admin access stays protected.

---

## Slide 9 — How a Beneficiary Applies for Help

1. **Upload Document Photos:** After signing up, the beneficiary uploads photos of their Disability Certificate and ID Card / Form-B directly from their computer or phone.
2. **Wait for Admin Approval:** Until verified, the system politely prevents submitting item requests.
3. **One-Click Request:** Once approved, clicking any item card on their dashboard opens the request form with that item already chosen.
4. **Track Progress:** Beneficiaries can see whether their request is pending, approved, rejected, or issued—and cancel a pending request if needed.

**Speaker Notes:**  
We kept the beneficiary process as easy as possible. Instead of typing long certificate numbers, they just pick photos of their documents. Once the Admin approves them, requesting an item takes just one click.

---

## Slide 10 — How a Donor Helps & Sees Their Impact

- **Pick an Item to Donate:** On the Donor Dashboard, donors click any item (like a wheelchair or crutches) to open the donation form.
- **Choose Delivery Method:**
  - **Drop Off at Office:** The donor brings the item to the nearest Social Welfare office.
  - **Request Team Pickup:** The donor enters their home address so the department team can collect it.
- **Cash Support Option:** The backend supports recording money donations so Admins can buy needed stock *(marked "Coming Soon" on the donor cards for future online payment)*.
- **See Who Received It:** Donors see the exact name of every beneficiary who received an item from their donation.

**Speaker Notes:**  
Donors can choose whether to drop items off themselves or ask the department to pick them up. Best of all, their dashboard shows the real people who received help from their donations.

---

## Slide 11 — How the Admin Manages Everything (`/admin`)

The Admin Dashboard organizes all work into **5 simple tabs**:
1. **Verify Documents:** Click any uploaded certificate or ID photo to zoom in full-screen, then click **Approve** or **Reject** with a reason.
2. **Requests & Give Items:** Approve requests, optionally link them to a donor's donation, and issue the item (which automatically lowers stock).
3. **Donations & Buying Stock:** Accept physical donations (automatically adds to stock) or use donated funds to add new stock.
4. **Issued Items & Returns:** Mark returned items as **Reusable** (adds back to stock), **Damaged**, or **Lost**.
5. **Warehouse Stock:** Quickly adjust item counts with simple `+` and `-` buttons.

**Speaker Notes:**  
The Admin screen puts everything in one organized place with five tabs. Admins can zoom into document photos, approve requests, hand out equipment, and log returns—all with automatic stock updates.

---

## Slide 12 — Smooth Loading & Instant Notifications

- **Clean Loading Placeholders (Skeleton Loaders):** While data loads, users see soft animated card outlines instead of blank screens or plain loading text.
- **Clear Notification Banner:** Unread updates appear inside a highlighted box right at the top of the user's dashboard—covering document approvals, request approvals/rejections, issued items, and donation updates.
- **Automatic Refresh:** The page checks for new notifications every few seconds and whenever you switch back to the tab, plus a side drawer stores all past alerts.

**Speaker Notes:**  
To make the site feel smooth, skeleton loaders match the layout while pages load. And whenever an Admin approves a document or request, the user sees the notification banner at the top of their screen automatically.

---

## Slide 13 — How Data Is Stored: Entity-Relationship Diagram (ERD)

Our database has **7 connected tables** that keep every user, item, request, donation, and alert organized:

```mermaid
erDiagram
    USERS {
        int user_id PK
        string username UK
        string name
        string email UK
        string password_hash
        string role "admin | donor | beneficiary"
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
        string donation_type "money | resource"
        int resource_id FK "nullable"
        float amount "nullable"
        int quantity "nullable"
        string status "pending | accepted | rejected"
        string notes "nullable"
        datetime donated_at
        int reviewed_by FK "nullable"
        datetime reviewed_at "nullable"
    }

    BENEFICIARY_VERIFICATIONS {
        int verification_id PK
        int beneficiary_id FK
        string disability_details
        string document_url
        string status "pending | approved | rejected"
        string notes "nullable"
        int verified_by FK "nullable"
        datetime verified_at "nullable"
        datetime created_at
    }

    RESOURCE_REQUESTS {
        int request_id PK
        int beneficiary_id FK
        int resource_id FK
        int quantity
        string status "pending | approved | rejected | fulfilled | cancelled"
        string notes "nullable"
        datetime requested_at
        int reviewed_by FK "nullable"
        datetime reviewed_at "nullable"
    }

    RESOURCE_ISSUES {
        int issue_id PK
        int request_id FK
        int resource_id FK
        int donation_id FK "nullable"
        int beneficiary_id FK
        int issued_by FK
        int quantity
        datetime issued_at
        int returned_quantity
        string return_condition "nullable: reusable | damaged | lost"
        int return_recorded_by FK "nullable"
        datetime returned_at "nullable"
    }

    NOTIFICATIONS {
        int notification_id PK
        int user_id FK
        string title
        string message
        boolean is_read
        datetime created_at
    }

    USERS ||--o{ DONATIONS : "makes"
    USERS o|--o{ DONATIONS : "reviews"
    RESOURCES o|--o{ DONATIONS : "supplies"

    USERS ||--o{ BENEFICIARY_VERIFICATIONS : "submits"
    USERS o|--o{ BENEFICIARY_VERIFICATIONS : "verifies"

    USERS ||--o{ RESOURCE_REQUESTS : "submits"
    USERS o|--o{ RESOURCE_REQUESTS : "reviews"
    RESOURCES ||--o{ RESOURCE_REQUESTS : "requested item"

    RESOURCE_REQUESTS ||--o{ RESOURCE_ISSUES : "fulfilled by"
    RESOURCES ||--o{ RESOURCE_ISSUES : "updates stock"
    DONATIONS o|--o{ RESOURCE_ISSUES : "linked to"
    USERS ||--o{ RESOURCE_ISSUES : "receives"
    USERS ||--o{ RESOURCE_ISSUES : "issued by"
    USERS o|--o{ RESOURCE_ISSUES : "return checked by"

    USERS ||--o{ NOTIFICATIONS : "receives"
```

**Speaker Notes:**  
This ERD shows our 7 database tables and how they connect. `Users` is linked to verifications, requests, donations, issued items, and notifications so every single action has a clear record of who did it and when.

---

## Slide 14 — System Structure: UML Class Diagram

This Class Diagram shows the main building blocks (classes) in our system, what data they hold, and what actions they perform:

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
        +bool is_verified
        +DateTime created_at
        +register()
        +login()
        +logout()
    }

    class Admin {
        +verifyBeneficiary()
        +reviewRequest()
        +issueResource()
        +recordReturn()
        +reviewDonation()
        +updateStock()
    }

    class Donor {
        +donateResource()
        +donateMoney()
        +viewMyImpact()
    }

    class Beneficiary {
        +uploadDocumentPhotos()
        +requestResource()
        +cancelPendingRequest()
        +viewNotifications()
    }

    class Resource {
        +int resource_id
        +string resource_name
        +string resource_type
        +int quantity_available
        +addStock()
        +reduceStock()
    }

    class Donation {
        +int donation_id
        +string donation_type
        +float amount
        +int quantity
        +string status
        +string notes
        +accept()
        +reject()
    }

    class BeneficiaryVerification {
        +int verification_id
        +string disability_details
        +string document_url
        +string status
        +string notes
        +approve()
        +reject()
    }

    class ResourceRequest {
        +int request_id
        +int quantity
        +string status
        +string notes
        +submit()
        +approve()
        +reject()
        +markFulfilled()
    }

    class ResourceIssue {
        +int issue_id
        +int quantity
        +int returned_quantity
        +string return_condition
        +issueItem()
        +recordReturn()
    }

    class Notification {
        +int notification_id
        +string title
        +string message
        +bool is_read
        +markAsRead()
    }

    User <|-- Admin
    User <|-- Donor
    User <|-- Beneficiary
    User "1" --> "0..*" Notification : receives
    Donor "1" --> "0..*" Donation : submits
    Admin "0..1" --> "0..*" Donation : reviews
    Donation "0..*" --> "0..1" Resource : adds to
    Donation "0..1" --> "0..*" ResourceIssue : funds
    Beneficiary "1" --> "0..*" BeneficiaryVerification : uploads
    Admin "0..1" --> "0..*" BeneficiaryVerification : checks
    Beneficiary "1" --> "0..*" ResourceRequest : sends
    ResourceRequest "*" --> "1" Resource : asks for
    Admin "0..1" --> "0..*" ResourceRequest : reviews
    ResourceRequest "1" --> "0..*" ResourceIssue : becomes
    Beneficiary "1" --> "0..*" ResourceIssue : receives
    ResourceIssue "*" --> "1" Resource : updates
    Admin "1" --> "0..*" ResourceIssue : issues & logs return
```

**Speaker Notes:**  
This Class Diagram gives a big-picture view of the code design. `Admin`, `Donor`, and `Beneficiary` all share the common fields of `User`, while each class handles its own specific tasks like uploading documents, donating items, or checking stock.

---

## Slide 15 — Step-by-Step Flow: Document Check & Giving an Item

```mermaid
sequenceDiagram
    actor Beneficiary
    actor Admin
    participant Website as Portal Pages
    participant Server as Backend System & Database

    Beneficiary->>Website: Upload Certificate & ID photos
    Website->>Server: Save photos as "pending"
    Admin->>Website: Open photos in full-screen viewer
    Admin->>Server: Click Approve
    Server-->>Beneficiary: Mark account verified & show notification

    Beneficiary->>Website: Click needed item & submit request
    Website->>Server: Check verified status & save request
    Admin->>Server: Approve request & issue item from stock
    alt Item is in stock
        Server->>Server: Reduce stock, save issue record & link donor
        Server-->>Beneficiary: Show "Item Issued" notification
    else Out of stock
        Server-->>Admin: Show "Not enough stock" message
    end
```

**Speaker Notes:**  
Here is how a beneficiary gets help from start to finish: first they upload photos, the Admin verifies them, then they request an item, and the Admin issues it only if there is enough stock available.

---

## Slide 16 — Step-by-Step Flow: Donations, Returns & System Routes

```mermaid
sequenceDiagram
    actor Donor
    actor Beneficiary
    actor Admin
    participant Server as Backend System & Database

    Donor->>Server: Submit donated items (office drop-off or pickup)
    Admin->>Server: Accept donation
    Server->>Server: Add items to stock & notify Donor

    Beneficiary->>Admin: Return a previously used item
    Admin->>Server: Record return condition
    alt Condition is Reusable
        Server->>Server: Add item back into available stock
    else Damaged or Lost
        Server->>Server: Save record without adding to stock
    end
```

**How the Website Pages Connect to the Backend (`/api/*`):**
- **Login & Sign Up (`/api/auth/*`):** Checks user info, saves new accounts, and manages login/logout.
- **Dashboard (`/api/dashboard`):** Loads only the items, requests, donations, and alerts allowed for that user.
- **Verification, Requests, Donations & Returns (`/api/verifications`, `/requests`, `/donations`, `/issues`):** Handles uploads, approvals, stock updates, and notifications.

**Speaker Notes:**  
Donations add items into our store stock, and when a beneficiary no longer needs an item and returns it in good condition, the Admin marks it as reusable so it goes right back into stock for someone else.

---

## Slide 17 — Ready-to-Use Demo Accounts & Future Plans

- **Pre-Loaded Demo Logins for Testing:**
  - **Admin:** `admin` / `admin123`
  - **Donor:** `donor` / `donor123`
  - **Verified Beneficiary:** `ali` / `user123`
  - **Pending Beneficiary:** `fatima` / `user123` *(already has sample certificate and ID photos ready for the Admin to inspect live)*
- **Checked & Ready:** All pages, database seeding, and production builds pass cleanly.
- **Future Improvements:**
  1. **Online Cash Payments:** Activate direct online payments on the cash donation card.
  2. **Mobile SMS Alerts:** Connect a real telecom SMS service for phone collection alerts.
  3. **District Reports:** Add downloadable summary reports for each district in AJ&K.

**Speaker Notes:**  
Everything is tested and ready to demonstrate right away using four built-in sample accounts—including Fatima's account, which has sample documents waiting for Admin approval. In the future, we plan to add online cash payments, carrier SMS alerts, and printable district reports. Thank you!
