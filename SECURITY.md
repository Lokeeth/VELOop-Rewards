# Security Documentation — VELOop Rewards

## Authentication and authorization
- User and admin login flows are separate.
- Store password hashes only, never plaintext passwords.
- Validate JWT/session credentials on every protected API.
- Derive user ownership from the verified token, not a client-supplied user ID.
- Every admin API must verify admin identity and permission server-side.
- Expired/invalid credentials must be rejected.
- Rate-limit sensitive login endpoints.

## Data integrity
The backend must control wallet balances, XP, levels, achievement eligibility, referral rewards, withdrawal transitions, and account status. Client-side edits must never become database changes automatically.

## Secrets
Never commit `.env`, MongoDB URIs/passwords, JWT secrets, admin/user passwords, tokens, or password hashes. Use local environment files and hosting-provider environment settings. Never put backend secrets in frontend code.

## CORS and HTTPS
Production traffic must use HTTPS. Review the backend CORS configuration and restrict it to intended origins, including the deployed Vercel frontend and any required local development origin. If the current code uses unrestricted `cors()`, replace it with an explicit allowlist.

## Audit logs
Record important admin actions with actor, action, affected record, timestamp, and reason/change summary where relevant. Never log passwords or full authentication tokens.

## Secret rotation incident
A screenshot previously exposed the local `JWT_SECRET`. Treat it as compromised: generate a new random secret, update both local `backend/.env` and Render's `JWT_SECRET`, redeploy/restart, and verify user/admin login. Do not place the replacement value in this file or GitHub.

## Incident response
If a secret is exposed, rotate it, update all environments, redeploy dependent services, verify authentication/integrations, and review repository history/access logs as appropriate.
