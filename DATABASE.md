# Database Documentation — VELOop Rewards

## Database
MongoDB with Mongoose. The deployed backend connects to MongoDB Atlas database `veloop_rewards`. Use a separate development database for local work.

## Observed collections
The migrated database contained these collections:

| Collection | Purpose (inferred from name; confirm fields in models) |
|---|---|
| `users` | User accounts/profile |
| `wallets` | Wallet balances |
| `wallettransactions` | Wallet transactions |
| `withdrawals` | Withdrawal requests/status |
| `referrals` | Referral records |
| `achievements` | Achievement definitions |
| `userachievements` | User achievement records |
| `levelconfigurations` | Level configuration |
| `activitylogs` | User activity |
| `adminusers` | Administrator accounts |
| `adminauditlogs` | Admin audit events |

Verify exact fields, references, indexes, and constraints in `backend/src/models/`.

## Conceptual relationships
- User records own profile and account information.
- Wallet and wallet transactions represent balances and their changes.
- Withdrawal records belong to users and must remain consistent with reservations, deductions, and reversals.
- Referral records associate referrers and referred users.
- User achievement records associate users with achievement definitions.
- Activity and audit logs record user and admin events.
- Level configuration defines backend-controlled level thresholds.

These are conceptual descriptions, not a substitute for the actual Mongoose schemas.

## Integrity rules
- Backend/database are the source of truth.
- Never store plaintext passwords.
- Do not expose password hashes through APIs.
- Do not accept client-submitted balances, XP, levels, ownership, or achievement unlocks as authoritative.
- Important admin changes should be auditable.
- Avoid duplicate sources of truth for wallet, referral, and withdrawal data.

## Migration note
Local collections were exported/imported with MongoDB Compass into Atlas database `veloop_rewards`. Render's `MONGODB_URI` was updated to select that database and logs confirmed the database name. Do not delete other Atlas databases unless verified unused and backed up.
