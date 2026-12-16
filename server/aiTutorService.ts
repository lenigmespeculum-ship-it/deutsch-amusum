import { GoogleGenAI, ThinkingLevel, type GenerateContentResponse } from '@google/genai';

export const USER_FACING_HIGH_DEMAND_MESSAGE =
  'Notre tuteur IA rencontre actuellement une forte demande. Nous faisons le nécessaire pour rétablir le service. Merci de patienter quelques instants.';

export const USER_FACING_UNCONFIGURED_MESSAGE =
  'Le tuteur IA est temporairement indisponible car le service n’est pas configuré.';

export type AiServiceErrorCode =
  | 'AI_NOT_CONFIGURED'
  | 'AI_HIGH_DEMAND'
  | 'AI_TIMEOUT'
  | 'AI_INVALID_REQUEST'
  | 'AI_UNAVAILABLE';

export class AiServiceError extends Error {
  readonly httpStatus: number;
  readonly errorCode: AiServiceErrorCode;
  readonly retryable: boolean;

  constructor(
    message: string,
    options: { httpStatus: number; errorCode: AiServiceErrorCode; retryable: boolean }
  ) {
    super(message);
    this.name = 'AiServiceError';
    this.httpStatus = options.httpStatus;
    this.errorCode = options.errorCode;
    this.retryable = options.retryable;
  }
}

export interface ChatTurnPart {
  text?: string;
  inlineData?: { mimeType: string; data: string };
  speechMetadata?: { style?: string };
}

export interface ChatTurnContent {
  role?: 'user' | 'model';
  parts: ChatTurnPart[];
}

export interface GenerateRequestPayload {
  model: string;
  contents: string | ChatTurnContent[] | { parts: ChatTurnPart[] };
  config?: Record<string, unknown>;
}

export type GenerateContentFn = (
  payload: GenerateRequestPayload,
  apiVersion?: 'v1' | 'v1beta'
) => Promise<GenerateContentResponse>;

export interface ModelCompatibility {
  supportsSystemInstruction: boolean;
  defaultThinkingLevel?: ThinkingLevel;
  apiVersion: 'v1' | 'v1beta';
  supportsMultiTurnChat: boolean;
}

const TEXT_MODEL_CAPABILITIES: Record<string, ModelCompatibility> = {
  'gemini-4-hydrogen': {
    supportsSystemInstruction: true,
    defaultThinkingLevel: ThinkingLevel.LOW,
    apiVersion: 'v1',
    supportsMultiTurnChat: true,
  },
  'gemini-4-neon': {
    supportsSystemInstruction: true,
    defaultThinkingLevel: ThinkingLevel.LOW,
    apiVersion: 'v1',
    supportsMultiTurnChat: true,
  },
  'gemini-4-argon': {
    supportsSystemInstruction: true,
    defaultThinkingLevel: ThinkingLevel.LOW,
    apiVersion: 'v1',
    supportsMultiTurnChat: true,
  },
  'gemini-4-carbon': {
    supportsSystemInstruction: true,
    defaultThinkingLevel: ThinkingLevel.LOW,
    apiVersion: 'v1',
    supportsMultiTurnChat: true,
  },
  'gemini-3.5-flash-lite': {
    supportsSystemInstruction: true,
    defaultThinkingLevel: ThinkingLevel.MINIMAL,
    apiVersion: 'v1',
    supportsMultiTurnChat: true,
  },
};

const RETRYABLE_HTTP_STATUSES = new Set([429, 500, 502, 503, 504]);
const NON_RETRYABLE_HTTP_STATUSES = new Set([400, 401, 403]);

export interface NormalizedProviderError {
  status?: number;
  providerStatus?: string;
  retryDelayMs?: number;
  isTimeout: boolean;
  isTransient: boolean;
  isNotFound: boolean;
  isAuthOrConfig: boolean;
}

