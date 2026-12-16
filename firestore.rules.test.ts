/**
 * Security Rules Unit Specification ("Dirty Dozen" Verification)
 * Verifies that all 12 adversarial payloads are rejected by firestore.rules.
 */
export interface RuleTestVector {
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_VECTORS: RuleTestVector[] = [
  {
    name: '1. Role Escalation on Create',
    path: '/users/attacker1',
    operation: 'create',
    auth: { uid: 'attacker1', email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'attacker1', role: 'admin', displayName: 'Hacker' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Shadow Field Injection',
    path: '/users/attacker1',
    operation: 'create',
    auth: { uid: 'attacker1', email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'attacker1', role: 'learner', isSuperUser: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Unverified Email Spoofing',
    path: '/users/spoof1',
    operation: 'create',
    auth: { uid: 'spoof1', email: 'lenigmespeculum@gmail.com', email_verified: false },
    payload: { uid: 'spoof1', role: 'learner' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Cross-User PII Read',
    path: '/users/victim1/private/account',
    operation: 'get',
    auth: { uid: 'attacker1', email: 'attacker@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Cross-User Session Tampering',
    path: '/users/victim1/sessions/sess1',
    operation: 'create',
    auth: { uid: 'attacker1', email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'victim1', gameId: 'bildermeister', level: 'A1', score: 100 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Immutable Field Mutation',
    path: '/users/attacker1',
    operation: 'update',
    auth: { uid: 'attacker1', email: 'attacker@example.com', email_verified: true },
    payload: { role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Client Timestamp Forgery',
    path: '/users/attacker1/sessions/sess1',
    operation: 'create',
    auth: { uid: 'attacker1', email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'attacker1', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Resource Poisoning (>4000 chars)',
    path: '/users/attacker1/chatMessages/msg1',
    operation: 'create',
    auth: { uid: 'attacker1', email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'attacker1', content: 'A'.repeat(5000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Unbounded Array Injection',
    path: '/users/attacker1',
    operation: 'update',
    auth: { uid: 'attacker1', email: 'attacker@example.com', email_verified: true },
    payload: { unlockedLevels: Array(20).fill('A1') },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Non-Admin Course Creation',
    path: '/customCourses/course1',
    operation: 'create',
    auth: { uid: 'attacker1', email: 'attacker@example.com', email_verified: true },
    payload: { level: 'A1', title: 'Fake Course' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Leaderboard Impersonation',
    path: '/leaderboard/victim1',
    operation: 'update',
    auth: { uid: 'attacker1', email: 'attacker@example.com', email_verified: true },
    payload: { uid: 'victim1', xp: 999999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Blanket User List Scraping',
    path: '/users',
    operation: 'list',
    auth: { uid: 'attacker1', email: 'attacker@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];
