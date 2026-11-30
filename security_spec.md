# Security Specification — ABDUSCANUS FORCE Firestore Rules (Phase 0)

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every document in `/users/{userId}` and its subcollections (`workouts`, `activity`, `notes`) belongs exclusively to `userId == request.auth.uid`, and its internal `uid` field must strictly match `request.auth.uid`.
2. **PII Protection**: Email and age in `/users/{userId}` are never readable or listable by any other authenticated or unauthenticated user.
3. **Immutability & Temporal Integrity**: `uid` and `createdAt` cannot be modified after creation; `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
4. **Strict Key & Size Discipline**: Shadow fields are rejected via `keys().hasAll(...) && keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update. All strings and arrays have strict `.size()` bounds.
5. **Path ID Poisoning Guard**: Document IDs (`userId`, `workoutId`, `activityId`, `noteId`) must match `^[a-zA-Z0-9_\-]+$` with length <= 128 on single-document operations.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Cross-User Profile Read**: User A attempts `get(/users/userB)` -> DENIED.
2. **Cross-User Profile Write**: User A attempts `set(/users/userB, { uid: 'userB', ... })` -> DENIED.
3. **Identity Spoofing on Create**: User A attempts `set(/users/userA/notes/n1, { uid: 'userB', ... })` -> DENIED.
4. **Shadow Field Injection on Profile**: User A creates profile with extra field `isAdmin: true` -> DENIED.
5. **Shadow Field Injection on Note Update**: User A updates note adding `systemFlag: true` -> DENIED.
6. **Timestamp Forgery**: User A creates a note with client timestamp `createdAt: 2020-01-01` instead of `request.time` -> DENIED.
7. **Immutable Field Mutation**: User A updates workout attempting to change `uid` or `createdAt` -> DENIED.
8. **ID Poisoning**: User A writes to `/users/userA/notes/../../other` or 500-char ID -> DENIED.
9. **Denial-of-Wallet Oversized Content**: User A creates a note with 10,000-char `content` (limit 5000) -> DENIED.
10. **Unbounded Array Injection**: User A creates workout with 50 exercises (limit 15) -> DENIED.
11. **Cross-User List Query**: User A attempts `list(/users/userB/workouts)` -> DENIED.
12. **Unauthenticated Access**: Unauthenticated caller attempts `get` or `list` on `/users/userA/activity` -> DENIED.
