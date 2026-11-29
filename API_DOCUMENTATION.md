# API Documentation — VELOop Rewards

## Base URLs
| Environment | Base URL |
|---|---|
| Local | `http://localhost:5000` |
| Deployed | `https://veloop-rewards-ky4a.onrender.com` |

Application APIs use the `/api` prefix. `GET /` is the backend root/availability route.

## Authentication
User and admin authentication are separate. Protected requests send:
```http
Authorization: Bearer <JWT>
Content-Type: application/json
```
Never include actual tokens in documentation, screenshots, or shared Postman collections.

## API groups
The exact paths and schemas must be verified against `backend/src/routes/` and route mounting in `backend/src/server.js`. This document does not invent unverified endpoints.

| Group | Purpose | Access |
|---|---|---|
| User authentication | User sign-in and token issuance | Public sign-in; protected thereafter |
| Admin authentication | Admin sign-in and token issuance | Public sign-in; protected thereafter |
| Profile | Read/update permitted fields for authenticated user | User JWT |
| Wallet/rewards | Read balances and transaction information | User JWT; admin where implemented |
| Level progress | Read level and XP progression | User JWT |
| Achievements | Read definitions and user achievement state | User JWT; admin configuration where implemented |
| Withdrawals | User withdrawal requests, summary, and history | User JWT |
| Admin withdrawals | Search/review requests and allowed status transitions | Admin JWT |
| Referrals | Referral code, counts, status, and reward details | User JWT; admin where implemented |
| Activity | Read persisted recent activity | User JWT |
| Admin users/configuration | User management and supported level/achievement configuration | Admin JWT |
| Audit logs | Review administrative events | Admin JWT |

## Known route references
- `GET /api/profile/me` is the profile endpoint suggested by the Task 14 specification; confirm the exact implementation path in the current route files.
- `GET /` returns a backend-running message.

## Expected behavior
- Invalid input is rejected by server-side validation.
- Missing/invalid/expired authentication is rejected.
- Users can access only their own protected data.
- Normal users cannot call admin operations.
- Password hashes, tokens, database credentials, and stack traces are never returned.

## Common HTTP categories
| Status | Meaning |
|---|---|
| 400 | Invalid input |
| 401 | Missing/invalid/expired authentication |
| 403 | Authenticated but not authorized |
| 404 | Route/resource not found |
| 409 | Conflict, such as duplicate data |
| 429 | Rate limit exceeded, if configured |
| 5xx | Server error |

Actual response fields and status codes depend on the implemented controller/middleware.

## Postman
If a collection is present in the repository's `postman/` directory, import it and configure the correct base URL. Use demo credentials privately; do not save live tokens/passwords in a shared collection.
