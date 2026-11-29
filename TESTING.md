# Testing Documentation — VELOop Rewards

## Environments
- Local: Vite frontend and Express backend.
- Deployed: Vercel frontend, Render backend, MongoDB Atlas database `veloop_rewards`.

## Development tests previously performed
Development testing included user authentication/profile retrieval and update; wallet summary and transaction consistency; referral information; withdrawal request and admin status workflow; levels and achievements; and admin dashboard/management views. The deployed user login, admin login, and dashboard data loading were also confirmed during the deployment session.

These notes are not a substitute for a fresh test after code/configuration changes.

## User checklist
- [ ] Valid login succeeds; invalid login is rejected.
- [ ] Profile loads from backend and remains correct after refresh.
- [ ] Permitted profile edits persist.
- [ ] Wallet balances match backend records.
- [ ] Level/XP and achievements reflect backend state.
- [ ] Withdrawal summary uses correct statuses.
- [ ] Referral statistics match stored records.
- [ ] Recent activity is persisted.
- [ ] Copy controls work.
- [ ] Loading, empty, and error states are useful.
- [ ] Logout and re-login work.

## Security checklist
- [ ] User cannot access another user's profile/wallet.
- [ ] User cannot submit forged balance, XP, level, or achievement state.
- [ ] User cannot change withdrawal status.
- [ ] Normal user cannot access admin APIs.
- [ ] Invalid/expired tokens are rejected.
- [ ] APIs do not expose password hashes or secrets.

## Admin checklist
- [ ] Admin login works.
- [ ] Dashboard uses backend data.
- [ ] User search/detail views work.
- [ ] Withdrawal transitions are validated.
- [ ] Referral information is reviewable.
- [ ] Level/achievement configuration validates changes.
- [ ] Important actions are audited.
- [ ] Unauthorized admin actions are rejected.

## Responsive checklist
- [ ] Mobile: 320–375 px.
- [ ] Tablet: 768 px.
- [ ] Laptop/desktop: 1280–1440 px.
- [ ] No horizontal overflow; controls and text remain usable.

## Deployment smoke test
- [ ] Frontend homepage loads.
- [ ] `/user-profile` and `/admin/login` load directly and after refresh.
- [ ] Frontend calls Render, not localhost.
- [ ] Render logs confirm MongoDB database `veloop_rewards`.
- [ ] User/admin login and dashboard data work.

Record actual test date, device/browser, pass/fail, and notes when executing the final checklist. Do not mark unchecked tests as passed.
