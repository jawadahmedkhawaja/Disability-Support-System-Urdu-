# Website Pages & Full-Screen Screenshots
## Disability Support and Resource Donation System
### Department of Social Welfare & Women Development — Government of Azad Jammu & Kashmir (AJ&K)

This document catalogs every page of the web application (`src/app/`), its URL route, role permissions, purpose, and wide (`1440×900` desktop) full-screen screenshots captured from the live running portal in Light Mode.

---

## Summary Index of All Website Pages

| # | Page Name | URL Route | Access Role | Source File | Primary Screenshot |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | **Public Landing Page** | `/` | Public (Unauthenticated) | `src/app/page.tsx` | [01-public-landing-page.png](screenshots/01-public-landing-page.png) |
| 2 | **Login Page** | `/login` | Public / All Roles | `src/app/login/page.tsx` | [02-login-page.png](screenshots/02-login-page.png) |
| 3 | **Sign Up (Registration) Page** | `/signup` | Public (`Beneficiary`, `Donor`) | `src/app/signup/page.tsx` | [03-signup-page.png](screenshots/03-signup-page.png) |
| 4 | **Beneficiary Dashboard** | `/beneficiary` | Beneficiary (`beneficiary`) | `src/app/beneficiary/page.tsx` | [04-beneficiary-dashboard.png](screenshots/04-beneficiary-dashboard.png) |
| 5 | **Resource Request Form Page** | `/beneficiary/request` | Beneficiary (`beneficiary`) | `src/app/beneficiary/request/page.tsx` | [05-beneficiary-request-page.png](screenshots/05-beneficiary-request-page.png) |
| 6 | **Donor Dashboard** | `/donate` | Donor (`donor`) | `src/app/donate/page.tsx` | [06-donor-dashboard.png](screenshots/06-donor-dashboard.png) |
| 7 | **Donation Submission Form Page** | `/donate/submit` | Donor (`donor`) | `src/app/donate/submit/page.tsx` | [07-donate-submit-page.png](screenshots/07-donate-submit-page.png) |
| 8 | **Administrator Control Center** | `/admin` | Administrator (`admin`) | `src/app/admin/page.tsx` | [08-admin-dashboard.png](screenshots/08-admin-dashboard.png) |

---

## 1. Public Landing Page (`/`)
- **Source Component:** `src/components/PublicLandingPage.tsx` (rendered by `src/app/page.tsx`)
- **Who Can Access:** Any public visitor before signing in (authenticated users are automatically redirected to `/beneficiary`, `/donate`, or `/admin`).
- **Key Features Shown:**
  - Official green-and-gold AJ&K Social Welfare header featuring the AJ&K emblem on the right, largest department heading, service badge (District Neelum focus), and Light/Dark mode toggle on the left.
  - Responsive 3×3 grid showcasing all **9 free assistive device categories** (`Electric Wheelchair`, `Tricycle`, `Wheelchair`, `Walker`, `Crutches`, `Hearing Aid`, `White Cane`, `Sewing Machine`, and `Artificial Limbs`). Clicking any card opens an interactive Login / Sign Up prompt modal.
  - Scrollable eligibility criteria box outlining AJ&K residency, Disability Certificate requirements, and CNIC / Form-B requirements.

### Full-Screen Desktop View (Header & 9 Assistive Device Cards)
![Public Landing Page](screenshots/01-public-landing-page.png)

### Eligibility Rules Section (Lower Section of `/`)
![Public Landing Page Eligibility Rules](screenshots/01b-public-landing-eligibility.png)

---

## 2. Login Page (`/login`)
- **Source File:** `src/app/login/page.tsx`
- **Who Can Access:** Public visitors (logged-in users are redirected straight to their role dashboard).
- **Key Features Shown:**
  - Clean centered card floating over the Neelum Valley background image.
  - Username/email and password fields with inline Urdu validation, password visibility toggle (eye icon), Light/Dark mode switcher, and direct navigation links to Sign Up (`/signup`) or back to the Home Page (`/`).

![Login Page](screenshots/02-login-page.png)

---

## 3. Sign Up (Registration) Page (`/signup`)
- **Source File:** `src/app/signup/page.tsx`
- **Who Can Access:** Public visitors registering a new **Beneficiary** or **Donor** account (Admin self-registration is strictly disabled).
- **Key Features Shown:**
  - Role selector toggle (**Beneficiary** vs. **Donor**).
  - Real-time client and server validation for Full Name (`3–60` Urdu/English characters), Username (`3–25` alphanumeric/underscore characters), Pakistani/AJ&K mobile phone format (`03XX-XXXXXXX`), Password strength (`6+` characters with letters and digits), and Confirm Password match.

![Sign Up Page](screenshots/03-signup-page.png)

---

