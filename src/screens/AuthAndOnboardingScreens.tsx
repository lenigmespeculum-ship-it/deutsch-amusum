import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Gamepad2,
  Lock,
  Mail,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Target,
  Unlock,
  Volume2,
} from 'lucide-react';
import {
  auth,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
} from '../lib/firebase';
import { useApp } from '../context/AppContext';
import { GENERATED_IMAGES, SafeImage } from '../components/common/VisualAssets';
import { PWAInstallButton } from '../components/pwa/PWAComponents';
import { LEVEL_COLORS } from '../lib/gamesMeta';
import type { CefrLevel } from '../types/learning';

export const SplashScreen: React.FC = () => {
  const { navigate, firebaseUser, bankStats } = useApp();
  return (
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center bg-slate-950 text-white px-6 text-center">
      {/* Ambient layered glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 38%, rgba(245, 158, 11, 0.22), transparent 52%), radial-gradient(circle at 25% 75%, rgba(16, 185, 129, 0.14), transparent 46%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: -10, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, delay: 0.25 }}
        className="relative mb-4 px-4 py-2 rounded-2xl bg-white/10 backdrop-blur-md border border-amber-300/30 text-xs sm:text-sm font-medium text-amber-200 shadow-lg"
      >
        « Hallo! Ich bin Otto — bereit für Deutsch? »
      </motion.div>

      <div className="relative flex items-center justify-center">
        <motion.div
          aria-hidden="true"
          animate={{ scale: [1, 1.12, 1], opacity: [0.35, 0.65, 0.35] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute w-36 h-36 rounded-full bg-amber-400/20 blur-xl"
        />
        <motion.div
          initial={{ scale: 0.65, y: 26, opacity: 0 }}
          animate={{
            scale: 1,
            y: [0, -8, 0],
            rotate: [0, -3, 3, -1.5, 0],
            opacity: 1,
          }}
          transition={{
            scale: { type: 'spring', stiffness: 210, damping: 16 },
            opacity: { duration: 0.35 },
            y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: 0.3 },
            rotate: { duration: 2.2, repeat: Infinity, ease: 'easeInOut', delay: 0.3 },
          }}
          className="relative w-32 h-32 rounded-3xl overflow-hidden border-2 border-amber-400/80 shadow-2xl shadow-amber-500/20"
        >
          <SafeImage
            src={GENERATED_IMAGES.mascot}
            alt="Otto la chouette de Deutsch Amusum"
            className="w-full h-full object-cover"
          />
        </motion.div>
      </div>

      <div className="mt-6 flex items-center gap-1.5">
        <motion.span
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.35, delay: 0.3 }}
          className="w-6 h-1.5 rounded-full bg-slate-700 origin-left"
        />
        <motion.span
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.35, delay: 0.45 }}
          className="w-6 h-1.5 rounded-full bg-red-600 origin-left"
        />
        <motion.span
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.35, delay: 0.6 }}
          className="w-6 h-1.5 rounded-full bg-amber-400 origin-left"
        />
      </div>

      <motion.h1
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.35 }}
        className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight"
      >
        DEUTSCH AMUSUM
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.5 }}
        className="mt-2 text-sm text-slate-300 tabular-nums"
      >
        {bankStats.totalCourses} cours · 20 jeux · {bankStats.totalQuestions.toLocaleString('fr-FR')} questions strictement classées A1–C2
      </motion.p>

      <div className="mt-6 w-48 h-1.5 rounded-full bg-slate-800 overflow-hidden">
        <motion.div
          initial={{ width: '0%' }}
          animate={{ width: '100%' }}
          transition={{ duration: 2.0, ease: 'easeOut' }}
          className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-emerald-400"
        />
      </div>

      <button
        onClick={() => navigate(firebaseUser?.emailVerified ? 'dashboard' : 'welcome')}
        className="mt-7 inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-amber-300 transition"
      >
        <span>Commencer maintenant</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export const WelcomeScreen: React.FC = () => {
  const { navigate, loginWithGoogle, firebaseUser, bankStats } = useApp();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleGoogle = async () => {
    setError('');
    setBusy(true);
    try {
      await loginWithGoogle();
      navigate('dashboard');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Connexion Google impossible.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#0B1120] text-slate-900 dark:text-slate-100">
      <header className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <img src="/icon.svg" alt="Deutsch Amusum" className="w-9 h-9 rounded-xl shrink-0" />
          <span className="text-lg font-bold tracking-tight whitespace-nowrap">DEUTSCH AMUSUM</span>
        </div>
        <div className="flex items-center gap-3">
          <PWAInstallButton variant="compact" />
          <button
            onClick={() => navigate('login')}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Connexion
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 tracking-wide">
              A1 · A2 · B1 · B2 · C1 · C2 · Mode hors connexion PWA
            </p>
            <h1 className="mt-3 text-4xl sm:text-5xl font-bold leading-[1.1] tracking-tight text-slate-900 dark:text-white">
              Maîtrisez l’allemand avec plaisir, du premier mot jusqu’à C2.
            </h1>
            <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              20 jeux éducatifs spécialisés, {bankStats.totalQuestions.toLocaleString('fr-FR')} questions strictement calibrées par niveau, {bankStats.totalCourses} cours complets
              avec quiz intégrés, des podcasts et chansons hors-ligne avec transcription, et Otto, votre chouette tuteur IA.
            </p>

            {firebaseUser && !firebaseUser.emailVerified && (
              <div className="mt-5 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-sm">
                <p className="font-semibold text-amber-900 dark:text-amber-200">
                  Compte en attente — Vérification e-mail obligatoire
                </p>
                <p className="text-xs text-amber-800 dark:text-amber-300 mt-1">
                  Un e-mail de confirmation a été envoyé à {firebaseUser.email}. L’accès reste bloqué tant que l’adresse n’est pas vérifiée.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    onClick={() => void sendEmailVerification(firebaseUser)}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-semibold"
                  >
                    Renvoyer l’e-mail
                  </button>
                  <button
                    onClick={async () => {
                      await firebaseUser.reload();
                      if (auth.currentUser?.emailVerified) {
                        navigate('dashboard');
                      } else {
                        setError('Adresse toujours non vérifiée. Cliquez sur le lien reçu dans votre boîte e-mail.');
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-amber-300 text-xs font-semibold"
                  >
                    J’ai vérifié
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        await firebaseUser.delete();
                      } catch {
                        await auth.signOut();
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg text-red-700 dark:text-red-300 text-xs font-semibold underline"
                  >
                    Annuler ce compte
                  </button>
                </div>
              </div>
            )}

            {error && (
              <p className="mt-4 text-sm text-red-600 dark:text-red-400 font-medium">{error}</p>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                onClick={handleGoogle}
                disabled={busy}
                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm hover:opacity-90 transition"
              >
                <span>{busy ? 'Connexion…' : 'Continuer avec Google'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => navigate('register')}
                className="inline-flex items-center justify-center min-h-[48px] px-5 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition"
              >
                Créer un compte
              </button>
              <PWAInstallButton variant="prominent" />
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-4">
              <div>
                <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {bankStats.totalQuestions.toLocaleString('fr-FR')}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Questions uniques</p>
              </div>
              <div>
                <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">20</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Jeux spécialisés</p>
              </div>
              <div>
                <p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {bankStats.totalCourses}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Cours A1–C2</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[340px]">
            <SafeImage
              src={GENERATED_IMAGES.heroBerlin}
              alt="Bibliothèque berlinoise moderne pour apprendre l'allemand"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent flex items-end p-6">
              <div className="flex items-center gap-4 text-white">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-amber-400 shrink-0">
                  <SafeImage
                    src={GENERATED_IMAGES.mascot}
                    alt="Otto le hibou professeur"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-sm font-bold">Otto, votre guide pédagogique</p>
                  <p className="text-xs text-slate-200 mt-0.5">
                    Explications grammaticales, correction de phrases, dialogues et prononciation en direct.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export const RegisterScreen: React.FC = () => {
  const { navigate, loginWithGoogle } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState<'form' | 'otp-code' | 'awaiting-link'>('form');
  const [smtpOtpEnabled, setSmtpOtpEnabled] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  React.useEffect(() => {
    let active = true;
    fetch('/api/auth/capabilities')
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { smtpOtpEnabled?: boolean } | null) => {
        if (active && data) setSmtpOtpEnabled(Boolean(data.smtpOtpEnabled));
      })
      .catch(() => {
        // Ignore
      });
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const createFirebaseUserAndSendVerification = async () => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (name.trim()) {
      await updateProfile(cred.user, { displayName: name.trim().slice(0, 80) });
    }
    await sendEmailVerification(cred.user);
    setStep('awaiting-link');
    setInfo(
      `Un lien final de confirmation vient d’être envoyé à ${email.trim()}. L’accès à l’application reste verrouillé tant que l’e-mail n’est pas validé.`
    );
  };

  const handleStepOneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    setBusy(true);
    try {
      // 1. Validate format, block disposable providers, and verify real DNS MX records
      const valRes = await fetch('/api/auth/validate-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      const valData = (await valRes.json()) as { valid?: boolean; error?: string };
      if (!valRes.ok || !valData.valid) {
        setError(valData.error || 'Adresse e-mail non recevable.');
        setBusy(false);
        return;
      }

      // 2. If SMTP 6-digit OTP is enabled, send the real 6-digit code BEFORE creating any account
      if (smtpOtpEnabled) {
        const otpRes = await fetch('/api/auth/send-code', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim() }),
        });
        const otpData = (await otpRes.json()) as { sent?: boolean; error?: string };
        if (!otpRes.ok || !otpData.sent) {
          setError(otpData.error || 'Impossible d’envoyer le code de vérification.');
          setBusy(false);
          return;
        }
        setCooldown(60);
        setStep('otp-code');
        setInfo(`Un code à 6 chiffres a été envoyé à ${email.trim()}. Saisissez-le pour créer votre compte.`);
        setBusy(false);
        return;
      }

      // 3. Otherwise use Firebase real email verification gate (never allows unverified entry)
      await createFirebaseUserAndSendVerification();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('operation-not-allowed')) {
        setError(
          'La connexion par e-mail/mot de passe doit être activée dans la console Firebase (Authentication > Sign-in method). Utilisez « Inscription rapide avec Google » pour un accès immédiat.'
        );
      } else if (msg.includes('email-already-in-use')) {
        setError('Cette adresse e-mail possède déjà un compte. Connectez-vous ci-dessous.');
      } else {
        setError(msg || 'Impossible de créer le compte.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtpAndCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setError('Veuillez saisir le code à 6 chiffres reçu par e-mail.');
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), code: otpCode.trim() }),
      });
      const data = (await res.json()) as { verified?: boolean; error?: string };
      if (!res.ok || !data.verified) {
        setError(data.error || 'Code invalide ou expiré.');
        setBusy(false);
        return;
      }
      await createFirebaseUserAndSendVerification();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('operation-not-allowed')) {
        setError(
          'Code vérifié, mais l’inscription par e-mail/mot de passe doit être activée dans Firebase Console. Utilisez Google Sign-In.'
        );
      } else {
        setError(msg || 'Erreur lors de la création du compte.');
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCheckVerificationNow = async () => {
    setError('');
    setBusy(true);
    try {
      const user = auth.currentUser;
      if (!user) {
        setError('Session expirée. Veuillez vous reconnecter.');
        setBusy(false);
        return;
      }
      await user.reload();
      if (auth.currentUser?.emailVerified) {
        navigate('dashboard');
      } else {
        setError('Votre adresse e-mail n’est pas encore confirmée. Cliquez sur le lien reçu dans votre boîte mail puis réessayez.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Vérification impossible.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteUnverifiedAndReset = async () => {
    setBusy(true);
    try {
      if (auth.currentUser && !auth.currentUser.emailVerified) {
        await auth.currentUser.delete();
      }
    } catch {
      await auth.signOut();
    } finally {
      setBusy(false);
      setStep('form');
      setOtpCode('');
      setInfo('');
      setError('');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] dark:bg-[#0B1120] p-4">
      <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
        <button
          onClick={() => navigate('welcome')}
          className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          ← Retour à l’accueil
        </button>
        <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Inscription sécurisée</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Une vérification réelle de votre adresse e-mail est obligatoire avant d’ouvrir votre espace.
        </p>

        {step === 'form' && (
          <>
            <button
              onClick={() => void loginWithGoogle().then(() => navigate('dashboard')).catch((e) => setError(String(e)))}
              className="mt-5 w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm hover:opacity-90 transition"
            >
              Inscription rapide avec Google (e-mail vérifié)
            </button>

            <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
              <span>ou par e-mail vérifié</span>
              <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
            </div>

            <form onSubmit={handleStepOneSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Prénom ou pseudo
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex. Camille"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Adresse e-mail réelle
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="camille@exemple.fr"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Les domaines inexistants ou jetables sont automatiquement refusés.
                </p>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Mot de passe
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="6 caractères minimum"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                />
              </div>
              {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
              {info && <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">{info}</p>}
              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition"
              >
                {busy
                  ? 'Vérification…'
                  : smtpOtpEnabled
                  ? 'Envoyer le code à 6 chiffres'
                  : 'Créer et envoyer l’e-mail de validation'}
              </button>
            </form>
          </>
        )}

        {step === 'otp-code' && (
          <form onSubmit={handleVerifyOtpAndCreate} className="mt-5 space-y-4">
            <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200">
              Un code à 6 chiffres a été envoyé à <strong>{email}</strong>. Aucun compte n’est créé tant que ce code n’est pas validé.
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Code de vérification (6 chiffres)
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-center text-xl font-mono font-bold tracking-[0.4em]"
              />
            </div>
            {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
            {info && <p className="text-xs text-emerald-700 dark:text-emerald-400">{info}</p>}
            <button
              type="submit"
              disabled={busy || otpCode.length !== 6}
              className="w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm disabled:opacity-50"
            >
              {busy ? 'Vérification…' : 'Vérifier le code'}
            </button>
            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                disabled={cooldown > 0 || busy}
                onClick={async () => {
                  const res = await fetch('/api/auth/send-code', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email: email.trim() }),
                  });
                  if (res.ok) {
                    setCooldown(60);
                    setInfo('Nouveau code envoyé.');
                  }
                }}
                className="text-amber-600 font-semibold disabled:opacity-50"
              >
                {cooldown > 0 ? `Renvoyer (${cooldown}s)` : 'Renvoyer le code'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setStep('form');
                  setOtpCode('');
                  setError('');
                }}
                className="text-slate-500 hover:underline"
              >
                Changer d’adresse
              </button>
            </div>
          </form>
        )}

        {step === 'awaiting-link' && (
          <div className="mt-5 space-y-4">
            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 space-y-1">
              <p className="font-bold text-sm">Validation finale requise</p>
              <p>
                Votre compte reste strictement bloqué tant que vous n’avez pas cliqué sur le lien de vérification envoyé à <strong>{email}</strong>.
              </p>
            </div>
            {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
            {info && <p className="text-xs text-emerald-700 dark:text-emerald-400">{info}</p>}
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleCheckVerificationNow()}
              className="w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm"
            >
              {busy ? 'Vérification…' : 'J’ai validé mon e-mail — Entrer'}
            </button>
            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  if (auth.currentUser) {
                    await sendEmailVerification(auth.currentUser);
                    setInfo('E-mail de vérification renvoyé.');
                  }
                }}
                className="text-amber-600 font-semibold hover:underline"
              >
                Renvoyer l’e-mail
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDeleteUnverifiedAndReset()}
                className="text-red-600 font-semibold hover:underline"
              >
                Annuler et supprimer ce compte
              </button>
            </div>
          </div>
        )}

        <p className="mt-5 text-center text-xs text-slate-500">
          Déjà inscrit ?{' '}
          <button onClick={() => navigate('login')} className="font-semibold text-amber-600 hover:underline">
            Se connecter
          </button>
        </p>
      </div>
    </div>
  );
};

export const LoginScreen: React.FC = () => {
  const { navigate, loginWithGoogle } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [unverifiedGate, setUnverifiedGate] = useState(false);
  const [info, setInfo] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');
    setBusy(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await cred.user.reload();
      if (!auth.currentUser?.emailVerified) {
        setUnverifiedGate(true);
        setError('Accès bloqué : cette adresse e-mail n’a pas encore été vérifiée.');
      } else {
        navigate('dashboard');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('operation-not-allowed')) {
        setError(
          'Activez le fournisseur E-mail/Mot de passe dans Firebase Console ou connectez-vous directement avec Google ci-dessus.'
        );
      } else {
        setError('Identifiants invalides ou compte introuvable.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] dark:bg-[#0B1120] p-4">
      <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
        <button
          onClick={() => navigate('welcome')}
          className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          ← Retour à l’accueil
        </button>
        <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Connexion</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Retrouvez vos XP, vos cours et votre progression sur tous vos appareils.
        </p>

        <button
          onClick={() => void loginWithGoogle().then(() => navigate('dashboard')).catch((e) => setError(String(e)))}
          className="mt-5 w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm hover:opacity-90 transition"
        >
          Connexion avec Google
        </button>

        <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          <span>ou avec e-mail</span>
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Adresse e-mail
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Mot de passe
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            />
          </div>
          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
          {info && <p className="text-xs text-emerald-700 dark:text-emerald-400">{info}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          >
            {busy ? 'Connexion…' : 'Se connecter'}
          </button>
        </form>

        {unverifiedGate && auth.currentUser && !auth.currentUser.emailVerified && (
          <div className="mt-4 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs space-y-2">
            <p className="font-semibold text-amber-900 dark:text-amber-200">
              Vérification requise pour {auth.currentUser.email}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={async () => {
                  if (auth.currentUser) {
                    await sendEmailVerification(auth.currentUser);
                    setInfo('E-mail de vérification renvoyé.');
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-semibold"
              >
                Renvoyer le lien
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (auth.currentUser) {
                    await auth.currentUser.reload();
                    if (auth.currentUser.emailVerified) navigate('dashboard');
                  }
                }}
                className="px-3 py-1.5 rounded-lg border border-amber-300 font-semibold"
              >
                J’ai validé
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (auth.currentUser) {
                    await auth.currentUser.delete();
                    setUnverifiedGate(false);
                    setError('');
                    setInfo('Compte non vérifié supprimé.');
                  }
                }}
                className="px-3 py-1.5 rounded-lg text-red-600 font-semibold underline"
              >
                Supprimer ce compte
              </button>
            </div>
          </div>
        )}

        <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
          <button
            onClick={() => navigate('forgot-password')}
            className="hover:text-slate-900 dark:hover:text-white underline"
          >
            Mot de passe oublié ?
          </button>
          <button
            onClick={() => navigate('register')}
            className="font-semibold text-amber-600 hover:underline"
          >
            Créer un compte
          </button>
        </div>
      </div>
    </div>
  );
};

export const ForgotPasswordScreen: React.FC = () => {
  const { navigate } = useApp();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l’envoi.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA] dark:bg-[#0B1120] p-4">
      <div className="max-w-md w-full rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
        <button
          onClick={() => navigate('login')}
          className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
        >
          ← Retour à la connexion
        </button>
        <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 flex items-center justify-center mt-4">
          <Mail className="w-5 h-5" />
        </div>
        <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
          Récupération du mot de passe
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Saisissez votre adresse e-mail pour recevoir un lien de réinitialisation sécurisé.
        </p>

        <form onSubmit={handleReset} className="mt-5 space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="votre@email.fr"
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          {sent && (
            <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
              Si un compte correspond à cette adresse, un e-mail de réinitialisation vient d’être envoyé.
            </p>
          )}
          <button
            type="submit"
            className="w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm"
          >
            Envoyer le lien de réinitialisation
          </button>
        </form>
      </div>
    </div>
  );
};

export const LevelSelectScreen: React.FC = () => {
  const {
    levelsMeta,
    courses,
    bankStats,
    profile,
    activeLevel,
    setActiveLevel,
    navigate,
    progressByLevel,
    learningFocus,
    setLearningFocus,
    audioSpeed,
    setAudioSpeed,
    updateProfileInfo,
    completeOnboardingChoice,
  } = useApp();

  const isOnboarding = Boolean(profile && !profile.placementCompleted);
  const unlocked = profile?.unlockedLevels || ['A1'];

  const [goalXp, setGoalXp] = useState<number>(profile?.dailyGoalXp || 100);
  const [focus, setFocus] = useState<string>(learningFocus || 'Voyage & Quotidien');
  const [speed, setSpeed] = useState<number>(audioSpeed || 0.95);
  const [avatar, setAvatar] = useState<string>(profile?.avatarPreset || 'owl-amber');
  const [savingLevel, setSavingLevel] = useState<CefrLevel | null>(null);
  const [prefsSaved, setPrefsSaved] = useState(false);

  const focusOptions = [
    'Voyage & Quotidien',
    'Travail & Carrière',
    'Études & Examens',
    'Culture & Médias',
  ];

  const goalOptions = [
    { xp: 50, label: '50 XP · Doux' },
    { xp: 100, label: '100 XP · Régulier' },
    { xp: 150, label: '150 XP · Soutenu' },
    { xp: 200, label: '200 XP · Intensif' },
  ];

  const speedOptions = [
    { val: 0.8, label: '0.80× Lent' },
    { val: 0.95, label: '0.95× Naturel' },
    { val: 1.1, label: '1.10× Rapide' },
  ];

  const avatarOptions = [
    { id: 'owl-amber', label: 'Otto Ambre', swatch: 'bg-amber-500' },
    { id: 'owl-emerald', label: 'Otto Émeraude', swatch: 'bg-emerald-500' },
    { id: 'owl-indigo', label: 'Otto Indigo', swatch: 'bg-indigo-500' },
    { id: 'owl-rose', label: 'Otto Rubis', swatch: 'bg-rose-500' },
  ];

  const savePreferencesOnly = async () => {
    setLearningFocus(focus);
    setAudioSpeed(speed);
    await updateProfileInfo({ dailyGoalXp: goalXp, avatarPreset: avatar });
    setPrefsSaved(true);
    setTimeout(() => setPrefsSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
            {isOnboarding
              ? 'Bienvenue avec Otto · Configuration initiale du parcours'
              : `Espaces pédagogiques indépendants · ${bankStats.perLevelCourses} cours & 20 jeux par niveau`}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
            {isOnboarding
              ? 'Choisissez votre niveau et vos objectifs'
              : 'Choisir votre niveau d’allemand'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            Chaque palier CECR possède ses propres {bankStats.perLevelCourses} cours, ses 20 jeux ({bankStats.perLevelQuestions.toLocaleString('fr-FR')} questions strictement
            calibrées sur ce niveau) et un quiz spécialisé issu directement des leçons du palier.
          </p>
        </div>
        <button
          onClick={() => navigate('placement-test')}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 transition whitespace-nowrap shrink-0"
        >
          <Compass className="w-4 h-4" />
          Passer le test de positionnement
        </button>
      </div>

      {/* Personalization card: daily goal, learning focus, audio speed, Otto style */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: [0, -4, 4, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="w-11 h-11 rounded-xl overflow-hidden border border-amber-300 dark:border-amber-700 shrink-0"
            >
              <SafeImage
                src={GENERATED_IMAGES.mascot}
                alt="Otto la chouette"
                className="w-full h-full object-cover"
              />
            </motion.div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-amber-600" />
                Personnalisez votre apprentissage
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Rythme quotidien, priorité thématique, vitesse de prononciation et thème d’Otto.
              </p>
            </div>
          </div>

          {!isOnboarding && (
            <button
              onClick={() => void savePreferencesOnly()}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              {prefsSaved ? 'Préférences enregistrées ✓' : 'Enregistrer mes préférences'}
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-2">
              <Target className="w-3.5 h-3.5 text-amber-600" /> Objectif quotidien
            </p>
            <div className="grid grid-cols-2 gap-2">
              {goalOptions.map((g) => (
                <button
                  key={g.xp}
                  type="button"
                  onClick={() => setGoalXp(g.xp)}
                  className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition ${
                    goalXp === g.xp
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" /> Priorité principale
            </p>
            <div className="grid grid-cols-2 gap-2">
              {focusOptions.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFocus(f)}
                  className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition text-left truncate ${
                    focus === f
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-2">
              <Volume2 className="w-3.5 h-3.5 text-sky-600" /> Vitesse audio allemande
            </p>
            <div className="grid grid-cols-3 gap-2">
              {speedOptions.map((s) => (
                <button
                  key={s.val}
                  type="button"
                  onClick={() => setSpeed(s.val)}
                  className={`min-h-[38px] px-2 py-1.5 rounded-xl border text-xs font-semibold transition ${
                    Math.abs(speed - s.val) < 0.05
                      ? 'border-sky-500 bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-200'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Style d’Otto
            </p>
            <div className="grid grid-cols-2 gap-2">
              {avatarOptions.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setAvatar(a.id)}
                  className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition flex items-center gap-2 ${
                    avatar === a.id
                      ? 'border-slate-900 dark:border-amber-400 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                  }`}
                >
                  <span className={`w-3 h-3 rounded-full shrink-0 ${a.swatch}`} />
                  <span className="truncate">{a.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {levelsMeta.map((meta) => {
          const isUnlocked = unlocked.includes(meta.level);
          const isCurrent = activeLevel === meta.level;
          const prog = progressByLevel[meta.level];
          const palette = LEVEL_COLORS[meta.level];
          const levelCoursesCount =
            courses.filter((c) => c.level === meta.level).length || bankStats.perLevelCourses;

          return (
            <div
              key={meta.level}
              className={`rounded-2xl border p-5 flex flex-col justify-between transition bg-white dark:bg-slate-900 ${
                isCurrent
                  ? `${palette.border} ring-2 ${palette.ring} shadow-sm`
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${palette.badge}`}>
                    {meta.level}
                  </span>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    {isOnboarding ? (
                      <>
                        <Sparkles className={`w-3.5 h-3.5 ${palette.textAccent}`} /> Choix de départ
                      </>
                    ) : isUnlocked ? (
                      <>
                        <Unlock className="w-3.5 h-3.5 text-emerald-600" /> Débloqué
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5 text-slate-400" /> Évaluation requise
                      </>
                    )}
                  </span>
                </div>

                <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">
                  {meta.title}
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{meta.subtitle}</p>

                <div className={`mt-3 rounded-xl px-3 py-2 text-xs font-semibold flex items-center justify-between ${palette.softBg} ${palette.textAccent}`}>
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" /> {levelCoursesCount} cours
                  </span>
                  <span className="flex items-center gap-1.5 tabular-nums">
                    <Gamepad2 className="w-3.5 h-3.5" /> 20 jeux · {bankStats.perLevelQuestions.toLocaleString('fr-FR')} Q.
                  </span>
                </div>

                <p className="mt-3 text-xs text-slate-500">
                  Catégories : {meta.categories.join(' · ')}
                </p>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {meta.objectives.map((obj, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${palette.textAccent}`} />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="text-xs text-slate-500 tabular-nums">
                  {prog
                    ? `${prog.levelXp} XP · ${prog.completedLessons.length}/${levelCoursesCount} cours`
                    : `0 XP · 0/${levelCoursesCount} cours`}
                </div>
                {isOnboarding ? (
                  <button
                    disabled={savingLevel !== null}
                    onClick={async () => {
                      setSavingLevel(meta.level);
                      await completeOnboardingChoice(meta.level, {
                        dailyGoalXp: goalXp,
                        avatarPreset: avatar,
                        audioSpeed: speed,
                        learningFocus: focus,
                      });
                      setSavingLevel(null);
                    }}
                    className={`min-h-[40px] px-4 py-2 rounded-xl text-white text-xs font-semibold whitespace-nowrap shrink-0 transition ${palette.bar} hover:opacity-90`}
                  >
                    {savingLevel === meta.level ? 'Ouverture…' : `Choisir ${meta.level} & Démarrer`}
                  </button>
                ) : isUnlocked ? (
                  <button
                    onClick={() => {
                      setActiveLevel(meta.level);
                      navigate('dashboard');
                    }}
                    className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition ${
                      isCurrent
                        ? `${palette.bar} text-white`
                        : 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950'
                    }`}
                  >
                    {isCurrent ? 'Espace actif' : `Ouvrir ${meta.level}`}
                  </button>
                ) : (
                  <button
                    onClick={() => navigate('level-exam')}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    Passer examen précédent
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface PlacementQ {
  level: CefrLevel;
  prompt: string;
  options: string[];
  answer: string;
}

const PLACEMENT_QUESTIONS: PlacementQ[] = [
  {
    level: 'A1',
    prompt: '1. Complétez : « Guten Tag! Ich ___ aus Frankreich. »',
    options: ['komme', 'kommst', 'kommt', 'kommen'],
    answer: 'komme',
  },
  {
    level: 'A1',
    prompt: '2. Quel est l’article correct : « ___ Buch liegt auf dem Tisch. »',
    options: ['Das', 'Der', 'Die', 'Den'],
    answer: 'Das',
  },
  {
    level: 'A2',
    prompt: '3. Perfekt : « Gestern ___ wir nach Berlin gefahren. »',
    options: ['sind', 'haben', 'waren', 'hatten'],
    answer: 'sind',
  },
  {
    level: 'A2',
    prompt: '4. Subordonnée : « Er bleibt zu Hause, weil er heute ___ . »',
    options: ['müde ist', 'ist müde', 'müde war sein', 'seid müde'],
    answer: 'müde ist',
  },
  {
    level: 'B1',
    prompt: '5. Relatif : « Das ist die Kollegin, ___ ich gestern geholfen habe. »',
    options: ['der', 'die', 'den', 'dem'],
    answer: 'der',
  },
  {
    level: 'B1',
    prompt: '6. Passif : « Der Vertrag ___ morgen unterschrieben. »',
    options: ['wird', 'hat', 'ist', 'wurden'],
    answer: 'wird',
  },
  {
    level: 'B2',
    prompt: '7. Konjunktiv II : « Wenn ich mehr Zeit gehabt hätte, ___ ich mitgekommen. »',
    options: ['wäre', 'hätte', 'würde', 'bin'],
    answer: 'wäre',
  },
  {
    level: 'B2',
    prompt: '8. Génitif : « Aufgrund ___ schlechten Wetters fällt der Ausflug aus. »',
    options: ['des', 'dem', 'der', 'den'],
    answer: 'des',
  },
  {
    level: 'C1',
    prompt: '9. Konjunktiv I : « Die Ministerin betonte, ein Kompromiss ___ dringend nötig. »',
    options: ['sei', 'ist', 'war', 'wäre gewesen'],
    answer: 'sei',
  },
  {
    level: 'C1',
    prompt: '10. Participe étendu : « Die von allen Experten ___ Studie überzeugt. »',
    options: ['gelobte', 'lobende', 'zu loben', 'gelobt'],
    answer: 'gelobte',
  },
  {
    level: 'C2',
    prompt: '11. Nuance idiomatique : Que signifie « vorbehaltlich einer Prüfung » ?',
    options: [
      'Sous réserve d’un examen',
      'À l’exclusion de toute vérification',
      'Malgré les résultats obtenus',
      'En l’absence de preuves',
    ],
    answer: 'Sous réserve d’un examen',
  },
  {
    level: 'C2',
    prompt: '12. Konjunktiv II littéraire : « ___ uns diese Weitsicht zu Gebote, wäre vieles leichter. »',
    options: ['Stünde', 'Steht', 'Stand', 'Gestanden'],
    answer: 'Stünde',
  },
];

export const PlacementTestScreen: React.FC = () => {
  const { completePlacement, navigate } = useApp();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [finishedLevel, setFinishedLevel] = useState<{ level: CefrLevel; scorePct: number } | null>(
    null
  );

  const current = PLACEMENT_QUESTIONS[step];

  const finishTest = async (finalAnswers: Record<number, string>) => {
    let correct = 0;
    PLACEMENT_QUESTIONS.forEach((q, idx) => {
      if (finalAnswers[idx] === q.answer) correct++;
    });
    const pct = Math.round((correct / PLACEMENT_QUESTIONS.length) * 100);
    let determined: CefrLevel = 'A1';
    if (correct >= 11) determined = 'C2';
    else if (correct >= 9) determined = 'C1';
    else if (correct >= 7) determined = 'B2';
    else if (correct >= 5) determined = 'B1';
    else if (correct >= 3) determined = 'A2';

    await completePlacement(determined, pct);
    setFinishedLevel({ level: determined, scorePct: pct });
  };

  if (finishedLevel) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center mx-auto">
          <Award className="w-8 h-8" />
        </div>
        <h2 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
          Niveau recommandé : {finishedLevel.level}
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 tabular-nums">
          Vous avez obtenu {finishedLevel.scorePct}% de bonnes réponses. Tous les niveaux jusqu’à{' '}
          <strong>{finishedLevel.level}</strong> sont désormais débloqués (+50 XP).
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            onClick={() => navigate('dashboard')}
            className="min-h-[44px] px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-sm font-semibold"
          >
            Accéder à mon tableau de bord
          </button>
          <button
            onClick={() => navigate('courses')}
            className="min-h-[44px] px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold"
          >
            Explorer les cours {finishedLevel.level}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>Questionnaire de positionnement CECR</span>
        <span className="tabular-nums">
          Question {step + 1} / {PLACEMENT_QUESTIONS.length} · Palier {current.level}
        </span>
      </div>
      <div className="mt-3 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full bg-amber-500 transition-all"
          style={{ width: `${((step + 1) / PLACEMENT_QUESTIONS.length) * 100}%` }}
        />
      </div>

      <h2 className="mt-6 text-xl font-bold text-slate-900 dark:text-white">{current.prompt}</h2>

      <div className="mt-5 space-y-3">
        {current.options.map((opt) => {
          const selected = answers[step] === opt;
          return (
            <button
              key={opt}
              onClick={() => {
                const next = { ...answers, [step]: opt };
                setAnswers(next);
                if (step + 1 < PLACEMENT_QUESTIONS.length) {
                  setStep(step + 1);
                } else {
                  void finishTest(next);
                }
              }}
              className={`w-full text-left min-h-[48px] px-4 py-3 rounded-xl border text-sm font-medium transition ${
                selected
                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40'
                  : 'border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500'
              }`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
};
