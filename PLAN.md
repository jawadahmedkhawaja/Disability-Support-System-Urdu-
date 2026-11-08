# Disability Support and Resource Donation System

## Functional Requirements

1. A beneficiary can sign up, log in, submit verification documents, and submit a resource request.
2. A donor can sign up, log in, and donate money or physical resources.
3. An administrator can log in (via pre-seeded or admin-created accounts) and verify beneficiary accounts.
4. An administrator can manage the resource catalog, review donor donations, and procure stock using monetary donations.
5. An administrator can approve or reject resource requests with a reason.
6. An administrator can issue an available resource to an approved beneficiary and link it to a donor's donation.
7. A beneficiary can return an issued resource, and the administrator can record its condition (`reusable`, `damaged`, `lost`) to update stock accordingly.
8. A donor can view their donations and the specific resources allocated to beneficiaries from them.
9. Users (especially beneficiaries) receive in-app message notifications when their verification, request, or donation is approved, rejected, issued, or returned.
10. The system must prevent issuing resources when available stock is insufficient.
11. Each role can access only the features and data permitted for that role.

## Non-Functional Requirements

1. The main dashboard API should respond within 500 ms under normal load.
2. Passwords must be stored as secure hashes, never as plain text.
3. All important actions (verifications, approvals, issues, returns, donation reviews) must record the responsible user and a timestamp.
4. The system must validate required fields and reject invalid or negative quantities.

---

## Database Schema

### Users

| Name | Data type | Constraints |
|---|---|---|
| user_id | integer | Primary key, auto-increment |
| name | varchar(250) | Not null |
| email | varchar(254) | Unique, not null |
| password_hash | varchar(255) | Not null |
| role | enum(`admin`, `donor`, `beneficiary`) | Not null |
| phone_number | varchar(20) | Not null |
| is_verified | boolean | Not null, default `false` |
| created_at | timestamp | Not null, default current timestamp |

### Resources

| Name | Data type | Constraints |
|---|---|---|
| resource_id | integer | Primary key, auto-increment |
| resource_name | varchar(250) | Not null |
| resource_type | enum(`electric_wheelchair`, `wheelchair`, `tricycle`, `walker`, `crutches`, `listening_device`, `white_stick`, `sewing_machine`) | Not null |
| quantity_available | integer | Not null, default `0`, must be non-negative |
| created_at | timestamp | Not null, default current timestamp |

The `issued` flag is intentionally omitted because current stock is represented by `quantity_available` and the transaction tables.

### Donations

| Name | Data type | Constraints |
|---|---|---|
| donation_id | integer | Primary key, auto-increment |
| donor_id | integer | Foreign key to `Users(user_id)`, not null |
| donation_type | enum(`money`, `resource`) | Not null |
| resource_id | integer | Foreign key to `Resources(resource_id)`, nullable for money donations until procured |
| amount | decimal(12,2) | Nullable, required for money donations, must be positive |
| quantity | integer | Nullable, required for resource donations, must be positive |
| status | enum(`pending`, `accepted`, `rejected`) | Not null, default `pending` |
| notes | varchar(500) | Nullable (payment reference or rejection reason) |
| donated_at | timestamp | Not null, default current timestamp |
| reviewed_by | integer | Foreign key to `Users(user_id)`, nullable |
| reviewed_at | timestamp | Nullable |

### Beneficiary Verifications

| Name | Data type | Constraints |
|---|---|---|
| verification_id | integer | Primary key, auto-increment |
| beneficiary_id | integer | Foreign key to `Users(user_id)`, not null |
| disability_details | varchar(500) | Not null |
| document_url | varchar(500) | Not null |
| status | enum(`pending`, `approved`, `rejected`) | Not null, default `pending` |
| notes | varchar(1000) | Nullable (rejection reason or admin remarks) |
| verified_by | integer | Foreign key to `Users(user_id)`, nullable |
| verified_at | timestamp | Nullable |
| created_at | timestamp | Not null, default current timestamp |

### Resource Requests

| Name | Data type | Constraints |
|---|---|---|
| request_id | integer | Primary key, auto-increment |
| beneficiary_id | integer | Foreign key to `Users(user_id)`, not null |
| resource_id | integer | Foreign key to `Resources(resource_id)`, not null |
| quantity | integer | Not null, must be positive |
| status | enum(`pending`, `approved`, `rejected`, `fulfilled`, `cancelled`) | Not null, default `pending` |
| notes | varchar(500) | Nullable (request reason or admin rejection reason) |
| requested_at | timestamp | Not null, default current timestamp |
| reviewed_by | integer | Foreign key to `Users(user_id)`, nullable |
| reviewed_at | timestamp | Nullable |

