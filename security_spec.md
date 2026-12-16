# DEUTSCH AMUSUM — Security Specification (Phase 0)

## 1. Data Invariants
1. **Owner-Isolated User State**: Progress (`/users/{userId}/progress/*`), sessions, errors, favorites, notifications, chat history, and private PII (`/users/{userId}/private/*`) can only be read or mutated by the verified authenticated owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) or an administrator.
2. **Role Escalation Prevention**: A learner cannot self-assign `role: "admin"` on `users/{userId}` creation or update; `role` must be `"learner"` on user creation and remains immutable to non-admins.
3. **PII Isolation**: Email addresses and account settings live strictly in `/users/{userId}/private/account`, never in `/users/{userId}` or `/leaderboard/{userId}`.
4. **Path & Payload Bounding**: All document IDs match `^[a-zA-Z0-9_\-]+$` (`size <= 128`), all strings enforce explicit `.size()` ceilings, all arrays enforce `.size() <= MAX` and element-type validation, and all `createdAt` / `updatedAt` timestamps equal `request.time`.
5. **Admin Content Governance**: Only verified administrators (`lenigmespeculum@gmail.com` with `email_verified == true` or existence in `/admins/{uid}`) may create, update, or delete `/customCourses/*`, `/customQuestions/*`, or list all `/users/*`.
6. **Public Leaderboard Integrity**: `/leaderboard/{userId}` only accepts writes where `userId == request.auth.uid` and `incoming().uid == request.auth.uid`, with bounded XP (`0..10000000`) and no PII fields.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Role Escalation on Create**: Creating `/users/attacker` with `{ role: "admin", ... }`.
2. **Shadow Field Injection on Profile**: Creating `/users/attacker` with an extra `{ isSuperUser: true }` ghost field.
3. **Unverified Email Spoofing**: Writing `/users/{uid}` when `request.auth.token.email_verified == false`.
4. **Cross-User PII Read**: Reading `/users/victim/private/account` while signed in as `attacker`.
5. **Cross-User Session Tampering**: Creating `/users/victim/sessions/s1` while signed in as `attacker` with `uid: "victim"`.
6. **Immutable Field Mutation**: Updating `/users/attacker` to change `createdAt` or `uid` or `role`.
7. **Client Timestamp Forgery**: Creating a session with `createdAt` set to a past client timestamp instead of `request.time`.
8. **1MB String / Resource Poisoning**: Creating a chat message with `content` > 4000 characters or ID > 128 characters.
9. **Unbounded Array Injection**: Updating `/users/attacker` with `unlockedLevels` containing 20 strings or non-string entries.
10. **Non-Admin Course Creation**: Creating `/customCourses/c1` as a standard learner (`role: "learner"`).
11. **Leaderboard Impersonation**: Writing `/leaderboard/otherUser` while signed in as `attacker`.
12. **Blanket User List Scraping**: Running a `list` query on `/users` as a standard learner.
