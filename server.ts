import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dns from 'dns';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import {
  AiServiceError,
  AiTutorService,
  USER_FACING_HIGH_DEMAND_MESSAGE,
} from './server/aiTutorService.ts';

dotenv.config();

const OTP_SECRET = process.env.OTP_SECRET || crypto.randomBytes(32).toString('hex');

const DISPOSABLE_EMAIL_DOMAINS = new Set([
  '10minutemail.com',
  '10minutemail.net',
  'dispostable.com',
  'fakeinbox.com',
  'getairmail.com',
  'getnada.com',
  'guerrillamail.com',
  'guerrillamail.org',
  'maildrop.cc',
  'mailinator.com',
  'mintemail.com',
  'mohmal.com',
  'mytemp.email',
  'sharklasers.com',
  'temp-mail.org',
  'tempail.com',
  'tempmail.com',
  'tempmail.net',
  'throwawaymail.com',
  'trashmail.com',
  'yopmail.com',
  'yopmail.fr',
  'yopmail.net',
]);

interface OtpChallenge {
  hash: string;
  expiresAt: number;
  attempts: number;
  lastSentAt: number;
}

const otpChallenges = new Map<string, OtpChallenge>();

function isSmtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

function hashOtpCode(email: string, code: string): string {
  return crypto
    .createHmac('sha256', OTP_SECRET)
    .update(`${email.toLowerCase()}:${code}`)
    .digest('hex');
}

async function verifyEmailAddressDeliverability(
  rawEmail: unknown
): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  if (typeof rawEmail !== 'string') {
    return { ok: false, error: 'Adresse e-mail invalide.' };
  }
  const email = rawEmail.trim().toLowerCase();
  const emailRegex = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;
  if (!emailRegex.test(email) || email.length > 200) {
    return { ok: false, error: 'Format d’adresse e-mail invalide.' };
  }
  const domain = email.split('@')[1] || '';
  if (!domain || DISPOSABLE_EMAIL_DOMAINS.has(domain)) {
    return {
      ok: false,
      error: 'Les adresses e-mail jetables ou temporaires ne sont pas autorisées.',
    };
  }
  try {
    const mxRecords = await dns.promises.resolveMx(domain);
    if (!mxRecords || mxRecords.length === 0) {
      return {
        ok: false,
        error: 'Ce domaine e-mail ne dispose pas de serveur de messagerie valide.',
      };
    }
  } catch {
    return {
      ok: false,
      error: 'Domaine e-mail introuvable ou incapable de recevoir des e-mails.',
    };
  }
  return { ok: true, email };
}

