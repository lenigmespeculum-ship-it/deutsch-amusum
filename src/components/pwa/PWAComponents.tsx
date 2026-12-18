import React, { useCallback, useEffect, useState } from 'react';
import {
  Download,
  Share,
  PlusSquare,
  CheckCircle2,
  WifiOff,
  RefreshCw,
  X,
  Globe,
  Copy,
  Check,
  AlertCircle,
  ExternalLink,
  ArrowLeft,
} from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';
import { type DevicePlatform, useOnlineStatus, usePWAInstall } from '../../hooks/usePWAInstall';

export const OFFICIAL_WEB_URL = 'https://deutsch-amusum.netlify.app/';
export const OFFICIAL_APK_URL = 'https://deutsch-amusum.netlify.app/deutsch-amusum.apk';
const APK_MIME_TYPE = 'application/vnd.android.package-archive';

const AndroidIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M17.6 9.48l1.84-3.18a.5.5 0 0 0-.87-.5l-1.86 3.22a11.3 11.3 0 0 0-9.42 0L5.43 5.8a.5.5 0 0 0-.87.5L6.4 9.48A10.1 10.1 0 0 0 2 17.5h20a10.1 10.1 0 0 0-4.4-8.02zM8.5 14.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm7 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2z" />
  </svg>
);

const AppleIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45z" />
  </svg>
);

function formatFileSizeFr(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} Ko`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} Mo`;
}

function getPlatformLabel(platform: DevicePlatform): string {
  switch (platform) {
    case 'android':
      return 'Android';
    case 'ios-iphone':
      return 'iPhone (iOS)';
    case 'ios-ipad':
      return 'iPad (iPadOS)';
    case 'windows':
      return 'Ordinateur Windows';
    case 'macos':
      return 'macOS';
    default:
      return 'Navigateur web compatible';
  }
}

interface ApkAvailabilityState {
  status: 'idle' | 'checking' | 'available' | 'unavailable';
  downloadUrl: string;
  isSameOrigin: boolean;
  sizeBytes: number | null;
  errorMessage: string | null;
}

function isValidApkResponse(res: Response): boolean {
  if (!res.ok) return false;
  const ct = (res.headers.get('content-type') || '').toLowerCase();
  if (ct.includes('text/html') || ct.includes('application/xhtml')) return false;
  return (
    ct.includes(APK_MIME_TYPE) ||
    ct.includes('application/octet-stream') ||
    ct.includes('application/zip') ||
    ct === ''
  );
}

const IOSGuideSteps: React.FC = () => (
  <div className="space-y-2.5">
    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
      Suivez ces 5 étapes sur votre iPhone ou iPad pour installer l’application web (PWA) sur votre écran d’accueil :
    </p>
    {[
      {
        step: '1',
        title: 'Ouvrir Deutsch Amusum dans Safari',
        desc: 'Assurez-vous que la page est ouverte dans le navigateur Safari d’Apple.',
        icon: Globe,
        tint: 'bg-sky-600',
      },
      {
        step: '2',
        title: 'Appuyer sur le bouton de partage',
        desc: 'Touchez l’icône Partager (carré avec une flèche vers le haut) dans la barre Safari.',
        icon: Share,
        tint: 'bg-blue-600',
      },
      {
        step: '3',
        title: 'Sélectionner « Sur l’écran d’accueil »',
        desc: 'Selon votre version d’iOS, touchez « Sur l’écran d’accueil » ou « Ajouter à l’écran d’accueil ».',
        icon: PlusSquare,
        tint: 'bg-amber-600',
      },
      {
        step: '4',
        title: 'Confirmer l’ajout',
        desc: 'Appuyez sur « Ajouter » en haut à droite pour créer l’icône.',
        icon: CheckCircle2,
        tint: 'bg-emerald-600',
      },
      {
        step: '5',
        title: 'Ouvrir Deutsch Amusum depuis son icône',
        desc: 'Lancez l’application directement depuis votre écran d’accueil avec accès hors-ligne.',
        icon: AppleIcon,
        tint: 'bg-slate-900 dark:bg-slate-700',
      },
    ].map((item) => {
      const Icon = item.icon;
      return (
        <div
          key={item.step}
          className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700"
        >
          <div className={`w-9 h-9 rounded-lg ${item.tint} text-white flex items-center justify-center shrink-0`}>
            <Icon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-900 dark:text-white">
              {item.step}. {item.title}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
              {item.desc}
            </p>
          </div>
        </div>
      );
    })}
  </div>
);