function parseDurationToMs(raw: unknown): number | undefined {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return raw > 1000 ? raw : raw * 1000;
  }
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim();
  const secMatch = /^(\d+(?:\.\d+)?)s$/i.exec(trimmed);
  if (secMatch) {
    return Math.round(Number(secMatch[1]) * 1000);
  }
  const msMatch = /^(\d+(?:\.\d+)?)ms$/i.exec(trimmed);
  if (msMatch) {
    return Math.round(Number(msMatch[1]));
  }
  const numeric = Number(trimmed);
  if (Number.isFinite(numeric) && numeric > 0) {
    return Math.round(numeric * 1000);
  }
  const dateMs = Date.parse(trimmed);
  if (Number.isFinite(dateMs)) {
    const delta = dateMs - Date.now();
    return delta > 0 ? delta : undefined;
  }
  return undefined;
}

export function inspectProviderError(err: unknown): NormalizedProviderError {
  const errObj = (err && typeof err === 'object' ? err : {}) as Record<string, unknown>;
  const message =
    err instanceof Error
      ? err.message
      : typeof errObj.message === 'string'
        ? errObj.message
        : String(err ?? '');

  let status: number | undefined =
    typeof errObj.status === 'number'
      ? errObj.status
      : typeof errObj.code === 'number'
        ? errObj.code
        : typeof errObj.statusCode === 'number'
          ? errObj.statusCode
          : undefined;

  let providerStatus =
    typeof errObj.providerStatus === 'string'
      ? errObj.providerStatus
      : typeof errObj.status === 'string'
        ? errObj.status
        : undefined;

  let retryDelayMs: number | undefined;

  // Check nested error JSON commonly returned by Gemini SDK
  const nestedError =
    errObj.error && typeof errObj.error === 'object'
      ? (errObj.error as Record<string, unknown>)
      : undefined;

  if (nestedError) {
    if (typeof nestedError.code === 'number') status = nestedError.code;
    if (typeof nestedError.status === 'string') providerStatus = nestedError.status;
    if (Array.isArray(nestedError.details)) {
      for (const detail of nestedError.details) {
        if (detail && typeof detail === 'object') {
          const d = detail as Record<string, unknown>;
          if (d.retryDelay !== undefined) {
            retryDelayMs = parseDurationToMs(d.retryDelay) ?? retryDelayMs;
          }
        }
      }
    }
  }

  // Check details directly on errObj or response headers
  if (Array.isArray(errObj.details)) {
    for (const detail of errObj.details) {
      if (detail && typeof detail === 'object') {
        const d = detail as Record<string, unknown>;
        if (d.retryDelay !== undefined) {
          retryDelayMs = parseDurationToMs(d.retryDelay) ?? retryDelayMs;
        }
      }
    }
  }

  const headers = errObj.headers as Record<string, unknown> | undefined;
  if (headers && typeof headers === 'object') {
    const retryAfter = headers['retry-after'] ?? headers['Retry-After'];
    retryDelayMs = parseDurationToMs(retryAfter) ?? retryDelayMs;
  }
  if (errObj.retryDelayMs !== undefined) {
    retryDelayMs = parseDurationToMs(errObj.retryDelayMs) ?? retryDelayMs;
  }
  if (errObj.retryDelay !== undefined) {
    retryDelayMs = parseDurationToMs(errObj.retryDelay) ?? retryDelayMs;
  }

  // Extract status / retryDelay from serialized JSON in message if SDK embedded JSON
  if (status === undefined) {
    const codeMatch = /"code"\s*:\s*(\d{3})/.exec(message) || /\b(429|500|502|503|504|404|403|401|400)\b/.exec(message);
    if (codeMatch) {
      status = Number(codeMatch[1]);
    }
  }
  if (!providerStatus) {
    const statusMatch = /"status"\s*:\s*"([A-Z_]+)"/.exec(message);
    if (statusMatch) {
      providerStatus = statusMatch[1];
    }
  }
  if (retryDelayMs === undefined) {
    const delayMatch = /"retryDelay"\s*:\s*"([^"]+)"/.exec(message) || /retry in (\d+(?:\.\d+)?)s/i.exec(message);
    if (delayMatch) {
      retryDelayMs = parseDurationToMs(delayMatch[1]);
    }
  }

  const codeStr = typeof errObj.code === 'string' ? errObj.code : '';
  const nameStr = err instanceof Error ? err.name : '';
  const lowerMsg = message.toLowerCase();

  const isTimeout =
    nameStr === 'AbortError' ||
    nameStr === 'TimeoutError' ||
    codeStr === 'ETIMEDOUT' ||
    codeStr === 'ESOCKETTIMEDOUT' ||
    codeStr === 'UND_ERR_CONNECT_TIMEOUT' ||
    lowerMsg.includes('timeout') ||
    lowerMsg.includes('timed out') ||
    status === 504;

  const isNetworkTransient =
    codeStr === 'ECONNRESET' ||
    codeStr === 'ECONNREFUSED' ||
    codeStr === 'EAI_AGAIN' ||
    codeStr === 'ENOTFOUND' ||
    lowerMsg.includes('fetch failed') ||
    lowerMsg.includes('socket hang up') ||
    lowerMsg.includes('temporarily unavailable') ||
    lowerMsg.includes('high demand');

  const isNotFound = status === 404 || providerStatus === 'NOT_FOUND';
  const isAuthOrConfig =
    (status !== undefined && NON_RETRYABLE_HTTP_STATUSES.has(status)) ||
    providerStatus === 'PERMISSION_DENIED' ||
    providerStatus === 'INVALID_ARGUMENT';

  const isTransient =
    !isAuthOrConfig &&
    ((status !== undefined && RETRYABLE_HTTP_STATUSES.has(status)) ||
      providerStatus === 'UNAVAILABLE' ||
      providerStatus === 'RESOURCE_EXHAUSTED' ||
      providerStatus === 'INTERNAL' ||
      isTimeout ||
      isNetworkTransient);

  return {
    status,
    providerStatus,
    retryDelayMs,
    isTimeout,
    isTransient,
    isNotFound,
    isAuthOrConfig,
  };
}

