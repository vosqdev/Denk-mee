# DenkMee.com Security Specification (Phase 0)

## 1. Data Invariants
1. **Single Bootstrapped Admin Write Gate**: Only a signed-in, email-verified user with `request.auth.token.email == 'vosqdevelopment@gmail.com'` (or an admin explicitly registered in `/admins/{uid}` by that primary admin) may create, update, or delete `/projects/{projectId}`.
2. **Public Catalog Read Integrity**: Public visitors may only `get` or `list` `/projects/{projectId}` documents where `resource.data.visibility == 'public'`. No private user PII collections are exposed.
3. **Strict Schema & Bounds**: Every `/projects/{projectId}` write must strictly match the allowed key set (`hasAll` + `hasOnly`), enforce string `.size()` limits, validate Dutch geographic coordinates (`latitude` 50.0–54.0, `longitude` 3.0–7.5), bound `timeline` to `1..8` map entries, enforce `createdByUid == request.auth.uid`, and require `createdAt == request.time` on creation.
4. **Immutable Ownership & Timestamps**: `createdByUid` and `createdAt` cannot be modified on update.

## 2. The "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Create**: Anonymous visitor attempts `create` on `/projects/p-1`.
2. **Non-Admin Authenticated Create**: Signed-in user `burger@example.com` (verified) attempts `create` on `/projects/p-2`.
3. **Email Spoofing Attack**: Signed-in user with `email: 'vosqdevelopment@gmail.com'` but `email_verified: false` attempts `create` on `/projects/p-3`.
4. **Shadow Field Injection**: Admin sends a valid project payload plus an unexpected field `isFeatured: true`.
5. **ID Poisoning Attack**: Admin attempts `create` at `/projects/invalid$id!with*spaces`.
6. **Oversized String Attack (DoW)**: Admin sends `title` with 500 characters (`> 140`).
7. **Invalid Coordinate Injection**: Admin sends `location.latitude: 999` outside Netherlands bounds.
8. **Unbounded Timeline Array Attack**: Admin sends `timeline` with 9 items (`> 8`) or a non-map first element.
9. **Identity Spoofing**: Admin sets `createdByUid` to `'other-user-uid'` instead of `request.auth.uid`.
10. **Client-Forged Timestamp**: Admin sets `createdAt` to a past timestamp instead of `request.time`.
11. **Immutable Field Mutation**: Admin attempts `update` changing `createdAt` or `createdByUid`.
12. **Privilege Escalation on `/admins/{uid}`**: Non-admin user attempts `create` on `/admins/{theirUid}` to grant themselves admin rights.
