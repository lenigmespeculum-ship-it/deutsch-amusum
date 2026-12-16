import test from 'node:test';
import assert from 'node:assert/strict';
import { ThinkingLevel, type GenerateContentResponse } from '@google/genai';
import {
  AiServiceError,
  AiTutorService,
  USER_FACING_HIGH_DEMAND_MESSAGE,
  inspectProviderError,
  type GenerateRequestPayload,
} from '../server/aiTutorService.ts';

function mockResponse(text: string): GenerateContentResponse {
  return { text } as unknown as GenerateContentResponse;
}

test('1. Modèle principal disponible : répond au premier appel sans bascule', async () => {
  const calls: GenerateRequestPayload[] = [];
  const service = new AiTutorService({
    apiKey: 'test-key',
    generateFn: async (payload) => {
      calls.push(payload);
      return mockResponse('Hallo! Wie geht es dir?');
    },
    sleepFn: async () => undefined,
    logger: () => undefined,
  });

  const res = await service.generateResilientText({
    route: '/api/ai/chat',
    contents: [{ role: 'user', parts: [{ text: 'Bonjour' }] }],
    systemInstruction: 'Tu es Otto.',
  });

  assert.equal(res.text, 'Hallo! Wie geht es dir?');
  assert.equal(res.modelUsed, 'gemini-4-hydrogen');
  assert.equal(res.fallbackUsed, false);
  assert.equal(calls.length, 1);
  assert.equal(
    (calls[0].config as { thinkingConfig?: { thinkingLevel?: ThinkingLevel } })?.thinkingConfig
      ?.thinkingLevel,
    ThinkingLevel.LOW
  );
});

test('2. Erreur 503 temporaire : retry automatique avec backoff exponentiel et reprise', async () => {
  let attempts = 0;
  const sleepDelays: number[] = [];

  const service = new AiTutorService({
    apiKey: 'test-key',
    maxRetriesPerModel: 2,
    baseDelayMs: 100,
    maxRetryDelayMs: 2000,
    generateFn: async () => {
      attempts += 1;
      if (attempts <= 2) {
        const err = new Error(
          JSON.stringify({
            error: {
              code: 503,
              message: 'This model is currently experiencing high demand.',
              status: 'UNAVAILABLE',
            },
          })
        );
        throw err;
      }
      return mockResponse('Gut gemacht!');
    },
    sleepFn: async (ms) => {
      sleepDelays.push(ms);
    },
    logger: () => undefined,
  });

  const res = await service.generateResilientText({
    route: '/api/ai/chat',
    contents: [{ role: 'user', parts: [{ text: 'Übung bitte' }] }],
  });

  assert.equal(attempts, 3);
  assert.equal(res.text, 'Gut gemacht!');
  assert.equal(res.modelUsed, 'gemini-4-hydrogen');
  assert.equal(sleepDelays.length, 2);
  assert.ok(sleepDelays[0] >= 100);
  assert.ok(sleepDelays[1] >= 200);
});

test('3. Erreur 429 avec retryDelay : respecte le délai communiqué par le fournisseur', async () => {
  let attempts = 0;
  const sleepDelays: number[] = [];

  const service = new AiTutorService({
    apiKey: 'test-key',
    maxRetriesPerModel: 2,
    baseDelayMs: 100,
    maxRetryDelayMs: 5000,
    generateFn: async () => {
      attempts += 1;
      if (attempts === 1) {
        const err = Object.assign(new Error('Rate limit exceeded'), {
          error: {
            code: 429,
            status: 'RESOURCE_EXHAUSTED',
            details: [{ '@type': 'type.googleapis.com/google.rpc.RetryInfo', retryDelay: '2.5s' }],
          },
        });
        throw err;
      }
      return mockResponse('Antwort nach Pause.');
    },
    sleepFn: async (ms) => {
      sleepDelays.push(ms);
    },
    logger: () => undefined,
  });

  const res = await service.generateResilientText({
    route: '/api/ai/chat',
    contents: [{ role: 'user', parts: [{ text: 'Hallo' }] }],
  });

  assert.equal(res.text, 'Antwort nach Pause.');
  assert.equal(attempts, 2);
  assert.equal(sleepDelays.length, 1);
  assert.ok(sleepDelays[0] >= 2500 && sleepDelays[0] <= 5000);
});

test('4. Gestion du timeout : interrompt un appel bloqué et bascule vers le secours', async () => {
  const seenModels: string[] = [];

  const service = new AiTutorService({
    apiKey: 'test-key',
    maxRetriesPerModel: 0,
    attemptTimeoutMs: 60,
    generateFn: async (payload) => {
      seenModels.push(payload.model);
      if (payload.model === 'gemini-4-hydrogen') {
        // Simule un modèle qui ne répond jamais dans le délai imparti
        await new Promise((resolve) => setTimeout(resolve, 400));
        return mockResponse('Too late');
      }
      return mockResponse('Secours rapide ok');
    },
    sleepFn: async () => undefined,
    logger: () => undefined,
  });

  const res = await service.generateResilientText({
    route: '/api/ai/chat',
    contents: [{ role: 'user', parts: [{ text: 'Timeout test' }] }],
  });

  assert.deepEqual(seenModels, ['gemini-4-hydrogen', 'gemini-3.5-flash-lite']);
  assert.equal(res.modelUsed, 'gemini-3.5-flash-lite');
  assert.equal(res.fallbackUsed, true);
  assert.equal(res.text, 'Secours rapide ok');
});