export class ConcurrencyLimiter {
  private active = 0;
  private readonly queue: Array<{
    resolve: () => void;
    reject: (err: Error) => void;
    timer: ReturnType<typeof setTimeout>;
  }> = [];
  readonly maxConcurrent: number;
  readonly maxQueueSize: number;
  readonly queueTimeoutMs: number;

  constructor(options?: {
    maxConcurrent?: number;
    maxQueueSize?: number;
    queueTimeoutMs?: number;
  }) {
    this.maxConcurrent = Math.max(1, options?.maxConcurrent ?? 4);
    this.maxQueueSize = Math.max(0, options?.maxQueueSize ?? 16);
    this.queueTimeoutMs = Math.max(100, options?.queueTimeoutMs ?? 5_000);
  }

  get inFlight(): number {
    return this.active;
  }

  get queued(): number {
    return this.queue.length;
  }

  async acquire(): Promise<() => void> {
    if (this.active < this.maxConcurrent) {
      this.active += 1;
      return () => this.release();
    }

    if (this.queue.length >= this.maxQueueSize) {
      throw new AiServiceError(USER_FACING_HIGH_DEMAND_MESSAGE, {
        httpStatus: 503,
        errorCode: 'AI_HIGH_DEMAND',
        retryable: true,
      });
    }

    await new Promise<void>((resolve, reject) => {
      const entry = {
        resolve,
        reject,
        timer: setTimeout(() => {
          const idx = this.queue.indexOf(entry);
          if (idx !== -1) this.queue.splice(idx, 1);
          reject(
            new AiServiceError(USER_FACING_HIGH_DEMAND_MESSAGE, {
              httpStatus: 503,
              errorCode: 'AI_HIGH_DEMAND',
              retryable: true,
            })
          );
        }, this.queueTimeoutMs),
      };
      this.queue.push(entry);
    });

    this.active += 1;
    return () => this.release();
  }