export const IOSInstallGuideModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-install-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto mb-4" aria-hidden="true" />
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
              iPhone & iPad · Safari PWA
            </p>
            <h3 id="ios-install-title" className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              Installer sur iPhone / iPad
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors duration-150"
            aria-label="Fermer le guide iOS"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <IOSGuideSteps />

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm hover:opacity-90 transition duration-150"
        >
          Compris
        </button>
      </div>
    </div>
  );
};

export const AppDownloadHubModal: React.FC<{
  open: boolean;
  onClose: () => void;
  devicePlatform: DevicePlatform;
  isIOS: boolean;
  isInstallable?: boolean;
  isInstalled?: boolean;
  onNativePwaInstall?: () => Promise<boolean>;
}> = ({
  open,
  onClose,
  devicePlatform,
  isIOS,
  isInstallable = false,
  isInstalled = false,
  onNativePwaInstall,
}) => {
  const [view, setView] = useState<'hub' | 'ios-guide'>('hub');
  const [apkState, setApkState] = useState<ApkAvailabilityState>({
    status: 'idle',
    downloadUrl: OFFICIAL_APK_URL,
    isSameOrigin: false,
    sizeBytes: null,
    errorMessage: null,
  });
  const [apkDownloadStarted, setApkDownloadStarted] = useState(false);
  const [apkDownloadError, setApkDownloadError] = useState<string | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedApkUrl, setCopiedApkUrl] = useState(false);
  const [nativeInstallDone, setNativeInstallDone] = useState(false);

  const checkApkAvailability = useCallback(async () => {
    if (isIOS) return;
    setApkState((prev) => ({ ...prev, status: 'checking', errorMessage: null }));

    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    const isNetlifyProdOrigin = origin === 'https://deutsch-amusum.netlify.app';

    // Prefer same-origin /deutsch-amusum.apk so <a download> works natively without cross-origin restrictions
    try {
      const localRes = await fetch('/deutsch-amusum.apk', { method: 'HEAD', cache: 'no-store' });
      if (isValidApkResponse(localRes)) {
        const len = Number(localRes.headers.get('content-length') || 0);
        setApkState({
          status: 'available',
          downloadUrl: isNetlifyProdOrigin ? OFFICIAL_APK_URL : '/deutsch-amusum.apk',
          isSameOrigin: true,
          sizeBytes: Number.isFinite(len) && len > 0 ? len : null,
          errorMessage: null,
        });
        return;
      }
    } catch {
      // Fallback to canonical Netlify APK URL below
    }

    try {
      const remoteRes = await fetch(OFFICIAL_APK_URL, { method: 'HEAD', cache: 'no-store' });
      if (isValidApkResponse(remoteRes)) {
        const len = Number(remoteRes.headers.get('content-length') || 0);
        setApkState({
          status: 'available',
          downloadUrl: OFFICIAL_APK_URL,
          isSameOrigin: isNetlifyProdOrigin,
          sizeBytes: Number.isFinite(len) && len > 0 ? len : null,
          errorMessage: null,
        });
        return;
      }
    } catch {
      // Network or CORS rejection
    }

    setApkState({
      status: 'unavailable',
      downloadUrl: OFFICIAL_APK_URL,
      isSameOrigin: isNetlifyProdOrigin,
      sizeBytes: null,
      errorMessage:
        'Impossible de vérifier le fichier APK actuellement. Vérifiez votre connexion Internet ou réessayez.',
    });
  }, [isIOS]);

  useEffect(() => {
    if (!open) return;
    setView('hub');
    setApkDownloadStarted(false);
    setApkDownloadError(null);
    setNativeInstallDone(false);
    if (!isIOS) {
      void checkApkAvailability();
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, isIOS, checkApkAvailability, onClose]);

  if (!open) return null;

  const handleCopySafariLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(OFFICIAL_WEB_URL);
        setCopiedUrl(true);
        setTimeout(() => setCopiedUrl(false), 2000);
      }
    } catch {
      // Ignore clipboard error
    }
  };

  const handleCopyApkLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(OFFICIAL_APK_URL);
        setCopiedApkUrl(true);
        setTimeout(() => setCopiedApkUrl(false), 2000);
      }
    } catch {
      // Ignore clipboard error
    }
  };

  const handleNativePwaInstall = async () => {
    if (!onNativePwaInstall) return;
    try {
      const accepted = await onNativePwaInstall();
      if (accepted) {
        setNativeInstallDone(true);
      }
    } catch {
      // Ignore cancelled native install
    }
  };

  const handleApkAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    setApkDownloadError(null);
    if (apkState.status !== 'available') {
      e.preventDefault();
      setApkDownloadError(
        apkState.errorMessage ||
          'Le téléchargement du fichier APK a échoué car le paquet n’a pas répondu correctement.'
      );
      return;
    }
    setApkDownloadStarted(true);
  };

  const sizeLabel = apkState.sizeBytes ? formatFileSizeFr(apkState.sizeBytes) : null;

  const androidCard = !isIOS ? (
    <div
      key="android"
      className={`rounded-2xl p-4 sm:p-5 border transition duration-150 ${
        devicePlatform === 'android'
          ? 'bg-emerald-50/85 dark:bg-emerald-950/25 border-emerald-400 dark:border-emerald-700'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
          <AndroidIcon className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          {devicePlatform === 'android' && (
            <p className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 mb-0.5">
              Recommandé pour votre appareil
            </p>
          )}
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Android (Fichier APK)
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 tabular-nums">
            Paquet officiel Android (.apk){sizeLabel ? ` · ${sizeLabel}` : ''}
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {apkState.status === 'checking' ? (
          <div className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-semibold">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Vérification du fichier APK…</span>
          </div>
        ) : apkState.status === 'available' ? (
          <a
            href={apkState.downloadUrl}
            download="deutsch-amusum.apk"
            type={APK_MIME_TYPE}
            onClick={handleApkAnchorClick}
            className="inline-flex items-center justify-center gap-2 w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition duration-150 whitespace-nowrap"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Télécharger pour Android</span>
            {sizeLabel && (
              <span className="text-xs font-medium opacity-90 tabular-nums">({sizeLabel})</span>
            )}
          </a>
        ) : (
          <div className="space-y-2">
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                {apkState.errorMessage ||
                  'Le fichier APK n’est pas disponible actuellement.'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => void checkApkAvailability()}
              className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition duration-150"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Réessayer la vérification APK</span>
            </button>
          </div>
        )}

        {apkDownloadError && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-xs text-red-700 dark:text-red-300 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{apkDownloadError}</span>
          </div>
        )}

        {apkDownloadStarted && (
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-950 border border-emerald-300 dark:border-emerald-800 text-xs text-slate-700 dark:text-slate-200 space-y-1.5">
            <p className="font-bold text-emerald-700 dark:text-emerald-400">
              Téléchargement lancé — Installation sur Android :
            </p>
            <ol className="list-decimal pl-4 space-y-1 text-[11px] leading-relaxed">
              <li>Si votre navigateur affiche un avertissement standard, confirmez <strong>Télécharger quand même</strong>.</li>
              <li>Ouvrez <strong>deutsch-amusum.apk</strong> dans vos notifications ou le dossier Téléchargements.</li>
              <li>Si demandé, activez <strong>Autoriser depuis cette source</strong> pour votre navigateur, puis appuyez sur <strong>Installer</strong>.</li>
            </ol>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
            {OFFICIAL_APK_URL}
          </span>
          <button
            type="button"
            onClick={handleCopyApkLink}
            className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 transition duration-150"
          >
            {copiedApkUrl ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span>{copiedApkUrl ? 'Copié' : 'Copier le lien'}</span>
          </button>
        </div>
      </div>
    </div>
  ) : null;

  const iosCard = (
    <div
      key="ios"
      className={`rounded-2xl p-4 sm:p-5 border transition duration-150 ${
        isIOS
          ? 'bg-blue-50/85 dark:bg-blue-950/25 border-blue-400 dark:border-blue-700'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-slate-900 dark:bg-slate-700 text-white flex items-center justify-center shrink-0">
          <AppleIcon className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          {isIOS && (
            <p className="text-[11px] font-semibold text-blue-700 dark:text-blue-400 mb-0.5">
              Recommandé pour votre appareil
            </p>
          )}
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            iPhone & iPad (Application Web PWA)
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            Ajout direct à l’écran d’accueil via Safari, avec mode hors-ligne intégré.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setView('ios-guide')}
        className="mt-4 inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950 font-bold text-sm transition duration-150 whitespace-nowrap"
      >
        <AppleIcon className="w-4 h-4 shrink-0" />
        <span>Installer sur iPhone / iPad</span>
      </button>
    </div>
  );

  const isDesktop =
    devicePlatform === 'windows' || devicePlatform === 'macos' || devicePlatform === 'other';

  const webCard = (
    <div
      key="web"
      className={`rounded-2xl p-4 sm:p-5 border transition duration-150 ${
        isDesktop
          ? 'bg-amber-50/85 dark:bg-amber-950/20 border-amber-400 dark:border-amber-700'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
          <Globe className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          {isDesktop && (
            <p className="text-[11px] font-semibold text-amber-700 dark:text-amber-400 mb-0.5">
              Recommandé pour votre appareil
            </p>
          )}
          <h4 className="text-base font-bold text-slate-900 dark:text-white">
            Version Web en ligne
          </h4>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            Accès immédiat depuis tout navigateur Windows, macOS ou mobile, sans installation obligatoire.
          </p>
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        <a
          href={OFFICIAL_WEB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold text-sm transition duration-150 whitespace-nowrap"
        >
          <Globe className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>Utiliser la version Web</span>
          <ExternalLink className="w-3.5 h-3.5 opacity-70 shrink-0" />
        </a>

        {!isIOS && isInstallable && !isInstalled && !nativeInstallDone && onNativePwaInstall && (
          <button
            type="button"
            onClick={() => void handleNativePwaInstall()}
            className="inline-flex items-center justify-center gap-2 w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs transition duration-150 whitespace-nowrap"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Installer directement via le navigateur (PWA)</span>
          </button>
        )}

        {(nativeInstallDone || isInstalled) && (
          <p className="flex items-center justify-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 pt-1">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>Application Web installée sur cet appareil</span>
          </p>
        )}
      </div>
    </div>
  );

  let orderedCards: React.ReactNode[];
  if (devicePlatform === 'android') {
    orderedCards = [androidCard, webCard, iosCard];
  } else if (isIOS) {
    // Strictly never propose APK on iOS
    orderedCards = [iosCard, webCard];
  } else {
    orderedCards = [webCard, androidCard, iosCard];
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/65 backdrop-blur-sm p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="download-hub-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-t-3xl sm:rounded-3xl bg-[#F8F9FA] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700 mx-auto mb-3.5" aria-hidden="true" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              Appareil détecté · {getPlatformLabel(devicePlatform)}
            </p>
            <h3 id="download-hub-title" className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
              {view === 'ios-guide'
                ? 'Installer sur iPhone / iPad (Safari)'
                : 'Télécharger Deutsch Amusum'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors duration-150"
            aria-label="Fermer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {view === 'hub' ? (
          <div className="mt-5 space-y-3.5">{orderedCards}</div>
        ) : (
          <div className="mt-4 space-y-4">
            <button
              type="button"
              onClick={() => setView('hub')}
              className="inline-flex items-center gap-1.5 min-h-[40px] text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors duration-150"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Retour aux options de téléchargement</span>
            </button>

            <IOSGuideSteps />

            <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <span className="text-xs font-mono text-slate-600 dark:text-slate-300 truncate">
                {OFFICIAL_WEB_URL}
              </span>
              <button
                type="button"
                onClick={handleCopySafariLink}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold whitespace-nowrap shrink-0 transition duration-150"
              >
                {copiedUrl ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedUrl ? 'Copié' : 'Copier pour Safari'}</span>
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-5 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition duration-150"
        >
          Fermer
        </button>
      </div>
    </div>
  );
};

export const PWAInstallButton: React.FC<{
  variant?: 'compact' | 'prominent' | 'dashboard';
  showWhenInstalled?: boolean;
}> = ({ variant = 'compact', showWhenInstalled = false }) => {
  const { isInstalled, isInstallable, isIOS, isAndroid, devicePlatform, install } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);

  if (isInstalled && !showWhenInstalled) {
    return null;
  }

  const label = isAndroid
    ? variant === 'compact'
      ? 'Android APK'
      : 'Télécharger pour Android'
    : isIOS
      ? variant === 'compact'
        ? 'Installer iOS'
        : 'Installer sur iPhone / iPad'
      : variant === 'compact'
        ? 'Télécharger'
        : 'Télécharger l’application';

  const Icon = isAndroid ? AndroidIcon : isIOS ? AppleIcon : Download;

  const buttonClass =
    variant === 'prominent'
      ? 'inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm whitespace-nowrap shrink-0 transition duration-150'
      : variant === 'dashboard'
        ? 'inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm whitespace-nowrap shrink-0 shadow-xs transition duration-150'
        : 'inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0 hover:opacity-90 transition duration-150';

  return (
    <>
      <button type="button" onClick={() => setShowModal(true)} className={buttonClass}>
        <Icon className="w-4 h-4 shrink-0" />
        <span>{label}</span>
      </button>

      <AppDownloadHubModal
        open={showModal}
        onClose={() => setShowModal(false)}
        devicePlatform={devicePlatform}
        isIOS={isIOS}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        onNativePwaInstall={install}
      />
    </>
  );
};

export const OfflineIndicator: React.FC<{ pendingSyncCount?: number }> = ({
  pendingSyncCount = 0,
}) => {
  const isOnline = useOnlineStatus();

  if (isOnline && pendingSyncCount === 0) return null;

  return (
    <div
      className={`fixed bottom-20 md:bottom-4 left-4 z-40 flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium shadow-lg ${
        !isOnline
          ? 'bg-amber-600 text-white'
          : 'bg-slate-900 dark:bg-slate-800 text-white border border-slate-700'
      }`}
    >
      {!isOnline ? (
        <>
          <WifiOff className="w-4 h-4 shrink-0" />
          <span>Mode hors connexion — Données locales actives</span>
        </>
      ) : (
        <>
          <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
          <span>Synchronisation de {pendingSyncCount} élément(s)…</span>
        </>
      )}
    </div>
  );
};

export const PWAUpdateManager: React.FC = () => {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [updateFn, setUpdateFn] = useState<(() => Promise<void>) | null>(null);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) {
      return;
    }
    if (import.meta.env.DEV) {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => Promise.all(regs.map((r) => r.unregister())))
        .catch(() => undefined);
      return;
    }
    try {
      const updateSW = registerSW({
        onNeedRefresh() {
          setNeedRefresh(true);
        },
        onOfflineReady() {
          // Offline shell ready
        },
      });
      setUpdateFn(() => updateSW);
    } catch {
      // Ignore registration error in restricted frames
    }
  }, []);

  if (!needRefresh || !updateFn) return null;

  return (
    <div className="fixed top-4 right-4 z-50 max-w-sm rounded-2xl bg-slate-900 text-white p-4 shadow-2xl border border-slate-700 flex items-center justify-between gap-4">
      <div className="text-xs">
        <p className="font-semibold">Mise à jour disponible</p>
        <p className="text-slate-300 mt-0.5">Une nouvelle version de Deutsch Amusum est prête.</p>
      </div>
      <button
        onClick={() => updateFn()}
        className="px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0"
      >
        Actualiser
      </button>
    </div>
  );
};
