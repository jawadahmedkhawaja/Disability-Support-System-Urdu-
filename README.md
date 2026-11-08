# SRS — Disability Support and Resource Donation System

Software Requirements Specification · Version 1.1 · Revised draft

## 1. Introduction

### 1.1 Purpose

The purpose of the Disability Support and Resource Donation System is to connect persons with disabilities who require assistance with donors who can contribute physical resources or monetary support. The system provides a structured process for beneficiary registration, document verification, donation management, resource requests, allocation, and collection notifications.

### 1.2 Scope

The system is a web-based platform supporting three primary roles: beneficiaries, donors, and administrators.

The system will manage eligibility verification, resource availability, donation records, allocation decisions, and SMS notifications. It will make the availability of resources visible to users and prevent allocation beyond the recorded available inventory.

### 1.3 Objectives

1. Provide a centralized platform for requesting disability support resources.
2. Verify beneficiary documentation before restricted assistance is allocated.
3. Allow donors to contribute resources or money.
4. Maintain accurate resource inventory and allocation records.
5. Notify beneficiaries when their allocated resources are ready for collection.
6. Improve transparency and accountability in resource distribution.

## 2. Stakeholders and User Roles

| Role          | Responsibilities                                                                                                      |
| ------------- | --------------------------------------------------------------------------------------------------------------------- |
| Beneficiary   | Registers, submits verification documents, requests assistance, and receives collection notifications.                |
| Donor         | Contributes physical resources or monetary donations and views the status of their contributions.                     |
| Administrator | Verifies documents, manages resources and donations, reviews requests, approves allocations, and confirms collection. |

## 3. Functional Requirements

| ID      | Requirement                                                                                                                                                |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D-FR-01 | The system shall allow beneficiaries to register and manage their profiles.                                                                                |
| D-FR-02 | The system shall allow beneficiaries to submit the documents required for verification.                                                                    |
| D-FR-03 | The system shall display the beneficiary's verification status.                                                                                            |
| D-FR-04 | The system shall allow authorized administrators to approve, reject, or request corrections to submitted documents and record the reason for the decision. |
| D-FR-05 | The system shall allow beneficiaries to submit requests for supported physical resources.                                                                  |
| D-FR-06 | The system shall support monetary assistance requests if this category is enabled by the program.                                                          |
| D-FR-07 | The system shall allow donors to register and record offers of physical resources or monetary donations.                                                   |
| D-FR-08 | The system shall maintain donation records, including donor, donation type, quantity or amount, and status.                                                |
| D-FR-09 | The system shall maintain resource inventory, including available, reserved, allocated, and received quantities as applicable.                             |
| D-FR-10 | The system shall clearly display when a resource is unavailable.                                                                                           |
| D-FR-11 | The system shall prevent allocation of physical resources when sufficient available stock does not exist.                                                  |
| D-FR-12 | The system shall allow authorized administrators to review and decide on beneficiary requests.                                                             |
| D-FR-13 | The system shall allow authorized administrators to allocate available resources to eligible beneficiaries.                                                |
| D-FR-14 | The system shall record the beneficiary, resource, quantity, allocation decision, and collection instructions for each allocation.                         |
| D-FR-15 | The system shall send an SMS to the beneficiary's registered phone number when an allocated resource is ready for collection.                              |
| D-FR-16 | The SMS shall include the resource name and relevant collection details, such as location and contact information, when available.                         |
| D-FR-17 | The system shall allow authorized administrators to record whether an allocated resource has been collected.                                               |
| D-FR-18 | The system shall update inventory records according to the resource reservation, allocation, and collection rules.                                         |
| D-FR-19 | The system shall allow donors to view their own donation records and relevant status updates.                                                              |
| D-FR-20 | The system shall maintain audit records for document verification, donation entry, request decisions, resource allocation, and collection confirmation.    |
| D-FR-21 | The system shall provide administrative reports on beneficiary verification, requests, donations, inventory, and allocations.                              |
| D-FR-22 | The system shall restrict access to beneficiary documents and personal information according to user permissions.                                          |

## 4. Business Rules

