# Security Specification: EpiBulletin Archive (`/bulletins/{bulletinId}`)

## 1. Data Invariants
- Every archived bulletin document belongs strictly to `ownerId == request.auth.uid`.
- Document IDs must match `^[a-zA-Z0-9_-]+$` and be at most 128 characters.
- `createdAt` is immutable once created and must equal `request.time` at creation.
- `updatedAt` must equal `request.time` on every create and update.
- `ownerId` is immutable after creation and must match `request.auth.uid`.
- Only `email_verified == true` users may create, update, or delete records.
- `summary` and `data` must be strictly typed Maps matching the `ArchivedBulletin` schema with no extra shadow fields.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read/list on `/bulletins`.
2. Unauthenticated write on `/bulletins/2026_M43`.
3. Write with `request.auth.token.email_verified == false`.
4. Read/list attempt where `resource.data.ownerId != request.auth.uid`.
5. Update attempt changing `ownerId` to another user's UID.
6. Update attempt changing `createdAt` timestamp.
7. Create with client-spoofed `createdAt` or `updatedAt` != `request.time`.
8. Shadow field injection (`isAdmin: true`, `verified: true`) on create or update.
9. Path ID poisoning (`bulletinId` > 128 chars or containing invalid symbols).
10. Out-of-bounds `weekNumber` (`0` or `99` or string `"43"`).
11. Oversized `title` (> 200 chars) or `dateRange` (> 120 chars).
12. `summary` missing required numeric KPI fields or containing non-numeric strings.
