# CityCare API Postman Guide

## Environment variables

Create a Postman environment with `baseUrl`, `citizenToken`, `staffToken`, `adminToken`, `applicationId`, and `paymentId`.

Use `{{baseUrl}}/api/v1` as the API prefix. Protected requests use Bearer Token authorization with the matching token.

## Existing API groups

| Group | Method | Endpoint | Role |
|---|---|---|---|
| Authentication | POST | `/auth/register` | Public |
| Authentication | POST | `/auth/login` | Public |
| Authentication | GET | `/auth/me` | Authenticated |
| Users | GET | `/users` | ADMIN |
| Users | PATCH | `/users/:id/role` | ADMIN |
| Users | PATCH | `/users/:id/status` | ADMIN |
| Departments | GET | `/departments` | Authenticated |
| Departments | GET | `/departments/:id` | Authenticated |
| Departments | POST | `/departments` | ADMIN |
| Departments | PATCH | `/departments/:id` | ADMIN |
| Departments | PATCH | `/departments/:id/status` | ADMIN |
| Categories | GET | `/categories` | Authenticated |
| Categories | GET | `/categories/:id` | Authenticated |
| Categories | POST | `/categories` | ADMIN |
| Categories | PATCH | `/categories/:id` | ADMIN |
| Categories | PATCH | `/categories/:id/status` | ADMIN |
| Complaints | POST | `/complaints` | CITIZEN |
| Complaints | GET | `/complaints/my-complaints` | CITIZEN |
| Complaints | GET | `/complaints/:id` | CITIZEN |
| Complaints | PATCH | `/complaints/:id` | CITIZEN |
| Complaints | DELETE | `/complaints/:id` | CITIZEN |
| Attachments | POST | `/complaints/:id/attachments` | CITIZEN |
| Assignments | POST | `/assignments/:id/assign` | ADMIN |
| Assignments | GET | `/assignments/my-assignments` | STAFF |
| Assignments | PATCH | `/assignments/:id/status` | STAFF |
| Assignments | GET | `/assignments/:id/history` | Authenticated |
| Assignments | GET | `/assignments` | ADMIN |
| Feedback | POST | `/feedback/:id` | CITIZEN |
| Feedback | GET | `/feedback/my-feedback` | CITIZEN |
| Feedback | GET | `/feedback` | ADMIN |
| Notifications | GET | `/notifications` | Authenticated |
| Notifications | PATCH | `/notifications/read-all` | Authenticated |
| Notifications | PATCH | `/notifications/:id/read` | Authenticated |

## Municipal service application APIs

### Create an application

`POST {{baseUrl}}/api/v1/service-applications`

Bearer token: `citizenToken`

```json
{
  "serviceType": "RESIDENCY_CERTIFICATE",
  "applicantName": "Karim Citizen",
  "applicantPhone": "01812345678",
  "applicantAddress": "Agrabad, Chattogram",
  "details": "Application for a municipal residency certificate"
}
```

Supported service types and assignment-demo fees:

- `RESIDENCY_CERTIFICATE`: BDT 200
- `TRADE_LICENSE`: BDT 1000
- `HOLDING_TAX_CERTIFICATE`: BDT 200

These are configurable demonstration amounts, not official municipal tariffs. The backend calculates the fee; clients cannot set the amount.

Save the returned `data.id` as `applicationId`.

### List own applications

`GET {{baseUrl}}/api/v1/service-applications/my?page=1&limit=10`

Bearer token: `citizenToken`

### Search/filter applications

`GET {{baseUrl}}/api/v1/service-applications?page=1&limit=10&status=SUBMITTED&search=Karim&sort=latest`

Bearer token: `adminToken` or `staffToken`

### Update application status

`PATCH {{baseUrl}}/api/v1/service-applications/{{applicationId}}/status`

Bearer token: `adminToken` or `staffToken`

```json
{
  "status": "UNDER_REVIEW"
}
```

## SSLCommerz payment APIs

A valid SSLCommerz sandbox store ID/password and a publicly reachable HTTPS API URL are required. Localhost cannot receive gateway callbacks directly; use a deployed API or HTTPS tunnel for sandbox testing.

### Initiate payment

`POST {{baseUrl}}/api/v1/payments/initiate/{{applicationId}}`

Bearer token: `citizenToken`

No body is required. The backend reads the fee from the application, creates a unique transaction ID and requests a hosted SSLCommerz checkout session.

Open the returned `data.gatewayPageUrl` in a browser to complete the sandbox payment.

### Check own payments

`GET {{baseUrl}}/api/v1/payments/my`

Bearer token: `citizenToken`

### Get one payment

`GET {{baseUrl}}/api/v1/payments/{{paymentId}}`

Bearer token: payment owner or ADMIN.

### Admin payment list

`GET {{baseUrl}}/api/v1/payments`

Bearer token: `adminToken`

### Gateway callbacks

SSLCommerz calls these form-encoded POST endpoints:

- `POST /api/v1/payments/callback/success`
- `POST /api/v1/payments/callback/fail`
- `POST /api/v1/payments/callback/cancel`
- `POST /api/v1/payments/ipn`

Success and IPN handlers call the SSLCommerz Order Validation API and verify transaction ID, amount, currency and risk level before setting a payment to PAID. Do not fake a success callback. Configure the IPN URL in the SSLCommerz merchant dashboard to match the deployed API URL.

## Admin audit logs

`GET {{baseUrl}}/api/v1/admin/audit-logs?page=1&limit=20&entity=Payment`

Bearer token: `adminToken`

## Remaining Postman checks

Run these after migration and sandbox credentials are configured:

1. Create one municipal service application as CITIZEN and save its ID.
2. Verify the API calculates the fee and does not accept a client-supplied amount.
3. Initiate SSLCommerz payment and open the hosted checkout URL.
4. Complete one sandbox payment; verify that server-side validation changes the status to `PAID`.
5. Call `GET /payments/my` and confirm the paid transaction belongs to the correct citizen.
6. Call the audit-log endpoint as ADMIN and confirm payment verification is recorded.
7. Confirm a different citizen cannot initiate payment for that application.
8. Confirm STAFF/CITIZEN cannot access the ADMIN payment list or audit logs.