### Resource Issues

| Name | Data type | Constraints |
|---|---|---|
| issue_id | integer | Primary key, auto-increment |
| request_id | integer | Foreign key to `ResourceRequests(request_id)`, not null |
| resource_id | integer | Foreign key to `Resources(resource_id)`, not null |
| donation_id | integer | Foreign key to `Donations(donation_id)`, nullable (links issue to donor donation) |
| beneficiary_id | integer | Foreign key to `Users(user_id)`, not null |
| issued_by | integer | Foreign key to `Users(user_id)`, not null |
| quantity | integer | Not null, must be positive |
| issued_at | timestamp | Not null, default current timestamp |
| returned_quantity | integer | Not null, default `0` |
| return_condition | enum(`reusable`, `damaged`, `lost`) | Nullable |
| return_recorded_by | integer | Foreign key to `Users(user_id)`, nullable |
| returned_at | timestamp | Nullable |

### Notifications

| Name | Data type | Constraints |
|---|---|---|
| notification_id | integer | Primary key, auto-increment |
| user_id | integer | Foreign key to `Users(user_id)`, not null |
| title | varchar(150) | Not null |
| message | varchar(1000) | Not null |
| is_read | boolean | Not null, default `false` |
| created_at | timestamp | Not null, default current timestamp |

Foreign-key columns should be indexed but must not be unique, so a donor may make multiple donations, a beneficiary may submit multiple requests or receive multiple resources, and users may receive multiple notifications.

---

## Workflows

### Beneficiary Verification

```mermaid
sequenceDiagram
    actor Beneficiary
    actor Admin
    participant System
    Beneficiary->>System: Sign up and submit disability proof
    System-->>Admin: Create pending verification
    Admin->>System: Review beneficiary details
    alt Approved
        System->>System: Mark user verified and create notification
        System-->>Beneficiary: Notification: Account verified
    else Rejected
        System->>System: Save rejection reason and create notification
        System-->>Beneficiary: Notification: Verification declined with reason
    end
```

### Resource Request, Approval, and Issue

```mermaid
sequenceDiagram
    actor Beneficiary
    actor Admin
    participant System
    Beneficiary->>System: Submit resource request
    System->>System: Check beneficiary verification
    Admin->>System: Review request and check stock
    alt Approved
        System->>System: Update status to approved and notify beneficiary
        System-->>Beneficiary: Notification: Request approved
        opt Stock available for allocation
            Admin->>System: Issue resource (link to donation if applicable)
            System->>System: Create issue, decrease stock, mark fulfilled, notify beneficiary
            System-->>Beneficiary: Notification: Resource allocated and issued
        end
    else Rejected
        System->>System: Update status to rejected with reason and notify beneficiary
        System-->>Beneficiary: Notification: Request declined with reason
    end
```

### Resource Return

```mermaid
sequenceDiagram
    actor Beneficiary
    actor Admin
    participant System
    Beneficiary->>Admin: Return issued resource
    Admin->>System: Record returned quantity and condition (reusable/damaged/lost)
    alt Condition is reusable
        System->>System: Increase resource stock
    end
    System->>System: Create return notification
    System-->>Beneficiary: Notification: Resource return recorded
```

### Donor Resource Donation

```mermaid
sequenceDiagram
    actor Donor
    actor Admin
    participant System
    Donor->>System: Sign up or log in
    Donor->>System: Submit resource donation
    System->>Admin: Create pending donation for review
    Admin->>System: Verify physical resource and quantity
    alt Accepted
        System->>System: Mark accepted, increase stock, create notification
        System-->>Donor: Notification: Donation accepted
    else Rejected
        System->>System: Mark rejected with reason, create notification
        System-->>Donor: Notification: Donation declined with reason
    end
```

### Donor Money Donation and Resource Procurement

```mermaid
sequenceDiagram
    actor Donor
    actor Admin
    participant System
    participant PaymentService
    Donor->>System: Log in and submit money donation
    System->>PaymentService: Process payment
    alt Payment successful
        PaymentService-->>System: Payment confirmation
        System->>System: Record accepted money donation and notify donor
        System-->>Donor: Notification: Donation receipt
        opt Admin procures resource from donated funds
            Admin->>System: Link money donation to procured resource and increase stock
        end
    else Payment failed
        PaymentService-->>System: Payment failure
        System-->>Donor: Display payment error
    end
```

### Donor Allocation History

