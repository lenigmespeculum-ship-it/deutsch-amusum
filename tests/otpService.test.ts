import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_MS,
  OTP_TTL_MS,
  OtpService,
  UpstashRedisOtpStore,
  type OtpChallengeRecord,
  type OtpChallengeStore,
} from '../server/otpService.ts';
import { createApiApp } from '../server/app.ts';
import serverless from 'serverless-http';

class SimulatedPersistentStore implements OtpChallengeStore {
  readonly kind = 'custom-persistent' as const;
  readonly isPersistent = true;
  private readonly records = new Map<string, { record: OtpChallengeRecord; purgeAt: number }>();
  private readonly nowFn: () => number;

  constructor(nowFn: () => number) {
    this.nowFn = nowFn;
  }

  async get(email: string): Promise<OtpChallengeRecord | null> {
    const entry = this.records.get(email);
    if (!entry) return null;
    if (this.nowFn() > entry.purgeAt) {
      this.records.delete(email);
      return null;
    }
    return { ...entry.record };
  }

  async set(email: string, record: OtpChallengeRecord, ttlMs: number): Promise<void> {
    this.records.set(email, {
      record: { ...record },
      purgeAt: this.nowFn() + ttlMs,
    });
  }

  async delete(email: string): Promise<void> {
    this.records.delete(email);
  }
}

const FIXED_SECRET = 'test-fixed-netlify-otp-secret-key-123456';

test('1. Sans stockage persistant ou sans OTP_SECRET fixe, l’OTP SMTP est proprement désactivé', async () => {
  const noStoreService = new OtpService({
    otpSecret: FIXED_SECRET,
    smtpConfigured: true,
    store: null,
    mailer: { sendCodeEmail: async () => undefined },
  });
  assert.equal(noStoreService.isSmtpOtpEnabled(), false);
  assert.equal(noStoreService.getCapabilities().firebaseEmailVerificationEnabled, true);
  const sendNoStore = await noStoreService.sendCode('learner@gmail.com');
  assert.equal(sendNoStore.ok, false);
  assert.equal(sendNoStore.status, 503);

  let now = 1_700_000_000_000;
  const store = new SimulatedPersistentStore(() => now);
  const noSecretService = new OtpService({
    otpSecret: '',
    smtpConfigured: true,
    store,
    mailer: { sendCodeEmail: async () => undefined },
    nowFn: () => now,
  });
  assert.equal(noSecretService.hasFixedSecret(), false);
  assert.equal(noSecretService.isSmtpOtpEnabled(), false);
  const verifyNoSecret = await noSecretService.verifyCode('learner@gmail.com', '123456');
  assert.equal(verifyNoSecret.ok, false);
  assert.equal(verifyNoSecret.status, 503);
});

test('2. Envoi et vérification réussissent entre deux instances serverless distinctes (stateless)', async () => {
  let now = 1_700_000_000_000;
  const sharedStore = new SimulatedPersistentStore(() => now);
  const sentEmails: Array<{ email: string; code: string }> = [];

  // Instance A (invocation /api/auth/send-code)
  const instanceA = new OtpService({
    otpSecret: FIXED_SECRET,
    smtpConfigured: true,
    store: sharedStore,
    mailer: {
      sendCodeEmail: async (payload) => {
        sentEmails.push(payload);
      },
    },
    nowFn: () => now,
    codeGenerator: () => '482913',
  });

  const sendRes = await instanceA.sendCode('Camille@gmail.com');
  assert.equal(sendRes.ok, true);
  assert.equal(sentEmails.length, 1);
  assert.equal(sentEmails[0].code, '482913');

  // Protection anti-spam : renvoi immédiat refusé (429) depuis une autre instance
  const instanceB = new OtpService({
    otpSecret: FIXED_SECRET,
    smtpConfigured: true,
    store: sharedStore,
    mailer: { sendCodeEmail: async () => undefined },
    nowFn: () => now + 15_000,
    codeGenerator: () => '999999',
  });

  const cooldownRes = await instanceB.sendCode('camille@gmail.com');
  assert.equal(cooldownRes.ok, false);
  assert.equal(cooldownRes.status, 429);

  // Vérification réussie depuis une 3e instance avec le même OTP_SECRET fixe
  now += 20_000;
  const instanceC = new OtpService({
    otpSecret: FIXED_SECRET,
    smtpConfigured: true,
    store: sharedStore,
    nowFn: () => now,
  });
  const verifyRes = await instanceC.verifyCode('camille@gmail.com', '482913');
  assert.equal(verifyRes.ok, true);
  if (verifyRes.ok) {
    assert.ok(verifyRes.verificationProof.length === 64);
  }

  // Usage unique : réutilisation du même code refusée
  const replayRes = await instanceC.verifyCode('camille@gmail.com', '482913');
  assert.equal(replayRes.ok, false);
  assert.equal(replayRes.status, 400);
});

