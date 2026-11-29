# VELOop Rewards — Task 14

Full-stack user profile and admin management application built with the MERN stack.

## Live links
- Frontend: https://vel-oop-rewards-ycoj.vercel.app
- User profile: https://vel-oop-rewards-ycoj.vercel.app/user-profile
- Admin login: https://vel-oop-rewards-ycoj.vercel.app/admin/login
- Backend: https://veloop-rewards-ky4a.onrender.com
- GitHub: https://github.com/Lokeeth/VELOop-Rewards

## Technology
- Frontend: React, Vite, Bootstrap, CSS Modules
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose, MongoDB Atlas
- Authentication: JWT-based user and admin flows
- Deployment: Vercel (frontend), Render (backend), Atlas (database)

## Features
### User
- Authentication and protected profile
- Personal/account information
- VEs, SVEs, Gems, Tokens, and XP
- Level progression and achievements
- Withdrawal overview/history
- Referral information and recent activity
- Account security controls

### Admin
- Separate admin authentication and protected routes
- Dashboard and management views for users, wallets/transactions, withdrawals, referrals, levels, achievements, and activity/audit information, where implemented

## Structure
```text
veloop-user-profile/
├── backend/src/{config,controllers,middleware,models,routes,scripts,services,utils,validators}
├── frontend/src/
├── README.md
├── API_DOCUMENTATION.md
├── DATABASE.md
├── SECURITY.md
├── ADMIN_GUIDE.md
├── TESTING.md
├── DEMO_ACCESS.md
└── .env.example
```

## Local setup
Prerequisites: Node.js, npm, Git, and a local or dedicated development MongoDB database.

Backend:
```bash
cd backend
npm install
npm run dev
```
Create `backend/.env` using `.env.example` and development-only values. Backend defaults to port 5000.

Frontend, in a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Use the Vite URL printed in the terminal. Ensure the frontend API service points to the local backend during local development.

## Deployment
Frontend is deployed on Vercel; backend on Render; deployed database on MongoDB Atlas (`veloop_rewards`). Production frontend API requests must target the deployed backend, never `localhost`. `frontend/vercel.json` configures SPA rewrites for client-side routes.

## Environment and secrets
See `.env.example`. Keep actual values in local `.env` files or hosting-provider environment settings. Never commit credentials, database URIs, JWT secrets, or passwords.

## Related documentation
See `API_DOCUMENTATION.md`, `DATABASE.md`, `SECURITY.md`, `ADMIN_GUIDE.md`, `TESTING.md`, and `DEMO_ACCESS.md`.

## Notes
The backend is the source of truth for balances, XP, level, ownership, withdrawal status, and protected business rules. Render's free service may spin down after inactivity, so the first request can be slower.