```mermaid
sequenceDiagram
    actor Donor
    participant System
    Donor->>System: Request donation and allocation history
    System->>System: Query donor donations and linked ResourceIssues
    System-->>Donor: Display donations and allocated beneficiary resources
```

---

## Class Diagram

```mermaid
classDiagram
    class User {
        +int userId
        +string name
        +string email
        +string passwordHash
        +Role role
        +string phoneNumber
        +bool isVerified
        +DateTime createdAt
        +register()
        +login()
    }

    class Admin {
        +verifyBeneficiary(verificationId, status, notes)
        +reviewRequest(requestId, status, notes)
        +issueResource(requestId, donationId, quantity)
        +recordReturn(issueId, quantity, condition)
        +reviewDonation(donationId, status, notes)
    }

    class Donor {
        +donateMoney(amount)
        +donateResource(resourceId, quantity)
        +viewAllocationHistory()
    }

    class Beneficiary {
        +submitVerification(details, documentUrl)
        +requestResource(resourceId, quantity, notes)
    }

    class Resource {
        +int resourceId
        +string resourceName
        +ResourceType resourceType
        +int quantityAvailable
        +DateTime createdAt
        +increaseStock(quantity)
        +decreaseStock(quantity)
    }

    class Donation {
        +int donationId
        +DonationType donationType
        +decimal amount
        +int quantity
        +DonationStatus status
        +string notes
        +DateTime donatedAt
        +DateTime reviewedAt
        +record()
    }

    class BeneficiaryVerification {
        +int verificationId
        +string disabilityDetails
        +string documentUrl
        +VerificationStatus status
        +string notes
        +DateTime verifiedAt
        +DateTime createdAt
        +approve()
        +reject(reason)
    }

    class ResourceRequest {
        +int requestId
        +int quantity
        +RequestStatus status
        +string notes
        +DateTime requestedAt
        +DateTime reviewedAt
        +submit()
        +approve()
        +reject(reason)
    }

    class ResourceIssue {
        +int issueId
        +int quantity
        +int returnedQuantity
        +ReturnCondition returnCondition
        +DateTime issuedAt
        +DateTime returnedAt
        +issue()
        +recordReturn(quantity, condition)
    }

    class Notification {
        +int notificationId
        +string title
        +string message
        +bool isRead
        +DateTime createdAt
        +markAsRead()
    }

    User <|-- Admin
    User <|-- Donor
    User <|-- Beneficiary
    User "1" --> "0..*" Notification : receives
    Donor "1" --> "0..*" Donation : makes
    Admin "0..1" --> "0..*" Donation : reviews
    Donation "0..*" --> "0..1" Resource : supplies
    Donation "0..1" --> "0..*" ResourceIssue : funds/allocates
    Beneficiary "1" --> "0..*" BeneficiaryVerification : submits
    Admin "0..1" --> "0..*" BeneficiaryVerification : verifies
    Beneficiary "1" --> "0..*" ResourceRequest : submits
    ResourceRequest "*" --> "1" Resource : requests
    Admin "0..1" --> "0..*" ResourceRequest : reviews
    ResourceRequest "1" --> "0..*" ResourceIssue : fulfils
    Beneficiary "1" --> "0..*" ResourceIssue : receives
    ResourceIssue "*" --> "1" Resource : issues
    Admin "1" --> "0..*" ResourceIssue : records
```

---

## Simple API & Role Access Overview

| Endpoint | Method | Role Permitted | Description |
|---|---|---|---|
| `/api/auth/register` | POST | Donor, Beneficiary | Sign up a new user account |
| `/api/auth/login` | POST | All | Authenticate and return session/token |
| `/api/verifications` | POST | Beneficiary | Submit disability verification details |
| `/api/verifications/:id` | PATCH | Admin | Approve or reject beneficiary verification (sends notification) |
| `/api/resources` | GET / POST | All (GET), Admin (POST) | View available resources or add new resource catalog items |
| `/api/donations` | POST / GET | Donor | Submit money/resource donation or view own donations & allocations |
| `/api/donations/:id` | PATCH | Admin | Accept/reject donation or link money donation to procured stock (sends notification) |
| `/api/requests` | POST / GET | Beneficiary, Admin | Submit resource request or list requests |
| `/api/requests/:id` | PATCH | Admin | Approve or reject request with reason (sends notification) |
| `/api/issues` | POST | Admin | Issue resource to beneficiary and decrease stock (sends notification) |
| `/api/issues/:id/return` | PATCH | Admin | Record returned resource condition and update stock (sends notification) |
| `/api/notifications` | GET / PATCH | All | View own notifications and mark them as read |
