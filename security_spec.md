# DrivePlus Car Rental — Firestore Security Specification

## 1. Data Invariants
1. A booking (`bookings/{bookingId}`) cannot be created without an authenticated, email-verified user (`request.auth.uid`), and `userId` must match `request.auth.uid`.
2. Booking IDs, user IDs, and vehicle IDs must match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
3. Initial booking status must be `'confirmed'`; customers may only transition a `'confirmed'` booking to `'cancelled'` and cannot alter financial fields (`totalAmount`, `baseTotal`, `dailyRate`, `paymentStatus`, `paymentRef`, `userId`, `bookingCode`, `createdAt`).
4. Bookings are never deleted (`allow delete: if false`) to preserve payment and audit integrity.
5. Customer PII (`users/{userId}` and `bookings/{bookingId}` contact/license fields) is isolated to the record owner and verified administrators (`chonlathakhawanjai@gmail.com` or `/admins/{uid}`).
6. All `createdAt` and `updatedAt` timestamps must equal `request.time`.

## 2. Dirty Dozen Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Create**: Creating `/bookings/b1` with `request.auth == null`.
2. **Identity Spoofing**: Creating `/bookings/b2` as User A with `userId: "user_B"`.
3. **Ghost Field / Shadow Write**: Creating `/bookings/b3` with extra field `isAdminApproved: true`.
4. **Price Tampering on Update**: User A updating `totalAmount: 1` on their existing booking.
5. **Payment Status Spoofing on Update**: User A updating `paymentStatus: "paid"` on a pending transfer booking.
6. **Terminal State Bypass**: User A attempting to reactivate a `'cancelled'` or `'completed'` booking back to `'confirmed'`.
7. **Timestamp Forgery**: Creating a booking with client-backdated `createdAt`.
8. **ID Poisoning**: Creating `/bookings/` with a 500-character invalid document ID containing `$` or spaces.
9. **Array Overflow**: Creating a booking with `addons` containing 10 items (exceeds max 4) or non-string element.
10. **PII Cross-Read**: User B calling `get` or `list` on User A's booking or `/users/{userA}`.
11. **Unverified Email Bypass**: Admin-matching email with `email_verified: false`.
12. **Self-Privilege Escalation**: User A writing `/admins/{userA}` to grant themselves admin role.