test('5. Panne du modèle principal : vérifie la compatibilité et bascule vers le modèle secondaire', async () => {
  const payloads: GenerateRequestPayload[] = [];

  const service = new AiTutorService({
    apiKey: 'test-key',
    maxRetriesPerModel: 1,
    generateFn: async (payload) => {
      payloads.push(payload);
      if (payload.model === 'gemini-4-hydrogen') {
        throw Object.assign(new Error('503 UNAVAILABLE'), { status: 503 });
      }
      return mockResponse('Antwort vom Backup-Modell.');
    },
    sleepFn: async () => undefined,
    logger: () => undefined,
  });

  const res = await service.generateResilientText({
    route: '/api/ai/chat',
    contents: [{ role: 'user', parts: [{ text: 'Erkläre den Dativ' }] }],
    systemInstruction: 'Tu es Otto.',
  });

  assert.equal(res.text, 'Antwort vom Backup-Modell.');
  assert.equal(res.modelUsed, 'gemini-3.5-flash-lite');
  assert.equal(res.fallbackUsed, true);

  const fallbackCall = payloads.find((p) => p.model === 'gemini-3.5-flash-lite');
  assert.ok(fallbackCall);
  // Vérifie l'adaptation de thinkingLevel pour gemini-3.5-flash-lite (MINIMAL au lieu de LOW)
  assert.equal(
    (fallbackCall.config as { thinkingConfig?: { thinkingLevel?: ThinkingLevel } })?.thinkingConfig
      ?.thinkingLevel,
    ThinkingLevel.MINIMAL
  );
  assert.equal(
    (fallbackCall.config as { systemInstruction?: string })?.systemInstruction,
    'Tu es Otto.'
  );
});

test('6. Modèle principal ET secondaire indisponibles : renvoie un message propre sans crash ni fuite technique', async () => {
  const service = new AiTutorService({
    apiKey: 'test-key',
    maxRetriesPerModel: 1,
    generateFn: async () => {
      throw Object.assign(
        new Error('503 UNAVAILABLE: secret-debug-info should never leak'),
        { status: 503 }
      );
    },
    sleepFn: async () => undefined,
    logger: () => undefined,
  });

  await assert.rejects(
    () =>
      service.generateResilientText({
        route: '/api/ai/chat',
        contents: [{ role: 'user', parts: [{ text: 'Test double panne' }] }],
      }),
    (err: unknown) => {
      assert.ok(err instanceof AiServiceError);
      assert.equal(err.httpStatus, 503);
      assert.equal(err.errorCode, 'AI_HIGH_DEMAND');
      assert.equal(err.retryable, true);
      assert.equal(err.message, USER_FACING_HIGH_DEMAND_MESSAGE);
      assert.ok(!err.message.includes('503'));
      assert.ok(!err.message.includes('UNAVAILABLE'));
      return true;
    }
  );
});

test('7. Limitation de concurrence : plafonne les requêtes simultanées au maximum configuré', async () => {
  let currentActive = 0;
  let peakActive = 0;

  const service = new AiTutorService({
    apiKey: 'test-key',
    maxConcurrent: 2,
    maxQueueSize: 10,
    generateFn: async () => {
      currentActive += 1;
      peakActive = Math.max(peakActive, currentActive);
      await new Promise((resolve) => setTimeout(resolve, 25));
      currentActive -= 1;
      return mockResponse('OK');
    },
    sleepFn: async () => undefined,
    logger: () => undefined,
  });

  const results = await Promise.all(
    Array.from({ length: 6 }, (_, i) =>
      service.generateResilientText({
        route: '/api/ai/chat',
        contents: [{ role: 'user', parts: [{ text: `Req ${i}` }] }],
      })
    )
  );

  assert.equal(results.length, 6);
  assert.equal(peakActive, 2);
});

test('8. Transcription audio : utilise v1beta puis bascule vers le modèle compatible si saturé', async () => {
  const seenCalls: Array<{ model: string; apiVersion?: string }> = [];

  const service = new AiTutorService({
    apiKey: 'test-key',
    maxRetriesPerModel: 0,
    generateFn: async (payload, apiVersion) => {
      seenCalls.push({ model: payload.model, apiVersion });
      if (payload.model === 'gemini-3.5-transcribe') {
        throw Object.assign(new Error('429 RESOURCE_EXHAUSTED'), { status: 429 });
      }
      return mockResponse('Guten Morgen');
    },
    sleepFn: async () => undefined,
    logger: () => undefined,
  });

  const heard = await service.transcribeGermanAudio({
    audioBase64: 'AAAA',
    mimeType: 'audio/webm',
  });

  assert.equal(heard, 'Guten Morgen');
  assert.deepEqual(seenCalls, [
    { model: 'gemini-3.5-transcribe', apiVersion: 'v1beta' },
    { model: 'gemini-3.5-flash-lite', apiVersion: 'v1' },
  ]);

  const parsed = inspectProviderError({
    error: { code: 503, status: 'UNAVAILABLE', message: 'High demand' },
  });
  assert.equal(parsed.status, 503);
  assert.equal(parsed.isTransient, true);
});