- D-BR-01 — Verification: Beneficiaries must satisfy the configured eligibility requirements before receiving assistance subject to verification.
- D-BR-02 — Availability: A resource must be recorded as available and have sufficient unreserved quantity before allocation.
- D-BR-03 — Unavailable resources: The system must display an unavailable message and may allow the request to remain pending, according to program policy.
- D-BR-04 — Allocation authority: Allocation decisions must be made by an authorized administrator unless an explicitly approved automated allocation policy is introduced.
- D-BR-05 — SMS notification: The collection notification must be triggered only when the allocation is ready for collection.
- D-BR-06 — Collection records: Inventory and allocation records must be updated consistently when collection is confirmed.
- D-BR-07 — Document privacy: Only authorized personnel may access submitted verification documents.
- D-BR-08 — Monetary donations: The system must record financial contributions and allocations accurately. Payment processing, refunds, and financial custody procedures must be specified separately if the system will handle money directly.

## 5. UML Sequence Diagram — Beneficiary Verification and Resource Request

![sequence_diagram](verification.png)

## 6. UML Sequence Diagram — Resource Allocation and SMS Notification

![sequence_diagram](resource_allocation.png)

## 7. Acceptance Criteria

- Beneficiaries can submit verification documents and view their verification status.
- Administrators can approve, reject, or request corrections to submitted documents.
- Unverified beneficiaries cannot receive assistance requiring approved verification.
- Donors can record contributions, and administrators can manage those records.
- Resource availability is displayed accurately.
- The system prevents duplicate or excessive allocation of physical inventory.
- A beneficiary receives an SMS when an allocation is ready for collection, subject to the phone number being valid and the SMS service being available.
- SMS delivery failures are recorded, and administrators can retry notifications.
- Confirmed collection is reflected in the allocation and inventory records.
- Donors cannot access private beneficiary documents or unrelated personal information.

## 8. Shared Data Requirements

The following core entities should be included in the system data model. Their final attributes and relationships will be specified during database design.

### Hospital system

Hospital — Hospital ID, name, contact information, departments

User — User ID, hospital association, role, authentication details

Referral — Referral ID, patient details, referring hospital, designated receiving hospital, destination department, clinical summary, treatment provided, submission timestamp

Audit Record — Event ID, user, action, timestamp, relevant record identifier

### Disability support system

Beneficiary — Beneficiary ID, profile, contact information, verification status

Verification Document — Document ID, beneficiary ID, document type, review decision, review reason

Donor and Donation — Donor ID, donation ID, donation type, quantity or amount, donation status

Resource and Inventory — Resource ID, category, available quantity, reserved quantity, location

Resource Request — Request ID, beneficiary ID, resource requested, quantity, decision

Allocation — Allocation ID, request ID, resource, quantity, collection status, collection details

Notification — Notification ID, recipient, allocation reference, message type, attempt time, delivery result

## 9. Important Assumptions and Constraints

1. Both systems are web-based, and the technology stack remains undecided.
2. The hospital system assumes participating hospitals have agreed to the designated-hospital admission policy.
3. Hospital referral data will be shared only with authorized personnel at the intended destination.
4. The disability support system assumes administrators are responsible for verification and allocation decisions.
5. SMS notifications depend on an available messaging provider and a valid beneficiary phone number.
6. Direct payment processing, integration with hospital information systems, and external identity verification are not assumed to be part of the initial release.
7. Legal, clinical, data-protection, and organizational requirements must be confirmed for the deployment jurisdiction.

## 10. Final Scope Distinction

| Capability              | Hospital referral system                                 | Disability support system                         |
| ----------------------- | -------------------------------------------------------- | ------------------------------------------------- |
| Primary workflow        | Submit referral to a designated hospital                 | Verify, request, donate, and allocate             |
| Administrative decision | Designated receiving hospital under the admission policy | Administrator approves eligibility and allocation |
| Notifications           | New referral notification                                | Resource-ready SMS                                |
| Lifecycle tracking      | Not required                                             | Allocation and collection records required        |
| Inventory management    | Not required                                             | Required                                          |
| Sensitive information   | Patient clinical information                             | Beneficiary documents and personal information    |

Recommendation: Treat these as two separate SRS documents, each with its own use cases, requirements, sequence diagrams, and acceptance tests. The hospital system should focus on referral information exchange and the designated-hospital admission policy; the disability support system should focus on verification, inventory integrity, allocation, and collection notifications.

One remaining policy point for the hospital SRS is how to handle a designated hospital that cannot safely provide the required care. That exception should be formally defined before the admission requirement is treated as an enforceable operational rule.