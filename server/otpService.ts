import crypto from 'crypto';

export const OTP_TTL_MS = 10 * 60_000; // 10 minutes
export const OTP_RESEND_COOLDOWN_MS = 60_000; // 60 seconds
export const OTP_MAX_ATTEMPTS = 5;
export const MIN_OTP_SECRET_LENGTH = 16;

export const USER_FACING_OTP_DISABLED_MESSAGE =
  'La vérification par code OTP SMTP est désactivée car le stockage persistant sécurisé ou OTP_SECRET n’est pas configuré. Utilisez la vérification par lien e-mail Firebase ou Google Sign-In.';

export interface OtpChallengeRecord {
  hash: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
}

export interface OtpChallengeStore {
  readonly kind: 'upstash-redis' | 'custom-persistent';
  readonly isPersistent: boolean;
  get(email: string): Promise<OtpChallengeRecord | null>;
  set(email: string, record: OtpChallengeRecord, ttlMs: number): Promise<void>;
  delete(email: string): Promise<void>;
}

/**
 * Persistent serverless-compatible store backed by Upstash Redis REST API.
 * Requires UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.
 */
export class UpstashRedisOtpStore implements OtpChallengeStore {
  readonly kind = 'upstash-redis' as const;
  readonly isPersistent = true;
  private readonly baseUrl: string;
  private readonly token: string;
  private readonly keyPrefix: string;

  constructor(options: { url: string; token: string; keyPrefix?: string }) {
    this.baseUrl = options.url.replace(/\/+$/, '');
    this.token = options.token;
    this.keyPrefix = options.keyPrefix ?? 'da:otp:';
  }

  private buildKey(email: string): string {
    const emailDigest = crypto.createHash('sha256').update(email.trim().toLowerCase()).digest('hex');
    return `${this.keyPrefix}${emailDigest}`;
  }

  private async runCommand<T = unknown>(command: Array<string | number>): Promise<T> {
    const res = await fetch(this.baseUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(command),
    });
    if (!res.ok) {
      throw new Error(`Persistent OTP store HTTP error: ${res.status}`);
    }
    const payload = (await res.json()) as { result?: T; error?: string };
    if (payload.error) {
      throw new Error(`Persistent OTP store error: ${payload.error}`);
    }
    return payload.result as T;
  }

  async get(email: string): Promise<OtpChallengeRecord | null> {
    const raw = await this.runCommand<string | null>(['GET', this.buildKey(email)]);
    if (!raw || typeof raw !== 'string') return null;
    try {
      const parsed = JSON.parse(raw) as Partial<OtpChallengeRecord>;
      if (
        typeof parsed.hash === 'string' &&
        typeof parsed.expiresAt === 'number' &&
        typeof parsed.attempts === 'number' &&
        typeof parsed.lastSentAt === 'number'
      ) {
        return {
          hash: parsed.hash,
          expiresAt: parsed.expiresAt,
          attempts: parsed.attempts,
          lastSentAt: parsed.lastSentAt,
        };
      }
      return null;
    } catch {
      return null;
    }
  }

  async set(email: string, record: OtpChallengeRecord, ttlMs: number): Promise<void> {
    const safeTtlMs = Math.max(1000, Math.ceil(ttlMs));
    await this.runCommand(['SET', this.buildKey(email), JSON.stringify(record), 'PX', safeTtlMs]);
  }

  async delete(email: string): Promise<void> {
    await this.runCommand(['DEL', this.buildKey(email)]);
  }
}

export function createPersistentOtpStoreFromEnv(
  env: NodeJS.ProcessEnv = process.env
): OtpChallengeStore | null {
  const upstashUrl = (env.UPSTASH_REDIS_REST_URL || '').trim();
  const upstashToken = (env.UPSTASH_REDIS_REST_TOKEN || '').trim();
  if (upstashUrl && upstashToken) {
    return new UpstashRedisOtpStore({ url: upstashUrl, token: upstashToken });
  }
  return null;
}

export interface SendOtpMailer {
  sendCodeEmail(options: { email: string; code: string }): Promise<void>;
}

export interface OtpServiceOptions {
  otpSecret?: string;
  smtpConfigured?: boolean;
  store?: OtpChallengeStore | null;
  mailer?: SendOtpMailer;
  nowFn?: () => number;
  codeGenerator?: () => string;
}

export type SendOtpResult =
  | { ok: true; expiresInSec: number }
  | {
      ok: false;
      status: number;
      error: string;
      smtpOtpEnabled: boolean;
    };

export type VerifyOtpResult =
  | { ok: true; verificationProof: string }
  | {
      ok: false;
      status: number;
      error: string;
    };

export class OtpService {
  private readonly otpSecret: string;
  private readonly smtpConfigured: boolean;
  private readonly store: OtpChallengeStore | null;
  private readonly mailer?: SendOtpMailer;
  private readonly nowFn: () => number;
  private readonly codeGenerator: () => string;