const VALID_LEVELS = new Set(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
const VALID_GAMES = new Set([
  'bildermeister',
  'wortjaeger',
  'satzarchitekt',
  'artikelduell',
  'hoerdetektiv',
  'sprachschatz',
  'gedaechtnisprofi',
  'alltagssimulator',
  'sprachduell',
  'grammatikdetektiv',
  'uebersetzungsduell',
  'diktatmeister',
  'bildbeschreiber',
  'dialogmeister',
  'konjugationsblitz',
  'synonymduell',
  'lueckentext',
  'redemittel',
  'kursmeister',
  'kasustrainer',
]);
const VALID_CHAT_MODES = new Set(['chat', 'grammar', 'correction', 'translation', 'pronunciation']);

const dataDir = path.resolve(process.cwd(), 'server', 'data');

// In-memory data cache for fast responses
const levelBankCache = new Map<string, unknown[]>();
let curriculumCache: unknown = null;
let dictionaryCache: unknown[] | null = null;
let mediaCache: unknown[] | null = null;
let statsCache: unknown = null;

function loadJsonFile<T>(filename: string): T {
  const safeName = path.basename(filename);
  const fullPath = path.resolve(dataDir, safeName);
  if (!fullPath.startsWith(dataDir + path.sep)) {
    throw new Error('Invalid data file path');
  }
  const raw = fs.readFileSync(fullPath, 'utf-8');
  return JSON.parse(raw) as T;
}

function getLevelBank(level: string): unknown[] {
  if (!VALID_LEVELS.has(level)) {
    throw new Error('Invalid level');
  }
  if (!levelBankCache.has(level)) {
    levelBankCache.set(level, loadJsonFile<unknown[]>(`bank-${level}.json`));
  }
  return levelBankCache.get(level) ?? [];
}

function getCurriculum() {
  if (!curriculumCache) {
    curriculumCache = loadJsonFile('curriculum.json');
  }
  return curriculumCache;
}

function getDictionary() {
  if (!dictionaryCache) {
    dictionaryCache = loadJsonFile<unknown[]>('dictionary.json');
  }
  return dictionaryCache;
}

function getMedia() {
  if (!mediaCache) {
    mediaCache = loadJsonFile<unknown[]>('media.json');
  }
  return mediaCache;
}

function getBankStats() {
  if (!statsCache) {
    statsCache = loadJsonFile('bank-stats.json');
  }
  return statsCache;
}

// Resilient server-side AI Tutor service (retries, exponential backoff, timeouts, concurrency limit, compatible fallback)
const aiTutorService = new AiTutorService({
  apiKey: process.env.GEMINI_API_KEY || '',
});

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req, res) => {
    try {
      const stats = getBankStats();
      res.json({
        ok: true,
        aiConfigured: Boolean(process.env.GEMINI_API_KEY),
        smtpOtpEnabled: isSmtpConfigured(),
        stats,
      });
    } catch {
      res.status(500).json({ ok: false, error: 'Failed to load bank statistics' });
    }
  });

  app.get('/api/auth/capabilities', (_req, res) => {
    res.json({
      smtpOtpEnabled: isSmtpConfigured(),
      mxCheckEnabled: true,
      disposableCheckEnabled: true,
    });
  });

  app.post('/api/auth/validate-email', async (req, res) => {
    const check = await verifyEmailAddressDeliverability(req.body?.email);
    if (!check.ok) {
      return res.status(400).json({ valid: false, error: check.error });
    }
    return res.json({ valid: true, email: check.email });
  });

  app.post('/api/auth/send-code', async (req, res) => {
    const check = await verifyEmailAddressDeliverability(req.body?.email);
    if (!check.ok) {
      return res.status(400).json({ sent: false, error: check.error });
    }

    if (!isSmtpConfigured()) {
      return res.status(503).json({
        sent: false,
        smtpOtpEnabled: false,
        mxVerified: true,
        error:
          'Le serveur SMTP (SMTP_HOST, SMTP_USER, SMTP_PASS) n’est pas encore configuré pour envoyer des codes à 6 chiffres. Utilisez la vérification par lien e-mail Firebase ou Google Sign-In.',
      });
    }

    const now = Date.now();
    const existing = otpChallenges.get(check.email);
    if (existing && now - existing.lastSentAt < 60_000) {
      const waitSec = Math.ceil((60_000 - (now - existing.lastSentAt)) / 1000);
      return res.status(429).json({
        sent: false,
        error: `Veuillez patienter ${waitSec}s avant de demander un nouveau code.`,
      });
    }

    const code = String(crypto.randomInt(100000, 999999));
    const hash = hashOtpCode(check.email, code);

    try {
      const port = Number(process.env.SMTP_PORT) || 587;
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      const fromAddr = process.env.SMTP_FROM || process.env.SMTP_USER;
      await transporter.sendMail({
        from: `"DEUTSCH AMUSUM" <${fromAddr}>`,
        to: check.email,
        subject: `Votre code de vérification Deutsch Amusum : ${code}`,
        text: `Willkommen bei Deutsch Amusum!\n\nVotre code de vérification à 6 chiffres est : ${code}\nCe code expire dans 10 minutes.\n\nSi vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.`,
        html: `<div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;">
          <h2 style="margin:0 0 12px;color:#0f172a;">DEUTSCH AMUSUM</h2>
          <p style="color:#334155;font-size:14px;">Willkommen! Voici votre code de vérification à 6 chiffres pour confirmer votre adresse e-mail :</p>
          <div style="margin:20px 0;padding:16px;background:#f8fafc;border-radius:12px;text-align:center;font-size:28px;font-weight:bold;letter-spacing:6px;color:#d97706;">${code}</div>
          <p style="color:#64748b;font-size:12px;">Ce code est valable 10 minutes. Ne le partagez avec personne.</p>
        </div>`,
      });

      otpChallenges.set(check.email, {
        hash,
        expiresAt: now + 10 * 60_000,
        attempts: 0,
        lastSentAt: now,
      });

      return res.json({ sent: true, smtpOtpEnabled: true, expiresInSec: 600 });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur SMTP';
      console.error('OTP email error:', msg);
      return res.status(502).json({
        sent: false,
        error: 'Échec de l’envoi de l’e-mail de vérification. Vérifiez la configuration SMTP.',
      });
    }
  });

  app.post('/api/auth/verify-code', (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';

    if (!email || !/^\d{6}$/.test(code)) {
      return res.status(400).json({ verified: false, error: 'Veuillez saisir un code à 6 chiffres valide.' });
    }

    const challenge = otpChallenges.get(email);
    if (!challenge) {
      return res.status(400).json({
        verified: false,
        error: 'Aucun code actif pour cette adresse e-mail. Demandez un nouveau code.',
      });
    }

    if (Date.now() > challenge.expiresAt) {
      otpChallenges.delete(email);
      return res.status(400).json({
        verified: false,
        error: 'Ce code a expiré. Veuillez en demander un nouveau.',
      });
    }

    challenge.attempts += 1;
    if (challenge.attempts > 5) {
      otpChallenges.delete(email);
      return res.status(429).json({
        verified: false,
        error: 'Trop de tentatives erronées. Demandez un nouveau code.',
      });
    }

    const candidateHash = hashOtpCode(email, code);
    const a = Buffer.from(candidateHash, 'hex');
    const b = Buffer.from(challenge.hash, 'hex');
    const match = a.length === b.length && crypto.timingSafeEqual(a, b);

    if (!match) {
      return res.status(400).json({
        verified: false,
        error: `Code incorrect (${5 - challenge.attempts} essai(s) restant(s)).`,
      });
    }

    otpChallenges.delete(email);
    const proof = crypto
      .createHmac('sha256', OTP_SECRET)
      .update(`verified:${email}:${Math.floor(Date.now() / 60000)}`)
      .digest('hex');

    return res.json({ verified: true, verificationProof: proof });
  });

  app.get('/api/bank-stats', (_req, res) => {
    try {
      res.json(getBankStats());
    } catch {
      res.status(500).json({ error: 'Unable to read question bank stats' });
    }
  });

  app.get('/api/curriculum', (req, res) => {
    try {
      const data = getCurriculum() as { levels: unknown[]; courses: { level: string }[] };
      const level = typeof req.query.level === 'string' ? req.query.level.toUpperCase() : '';
      if (level && VALID_LEVELS.has(level)) {
        return res.json({
          levels: data.levels,
          courses: data.courses.filter((c) => c.level === level),
        });
      }
      return res.json(data);
    } catch {
      return res.status(500).json({ error: 'Unable to load curriculum' });
    }
  });

  app.get('/api/dictionary', (req, res) => {
    try {
      const entries = getDictionary() as {
        level: string;
        de: string;
        fr: string;
        partOfSpeech: string;
        category: string;
      }[];
      const level = typeof req.query.level === 'string' ? req.query.level.toUpperCase() : '';
      const q = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';
      const pos = typeof req.query.pos === 'string' ? req.query.pos : '';

      let filtered = entries;
      if (level && VALID_LEVELS.has(level)) {
        filtered = filtered.filter((e) => e.level === level);
      }
      if (pos && ['noun', 'verb', 'adj', 'expr'].includes(pos)) {
        filtered = filtered.filter((e) => e.partOfSpeech === pos);
      }
      if (q) {
        filtered = filtered.filter(
          (e) =>
            e.de.toLowerCase().includes(q) ||
            e.fr.toLowerCase().includes(q) ||
            e.category.toLowerCase().includes(q)
        );
      }
      return res.json({ total: filtered.length, items: filtered.slice(0, 300) });
    } catch {
      return res.status(500).json({ error: 'Unable to load dictionary' });
    }
  });

  app.get('/api/media', (req, res) => {
    try {
      const items = getMedia() as { level: string; kind: string }[];
      const level = typeof req.query.level === 'string' ? req.query.level.toUpperCase() : '';
      const kind = typeof req.query.kind === 'string' ? req.query.kind : '';
      let filtered = items;
      if (level && VALID_LEVELS.has(level)) {
        filtered = filtered.filter((m) => m.level === level);
      }
      if (kind && ['podcast', 'conversation', 'story', 'song', 'listening'].includes(kind)) {
        filtered = filtered.filter((m) => m.kind === kind);
      }
      return res.json({ total: filtered.length, items: filtered });
    } catch {
      return res.status(500).json({ error: 'Unable to load media library' });
    }
  });

  app.get('/api/questions', (req, res) => {
    try {
      const level = typeof req.query.level === 'string' ? req.query.level.toUpperCase() : 'A1';
      const game = typeof req.query.game === 'string' ? req.query.game : '';
      const limit = Math.min(Math.max(Number(req.query.limit) || 15, 1), 300);
      const offset = Math.max(Number(req.query.offset) || 0, 0);
      const shuffle = req.query.shuffle === '1';

      if (!VALID_LEVELS.has(level)) {
        return res.status(400).json({ error: 'Niveau CECR invalide.' });
      }

      let items = getLevelBank(level) as { gameId: string }[];
      if (game) {
        if (!VALID_GAMES.has(game)) {
          return res.status(400).json({ error: 'Identifiant de jeu invalide.' });
        }
        items = items.filter((q) => q.gameId === game);
      }

      let result = items;
      if (shuffle) {
        result = [...items].sort(() => Math.random() - 0.5);
      }

      return res.json({
        level,
        game: game || 'all',
        totalAvailable: items.length,
        items: result.slice(offset, offset + limit),
      });
    } catch {
      return res.status(500).json({ error: 'Unable to load questions' });
    }
  });

  app.get('/api/offline-pack/:level', (req, res) => {
    try {
      const level = (req.params.level || '').toUpperCase();
      if (!VALID_LEVELS.has(level)) {
        return res.status(400).json({ error: 'Niveau CECR invalide.' });
      }
      const questions = getLevelBank(level);
      const curriculum = getCurriculum() as { levels: unknown[]; courses: { level: string }[] };
      const courses = curriculum.courses.filter((c) => c.level === level);
      const dictionary = (getDictionary() as { level: string }[]).filter((d) => d.level === level);
      const media = (getMedia() as { level: string }[]).filter((m) => m.level === level);

      return res.json({
        level,
        downloadedAt: new Date().toISOString(),
        counts: {
          questions: questions.length,
          courses: courses.length,
          dictionary: dictionary.length,
          media: media.length,
        },
        questions,
        courses,
        dictionary,
        media,
      });
    } catch {
      return res.status(500).json({ error: 'Unable to export offline pack' });
    }
  });

  app.post('/api/ai/chat', async (req, res) => {
    const { message, level = 'A1', mode = 'chat', history = [] } = req.body ?? {};
    if (typeof message !== 'string' || message.trim().length === 0 || message.length > 2000) {
      return res.status(400).json({
        errorCode: 'AI_INVALID_REQUEST',
        retryable: false,
        error: 'Message invalide (1 à 2000 caractères).',
      });
    }
    const safeLevel = VALID_LEVELS.has(String(level).toUpperCase())
      ? String(level).toUpperCase()
      : 'A1';
    const safeMode = VALID_CHAT_MODES.has(String(mode)) ? String(mode) : 'chat';

    const modeDirectives: Record<string, string> = {
      chat: 'Simule une conversation naturelle en allemand adaptée au niveau indiqué, puis donne une brève traduction ou astuce en français si utile.',
      grammar: 'Explique clairement la règle grammaticale allemande demandée avec des tableaux ou exemples concrets adaptés au niveau.',
      correction: 'Corrige la phrase allemande de l’utilisateur, souligne précisément les erreurs (articles, déclinaisons, ordre des mots, conjugaison) et propose une version naturelle.',
      translation: 'Traduis fidèlement entre le français et l’allemand, en expliquant les nuances idiomatiques et grammaticales.',
      pronunciation: 'Donne des conseils précis de prononciation allemande (voyelles longues/courtes, Umlaute ä/ö/ü, ch dur/doux, accent tonique) pour le texte demandé.',
    };

    const systemInstruction = `Tu es Otto, un professeur d'allemand bienveillant, rigoureux et pédagogue dans l'application DEUTSCH AMUSUM.
Niveau actuel de l'apprenant : ${safeLevel} (CECR).
Mode actif : ${safeMode}.
Directives : ${modeDirectives[safeMode]}
Adapte ton vocabulaire allemand et la complexité de tes phrases exactement au niveau ${safeLevel}.
Sois clair, structuré, encourageant et concis (réponds en français avec les exemples en allemand mis en valeur).`;

    try {
      const safeHistory = Array.isArray(history)
        ? history
            .slice(-8)
            .filter(
              (h) =>
                h &&
                (h.role === 'user' || h.role === 'assistant') &&
                typeof h.content === 'string' &&
                h.content.trim().length > 0 &&
                h.content.length <= 2000
            )
            .map((h) => ({
              role: (h.role === 'assistant' ? 'model' : 'user') as 'user' | 'model',
              parts: [{ text: h.content }],
            }))
        : [];

      const contents = [...safeHistory, { role: 'user' as const, parts: [{ text: message.trim() }] }];

      const result = await aiTutorService.generateResilientText({
        route: '/api/ai/chat',
        contents,
        systemInstruction,
      });

      return res.json({
        reply: result.text,
        level: safeLevel,
        mode: safeMode,
        modelUsed: result.modelUsed,
        fallbackUsed: result.fallbackUsed,
      });
    } catch (err) {
      if (err instanceof AiServiceError) {
        return res.status(err.httpStatus).json({
          errorCode: err.errorCode,
          retryable: err.retryable,
          error: err.message,
        });
      }
      console.error('AI chat unexpected error:', err instanceof Error ? err.name : 'UnknownError');
      return res.status(503).json({
        errorCode: 'AI_HIGH_DEMAND',
        retryable: true,
        error: USER_FACING_HIGH_DEMAND_MESSAGE,
      });
    }
  });

  app.post('/api/ai/tts', async (req, res) => {
    const { text, style = 'Clear, natural native German teacher pronunciation' } = req.body ?? {};
    if (typeof text !== 'string' || text.trim().length === 0 || text.length > 1500) {
      return res.status(400).json({
        errorCode: 'AI_INVALID_REQUEST',
        retryable: false,
        error: 'Texte audio invalide (1 à 1500 caractères).',
      });
    }

    try {
      const audio = await aiTutorService.generateResilientAudioTts({
        text: text.trim(),
        style: typeof style === 'string' ? style.slice(0, 120) : 'Clear German speaker',
      });
      return res.json(audio);
    } catch (err) {
      if (err instanceof AiServiceError) {
        return res.status(err.httpStatus).json({
          errorCode: err.errorCode,
          retryable: err.retryable,
          error: err.message,
        });
      }
      console.error('AI TTS unexpected error:', err instanceof Error ? err.name : 'UnknownError');
      return res.status(503).json({
        errorCode: 'AI_HIGH_DEMAND',
        retryable: true,
        error: USER_FACING_HIGH_DEMAND_MESSAGE,
      });
    }
  });

  app.post('/api/ai/pronunciation', async (req, res) => {
    const { audioBase64, mimeType = 'audio/webm', expectedGerman, level = 'A1' } = req.body ?? {};
    if (
      typeof audioBase64 !== 'string' ||
      audioBase64.length < 50 ||
      typeof expectedGerman !== 'string' ||
      expectedGerman.trim().length === 0
    ) {
      return res.status(400).json({
        errorCode: 'AI_INVALID_REQUEST',
        retryable: false,
        error: 'Données audio ou phrase cible invalides.',
      });
    }

    const safeLevel = VALID_LEVELS.has(String(level).toUpperCase())
      ? String(level).toUpperCase()
      : 'A1';

    const allowedMime = ['audio/webm', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/mp4'].includes(
      String(mimeType).split(';')[0]
    )
      ? String(mimeType).split(';')[0]
      : 'audio/webm';

    try {
      const heardText = await aiTutorService.transcribeGermanAudio({
        audioBase64,
        mimeType: allowedMime,
      });

      const evalResult = await aiTutorService.generateResilientText({
        route: '/api/ai/pronunciation',
        contents: `Phrase allemande attendue (niveau ${safeLevel}) : "${expectedGerman.trim()}"
Transcription entendue : "${heardText}"
Évalue en français en 3-4 phrases courtes la justesse de la prononciation allemande, signale les sons à corriger (Umlaute, ch, r, s/z, accent tonique) et encourage l'apprenant.`,
      });

      return res.json({
        heardText,
        feedback: evalResult.text,
        modelUsed: evalResult.modelUsed,
        fallbackUsed: evalResult.fallbackUsed,
      });
    } catch (err) {
      if (err instanceof AiServiceError) {
        return res.status(err.httpStatus).json({
          errorCode: err.errorCode,
          retryable: err.retryable,
          error: err.message,
        });
      }
      console.error('AI pronunciation unexpected error:', err instanceof Error ? err.name : 'UnknownError');
      return res.status(503).json({
        errorCode: 'AI_HIGH_DEMAND',
        retryable: true,
        error: USER_FACING_HIGH_DEMAND_MESSAGE,
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    // Prevent stale cached HTML or browser dev SWs from triggering Vite HMR sends while HMR is disabled
    app.get('/@vite-plugin-pwa/pwa-entry-point-loaded', (_req, res) => {
      res.setHeader('Cache-Control', 'no-store');
      res
        .type('application/javascript')
        .send('export function registerDevSW() {}\nexport default registerDevSW;\n');
    });
    app.get('/dev-sw.js', (_req, res) => {
      res.setHeader('Cache-Control', 'no-store');
      res.type('application/javascript').send(`
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((k) => caches.delete(k)));
    await self.registration.unregister();
  })());
});
`);
    });
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false, watch: null },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`DEUTSCH AMUSUM server running on http://0.0.0.0:${port}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
