# Security Spec — Meghan's January 2nd Birthday Surprise

## 1. Data Invariants
- All collections (`wishes`, `guestbook`, `reactions`, `communityPosts`, `letters`, `siteState`) store **public, non-PII celebration content only** (`visibility == 'public'`). No email addresses, phone numbers, or addresses are ever stored in Firestore.
- Reading (`get` / `list`) requires `resource.data.visibility == 'public'`, enforcing public-only scope directly inside Firestore security rules.
- Every write (`create`, `update`, `delete`) requires Google authentication with a verified email (`request.auth != null && request.auth.token.email_verified == true`).
- Every document's `authorId` / `userId` must strictly equal `request.auth.uid` on creation and remain immutable on update.
- All timestamps (`createdAt`, `updatedAt`) must equal server `request.time`.
- Every reaction document ID must strictly equal `<postId>_<userId>` to guarantee one reaction per user per post.
- Every string and ID field enforces exact `minLength`, `maxLength`, and regex patterns synced with `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. Unauthenticated write to `/guestbook/gb1` -> `PERMISSION_DENIED`.
2. Verified user creating `/wishes/w1` with spoofed `authorId: "other-user"` -> `PERMISSION_DENIED`.
3. Creating `/guestbook/gb2` with extra shadow field `{ isVerified: true }` -> `PERMISSION_DENIED`.
4. Creating `/wishes/w2` with client-supplied `createdAt` instead of `request.time` -> `PERMISSION_DENIED`.
5. Creating `/communityPosts/p1` with 5,000-character caption (exceeds `1500`) -> `PERMISSION_DENIED`.
6. Creating `/reactions/post-1_otheruid` where `reactionId` does not match `postId + '_' + uid` -> `PERMISSION_DENIED`.
7. Creating `/reactions/post-1_uid` with invalid reaction enum `"angry"` -> `PERMISSION_DENIED`.
8. Updating `/wishes/w1` as a different user (`authorId != request.auth.uid`) -> `PERMISSION_DENIED`.
9. Deleting `/guestbook/gb1` as a different user -> `PERMISSION_DENIED`.
10. Creating `/letters/l1` with invalid `visibility: "private"` -> `PERMISSION_DENIED`.
11. Passing a 1.5KB malformed ID with spaces or slashes to `/wishes/{wishId}` -> `PERMISSION_DENIED`.
12. Unauthenticated or non-verified email (`email_verified: false`) attempting any write -> `PERMISSION_DENIED`.

## 3. Verification Note
All 12 adversarial payloads are enforced by the validation blueprints (`isValidWish`, `isValidGuestbookNote`, `isValidPostReaction`, `isValidCommunityPost`, `isValidLetter`, `isValidBirthdayWishState`) inside `DRAFT_firestore.rules` and `firestore.rules`.