  private release(): void {
    this.active = Math.max(0, this.active - 1);
    const next = this.queue.shift();
    if (next) {
      clearTimeout(next.timer);
      next.resolve();
    }
  }
}

export interface AiTutorServiceOptions {
  apiKey?: string;
  primaryModel?: string;
  fallbackModel?: string;
  maxRetriesPerModel?: number;
  baseDelayMs?: number;
  maxRetryDelayMs?: number;
  attemptTimeoutMs?: number;
  cooldownMs?: number;
  maxConcurrent?: number;
  maxQueueSize?: number;
  queueTimeoutMs?: number;
  generateFn?: GenerateContentFn;
  sleepFn?: (ms: number) => Promise<void>;
  nowFn?: () => number;
  logger?: (event: Record<string, unknown>) => void;
}

const defaultSleep = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

export class AiTutorService {
  private readonly primaryModel: string;
  private readonly fallbackModel: string;
  private readonly maxRetriesPerModel: number;
  private readonly baseDelayMs: number;
  private readonly maxRetryDelayMs: number;
  private readonly attemptTimeoutMs: number;
  private readonly cooldownMs: number;
  private readonly limiter: ConcurrencyLimiter;
  private readonly generateFn: GenerateContentFn;
  private readonly sleepFn: (ms: number) => Promise<void>;
  private readonly nowFn: () => number;
  private readonly logger: (event: Record<string, unknown>) => void;
  private readonly hasApiKey: boolean;
  private readonly modelCooldownUntil = new Map<string, number>();

  constructor(options: AiTutorServiceOptions = {}) {
    const resolvedApiKey = (options.apiKey ?? process.env.GEMINI_API_KEY ?? '').trim();
    this.hasApiKey = Boolean(resolvedApiKey) || Boolean(options.generateFn);

    this.primaryModel = (
      options.primaryModel ??
      process.env.GEMINI_PRIMARY_MODEL ??
      'gemini-4-hydrogen'
    ).trim();

    this.fallbackModel = (
      options.fallbackModel ??
      process.env.GEMINI_FALLBACK_MODEL ??
      'gemini-3.5-flash-lite'
    ).trim();

    this.maxRetriesPerModel = Math.max(0, options.maxRetriesPerModel ?? 2);
    this.baseDelayMs = Math.max(10, options.baseDelayMs ?? 450);
    this.maxRetryDelayMs = Math.max(50, options.maxRetryDelayMs ?? 8_000);
    this.attemptTimeoutMs = Math.max(50, options.attemptTimeoutMs ?? 15_000);
    this.cooldownMs = Math.max(0, options.cooldownMs ?? 30_000);
    this.sleepFn = options.sleepFn ?? defaultSleep;
    this.nowFn = options.nowFn ?? Date.now;
    this.logger =
      options.logger ??
      ((event) => {
        console.warn('[AI-Tutor]', JSON.stringify(event));
      });

    this.limiter = new ConcurrencyLimiter({
      maxConcurrent: options.maxConcurrent ?? 4,
      maxQueueSize: options.maxQueueSize ?? 16,
      queueTimeoutMs: options.queueTimeoutMs ?? 5_000,
    });

    if (options.generateFn) {
      this.generateFn = options.generateFn;
    } else {
      const v1Client = new GoogleGenAI({
        apiKey: resolvedApiKey,
        httpOptions: {
          headers: { 'User-Agent': 'aistudio-build' },
        },
      });
      const v1BetaClient = new GoogleGenAI({
        apiKey: resolvedApiKey,
        apiVersion: 'v1beta',
        httpOptions: {
          headers: { 'User-Agent': 'aistudio-build' },
        },
      });

      this.generateFn = async (payload, apiVersion = 'v1') => {
        const client = apiVersion === 'v1beta' ? v1BetaClient : v1Client;
        return client.models.generateContent(payload as never);
      };
    }
  }