## 4. Beneficiary Dashboard (`/beneficiary`)
- **Source File:** `src/app/beneficiary/page.tsx`
- **Who Can Access:** Authenticated Beneficiaries (`role === "beneficiary"`).
- **Key Features Shown:**
  - Three-section RTL header with AJ&K emblem on the right, account holder's name and verification badge (`Verified Beneficiary` or `Pending Verification`) in the center, and quick buttons (`Request Form`, `Theme Toggle`, `Notifications` drawer with badge, `Logout`) on the left.
  - Prominent unread Notification Alert Banner at the top of the page.
  - Live inventory cards for all 9 assistive devices (clicking any card opens `/beneficiary/request?resource_id=...`).
  - Document Verification upload/status section (supporting multi-image Disability Certificate & CNIC/Form-B uploads) and Request / Issued Equipment history log.

### Primary Full-Screen View (Verified Beneficiary — `ali`)
![Beneficiary Dashboard Verified](screenshots/04-beneficiary-dashboard.png)

### Scrolled View: Notifications & Request / Issued History (`ali`)
![Beneficiary Dashboard History](screenshots/04b-beneficiary-history.png)

### Pending Verification View with Uploaded Document Thumbnails (`fatima`)
![Beneficiary Dashboard Pending Verification](screenshots/04c-beneficiary-pending-verification.png)

---

## 5. Resource Request Form Page (`/beneficiary/request`)
- **Source File:** `src/app/beneficiary/request/page.tsx`
- **Who Can Access:** Authenticated Beneficiaries (`/beneficiary/request?resource_id=...`).
- **Key Features Shown:**
  - Back button to the Beneficiary Dashboard alongside any active unread notification banner.
  - Pre-selected assistive device dropdown (showing live available stock), requested quantity selector, and district/need notes textarea. Backend API verifies `is_verified === true` before accepting submission.

![Resource Request Form Page](screenshots/05-beneficiary-request-page.png)

---

## 6. Donor Dashboard (`/donate`)
- **Source File:** `src/app/donate/page.tsx`
- **Who Can Access:** Authenticated Donors (`role === "donor"`).
- **Key Features Shown:**
  - Top unread notification alert banner notifying donors when contributions are accepted or assigned to beneficiaries.
  - Interactive 3-column assistive resource grid where clicking any card routes directly to `/donate/submit?resource_id=...`.
  - Dedicated **Cash Donation (`Coming Soon`)** placeholder card for future online payment integration.
  - Scrolled Donor Allocation History displaying contribution status and exact beneficiary names helped by each accepted donation.

### Primary Full-Screen View (`donor`)
![Donor Dashboard](screenshots/06-donor-dashboard.png)

### Scrolled View: Cash Card ("Coming Soon") & Donor Impact History
![Donor Dashboard Impact History](screenshots/06b-donor-impact-history.png)

---

## 7. Donation Submission Form Page (`/donate/submit`)
- **Source File:** `src/app/donate/submit/page.tsx`
- **Who Can Access:** Authenticated Donors (`/donate/submit?resource_id=...`).
- **Key Features Shown:**
  - Pre-selected assistive item selector and positive quantity input.
  - Two delivery method cards: **Office Drop-Off** (`office_drop`) and **Department Pickup** (`pickup`, requiring a full pickup address), plus optional notes.

![Donation Submission Form Page](screenshots/07-donate-submit-page.png)

---

## 8. Administrator Control Center (`/admin`)
- **Source File:** `src/app/admin/page.tsx`
- **Who Can Access:** Authenticated Department Administrators (`role === "admin"`).
- **Key Features Shown:**
  - Four summary KPI metric cards (`Pending Verifications`, `Pending Requests`, `Total Donations`, `Issued Devices`).
  - Five organized management tabs:
    1. **Beneficiary Verifications:** Displays uploaded Disability Certificate & CNIC/Form-B thumbnails with a full-screen zoom lightbox, Approve, and Reject (with mandatory reason) controls.
    2. **Requests & Issuance:** Reviews pending device requests, links optional donor contributions (`donation_id`), and issues equipment with automatic zero-stock protection.
    3. **Donations & Procurement:** Accepts or rejects physical equipment donations (incrementing inventory on acceptance) and tracks monetary donations.
    4. **Issued Items & Returns:** Logs returned assistive equipment condition (`reusable`, `damaged`, `lost`) and automatically restores `reusable` items to available stock.
    5. **Warehouse Stock (`دستیاب سامان اور گودام`):** Manages catalog items and inventory counts.

### Primary View — KPI Overview & Tab 1 (Beneficiary Verifications)
![Admin Dashboard Verifications Tab](screenshots/08-admin-dashboard.png)

### Tab 2 — Resource Requests & Issuance
![Admin Dashboard Requests Tab](screenshots/08b-admin-requests-tab.png)

### Tab 3 — Donations & Stock Procurement
![Admin Dashboard Donations Tab](screenshots/08c-admin-donations-tab.png)

### Tab 4 — Issued Equipment & Return Condition Recording
![Admin Dashboard Issued Items and Returns Tab](screenshots/08d-admin-issues-tab.png)
