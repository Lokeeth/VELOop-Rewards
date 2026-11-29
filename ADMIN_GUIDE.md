# Admin Guide — VELOop Rewards

## Sign in
Admin login: https://vel-oop-rewards-ycoj.vercel.app/admin/login

Backend: https://veloop-rewards-ky4a.onrender.com

1. Open the admin login URL.
2. Sign in with the provisioned admin account.
3. Use the protected admin dashboard and management pages.

## Admin workflows
### User review
Open Users, search/filter, select a record, and inspect permitted profile, wallet, referral, withdrawal, level, and achievement information.

### Withdrawal review
Open Withdrawals, inspect request details/status, and perform only an allowed action. Record a rejection reason when requested. Verify the resulting status and related wallet/audit records. Pending requests are not completed withdrawals.

### Referral review
Open Referrals and inspect status and associated reward/activity records. Do not grant rewards outside the authorized backend workflow.

### Level and achievement configuration
Use the supported configuration pages. Make valid changes only and verify persistence. Backend eligibility rules remain authoritative.

### Activity and audit review
Use the activity/audit section to inspect recorded events. Logs must not contain passwords or full tokens.

## Security
Do not share admin credentials publicly. Do not use a normal user account as an admin. Do not bypass server-side validation or make direct database edits to simulate workflows. Log out on shared devices.

## Demo credentials
The working demo admin email/password must be provided to the evaluator through an approved private channel. Do not commit production credentials to this public repository.
