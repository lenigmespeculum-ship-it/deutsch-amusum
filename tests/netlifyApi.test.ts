import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { handler } from '../netlify/functions/api.ts';

interface LambdaEventOptions {
  method?: string;
  path: string;
  queryStringParameters?: Record<string, string>;
  headers?: Record<string, string>;
  body?: unknown;
}

interface LambdaResponse {
  statusCode: number;
  headers?: Record<string, string>;
  multiValueHeaders?: Record<string, string[]>;
  body: string;
  isBase64Encoded?: boolean;
}

async function invokeNetlifyHandler(opts: LambdaEventOptions): Promise<LambdaResponse> {
  const event = {
    httpMethod: opts.method ?? 'GET',
    path: opts.path,
    queryStringParameters: opts.queryStringParameters ?? null,
    headers: {
      accept: 'application/json',
      ...(opts.body !== undefined ? { 'content-type': 'application/json' } : {}),
      ...(opts.headers ?? {}),
    },
    body: opts.body !== undefined ? JSON.stringify(opts.body) : null,
    isBase64Encoded: false,
    requestContext: { identity: { sourceIp: '127.0.0.1' } },
  };
  return (await handler(event, {})) as LambdaResponse;
}

function parseJsonBody<T = Record<string, unknown>>(res: LambdaResponse): T {
  const contentEncoding = (
    res.headers?.['content-encoding'] ||
    res.multiValueHeaders?.['content-encoding']?.[0] ||
    ''
  ).toLowerCase();

  let buf = Buffer.from(res.body, res.isBase64Encoded ? 'base64' : 'utf8');
  if (contentEncoding.includes('gzip')) {
    buf = zlib.gunzipSync(buf);
  }
  return JSON.parse(buf.toString('utf8')) as T;
}

test('Netlify redirect paths: /api/*, /.netlify/functions/api/*, and /* splat all reach /api/health', async () => {
  for (const testPath of ['/api/health', '/.netlify/functions/api/health', '/health']) {
    const res = await invokeNetlifyHandler({ path: testPath });
    assert.equal(res.statusCode, 200, `Expected 200 for path ${testPath}`);
    const data = parseJsonBody<{ ok: boolean; stats: { totalQuestions: number } }>(res);
    assert.equal(data.ok, true);
    assert.ok(data.stats.totalQuestions > 0);
  }
});

test('Auth routes: /api/auth/capabilities, validate-email, send-code, verify-code', async () => {
  const capRes = await invokeNetlifyHandler({ path: '/api/auth/capabilities' });
  assert.equal(capRes.statusCode, 200);
  const capData = parseJsonBody<{
    smtpOtpEnabled: boolean;
    firebaseEmailVerificationEnabled: boolean;
    mxCheckEnabled: boolean;
    disposableCheckEnabled: boolean;
  }>(capRes);
  assert.equal(capData.mxCheckEnabled, true);
  assert.equal(capData.disposableCheckEnabled, true);
  assert.equal(capData.firebaseEmailVerificationEnabled, true);

  const invalidEmailRes = await invokeNetlifyHandler({
    method: 'POST',
    path: '/api/auth/validate-email',
    body: { email: 'user@yopmail.com' },
  });
  assert.equal(invalidEmailRes.statusCode, 400);

  const sendCodeRes = await invokeNetlifyHandler({
    method: 'POST',
    path: '/api/auth/send-code',
    body: { email: 'invalid' },
  });
  assert.equal(sendCodeRes.statusCode, 400);

  const verifyCodeRes = await invokeNetlifyHandler({
    method: 'POST',
    path: '/api/auth/verify-code',
    body: { email: 'test@gmail.com', code: '123456' },
  });
  assert.equal(verifyCodeRes.statusCode, capData.smtpOtpEnabled ? 400 : 503);
});