  getLimiterStats(): { inFlight: number; queued: number; maxConcurrent: number } {
    return {
      inFlight: this.limiter.inFlight,
      queued: this.limiter.queued,
      maxConcurrent: this.limiter.maxConcurrent,
    };
  }

  getModelCompatibility(modelName: string): ModelCompatibility | null {
    return TEXT_MODEL_CAPABILITIES[modelName] ?? null;
  }

  private getOrderedTextModels(): string[] {
    const candidates: string[] = [];
    const primaryCompat = this.getModelCompatibility(this.primaryModel);
    if (primaryCompat) {
      candidates.push(this.primaryModel);
    }
    if (
      this.fallbackModel &&
      this.fallbackModel !== this.primaryModel &&
      this.getModelCompatibility(this.fallbackModel)
    ) {
      candidates.push(this.fallbackModel);
    }
    if (candidates.length === 0) {
      candidates.push('gemini-4-hydrogen');
    }

    const now = this.nowFn();
    const healthy = candidates.filter((m) => (this.modelCooldownUntil.get(m) ?? 0) <= now);
    const cooling = candidates.filter((m) => (this.modelCooldownUntil.get(m) ?? 0) > now);
    return [...healthy, ...cooling];
  }

  private markModelCooldown(model: string): void {
    if (this.cooldownMs > 0) {
      this.modelCooldownUntil.set(model, this.nowFn() + this.cooldownMs);
    }
  }

  private clearModelCooldown(model: string): void {
    this.modelCooldownUntil.delete(model);
  }

  private computeBackoffMs(attemptIndex: number, retryDelayMs?: number): number {
    const exp = this.baseDelayMs * Math.pow(2, attemptIndex);
    const jitter = Math.floor(Math.random() * Math.min(200, this.baseDelayMs));
    const desired = Math.max(exp + jitter, retryDelayMs ?? 0);
    return Math.min(desired, this.maxRetryDelayMs);
  }