  constructor(options: OtpServiceOptions = {}) {
    this.otpSecret = (options.otpSecret ?? process.env.OTP_SECRET ?? '').trim();
    this.smtpConfigured =
      options.smtpConfigured ??
      Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
    this.store =
      options.store !== undefined ? options.store : createPersistentOtpStoreFromEnv(process.env);
    this.mailer = options.mailer;
    this.nowFn = options.nowFn ?? Date.now;
    this.codeGenerator =
      options.codeGenerator ?? (() => String(crypto.randomInt(100000, 1000000)));
  }

  hasFixedSecret(): boolean {
    return this.otpSecret.length >= MIN_OTP_SECRET_LENGTH;
  }

  hasPersistentStore(): boolean {
    return Boolean(this.store && this.store.isPersistent);
  }

  isSmtpOtpEnabled(): boolean {
    return this.smtpConfigured && this.hasFixedSecret() && this.hasPersistentStore();
  }

  getCapabilities(): {
    smtpOtpEnabled: boolean;
    otpPersistenceAvailable: boolean;
    otpSecretConfigured: boolean;
    firebaseEmailVerificationEnabled: boolean;
  } {
    return {
      smtpOtpEnabled: this.isSmtpOtpEnabled(),
      otpPersistenceAvailable: this.hasPersistentStore(),
      otpSecretConfigured: this.hasFixedSecret(),
      firebaseEmailVerificationEnabled: true,
    };
  }

  private hashOtpCode(email: string, code: string): string {
    return crypto
      .createHmac('sha256', this.otpSecret)
      .update(`${email.toLowerCase()}:${code}`)
      .digest('hex');
  }

  private createVerificationProof(email: string): string {
    return crypto
      .createHmac('sha256', this.otpSecret)
      .update(`verified:${email.toLowerCase()}:${Math.floor(this.nowFn() / 60000)}`)
      .digest('hex');
  }

  async sendCode(email: string): Promise<SendOtpResult> {
    if (!this.isSmtpOtpEnabled() || !this.store || !this.mailer) {
      return {
        ok: false,
        status: 503,
        smtpOtpEnabled: false,
        error: USER_FACING_OTP_DISABLED_MESSAGE,
      };
    }

    const normalizedEmail = email.trim().toLowerCase();
    const now = this.nowFn();

    const existing = await this.store.get(normalizedEmail);
    if (existing && now < existing.expiresAt && now - existing.lastSentAt < OTP_RESEND_COOLDOWN_MS) {
      const waitSec = Math.ceil((OTP_RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000);
      return {
        ok: false,
        status: 429,
        smtpOtpEnabled: true,
        error: `Veuillez patienter ${waitSec}s avant de demander un nouveau code.`,
      };
    }

    const code = this.codeGenerator();
    const hash = this.hashOtpCode(normalizedEmail, code);

    await this.mailer.sendCodeEmail({ email: normalizedEmail, code });

    await this.store.set(
      normalizedEmail,
      {
        hash,
        expiresAt: now + OTP_TTL_MS,
        attempts: 0,
        lastSentAt: now,
      },
      OTP_TTL_MS
    );

    return { ok: true, expiresInSec: Math.floor(OTP_TTL_MS / 1000) };
  }

  async verifyCode(email: string, rawCode: string): Promise<VerifyOtpResult> {
    if (!this.isSmtpOtpEnabled() || !this.store) {
      return {
        ok: false,
        status: 503,
        error: USER_FACING_OTP_DISABLED_MESSAGE,
      };
    }

    const normalizedEmail = email.trim().toLowerCase();
    const code = rawCode.trim();
    if (!normalizedEmail || !/^\d{6}$/.test(code)) {
      return {
        ok: false,
        status: 400,
        error: 'Veuillez saisir un code à 6 chiffres valide.',
      };
    }

    const challenge = await this.store.get(normalizedEmail);
    if (!challenge) {
      return {
        ok: false,
        status: 400,
        error: 'Aucun code actif pour cette adresse e-mail. Demandez un nouveau code.',
      };
    }

    const now = this.nowFn();
    if (now > challenge.expiresAt) {
      await this.store.delete(normalizedEmail);
      return {
        ok: false,
        status: 400,
        error: 'Ce code a expiré. Veuillez en demander un nouveau.',
      };
    }

    const nextAttempts = challenge.attempts + 1;
    if (nextAttempts > OTP_MAX_ATTEMPTS) {
      await this.store.delete(normalizedEmail);
      return {
        ok: false,
        status: 429,
        error: 'Trop de tentatives erronées. Demandez un nouveau code.',
      };
    }

    const candidateHash = this.hashOtpCode(normalizedEmail, code);
    const a = Buffer.from(candidateHash, 'hex');
    const b = Buffer.from(challenge.hash, 'hex');
    const match = a.length === b.length && crypto.timingSafeEqual(a, b);

    if (!match) {
      const remainingTtl = Math.max(1000, challenge.expiresAt - now);
      await this.store.set(
        normalizedEmail,
        {
          ...challenge,
          attempts: nextAttempts,
        },
        remainingTtl
      );
      return {
        ok: false,
        status: 400,
        error: `Code incorrect (${OTP_MAX_ATTEMPTS - nextAttempts} essai(s) restant(s)).`,
      };
    }

    await this.store.delete(normalizedEmail);
    return {
      ok: true,
      verificationProof: this.createVerificationProof(normalizedEmail),
    };
  }
}