test('Learning content routes: bank-stats, curriculum, dictionary, media, questions', async () => {
  const statsRes = await invokeNetlifyHandler({ path: '/api/bank-stats' });
  assert.equal(statsRes.statusCode, 200);

  const currRes = await invokeNetlifyHandler({
    path: '/api/curriculum',
    queryStringParameters: { level: 'A1' },
  });
  assert.equal(currRes.statusCode, 200);
  const curr = parseJsonBody<{ courses: Array<{ level: string }> }>(currRes);
  assert.ok(curr.courses.length > 0);
  assert.ok(curr.courses.every((c) => c.level === 'A1'));

  const dictRes = await invokeNetlifyHandler({
    path: '/api/dictionary',
    queryStringParameters: { level: 'A1', pos: 'noun' },
  });
  assert.equal(dictRes.statusCode, 200);
  const dict = parseJsonBody<{ total: number; items: unknown[] }>(dictRes);
  assert.ok(dict.total > 0 && dict.items.length > 0);

  const mediaRes = await invokeNetlifyHandler({
    path: '/api/media',
    queryStringParameters: { level: 'B1', kind: 'podcast' },
  });
  assert.equal(mediaRes.statusCode, 200);
  const media = parseJsonBody<{ total: number; items: unknown[] }>(mediaRes);
  assert.ok(media.total > 0 && media.items.length > 0);

  const qRes = await invokeNetlifyHandler({
    path: '/api/questions',
    queryStringParameters: { level: 'A1', game: 'bildermeister', limit: '5' },
  });
  assert.equal(qRes.statusCode, 200);
  const qData = parseJsonBody<{ level: string; game: string; items: unknown[] }>(qRes);
  assert.equal(qData.level, 'A1');
  assert.equal(qData.game, 'bildermeister');
  assert.equal(qData.items.length, 5);
});

test('Offline pack route (/api/offline-pack/:level): gzip compressed under 6MB Lambda limit', async () => {
  const res = await invokeNetlifyHandler({
    path: '/.netlify/functions/api/offline-pack/C2',
    headers: { 'accept-encoding': 'gzip' },
  });
  assert.equal(res.statusCode, 200);
  assert.equal(res.isBase64Encoded, true);
  assert.ok(
    Buffer.byteLength(res.body, 'utf8') < 6 * 1024 * 1024,
    `Compressed C2 pack body (${Buffer.byteLength(res.body, 'utf8')} bytes) must fit under 6MB Lambda payload limit`
  );
  const pack = parseJsonBody<{ level: string; counts: { questions: number }; questions: unknown[] }>(res);
  assert.equal(pack.level, 'C2');
  assert.ok(pack.counts.questions > 0);
  assert.equal(pack.questions.length, pack.counts.questions);
});

test('AI Tutor routes (/api/ai/chat, /api/ai/tts, /api/ai/pronunciation) & unknown 404', async () => {
  const badChat = await invokeNetlifyHandler({
    method: 'POST',
    path: '/api/ai/chat',
    body: { message: '' },
  });
  assert.equal(badChat.statusCode, 400);

  const chatRes = await invokeNetlifyHandler({
    method: 'POST',
    path: '/api/ai/chat',
    body: { message: 'Hallo Otto', level: 'A1', mode: 'chat' },
  });
  assert.ok([200, 503, 504].includes(chatRes.statusCode));
  const chatJson = parseJsonBody<{ error?: string; reply?: string }>(chatRes);
  assert.ok(Boolean(chatJson.reply || chatJson.error));

  const badTts = await invokeNetlifyHandler({
    method: 'POST',
    path: '/api/ai/tts',
    body: { text: '' },
  });
  assert.equal(badTts.statusCode, 400);

  const badPron = await invokeNetlifyHandler({
    method: 'POST',
    path: '/api/ai/pronunciation',
    body: { audioBase64: 'short', expectedGerman: 'Guten Tag' },
  });
  assert.equal(badPron.statusCode, 400);

  const notFound = await invokeNetlifyHandler({ path: '/api/does-not-exist' });
  assert.equal(notFound.statusCode, 404);
});