  private async invokeWithTimeout(
    payload: GenerateRequestPayload,
    apiVersion: 'v1' | 'v1beta'
  ): Promise<GenerateContentResponse> {
    const controller = new AbortController();
    const configWithAbort = {
      ...(payload.config ?? {}),
      abortSignal: controller.signal,
    };

    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const timeoutPromise = new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          const err = new Error('AI provider request timed out');
          err.name = 'TimeoutError';
          reject(err);
        }, this.attemptTimeoutMs);
      });

      const callPromise = this.generateFn(
        {
          ...payload,
          config: configWithAbort,
        },
        apiVersion
      );
      callPromise.catch(() => undefined);

      return await Promise.race([callPromise, timeoutPromise]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  private buildCompatibleTextPayload(
    model: string,
    contents: string | ChatTurnContent[],
    systemInstruction?: string
  ): { payload: GenerateRequestPayload; apiVersion: 'v1' | 'v1beta' } | null {
    const compat = this.getModelCompatibility(model);
    if (!compat || !compat.supportsMultiTurnChat) {
      return null;
    }

    if (typeof contents === 'string') {
      if (!contents.trim()) return null;
    } else if (!Array.isArray(contents) || contents.length === 0) {
      return null;
    }

    const config: Record<string, unknown> = {};
    if (systemInstruction && compat.supportsSystemInstruction) {
      config.systemInstruction = systemInstruction;
    }
    if (compat.defaultThinkingLevel !== undefined) {
      config.thinkingConfig = { thinkingLevel: compat.defaultThinkingLevel };
    }

    return {
      payload: {
        model,
        contents,
        config,
      },
      apiVersion: compat.apiVersion,
    };
  }

  async generateResilientText(options: {
    route: string;
    contents: string | ChatTurnContent[];
    systemInstruction?: string;
  }): Promise<{ text: string; modelUsed: string; fallbackUsed: boolean }> {
    if (!this.hasApiKey) {
      throw new AiServiceError(USER_FACING_UNCONFIGURED_MESSAGE, {
        httpStatus: 503,
        errorCode: 'AI_NOT_CONFIGURED',
        retryable: false,
      });
    }

    const release = await this.limiter.acquire();
    try {
      const models = this.getOrderedTextModels();
      let sawTimeout = false;
      let sawRateLimitOrOverload = false;

      for (let mIdx = 0; mIdx < models.length; mIdx += 1) {
        const model = models[mIdx];
        const built = this.buildCompatibleTextPayload(
          model,
          options.contents,
          options.systemInstruction
        );
        if (!built) {
          this.logger({
            event: 'ai_model_incompatible',
            route: options.route,
            model,
          });
          continue;
        }

        const attemptsForModel =
          mIdx === 0 ? 1 + this.maxRetriesPerModel : 1 + Math.min(1, this.maxRetriesPerModel);

        for (let attempt = 0; attempt < attemptsForModel; attempt += 1) {
          const startedAt = this.nowFn();
          try {
            const response = await this.invokeWithTimeout(built.payload, built.apiVersion);
            const text = typeof response?.text === 'string' ? response.text.trim() : '';
            if (!text) {
              throw new Error('Empty response text from AI model');
            }
            this.clearModelCooldown(model);
            return {
              text,
              modelUsed: model,
              fallbackUsed: model !== this.primaryModel,
            };
          } catch (err) {
            const info = inspectProviderError(err);
            const durationMs = this.nowFn() - startedAt;

            this.logger({
              event: 'ai_attempt_failed',
              route: options.route,
              model,
              attempt: attempt + 1,
              maxAttempts: attemptsForModel,
              status: info.status ?? null,
              providerStatus: info.providerStatus ?? null,
              isTimeout: info.isTimeout,
              durationMs,
            });

            if (info.isTimeout) sawTimeout = true;
            if (info.status === 503 || info.status === 429 || info.providerStatus === 'UNAVAILABLE') {
              sawRateLimitOrOverload = true;
            }

            if (info.isAuthOrConfig) {
              throw new AiServiceError(USER_FACING_HIGH_DEMAND_MESSAGE, {
                httpStatus: 503,
                errorCode: 'AI_UNAVAILABLE',
                retryable: false,
              });
            }

            if (info.isNotFound) {
              this.markModelCooldown(model);
              break; // Switch immediately to compatible fallback
            }

            const hasMoreAttempts = attempt + 1 < attemptsForModel;
            if (hasMoreAttempts && (info.isTransient || !info.isAuthOrConfig)) {
              const delayMs = this.computeBackoffMs(attempt, info.retryDelayMs);
              await this.sleepFn(delayMs);
              continue;
            }

            if (info.isTransient) {
              this.markModelCooldown(model);
            }
            break;
          }
        }
      }

      if (sawTimeout && !sawRateLimitOrOverload) {
        throw new AiServiceError(USER_FACING_HIGH_DEMAND_MESSAGE, {
          httpStatus: 504,
          errorCode: 'AI_TIMEOUT',
          retryable: true,
        });
      }

      throw new AiServiceError(USER_FACING_HIGH_DEMAND_MESSAGE, {
        httpStatus: 503,
        errorCode: 'AI_HIGH_DEMAND',
        retryable: true,
      });
    } finally {
      release();
    }
  }

  async generateResilientAudioTts(options: {
    text: string;
    style: string;
  }): Promise<{ audioBase64: string; mimeType: string }> {
    if (!this.hasApiKey) {
      throw new AiServiceError(USER_FACING_UNCONFIGURED_MESSAGE, {
        httpStatus: 503,
        errorCode: 'AI_NOT_CONFIGURED',
        retryable: false,
      });
    }

    const release = await this.limiter.acquire();
    try {
      const totalAttempts = 1 + this.maxRetriesPerModel;
      for (let attempt = 0; attempt < totalAttempts; attempt += 1) {
        const startedAt = this.nowFn();
        try {
          const response = await this.invokeWithTimeout(
            {
              model: 'gemini-3.8-flash-lite-tts',
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      text: options.text,
                      speechMetadata: { style: options.style },
                    },
                  ],
                },
              ],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName: 'Kore' },
                  },
                },
              },
            },
            'v1beta'
          );

          const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (!base64Audio || typeof base64Audio !== 'string') {
            throw new Error('Empty audio payload from TTS model');
          }
          return { audioBase64: base64Audio, mimeType: 'audio/wav' };
        } catch (err) {
          const info = inspectProviderError(err);
          this.logger({
            event: 'ai_tts_failed',
            route: '/api/ai/tts',
            model: 'gemini-3.8-flash-lite-tts',
            attempt: attempt + 1,
            status: info.status ?? null,
            isTimeout: info.isTimeout,
            durationMs: this.nowFn() - startedAt,
          });
          if (info.isAuthOrConfig) break;
          if (attempt + 1 < totalAttempts && info.isTransient) {
            await this.sleepFn(this.computeBackoffMs(attempt, info.retryDelayMs));
            continue;
          }
          break;
        }
      }

      throw new AiServiceError(USER_FACING_HIGH_DEMAND_MESSAGE, {
        httpStatus: 503,
        errorCode: 'AI_HIGH_DEMAND',
        retryable: true,
      });
    } finally {
      release();
    }
  }

  async transcribeGermanAudio(options: {
    audioBase64: string;
    mimeType: string;
  }): Promise<string> {
    if (!this.hasApiKey) {
      throw new AiServiceError(USER_FACING_UNCONFIGURED_MESSAGE, {
        httpStatus: 503,
        errorCode: 'AI_NOT_CONFIGURED',
        retryable: false,
      });
    }

    const candidates: Array<{ model: string; apiVersion: 'v1' | 'v1beta' }> = [
      { model: 'gemini-3.5-transcribe', apiVersion: 'v1beta' },
      ...(this.fallbackModel && this.getModelCompatibility(this.fallbackModel)
        ? [{ model: this.fallbackModel, apiVersion: 'v1' as const }]
        : [{ model: 'gemini-3.5-flash-lite', apiVersion: 'v1' as const }]),
    ];

    const release = await this.limiter.acquire();
    try {
      for (let cIdx = 0; cIdx < candidates.length; cIdx += 1) {
        const candidate = candidates[cIdx];
        const totalAttempts = cIdx === 0 ? 1 + this.maxRetriesPerModel : 2;
        for (let attempt = 0; attempt < totalAttempts; attempt += 1) {
          const startedAt = this.nowFn();
          try {
            const response = await this.invokeWithTimeout(
              {
                model: candidate.model,
                contents: {
                  parts: [
                    { inlineData: { mimeType: options.mimeType, data: options.audioBase64 } },
                    { text: 'Transcribe this German speech verbatim.' },
                  ],
                },
              },
              candidate.apiVersion
            );
            return response.text?.trim() || '(inaudible)';
          } catch (err) {
            const info = inspectProviderError(err);
            this.logger({
              event: 'ai_transcribe_failed',
              route: '/api/ai/pronunciation',
              model: candidate.model,
              attempt: attempt + 1,
              status: info.status ?? null,
              isTimeout: info.isTimeout,
              durationMs: this.nowFn() - startedAt,
            });
            if (info.isAuthOrConfig) {
              throw new AiServiceError(USER_FACING_HIGH_DEMAND_MESSAGE, {
                httpStatus: 503,
                errorCode: 'AI_UNAVAILABLE',
                retryable: false,
              });
            }
            if (info.isNotFound) break;
            if (attempt + 1 < totalAttempts && info.isTransient) {
              await this.sleepFn(this.computeBackoffMs(attempt, info.retryDelayMs));
              continue;
            }
            break;
          }
        }
      }

      throw new AiServiceError(USER_FACING_HIGH_DEMAND_MESSAGE, {
        httpStatus: 503,
        errorCode: 'AI_HIGH_DEMAND',
        retryable: true,
      });
    } finally {
      release();
    }
  }
}
