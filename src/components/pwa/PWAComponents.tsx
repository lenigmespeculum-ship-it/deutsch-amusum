import React, { useEffect, useState } from 'react';
import { Download, Share, PlusSquare, CheckCircle2, WifiOff, RefreshCw, X, Smartphone } from 'lucide-react';
import { registerSW } from 'virtual:pwa-register';
import { useOnlineStatus, usePWAInstall } from '../../hooks/usePWAInstall';

export const IOSInstallGuideModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-install-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
              Installation iPhone & iPad (Safari)
            </p>
            <h3 id="ios-install-title" className="text-xl font-bold text-slate-900 dark:text-white mt-1">
              Installer Deutsch Amusum
            </h3>
          </div>
          <button
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Fermer le guide iOS"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Sur iOS, l’ajout à l’écran d’accueil s’effectue manuellement depuis Safari en trois étapes rapides :
        </p>

        <div className="mt-5 space-y-3">
          {/* Step 1 Illustration */}
          <div className="flex items-center gap-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Share className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                1. Appuyer sur Partager
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Touchez l’icône Partager (carré avec flèche vers le haut) dans la barre de Safari.
              </p>
            </div>
          </div>

          {/* Step 2 Illustration */}
          <div className="flex items-center gap-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="w-12 h-12 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
              <PlusSquare className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                2. Choisir « Sur l’écran d’accueil »
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Faites défiler le menu vers le bas puis touchez « Sur l’écran d’accueil ».
              </p>
            </div>
          </div>

          {/* Step 3 Illustration */}
          <div className="flex items-center gap-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
            <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                3. Confirmer l’ajout
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Touchez « Ajouter » en haut à droite. L’app s’ouvrira ensuite en plein écran autonome.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="mt-5 w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm hover:opacity-90 transition"
        >
          Compris
        </button>
      </div>
    </div>
  );
};

export const AndroidFallbackModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Installer depuis Google Chrome
          </h3>
          <button
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <ol className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-300 list-decimal pl-5">
          <li>Ouvrez le menu ⋮ en haut à droite de Chrome.</li>
          <li>Sélectionnez <strong>Installer l’application</strong> ou <strong>Ajouter à l’écran d’accueil</strong>.</li>
          <li>Confirmez pour placer l’icône Deutsch Amusum sur votre téléphone.</li>
        </ol>
        <button
          onClick={onClose}
          className="mt-5 w-full min-h-[44px] rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm"
        >
          Fermer
        </button>
      </div>
    </div>
  );
};

export const PWAInstallButton: React.FC<{ variant?: 'compact' | 'prominent' }> = ({
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showAndroidFallback, setShowAndroidFallback] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else if (isIOS) {
      setShowIOSGuide(true);
    } else {
      setShowAndroidFallback(true);
    }
  };

  return (
    <>
      <button
        onClick={handleClick}
        className={
          variant === 'prominent'
            ? 'inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm whitespace-nowrap shrink-0 transition'
            : 'inline-flex items-center justify-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-xs whitespace-nowrap shrink-0 hover:opacity-90 transition'
        }
      >
        {isIOS ? <Smartphone className="w-4 h-4" /> : <Download className="w-4 h-4" />}
        <span>{isIOS ? 'Installer sur iPhone' : 'Installer Deutsch Amusum'}</span>
      </button>

      <IOSInstallGuideModal open={showIOSGuide} onClose={() => setShowIOSGuide(false)} />
      <AndroidFallbackModal open={showAndroidFallback} onClose={() => setShowAndroidFallback(false)} />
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