test('3. Expiration du code après 10 minutes + réautorisation après cooldown de 60s', async () => {
  let now = 1_700_000_000_000;
  const sharedStore = new SimulatedPersistentStore(() => now);

  const service = new OtpService({
    otpSecret: FIXED_SECRET,
    smtpConfigured: true,
    store: sharedStore,
    mailer: { sendCodeEmail: async () => undefined },
    nowFn: () => now,
    codeGenerator: () => '654321',
  });

  const firstSend = await service.sendCode('otto@gmail.com');
  assert.equal(firstSend.ok, true);

  // Après 61s, un nouvel envoi est autorisé
  now += OTP_RESEND_COOLDOWN_MS + 1000;
  const secondSend = await service.sendCode('otto@gmail.com');
  assert.equal(secondSend.ok, true);

  // Après > 10 minutes, le code est expiré
  now += OTP_TTL_MS + 1000;
  const expiredRes = await service.verifyCode('otto@gmail.com', '654321');
  assert.equal(expiredRes.ok, false);
  assert.equal(expiredRes.status, 400);
});

test('4. Limite de tentatives incorrectes persistée entre invocations et verrouillage après 5 échecs', async () => {
  let now = 1_700_000_000_000;
  const sharedStore = new SimulatedPersistentStore(() => now);

  const sender = new OtpService({
    otpSecret: FIXED_SECRET,
    smtpConfigured: true,
    store: sharedStore,
    mailer: { sendCodeEmail: async () => undefined },
    nowFn: () => now,
    codeGenerator: () => '777111',
  });
  assert.equal((await sender.sendCode('max@gmail.com')).ok, true);

  for (let i = 1; i <= OTP_MAX_ATTEMPTS; i += 1) {
    // Nouvelle instance à chaque tentative (simule Lambda stateless)
    const verifier = new OtpService({
      otpSecret: FIXED_SECRET,
      smtpConfigured: true,
      store: sharedStore,
      nowFn: () => now + i * 1000,
    });
    const wrong = await verifier.verifyCode('max@gmail.com', '000000');
    assert.equal(wrong.ok, false);
    assert.equal(wrong.status, 400);
    assert.ok(wrong.error.includes(`${OTP_MAX_ATTEMPTS - i} essai(s)`));
  }

  // 6e tentative (même avec le bon code) bloquée à 429 et challenge supprimé
  const lockedVerifier = new OtpService({
    otpSecret: FIXED_SECRET,
    smtpConfigured: true,
    store: sharedStore,
    nowFn: () => now + 10_000,
  });
  const locked = await lockedVerifier.verifyCode('max@gmail.com', '777111');
  assert.equal(locked.ok, false);
  assert.equal(locked.status, 429);

  // Appel suivant indique qu'il n'y a plus de code actif
  const afterLock = await lockedVerifier.verifyCode('max@gmail.com', '777111');
  assert.equal(afterLock.ok, false);
  assert.equal(afterLock.status, 400);
});

test('5. UpstashRedisOtpStore & routes Express /api/auth/* avec stockage persistant simulé', async () => {
  const redisMemory = new Map<string, string>();
  const originalFetch = globalThis.fetch;

  globalThis.fetch = (async (_input: string | URL | Request, init?: RequestInit) => {
    const cmd = JSON.parse(String(init?.body || '[]')) as Array<string | number>;
    const op = String(cmd[0]);
    const key = String(cmd[1]);
    if (op === 'SET') {
      assert.ok(!key.includes('gmail.com'), 'La clé Redis doit hacher l’adresse e-mail');
      redisMemory.set(key, String(cmd[2]));
      return new Response(JSON.stringify({ result: 'OK' }), { status: 200 });
    }
    if (op === 'GET') {
      return new Response(JSON.stringify({ result: redisMemory.get(key) ?? null }), { status: 200 });
    }
    if (op === 'DEL') {
      redisMemory.delete(key);
      return new Response(JSON.stringify({ result: 1 }), { status: 200 });
    }
    return new Response(JSON.stringify({ error: 'Unsupported' }), { status: 400 });
  }) as typeof fetch;

  try {
    const upstashStore = new UpstashRedisOtpStore({
      url: 'https://fake-upstash.example.com',
      token: 'fake-token',
    });
    let sentCode = '';
    const otpService = new OtpService({
      otpSecret: FIXED_SECRET,
      smtpConfigured: true,
      store: upstashStore,
      mailer: {
        sendCodeEmail: async ({ code }) => {
          sentCode = code;
        },
      },
    });

    const app = createApiApp({ otpService });
    const handler = serverless(app);

    const capRes = (await handler(
      { httpMethod: 'GET', path: '/api/auth/capabilities', headers: {}, requestContext: { identity: { sourceIp: '127.0.0.1' } } },
      {}
    )) as { statusCode: number; body: string };
    assert.equal(capRes.statusCode, 200);
    assert.equal(JSON.parse(capRes.body).smtpOtpEnabled, true);

    const sendRes = (await handler(
      {
        httpMethod: 'POST',
        path: '/api/auth/send-code',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'student@gmail.com' }),
        requestContext: { identity: { sourceIp: '127.0.0.1' } },
      },
      {}
    )) as { statusCode: number; body: string };
    assert.equal(sendRes.statusCode, 200);
    assert.match(sentCode, /^\d{6}$/);

    const verifyRes = (await handler(
      {
        httpMethod: 'POST',
        path: '/api/auth/verify-code',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'student@gmail.com', code: sentCode }),
        requestContext: { identity: { sourceIp: '127.0.0.1' } },
      },
      {}
    )) as { statusCode: number; body: string };
    assert.equal(verifyRes.statusCode, 200);
    assert.equal(JSON.parse(verifyRes.body).verified, true);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
