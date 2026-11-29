# CityCare API

Backend REST API built with Node.js, TypeScript, Express, PostgreSQL and Prisma.

## Setup

1. Install Node.js 20 or newer and PostgreSQL.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `DATABASE_URL`, `JWT_SECRET`, Cloudinary credentials, SSLCommerz sandbox credentials, `API_BASE_URL`, and `CORS_ORIGIN`.
5. Apply database migrations with `npm run db:migrate`.
6. Generate Prisma Client with `npm run prisma:generate`.
7. Build with `npm run build`.
8. Start development server with `npm run dev`.

The server uses port `5000` by default.

## SSLCommerz sandbox

Set `SSLCOMMERZ_IS_LIVE=false`. Use the sandbox Store ID and Store Password issued for your SSLCommerz sandbox merchant account. `API_BASE_URL` must be a public HTTPS URL because SSLCommerz must be able to reach the success, failure, cancellation and IPN endpoints.

Configure the IPN URL in the SSLCommerz merchant dashboard as:

`https://YOUR_PUBLIC_API_DOMAIN/api/v1/payments/ipn`

Never put gateway credentials in Postman, source code, or a committed `.env` file.

## Municipal service fees

The project demonstrates fee-bearing municipal service applications separately from free complaint reporting. The demo fees are assigned server-side:

- `RESIDENCY_CERTIFICATE`: BDT 200
- `TRADE_LICENSE`: BDT 1000
- `HOLDING_TAX_CERTIFICATE`: BDT 200

These are sample assignment values, not official municipal fee schedules. Adjust them to the approved fee schedule before any real-world deployment.

## Documentation

See `POSTMAN-GUIDE.md` and import `CityCare-Remaining-APIs.postman_collection.json` into Postman for the new municipal application, payment and audit-log requests.
