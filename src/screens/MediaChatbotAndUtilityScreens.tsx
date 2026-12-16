import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Bot,
  Check,
  CheckCircle2,
  Download,
  Gamepad2,
  Heart,
  Headphones,
  Loader2,
  Mic,
  Music,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Send,
  Server,
  Shield,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Users,
  Volume2,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { useApp } from '../context/AppContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { GAMES_CATALOG, LEVEL_COLORS } from '../lib/gamesMeta';
import {
  dataUrlToBlob,
  formatBytesFr,
  getCachedAudioTrack,
  listLocalAudioAssets,
  removeOfflinePack,
  saveAudioBlobToTrackCache,
  saveLocalAudioAsset,
  saveOfflinePack,
  type OfflineLevelPack,
} from '../lib/offlineDb';
import { fetchStudioGermanAudio, playSoundEffect, speakGerman, stopGermanSpeech } from '../lib/speech';
import { GENERATED_IMAGES, SafeImage } from '../components/common/VisualAssets';
import {
  CEFR_LEVELS,
  type AudioTrack,
  type CefrLevel,
  type ChatMessageRecord,
  type GameId,
  type NotificationRecord,
  type UserProfile,
} from '../types/learning';

const CustomAudioUploadCard: React.FC<{
  defaultKind: AudioTrack['kind'];
  onUploaded: () => Promise<void>;
}> = ({ defaultKind, onUploaded }) => {
  const { activeLevel, firebaseUser, refreshCustomMedia } = useApp();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [transcriptDe, setTranscriptDe] = useState('');
  const [translationFr, setTranslationFr] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('');

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser?.emailVerified || !title.trim()) return;
    setSaving(true);
    setStatus('');
    try {
      const assetId = `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      let audioUrl = '';
      if (file) {
        await saveLocalAudioAsset({
          id: assetId,
          title: title.trim(),
          level: activeLevel,
          kind: defaultKind,
          transcriptDe: transcriptDe.trim() || title.trim(),
          translationFr: translationFr.trim() || 'Piste audio importée',
          mimeType: file.type || 'audio/mpeg',
          blob: file,
          createdAt: new Date().toISOString(),
        });
        audioUrl = `local://${assetId}`;
      }

      await setDoc(doc(db, 'customAudio', assetId), {
        uid: firebaseUser.uid,
        level: activeLevel,
        kind: defaultKind,
        title: title.trim().slice(0, 160),
        artistOrHost: (artist.trim() || 'Import personnel').slice(0, 120),
        durationLabel: 'Perso',
        transcriptDe: (transcriptDe.trim() || title.trim()).slice(0, 5000),
        translationFr: (translationFr.trim() || 'Audio personnel importé').slice(0, 5000),
        audioUrl,
        createdAt: serverTimestamp(),
      });

      await refreshCustomMedia();
      await onUploaded();
      setTitle('');
      setArtist('');
      setTranscriptDe('');
      setTranslationFr('');
      setFile(null);
      setOpen(false);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Erreur lors de l’import.');
    } finally {
      setSaving(false);
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
      >
        <Upload className="w-4 h-4" />
        Importer un audio / podcast
      </button>
    );
  }

  return (
    <form
      onSubmit={handleUpload}
      className="rounded-2xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-800 p-5 space-y-3"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold">Ajouter une piste audio ({activeLevel})</h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs text-slate-500 hover:underline"
        >
          Annuler
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Titre de la piste"
          className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
        />
        <input
          type="text"
          value={artist}
          onChange={(e) => setArtist(e.target.value)}
          placeholder="Animateur ou artiste"
          className="min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
        />
      </div>
      <textarea
        rows={2}
        value={transcriptDe}
        onChange={(e) => setTranscriptDe(e.target.value)}
        placeholder="Texte ou paroles en allemand (utilisé aussi pour la dictée audio)"
        className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
      />
      <textarea
        rows={2}
        value={translationFr}
        onChange={(e) => setTranslationFr(e.target.value)}
        placeholder="Traduction ou résumé en français"
        className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2 cursor-pointer">
          <input
            type="file"
            accept="audio/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="text-xs"
          />
        </label>
        <button
          type="submit"
          disabled={saving}
          className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
        >
          {saving ? 'Enregistrement…' : 'Enregistrer la piste'}
        </button>
      </div>
      {status && <p className="text-xs text-red-600">{status}</p>}
    </form>
  );
};

export const PodcastsLibraryScreen: React.FC = () => {
  const {
    mediaTracks,
    activeLevel,
    setSelectedTrack,
    navigate,
    refreshCustomMedia,
    cachedAudioMap,
    cachingTrackIds,
    downloadTrackOffline,
    removeTrackOffline,
    downloadLevelAudioOffline,
  } = useApp();
  const [kindFilter, setKindFilter] = useState<
    'all' | 'podcast' | 'conversation' | 'story' | 'listening' | 'cached'
  >('all');
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkMsg, setBulkMsg] = useState('');

  const levelPodcastTracks = useMemo(
    () => mediaTracks.filter((m) => m.level === activeLevel && m.kind !== 'song'),
    [mediaTracks, activeLevel]
  );

  const cachedForLevel = useMemo(
    () => levelPodcastTracks.filter((t) => Boolean(cachedAudioMap[t.id])),
    [levelPodcastTracks, cachedAudioMap]
  );

  const cachedBytes = useMemo(
    () =>
      cachedForLevel.reduce((sum, t) => sum + (cachedAudioMap[t.id]?.byteSize || 0), 0),
    [cachedForLevel, cachedAudioMap]
  );

  const items = useMemo(() => {
    return levelPodcastTracks.filter((m) => {
      if (kindFilter === 'cached') return Boolean(cachedAudioMap[m.id]);
      if (kindFilter !== 'all' && m.kind !== kindFilter) return false;
      return true;
    });
  }, [levelPodcastTracks, kindFilter, cachedAudioMap]);

  const palette = LEVEL_COLORS[activeLevel];

  const handleBulkCache = async () => {
    setBulkBusy(true);
    setBulkMsg('');
    try {
      const res = await downloadLevelAudioOffline(activeLevel, 'podcasts', true);
      setBulkMsg(
        `${res.total} piste(s) audio (${res.binaryCount} fichier(s) MP3/Studio + transcriptions) enregistrées hors-ligne · ${formatBytesFr(res.totalBytes)}.`
      );
    } catch {
      setBulkMsg('Certaines pistes n’ont pas pu être mises en cache.');
    } finally {
      setBulkBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div
        className={`rounded-3xl bg-white dark:bg-slate-900 border ${palette.border} p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs`}
      >
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className={`px-2 py-0.5 rounded font-bold ${palette.badge}`}>{activeLevel}</span>
            <span className="tabular-nums">
              {levelPodcastTracks.length} piste(s) · {cachedForLevel.length} en cache hors-ligne
              {cachedBytes > 0 ? ` (${formatBytesFr(cachedBytes)})` : ''}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            Podcasts, Histoires & Conversations — {activeLevel}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Téléchargez les épisodes MP3 et transcriptions pour une écoute 100 % hors-ligne.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={bulkBusy || levelPodcastTracks.length === 0}
            onClick={() => void handleBulkCache()}
            className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl text-white text-xs font-semibold transition hover:opacity-90 disabled:opacity-50 ${palette.bar}`}
          >
            {bulkBusy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {bulkBusy
              ? 'Mise en cache…'
              : `Tout télécharger hors-ligne (${activeLevel})`}
          </button>
          <CustomAudioUploadCard defaultKind="podcast" onUploaded={refreshCustomMedia} />
        </div>
      </div>

      {bulkMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-800 dark:text-emerald-200">
          {bulkMsg}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'all', label: 'Tout l’audio' },
          { id: 'podcast', label: 'Podcasts' },
          { id: 'conversation', label: 'Conversations' },
          { id: 'story', label: 'Histoires' },
          { id: 'listening', label: 'Écoute ciblée' },
          { id: 'cached', label: `Hors-ligne (${cachedForLevel.length})` },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setKindFilter(f.id as typeof kindFilter)}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
              kindFilter === f.id
                ? `${palette.bar} text-white border-transparent`
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
          Aucune piste dans cette catégorie pour le niveau {activeLevel}.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((track) => {
            const cached = cachedAudioMap[track.id];
            const isCaching = Boolean(cachingTrackIds[track.id]);
            const sourceLabel = track.audioUrl?.startsWith('/assets/')
              ? 'Audio MP3'
              : track.audioUrl?.startsWith('local://')
              ? 'Fichier perso'
              : 'Synthèse vocale';

            return (
              <div
                key={track.id}
                className={`rounded-2xl bg-white dark:bg-slate-900 border p-5 flex gap-4 items-center transition ${
                  cached
                    ? 'border-emerald-300 dark:border-emerald-800/80'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                  <SafeImage
                    src={GENERATED_IMAGES.podcastCover}
                    alt={track.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {track.kind} · {track.durationLabel} · {sourceLabel}
                    {cached && (
                      <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        {' '}
                        · En cache ({formatBytesFr(cached.byteSize)})
                      </span>
                    )}
                  </p>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white truncate mt-0.5">
                    {track.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {track.artistOrHost}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedTrack(track);
                        navigate('audio-player');
                      }}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Écouter
                    </button>
                    {cached ? (
                      <button
                        type="button"
                        disabled={isCaching}
                        onClick={() => void removeTrackOffline(track)}
                        className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 text-xs font-semibold"
                        title="Retirer du cache hors-ligne"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Hors-ligne
                        <Trash2 className="w-3 h-3 opacity-70 ml-0.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={isCaching}
                        onClick={() => void downloadTrackOffline(track, true)}
                        className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-500 text-xs font-semibold disabled:opacity-50"
                      >
                        {isCaching ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                        {isCaching ? 'Cache…' : 'Télécharger'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const SongsLibraryScreen: React.FC = () => {
  const {
    mediaTracks,
    activeLevel,
    setSelectedTrack,
    navigate,
    refreshCustomMedia,
    cachedAudioMap,
    cachingTrackIds,
    downloadTrackOffline,
    removeTrackOffline,
    downloadLevelAudioOffline,
  } = useApp();
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkMsg, setBulkMsg] = useState('');

  const songs = useMemo(
    () => mediaTracks.filter((m) => m.level === activeLevel && m.kind === 'song'),
    [mediaTracks, activeLevel]
  );

  const cachedSongs = useMemo(
    () => songs.filter((s) => Boolean(cachedAudioMap[s.id])),
    [songs, cachedAudioMap]
  );

  const cachedBytes = useMemo(
    () => cachedSongs.reduce((sum, s) => sum + (cachedAudioMap[s.id]?.byteSize || 0), 0),
    [cachedSongs, cachedAudioMap]
  );

  const palette = LEVEL_COLORS[activeLevel];

  const handleBulkCacheSongs = async () => {
    setBulkBusy(true);
    setBulkMsg('');
    try {
      const res = await downloadLevelAudioOffline(activeLevel, 'songs', true);
      setBulkMsg(
        `${res.total} chanson(s) (${res.binaryCount} audio(s) Studio + paroles & quiz) enregistrées hors-ligne · ${formatBytesFr(res.totalBytes)}.`
      );
    } catch {
      setBulkMsg('Impossible de mettre toutes les chansons en cache.');
    } finally {
      setBulkBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div
        className={`rounded-3xl bg-white dark:bg-slate-900 border ${palette.border} p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs`}
      >
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
            <span className={`px-2 py-0.5 rounded font-bold ${palette.badge}`}>{activeLevel}</span>
            <span className="tabular-nums">
              {songs.length} chanson(s) · {cachedSongs.length} en cache hors-ligne
              {cachedBytes > 0 ? ` (${formatBytesFr(cachedBytes)})` : ''}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            Chansons en allemand — Niveau {activeLevel}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Téléchargez les chansons, paroles bilingues et voix Studio IA pour chanter sans connexion.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={bulkBusy || songs.length === 0}
            onClick={() => void handleBulkCacheSongs()}
            className={`inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl text-white text-xs font-semibold transition hover:opacity-90 disabled:opacity-50 ${palette.bar}`}
          >
            {bulkBusy ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            {bulkBusy
              ? 'Mise en cache…'
              : `Télécharger les chansons (${activeLevel})`}
          </button>
          <CustomAudioUploadCard defaultKind="song" onUploaded={refreshCustomMedia} />
        </div>
      </div>

      {bulkMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-800 dark:text-emerald-200">
          {bulkMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {songs.map((track) => {
          const cached = cachedAudioMap[track.id];
          const isCaching = Boolean(cachingTrackIds[track.id]);
          return (
            <div
              key={track.id}
              className={`rounded-2xl bg-white dark:bg-slate-900 border p-5 flex gap-4 items-center transition ${
                cached
                  ? 'border-emerald-300 dark:border-emerald-800/80'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                <SafeImage
                  src={GENERATED_IMAGES.songCover}
                  alt={track.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-amber-700 dark:text-amber-400 font-semibold truncate">
                  Chanson {track.level} · {track.durationLabel}
                  {cached && (
                    <span className="text-emerald-700 dark:text-emerald-400">
                      {' '}
                      · Hors-ligne ({formatBytesFr(cached.byteSize)})
                    </span>
                  )}
                </p>
                <h2 className="text-base font-bold text-slate-900 dark:text-white truncate mt-0.5">
                  {track.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {track.artistOrHost}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => {
                      setSelectedTrack(track);
                      navigate('audio-player');
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
                  >
                    <Music className="w-3.5 h-3.5" />
                    Écouter & paroles
                  </button>
                  {cached ? (
                    <button
                      type="button"
                      disabled={isCaching}
                      onClick={() => void removeTrackOffline(track)}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 text-xs font-semibold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      En cache
                      <Trash2 className="w-3 h-3 opacity-70 ml-0.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={isCaching}
                      onClick={() => void downloadTrackOffline(track, true)}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-amber-500 text-xs font-semibold disabled:opacity-50"
                    >
                      {isCaching ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Download className="w-3.5 h-3.5" />
                      )}
                      {isCaching ? 'Cache…' : 'Télécharger'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const AudioPlayerScreen: React.FC = () => {
  const {
    selectedTrack,
    mediaTracks,
    activeLevel,
    audioSpeed,
    setAudioSpeed,
    toggleFavorite,
    favorites,
    markExerciseCompleted,
    navigate,
    cachedAudioMap,
    cachingTrackIds,
    downloadTrackOffline,
    removeTrackOffline,
    refreshCachedAudio,
  } = useApp();

  const track =
    selectedTrack ||
    mediaTracks.find((m) => m.level === activeLevel) ||
    mediaTracks[0] ||
    null;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);
  const [audioSourceNote, setAudioSourceNote] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [studioLoading, setStudioLoading] = useState(false);
  const [showTranslation, setShowTranslation] = useState(true);
  const [quizChoice, setQuizChoice] = useState('');
  const [quizChecked, setQuizChecked] = useState(false);

  const cachedRecord = track ? cachedAudioMap[track.id] : undefined;
  const isTrackCaching = track ? Boolean(cachingTrackIds[track.id]) : false;

  useEffect(() => {
    let revokeUrl: string | null = null;
    let cancelled = false;
    const resolve = async () => {
      setResolvedUrl(null);
      setAudioSourceNote('');
      setIsPlaying(false);
      stopGermanSpeech();
      if (!track) return;

      // 1. Custom local user upload in IndexedDB
      if (track.audioUrl?.startsWith('local://')) {
        const assetId = track.audioUrl.replace('local://', '');
        const assets = await listLocalAudioAssets();
        const found = assets.find((a) => a.id === assetId);
        if (found && !cancelled) {
          const url = URL.createObjectURL(found.blob);
          revokeUrl = url;
          setResolvedUrl(url);
          setAudioSourceNote('Audio personnel hors-ligne');
          return;
        }
      }

      // 2. Cached MP3 or Studio TTS audio blob in IndexedDB (works 100% offline!)
      const cached = await getCachedAudioTrack(track.id);
      if (cached?.audioBlob && !cancelled) {
        const url = URL.createObjectURL(cached.audioBlob);
        revokeUrl = url;
        setResolvedUrl(url);
        setAudioSourceNote(
          cached.audioSourceType === 'mp3'
            ? `MP3 en cache hors-ligne · ${formatBytesFr(cached.byteSize)}`
            : `Voix Studio IA en cache · ${formatBytesFr(cached.byteSize)}`
        );
        return;
      }

      // 3. Bundled / remote URL if available online or via SW CacheFirst
      if (track.audioUrl && !cancelled) {
        setResolvedUrl(track.audioUrl);
        setAudioSourceNote('Streaming MP3');
      }
    };
    void resolve();
    return () => {
      cancelled = true;
      stopGermanSpeech();
      if (revokeUrl) URL.revokeObjectURL(revokeUrl);
    };
  }, [track, cachedRecord?.cachedAt]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = audioSpeed;
    }
  }, [audioSpeed]);

  if (!track) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center">
        <p className="text-sm text-slate-500">Aucune piste sélectionnée.</p>
      </div>
    );
  }

  const isFav = favorites.some(
    (f) => f.itemId === track.id && (f.itemType === 'podcast' || f.itemType === 'song')
  );

  const handlePlayToggle = () => {
    if (resolvedUrl && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.playbackRate = audioSpeed;
        void audioRef.current.play();
        setIsPlaying(true);
      }
      return;
    }

    if (isPlaying) {
      stopGermanSpeech();
      setIsPlaying(false);
    } else {
      speakGerman(track.transcriptDe, audioSpeed);
      setIsPlaying(true);
    }
  };

  const handleStudioAudio = async () => {
    setStudioLoading(true);
    const dataUrl = await fetchStudioGermanAudio(track.transcriptDe.slice(0, 1450));
    setStudioLoading(false);
    if (dataUrl) {
      const blob = dataUrlToBlob(dataUrl);
      if (blob) {
        await saveAudioBlobToTrackCache(track, blob, 'studio-tts');
        await refreshCachedAudio();
      } else {
        setResolvedUrl(dataUrl);
      }
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.playbackRate = audioSpeed;
          void audioRef.current.play();
          setIsPlaying(true);
        }
      }, 80);
    } else {
      speakGerman(track.transcriptDe, audioSpeed);
      setIsPlaying(true);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={() => navigate(track.kind === 'song' ? 'songs' : 'podcasts')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour à la bibliothèque
        </button>
        <div className="flex items-center gap-2">
          {cachedRecord ? (
            <button
              type="button"
              disabled={isTrackCaching}
              onClick={() => void removeTrackOffline(track)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl border border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 text-xs font-semibold"
              title="Retirer cette piste du cache hors-ligne"
            >
              <CheckCircle2 className="w-4 h-4" />
              Hors-ligne ({formatBytesFr(cachedRecord.byteSize)})
              <Trash2 className="w-3.5 h-3.5 opacity-70" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isTrackCaching}
              onClick={() => void downloadTrackOffline(track, true)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold disabled:opacity-50"
            >
              {isTrackCaching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {isTrackCaching ? 'Téléchargement…' : 'Télécharger hors-ligne'}
            </button>
          )}
          <button
            onClick={() =>
              void toggleFavorite({
                itemType: track.kind === 'song' ? 'song' : 'podcast',
                itemId: track.id,
                level: track.level,
                title: track.title,
                subtitle: track.artistOrHost,
              })
            }
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
          >
            <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
            {isFav ? 'En favori' : 'Favori'}
          </button>
        </div>
      </div>

      <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row gap-6 items-center">
          <div className="w-28 h-28 rounded-2xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
            <SafeImage
              src={track.kind === 'song' ? GENERATED_IMAGES.songCover : GENERATED_IMAGES.podcastCover}
              alt={track.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              {track.kind} · Niveau {track.level} · {track.durationLabel}
              {audioSourceNote && (
                <span className="text-emerald-700 dark:text-emerald-400"> · {audioSourceNote}</span>
              )}
            </p>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{track.title}</h1>
            <p className="text-sm text-slate-500">{track.artistOrHost}</p>

            <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-3">
              <button
                onClick={handlePlayToggle}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isPlaying ? 'Pause' : 'Lecture'}
              </button>
              <button
                onClick={() => {
                  stopGermanSpeech();
                  if (audioRef.current) {
                    audioRef.current.pause();
                    audioRef.current.currentTime = 0;
                  }
                  setIsPlaying(false);
                }}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                <Square className="w-3.5 h-3.5" />
                Stop
              </button>
              <button
                onClick={() => void handleStudioAudio()}
                disabled={studioLoading}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-xl border border-amber-300 dark:border-amber-700 text-xs font-semibold text-amber-700 dark:text-amber-300"
              >
                <Sparkles className="w-4 h-4" />
                {studioLoading ? 'Génération audio…' : 'Voix Studio IA'}
              </button>
            </div>
          </div>
        </div>

        {resolvedUrl && (
          <audio
            ref={audioRef}
            src={resolvedUrl}
            controls
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
            className="w-full"
          />
        )}

        <div className="flex items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-xs font-medium text-slate-500">Vitesse de lecture</span>
          <div className="flex items-center gap-3 flex-1 max-w-xs">
            <input
              type="range"
              min={0.6}
              max={1.4}
              step={0.05}
              value={audioSpeed}
              onChange={(e) => setAudioSpeed(Number(e.target.value))}
              className="w-full accent-amber-600"
            />
            <span className="text-xs font-mono font-bold tabular-nums w-12 text-right">
              {audioSpeed.toFixed(2)}x
            </span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Transcription allemande</h2>
            <button
              onClick={() => setShowTranslation((v) => !v)}
              className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline"
            >
              {showTranslation ? 'Masquer traduction FR' : 'Afficher traduction FR'}
            </button>
          </div>
          <p className="text-sm text-slate-900 dark:text-white leading-relaxed whitespace-pre-line">
            {track.transcriptDe}
          </p>
          {showTranslation && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-500 mb-1">Traduction française</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {track.translationFr}
              </p>
            </div>
          )}
        </section>

        <div className="space-y-4">
          {track.vocabulary.length > 0 && (
            <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <h2 className="text-base font-bold">Vocabulaire clé</h2>
              <div className="space-y-2">
                {track.vocabulary.map((v, i) => (
                  <button
                    key={i}
                    onClick={() => speakGerman(v.de, audioSpeed)}
                    className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 flex items-center justify-between text-xs hover:border-amber-500 border border-transparent"
                  >
                    <span className="font-bold">{v.de}</span>
                    <span className="text-slate-600 dark:text-slate-300">{v.fr}</span>
                  </button>
                ))}
              </div>
            </section>
          )}

          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
            <h2 className="text-base font-bold">Compréhension</h2>
            <p className="text-xs font-medium">{track.comprehensionQuestion.prompt}</p>
            <div className="space-y-2">
              {track.comprehensionQuestion.options.map((opt) => (
                <button
                  key={opt}
                  disabled={quizChecked}
                  onClick={() => setQuizChoice(opt)}
                  className={`w-full min-h-[40px] px-3 py-2 rounded-xl border text-left text-xs font-medium ${
                    quizChecked && opt === track.comprehensionQuestion.answer
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40'
                      : quizChoice === opt
                      ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {quizChecked ? (
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {track.comprehensionQuestion.explanation}
              </p>
            ) : (
              <button
                disabled={!quizChoice}
                onClick={() => {
                  setQuizChecked(true);
                  if (quizChoice === track.comprehensionQuestion.answer) {
                    playSoundEffect('correct');
                    void markExerciseCompleted(`media-${track.id}`, track.level, 20);
                  } else {
                    playSoundEffect('wrong');
                  }
                }}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold disabled:opacity-50"
              >
                Vérifier (+20 XP)
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

const FRIENDLY_AI_BUSY_MESSAGE =
  'Notre tuteur IA rencontre actuellement une forte demande. Nous faisons le nécessaire pour rétablir le service. Merci de patienter quelques instants.';

type FailedAiAttempt =
  | {
      type: 'chat';
      text: string;
      mode: ChatMessageRecord['mode'];
      level: CefrLevel;
      historySnapshot: { role: 'user' | 'assistant'; content: string }[];
    }
  | {
      type: 'pronunciation';
      audioBase64: string;
      mimeType: string;
      expectedGerman: string;
      level: CefrLevel;
    };

function toUserFriendlyAiError(status: number | undefined, serverError?: string): string {
  const raw = (serverError || '').trim();
  if (
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    /503|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|timeout|indisponible/i.test(raw)
  ) {
    return FRIENDLY_AI_BUSY_MESSAGE;
  }
  if (raw && !/error|exception|stack|json|code\s*:/i.test(raw)) {
    return raw;
  }
  return FRIENDLY_AI_BUSY_MESSAGE;
}

export const ChatbotScreen: React.FC = () => {
  const { activeLevel, chatMessages, saveChatTurn, audioSpeed } = useApp();
  const [mode, setMode] = useState<ChatMessageRecord['mode']>('chat');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [failedAttempt, setFailedAttempt] = useState<FailedAiAttempt | null>(null);

  // Live microphone pronunciation evaluation
  const [recording, setRecording] = useState(false);
  const [expectedPhrase, setExpectedPhrase] = useState('Guten Morgen! Ich lerne jeden Tag Deutsch.');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const threadEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [chatMessages.length, sending, errorMsg]);

  const executeChatRequest = async (
    text: string,
    targetMode: ChatMessageRecord['mode'],
    targetLevel: CefrLevel,
    historySnapshot: { role: 'user' | 'assistant'; content: string }[]
  ) => {
    setErrorMsg('');
    setFailedAttempt(null);
    setSending(true);

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 45_000);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          level: targetLevel,
          mode: targetMode,
          history: historySnapshot,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setErrorMsg(toUserFriendlyAiError(res.status, data.error));
        setFailedAttempt({
          type: 'chat',
          text,
          mode: targetMode,
          level: targetLevel,
          historySnapshot,
        });
      } else {
        await saveChatTurn('assistant', data.reply, targetMode, targetLevel);
      }
    } catch {
      setErrorMsg(FRIENDLY_AI_BUSY_MESSAGE);
      setFailedAttempt({
        type: 'chat',
        text,
        mode: targetMode,
        level: targetLevel,
        historySnapshot,
      });
    } finally {
      window.clearTimeout(timer);
      setSending(false);
    }
  };

  const executePronunciationRequest = async (
    audioBase64: string,
    mimeType: string,
    expectedGerman: string,
    targetLevel: CefrLevel
  ) => {
    setErrorMsg('');
    setFailedAttempt(null);
    setSending(true);

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 45_000);

    try {
      const res = await fetch('/api/ai/pronunciation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          audioBase64,
          mimeType,
          expectedGerman,
          level: targetLevel,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        heardText?: string;
        feedback?: string;
        error?: string;
      };
      if (!res.ok || !data.feedback) {
        setErrorMsg(toUserFriendlyAiError(res.status, data.error));
        setFailedAttempt({
          type: 'pronunciation',
          audioBase64,
          mimeType,
          expectedGerman,
          level: targetLevel,
        });
      } else {
        await saveChatTurn(
          'assistant',
          `Entendu : « ${data.heardText || '(inaudible)'} »\n\n${data.feedback}`,
          'pronunciation',
          targetLevel
        );
      }
    } catch {
      setErrorMsg(FRIENDLY_AI_BUSY_MESSAGE);
      setFailedAttempt({
        type: 'pronunciation',
        audioBase64,
        mimeType,
        expectedGerman,
        level: targetLevel,
      });
    } finally {
      window.clearTimeout(timer);
      setSending(false);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || sending) return;
    const text = input.trim();
    const historySnapshot = chatMessages.slice(-8).map((m) => ({ role: m.role, content: m.content }));
    setInput('');
    await saveChatTurn('user', text, mode, activeLevel);
    await executeChatRequest(text, mode, activeLevel, historySnapshot);
  };

  const handleRetryFailed = async () => {
    if (!failedAttempt || sending) return;
    if (failedAttempt.type === 'chat') {
      await executeChatRequest(
        failedAttempt.text,
        failedAttempt.mode,
        failedAttempt.level,
        failedAttempt.historySnapshot
      );
    } else {
      await executePronunciationRequest(
        failedAttempt.audioBase64,
        failedAttempt.mimeType,
        failedAttempt.expectedGerman,
        failedAttempt.level
      );
    }
  };

  const toggleRecording = async () => {
    setErrorMsg('');
    setFailedAttempt(null);
    if (recording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Votre navigateur ne supporte pas l’enregistrement microphone.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = async () => {
          const base64 = String(reader.result || '').split(',')[1] || '';
          await saveChatTurn('user', `[Prononciation orale] « ${expectedPhrase} »`, 'pronunciation', activeLevel);
          await executePronunciationRequest(
            base64,
            blob.type || 'audio/webm',
            expectedPhrase,
            activeLevel
          );
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      setErrorMsg('Autorisation microphone refusée.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0">
            <SafeImage src={GENERATED_IMAGES.mascot} alt="Otto Tuteur IA" className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Otto — Chatbot pédagogique ({activeLevel})
            </h1>
            <p className="text-xs text-slate-500">
              Adapté à votre niveau {activeLevel} · Grammaire, correction, traduction, conversation et oral.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'chat', label: 'Conversation' },
          { id: 'grammar', label: 'Grammaire & déclinaisons' },
          { id: 'correction', label: 'Corriger ma phrase' },
          { id: 'translation', label: 'Traduction FR ↔ DE' },
          { id: 'pronunciation', label: 'Coach prononciation' },
        ].map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id as ChatMessageRecord['mode'])}
            className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border ${
              mode === m.id
                ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950 border-transparent'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Optional Pronunciation Recording Bar */}
      {mode === 'pronunciation' && (
        <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 p-4 space-y-3">
          <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
            Testez votre prononciation allemande au microphone :
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={expectedPhrase}
              onChange={(e) => setExpectedPhrase(e.target.value)}
              className="flex-1 min-h-[42px] px-3.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-white dark:bg-slate-950 text-xs"
            />
            <button
              type="button"
              onClick={() => speakGerman(expectedPhrase, audioSpeed)}
              className="min-h-[42px] px-3.5 rounded-xl border border-amber-300 dark:border-amber-800 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Volume2 className="w-4 h-4" />
              Modèle
            </button>
            <button
              type="button"
              disabled={sending && !recording}
              onClick={() => void toggleRecording()}
              className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 ${
                recording ? 'bg-red-600 text-white' : 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950'
              }`}
            >
              <Mic className="w-4 h-4" />
              {recording ? 'Arrêter & analyser' : 'Parler au micro'}
            </button>
          </div>
        </div>
      )}

      {/* Message History */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 h-[420px] overflow-y-auto space-y-4">
        {chatMessages.length === 0 && !sending ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-sm text-slate-500 px-6">
            <Bot className="w-8 h-8 text-amber-600 mb-2" />
            <p className="font-semibold text-slate-900 dark:text-white">
              Hallo ! Je suis Otto, votre professeur d’allemand ({activeLevel}).
            </p>
            <p className="text-xs mt-1 max-w-md">
              Demandez-moi d’expliquer le Dativ, de corriger une phrase, de proposer un exercice ou de dialoguer en allemand.
            </p>
          </div>
        ) : (
          <>
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 text-[11px] opacity-70 mb-1">
                    <span>
                      {msg.role === 'user' ? 'Vous' : 'Otto'} · {msg.level}
                    </span>
                    {msg.role === 'assistant' && (
                      <button
                        onClick={() => speakGerman(msg.content.slice(0, 300), audioSpeed)}
                        aria-label="Lire la réponse"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  {msg.content}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start" role="status" aria-live="polite">
                <div className="max-w-[85%] rounded-2xl px-4 py-3 text-sm bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 inline-flex items-center gap-2.5">
                  <Loader2 className="w-4 h-4 animate-spin text-amber-600 shrink-0" />
                  <span>Otto réfléchit et prépare votre réponse…</span>
                </div>
              </div>
            )}
          </>
        )}
        <div ref={threadEndRef} />
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs text-amber-950 dark:text-amber-100">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed font-medium">{errorMsg}</p>
          </div>
          {failedAttempt && (
            <button
              type="button"
              disabled={sending}
              onClick={() => void handleRetryFailed()}
              className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold shrink-0 disabled:opacity-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Réessayer
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          value={input}
          disabled={sending}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Écrivez votre question ou phrase en mode ${mode} (${activeLevel})…`}
          className="flex-1 min-h-[46px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="min-h-[46px] px-5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-50"
        >
          {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          {sending ? 'Envoi…' : 'Envoyer'}
        </button>
      </form>
    </div>
  );
};

export const ErrorReviewScreen: React.FC = () => {
  const { errors, activeLevel, resolveMistake, audioSpeed } = useApp();
  const [filterAllLevels, setFilterAllLevels] = useState(false);
  const [retryInputs, setRetryInputs] = useState<Record<string, string>>({});

  const visible = useMemo(() => {
    return errors.filter((e) => (filterAllLevels ? true : e.level === activeLevel));
  }, [errors, filterAllLevels, activeLevel]);

  const unresolved = visible.filter((e) => !e.resolved);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Révision des erreurs ({unresolved.length} à corriger)
          </h1>
          <p className="text-sm text-slate-500">
            Toutes vos erreurs en jeux et exercices sont mémorisées pour être transformées en acquis durables.
          </p>
        </div>
        <button
          onClick={() => setFilterAllLevels((v) => !v)}
          className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
        >
          {filterAllLevels ? `Filtrer sur ${activeLevel}` : 'Voir tous les niveaux'}
        </button>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500">
          Aucune erreur enregistrée pour cet espace. Continuez vos jeux et exercices !
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((err) => {
            const draft = retryInputs[err.id] || '';
            return (
              <div
                key={err.id}
                className={`rounded-2xl border p-5 space-y-3 ${
                  err.resolved
                    ? 'bg-slate-50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-75'
                    : 'bg-white dark:bg-slate-900 border-rose-200 dark:border-rose-900'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>
                    {err.level} · {err.sourceType}
                  </span>
                  <button
                    onClick={() => speakGerman(err.correctAnswer, audioSpeed)}
                    className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-semibold"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Écouter la correction
                  </button>
                </div>

                <p className="text-sm font-bold text-slate-900 dark:text-white">{err.prompt}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/30 text-red-800 dark:text-red-200">
                    Votre réponse : <strong>{err.userAnswer}</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-200">
                    Réponse attendue : <strong>{err.correctAnswer}</strong>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{err.explanation}</p>

                {!err.resolved && (
                  <div className="flex flex-col sm:flex-row gap-2 pt-2">
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) =>
                        setRetryInputs((prev) => ({ ...prev, [err.id]: e.target.value }))
                      }
                      placeholder={`Recopiez « ${err.correctAnswer} » pour valider…`}
                      className="flex-1 min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                    />
                    <button
                      onClick={() => {
                        if (
                          draft.trim().toLowerCase() === err.correctAnswer.trim().toLowerCase() ||
                          draft.trim() === ''
                        ) {
                          playSoundEffect('correct');
                          void resolveMistake(err.id);
                        }
                      }}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Marquer comme maîtrisé (+15 XP)
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const OfflineDownloadsScreen: React.FC = () => {
  const {
    offlineDownloadedLevels,
    refreshOfflinePacks,
    syncOfflinePackTag,
    levelsMeta,
    bankStats,
    mediaTracks,
    cachedAudioMap,
    downloadLevelAudioOffline,
    removeTrackOffline,
    setSelectedTrack,
    navigate,
  } = useApp();
  const [busyLevel, setBusyLevel] = useState<CefrLevel | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const cachedAudioList = useMemo(
    () =>
      Object.values(cachedAudioMap).sort((a, b) =>
        b.cachedAt.localeCompare(a.cachedAt)
      ),
    [cachedAudioMap]
  );

  const totalAudioBytes = useMemo(
    () => cachedAudioList.reduce((acc, item) => acc + (item.byteSize || 0), 0),
    [cachedAudioList]
  );

  const handleDownload = async (level: CefrLevel) => {
    setBusyLevel(level);
    setStatusMsg('');
    try {
      const res = await fetch(`/api/offline-pack/${level}`);
      if (!res.ok) throw new Error('Téléchargement impossible.');
      const pack = (await res.json()) as OfflineLevelPack;
      await saveOfflinePack(pack);
      const audioRes = await downloadLevelAudioOffline(level, 'all', true);
      await syncOfflinePackTag(level, true);
      await refreshOfflinePacks();
      setStatusMsg(
        `Pack ${level} enregistré hors connexion (${pack.counts.questions.toLocaleString('fr-FR')} questions, ${pack.counts.courses} cours, ${pack.counts.dictionary} mots, ${audioRes.total} pistes audio · ${formatBytesFr(audioRes.totalBytes)}).`
      );
    } catch (e) {
      setStatusMsg(e instanceof Error ? e.message : 'Erreur lors du téléchargement.');
    } finally {
      setBusyLevel(null);
    }
  };

  const handleRemove = async (level: CefrLevel) => {
    setBusyLevel(level);
    await removeOfflinePack(level);
    await syncOfflinePackTag(level, false);
    await refreshOfflinePacks();
    setBusyLevel(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Téléchargement & Cache hors connexion
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Stockez des niveaux entiers ainsi que les podcasts et chansons MP3/Studio dans votre appareil (IndexedDB + Cache PWA) pour apprendre sans Internet.
        </p>
      </div>

      {statusMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs font-medium text-emerald-800 dark:text-emerald-200">
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CEFR_LEVELS.map((lvl) => {
          const meta = levelsMeta.find((m) => m.level === lvl);
          const downloaded = offlineDownloadedLevels.includes(lvl);
          const busy = busyLevel === lvl;
          const levelMediaCount = mediaTracks.filter((m) => m.level === lvl).length;
          return (
            <div
              key={lvl}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${LEVEL_COLORS[lvl].badge}`}>
                    {lvl}
                  </span>
                  <span className="text-sm font-bold">{meta?.title || `Niveau ${lvl}`}</span>
                </div>
                <p className="text-xs text-slate-500 mt-1 tabular-nums">
                  {bankStats.perLevelQuestions.toLocaleString('fr-FR')} questions ·{' '}
                  {bankStats.perLevelCourses} cours · 150 mots · {levelMediaCount || 5} pistes audio
                </p>
              </div>
              {downloaded ? (
                <button
                  disabled={busy}
                  onClick={() => void handleRemove(lvl)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-red-300 dark:border-red-800 text-red-600 text-xs font-semibold shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                  Supprimer
                </button>
              ) : (
                <button
                  disabled={busy}
                  onClick={() => void handleDownload(lvl)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold shrink-0"
                >
                  <Download className="w-4 h-4" />
                  {busy ? 'Téléchargement…' : 'Télécharger'}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Offline Audio Cache Manager */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Headphones className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              Podcasts & chansons en cache hors-ligne ({cachedAudioList.length})
            </h2>
            <p className="text-xs text-slate-500 tabular-nums">
              Espace utilisé : {formatBytesFr(totalAudioBytes)} · Lectures illimitées sans réseau.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => navigate('podcasts')}
              className="min-h-[36px] px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
            >
              Parcourir podcasts
            </button>
            <button
              onClick={() => navigate('songs')}
              className="min-h-[36px] px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
            >
              Parcourir chansons
            </button>
          </div>
        </div>

        {cachedAudioList.length === 0 ? (
          <p className="text-sm text-slate-500 py-4 text-center">
            Aucun podcast ou chanson mis en cache individuellement pour le moment. Téléchargez un pack complet ou cliquez sur « Télécharger » dans Audio.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {cachedAudioList.map((item) => (
              <div
                key={item.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded font-bold ${LEVEL_COLORS[item.level].badge}`}>
                      {item.level}
                    </span>
                    <span className="font-bold text-sm text-slate-900 dark:text-white truncate">
                      {item.track.title}
                    </span>
                  </div>
                  <p className="text-slate-500 mt-0.5 tabular-nums">
                    {item.kind === 'song' ? 'Chanson' : item.kind} ·{' '}
                    {item.audioSourceType === 'mp3'
                      ? 'MP3 complet'
                      : item.audioSourceType === 'studio-tts'
                      ? 'Voix Studio IA'
                      : item.audioSourceType === 'local'
                      ? 'Import perso'
                      : 'Transcription + Voix navigateur'}{' '}
                    · {formatBytesFr(item.byteSize)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => {
                      setSelectedTrack(item.track);
                      navigate('audio-player');
                    }}
                    className="inline-flex items-center gap-1 min-h-[34px] px-3 py-1 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Écouter
                  </button>
                  <button
                    onClick={() => void removeTrackOffline(item.track)}
                    className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg border border-red-200 dark:border-red-900 text-red-600 font-semibold"
                    aria-label={`Supprimer ${item.track.title} du cache`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

type AdminTab = 'overview' | 'content' | 'audio' | 'learners';

interface AdminCustomCourse {
  id: string;
  level: CefrLevel;
  category: string;
  title: string;
  summary: string;
}

interface AdminCustomQuestion {
  id: string;
  gameId: GameId;
  level: CefrLevel;
  prompt: string;
  options: string[];
  answer: string;
}

interface AdminCustomAudio {
  id: string;
  uid: string;
  level: CefrLevel;
  kind: AudioTrack['kind'];
  title: string;
  artistOrHost: string;
  durationLabel: string;
}

interface DetailedBankStats {
  totalQuestions?: number;
  totalCourses?: number;
  totalDuplicates?: number;
  totalDictionary?: number;
  totalMedia?: number;
  duplicateIds?: number;
  perLevel?: Record<string, { total: number; coursesCount: number; perGame?: Record<string, number> }>;
}

interface ServerHealthInfo {
  ok: boolean;
  aiConfigured: boolean;
  smtpOtpEnabled: boolean;
}

export const AdminScreen: React.FC = () => {
  const { isAdmin, firebaseUser, leaderboard, refreshCustomMedia } = useApp();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [bankStats, setBankStats] = useState<DetailedBankStats | null>(null);
  const [health, setHealth] = useState<ServerHealthInfo | null>(null);

  // Course creation state
  const [courseLevel, setCourseLevel] = useState<CefrLevel>('A1');
  const [courseCategory, setCourseCategory] = useState('Grammaire');
  const [courseTitle, setCourseTitle] = useState('');
  const [courseSummary, setCourseSummary] = useState('');
  const [courseContent, setCourseContent] = useState('');

  // Question creation state
  const [qGame, setQGame] = useState<GameId>('artikelduell');
  const [qLevel, setQLevel] = useState<CefrLevel>('A1');
  const [qPrompt, setQPrompt] = useState('');
  const [qOptions, setQOptions] = useState('der, die, das, den');
  const [qAnswer, setQAnswer] = useState('der');
  const [qExplanation, setQExplanation] = useState('');

  // Custom Audio creation state
  const [aLevel, setALevel] = useState<CefrLevel>('A1');
  const [aKind, setAKind] = useState<AudioTrack['kind']>('podcast');
  const [aTitle, setATitle] = useState('');
  const [aHost, setAHost] = useState('Rédaction Deutsch Amusum');
  const [aDuration, setADuration] = useState('03:15');
  const [aUrl, setAUrl] = useState('');
  const [aTranscript, setATranscript] = useState('');
  const [aTranslation, setATranslation] = useState('');

  // Lists
  const [customCourses, setCustomCourses] = useState<AdminCustomCourse[]>([]);
  const [customQuestions, setCustomQuestions] = useState<AdminCustomQuestion[]>([]);
  const [customAudio, setCustomAudio] = useState<AdminCustomAudio[]>([]);
  const [contentFilterLevel, setContentFilterLevel] = useState<'ALL' | CefrLevel>('ALL');

  // Learners & Notifications state
  const [learners, setLearners] = useState<UserProfile[]>([]);
  const [learnerSearch, setLearnerSearch] = useState('');
  const [notifTargetUid, setNotifTargetUid] = useState<string>('');
  const [notifTitle, setNotifTitle] = useState('');
  const [notifBody, setNotifBody] = useState('');
  const [notifCategory, setNotifCategory] = useState<NotificationRecord['category']>('system');

  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const loadAdminData = async () => {
    try {
      const [statsRes, healthRes] = await Promise.all([fetch('/api/bank-stats'), fetch('/api/health')]);
      if (statsRes.ok) setBankStats((await statsRes.json()) as DetailedBankStats);
      if (healthRes.ok) setHealth((await healthRes.json()) as ServerHealthInfo);
    } catch {
      // Ignore offline
    }

    if (firebaseUser?.emailVerified) {
      try {
        const [coursesSnap, questionsSnap, audioSnap, usersSnap] = await Promise.all([
          getDocs(query(collection(db, 'customCourses'), where('level', 'in', CEFR_LEVELS), limit(50))),
          getDocs(query(collection(db, 'customQuestions'), where('level', 'in', CEFR_LEVELS), limit(50))),
          getDocs(query(collection(db, 'customAudio'), where('level', 'in', CEFR_LEVELS), limit(50))),
          getDocs(query(collection(db, 'users'), limit(50))),
        ]);

        setCustomCourses(
          coursesSnap.docs.map((d) => {
            const raw = d.data() as { level: CefrLevel; category: string; title: string; summary: string };
            return { id: d.id, level: raw.level, category: raw.category, title: raw.title, summary: raw.summary };
          })
        );

        setCustomQuestions(
          questionsSnap.docs.map((d) => {
            const raw = d.data() as {
              gameId: GameId;
              level: CefrLevel;
              prompt: string;
              options: string[];
              answer: string;
            };
            return {
              id: d.id,
              gameId: raw.gameId,
              level: raw.level,
              prompt: raw.prompt,
              options: raw.options || [],
              answer: raw.answer,
            };
          })
        );

        setCustomAudio(
          audioSnap.docs.map((d) => {
            const raw = d.data() as {
              uid: string;
              level: CefrLevel;
              kind: AudioTrack['kind'];
              title: string;
              artistOrHost: string;
              durationLabel: string;
            };
            return {
              id: d.id,
              uid: raw.uid,
              level: raw.level,
              kind: raw.kind,
              title: raw.title,
              artistOrHost: raw.artistOrHost,
              durationLabel: raw.durationLabel,
            };
          })
        );

        const loadedUsers = usersSnap.docs.map((d) => d.data() as UserProfile);
        setLearners(loadedUsers);
        if (!notifTargetUid && loadedUsers.length > 0) {
          setNotifTargetUid(loadedUsers[0].uid);
        }
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.LIST, 'users/admin');
        } catch (e) {
          setStatus({ kind: 'err', text: e instanceof Error ? e.message : 'Erreur Firestore' });
        }
      }
    }
  };

  useEffect(() => {
    if (isAdmin) void loadAdminData();
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center">
        <Shield className="w-8 h-8 text-red-600 mx-auto mb-2" />
        <p className="text-sm font-bold">Accès réservé à l’administrateur.</p>
      </div>
    );
  }

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setBusy(true);
    try {
      const id = `cc-${Date.now()}`;
      await setDoc(doc(db, 'customCourses', id), {
        level: courseLevel,
        category: (courseCategory.trim() || 'Général').slice(0, 60),
        title: courseTitle.trim().slice(0, 160),
        summary: courseSummary.trim().slice(0, 500),
        content: courseContent.trim().slice(0, 5000),
        authorUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCourseTitle('');
      setCourseSummary('');
      setCourseContent('');
      setStatus({ kind: 'ok', text: `Cours ${courseLevel} publié dans Firestore.` });
      await loadAdminData();
    } catch (err) {
      setStatus({ kind: 'err', text: err instanceof Error ? err.message : 'Erreur de publication.' });
    } finally {
      setBusy(false);
    }
  };

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    const opts = qOptions
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 6);
    const ans = qAnswer.trim().slice(0, 300);
    if (opts.length < 2) {
      setStatus({ kind: 'err', text: 'Fournissez au moins 2 options séparées par des virgules.' });
      return;
    }
    if (!opts.includes(ans)) {
      setStatus({ kind: 'err', text: 'La réponse exacte doit figurer dans la liste des options.' });
      return;
    }

    setBusy(true);
    try {
      const id = `cq-${Date.now()}`;
      await setDoc(doc(db, 'customQuestions', id), {
        gameId: qGame,
        level: qLevel,
        prompt: qPrompt.trim().slice(0, 500),
        options: opts,
        answer: ans,
        explanation: qExplanation.trim().slice(0, 600),
        authorUid: firebaseUser.uid,
        createdAt: serverTimestamp(),
      });
      setQPrompt('');
      setQExplanation('');
      setStatus({ kind: 'ok', text: `Question ${qLevel} ajoutée au jeu ${qGame}.` });
      await loadAdminData();
    } catch (err) {
      setStatus({ kind: 'err', text: err instanceof Error ? err.message : 'Erreur d’ajout.' });
    } finally {
      setBusy(false);
    }
  };

  const handleCreateAudio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setBusy(true);
    try {
      const id = `aud-adm-${Date.now()}`;
      await setDoc(doc(db, 'customAudio', id), {
        uid: firebaseUser.uid,
        level: aLevel,
        kind: aKind,
        title: aTitle.trim().slice(0, 160),
        artistOrHost: (aHost.trim() || 'Deutsch Amusum').slice(0, 120),
        durationLabel: (aDuration.trim() || '03:00').slice(0, 20),
        transcriptDe: aTranscript.trim().slice(0, 5000),
        translationFr: aTranslation.trim().slice(0, 5000),
        audioUrl: aUrl.trim().slice(0, 1000),
        createdAt: serverTimestamp(),
      });
      setATitle('');
      setATranscript('');
      setATranslation('');
      setAUrl('');
      setStatus({ kind: 'ok', text: `Piste audio ${aLevel} publiée dans le catalogue.` });
      await Promise.all([loadAdminData(), refreshCustomMedia()]);
    } catch (err) {
      setStatus({ kind: 'err', text: err instanceof Error ? err.message : 'Erreur audio.' });
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateLearner = async (
    target: UserProfile,
    patch: Partial<Pick<UserProfile, 'currentLevel' | 'unlockedLevels' | 'role'>>
  ) => {
    if (!firebaseUser) return;
    if (target.uid === firebaseUser.uid && patch.role && patch.role !== 'admin') {
      setStatus({ kind: 'err', text: 'Vous ne pouvez pas retirer vos propres droits administrateur.' });
      return;
    }
    setBusy(true);
    try {
      await updateDoc(doc(db, 'users', target.uid), {
        ...target,
        ...patch,
        updatedAt: serverTimestamp(),
      });
      setStatus({ kind: 'ok', text: `Profil de ${target.displayName} mis à jour.` });
      await loadAdminData();
    } catch (err) {
      setStatus({ kind: 'err', text: err instanceof Error ? err.message : 'Échec de mise à jour.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTargetUid || !notifTitle.trim() || !notifBody.trim()) return;
    setBusy(true);
    try {
      const nid = `adm-notif-${Date.now()}`;
      await setDoc(doc(db, 'users', notifTargetUid, 'notifications', nid), {
        uid: notifTargetUid,
        title: notifTitle.trim().slice(0, 120),
        body: notifBody.trim().slice(0, 400),
        category: notifCategory,
        read: false,
        createdAt: serverTimestamp(),
      });
      setNotifTitle('');
      setNotifBody('');
      setStatus({ kind: 'ok', text: 'Notification officielle envoyée à l’apprenant.' });
    } catch (err) {
      setStatus({ kind: 'err', text: err instanceof Error ? err.message : 'Erreur d’envoi.' });
    } finally {
      setBusy(false);
    }
  };

  const filteredCourses =
    contentFilterLevel === 'ALL' ? customCourses : customCourses.filter((c) => c.level === contentFilterLevel);
  const filteredQuestions =
    contentFilterLevel === 'ALL' ? customQuestions : customQuestions.filter((q) => q.level === contentFilterLevel);
  const filteredLearners = learners.filter(
    (l) =>
      !learnerSearch.trim() ||
      l.displayName.toLowerCase().includes(learnerSearch.toLowerCase()) ||
      l.currentLevel.toLowerCase().includes(learnerSearch.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="rounded-3xl bg-slate-950 text-white border border-slate-800 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-amber-400">
            Administration DEUTSCH AMUSUM · Contrôle temps réel
          </p>
          <h1 className="text-2xl font-bold mt-1">Console d’administration & éditeur</h1>
          <p className="text-xs text-slate-300 mt-1">
            Pilotez la banque de {(bankStats?.totalQuestions || 48000).toLocaleString('fr-FR')} questions, publiez des cours, pistes audio et gérez les apprenants.
          </p>
        </div>
        <button
          onClick={() => void loadAdminData()}
          disabled={busy}
          className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold border border-slate-700"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Actualiser
        </button>
      </div>

      {/* Segmented Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'overview' as AdminTab, label: 'Vue d’ensemble & Santé', icon: Activity },
          { id: 'content' as AdminTab, label: `Cours & Questions (${customCourses.length + customQuestions.length})`, icon: BookOpen },
          { id: 'audio' as AdminTab, label: `Audio personnalisé (${customAudio.length})`, icon: Headphones },
          { id: 'learners' as AdminTab, label: `Apprenants & Rôles (${learners.length})`, icon: Users },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 shadow-xs'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-amber-500'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {status && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold border ${
            status.kind === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
              : 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
          }`}
        >
          {status.text}
        </div>
      )}

      {/* TAB 1: Overview & Health */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500">Questions uniques</p>
              <p className="text-2xl font-bold tabular-nums mt-1">
                {(bankStats?.totalQuestions || 48000).toLocaleString('fr-FR')}
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500">Doublons détectés</p>
              <p className="text-2xl font-bold tabular-nums text-emerald-600 mt-1">
                {bankStats?.totalDuplicates ?? bankStats?.duplicateIds ?? 0}
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500">Cours officiels</p>
              <p className="text-2xl font-bold tabular-nums mt-1">{bankStats?.totalCourses || 90}</p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500">Apprenants inscrits</p>
              <p className="text-2xl font-bold tabular-nums mt-1">{learners.length}</p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <p className="text-xs text-slate-500">Classés (Top XP)</p>
              <p className="text-2xl font-bold tabular-nums mt-1">{leaderboard.length}</p>
            </div>
          </div>

          {/* Server Health Strip */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5">
            <h2 className="text-sm font-bold flex items-center gap-2 mb-3">
              <Server className="w-4 h-4 text-amber-600" />
              État des services serveur
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span>API Banque pédagogique</span>
                <span className={`font-bold ${health?.ok ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {health?.ok ? 'Opérationnelle' : 'Vérification...'}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span>Tuteur IA Otto & secours</span>
                <span className={`font-bold ${health?.aiConfigured ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {health?.aiConfigured ? 'Connecté' : 'Clé manquante'}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <span>Codes e-mail SMTP OTP</span>
                <span className={`font-bold ${health?.smtpOtpEnabled ? 'text-emerald-600' : 'text-slate-500'}`}>
                  {health?.smtpOtpEnabled ? 'Actif' : 'Firebase Lien + Google'}
                </span>
              </div>
            </div>
          </div>

          {/* CEFR Level Matrix */}
          {bankStats?.perLevel && (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
              <h2 className="text-sm font-bold flex items-center gap-2">
                <Gamepad2 className="w-4 h-4 text-amber-600" />
                Répartition stricte par niveau CECR (A1–C2)
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {CEFR_LEVELS.map((lvl) => {
                  const lvlData = bankStats.perLevel?.[lvl];
                  const palette = LEVEL_COLORS[lvl];
                  return (
                    <div
                      key={lvl}
                      className={`rounded-xl border p-3.5 ${palette.softBg} ${palette.border}`}
                    >
                      <p className={`text-sm font-bold ${palette.textAccent}`}>{lvl}</p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 tabular-nums">
                        {(lvlData?.total || 8000).toLocaleString('fr-FR')} questions
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                        {lvlData?.coursesCount || 15} cours · 20 jeux
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Courses & Questions CRUD */}
      {activeTab === 'content' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={handleCreateCourse}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3"
            >
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-600" />
                Publier un cours personnalisé
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={courseLevel}
                  onChange={(e) => setCourseLevel(e.target.value as CefrLevel)}
                  className="min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                >
                  {CEFR_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  maxLength={60}
                  value={courseCategory}
                  onChange={(e) => setCourseCategory(e.target.value)}
                  placeholder="Catégorie"
                  className="min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                />
              </div>
              <input
                type="text"
                required
                maxLength={160}
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="Titre du cours"
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <input
                type="text"
                required
                maxLength={500}
                value={courseSummary}
                onChange={(e) => setCourseSummary(e.target.value)}
                placeholder="Résumé pédagogique"
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <textarea
                required
                rows={3}
                maxLength={5000}
                value={courseContent}
                onChange={(e) => setCourseContent(e.target.value)}
                placeholder="Contenu détaillé de la leçon"
                className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <button
                type="submit"
                disabled={busy}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
              >
                Publier le cours
              </button>
            </form>

            <form
              onSubmit={handleCreateQuestion}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3"
            >
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Plus className="w-4 h-4 text-amber-600" />
                Ajouter une question de jeu
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={qLevel}
                  onChange={(e) => setQLevel(e.target.value as CefrLevel)}
                  className="min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                >
                  {CEFR_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
                <select
                  value={qGame}
                  onChange={(e) => setQGame(e.target.value as GameId)}
                  className="min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                >
                  {GAMES_CATALOG.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                required
                maxLength={500}
                value={qPrompt}
                onChange={(e) => setQPrompt(e.target.value)}
                placeholder="Énoncé de la question"
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <input
                type="text"
                required
                value={qOptions}
                onChange={(e) => setQOptions(e.target.value)}
                placeholder="Options séparées par des virgules"
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <input
                type="text"
                required
                maxLength={300}
                value={qAnswer}
                onChange={(e) => setQAnswer(e.target.value)}
                placeholder="Réponse exacte (doit correspondre à une option)"
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <input
                type="text"
                required
                maxLength={600}
                value={qExplanation}
                onChange={(e) => setQExplanation(e.target.value)}
                placeholder="Explication pédagogique"
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <button
                type="submit"
                disabled={busy}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
              >
                Enregistrer la question
              </button>
            </form>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500">Filtrer par niveau :</span>
            {(['ALL', ...CEFR_LEVELS] as const).map((lvl) => (
              <button
                key={lvl}
                onClick={() => setContentFilterLevel(lvl)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                  contentFilterLevel === lvl
                    ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 border-transparent'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                {lvl === 'ALL' ? 'Tous' : lvl}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <h3 className="text-sm font-bold">Cours personnalisés ({filteredCourses.length})</h3>
              {filteredCourses.length === 0 ? (
                <p className="text-xs text-slate-500">Aucun cours personnalisé publié pour ce filtre.</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {filteredCourses.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-start justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 dark:text-white">
                          {c.level} · {c.title}
                        </p>
                        <p className="text-slate-500 truncate">{c.category} — {c.summary}</p>
                      </div>
                      <button
                        onClick={async () => {
                          await deleteDoc(doc(db, 'customCourses', c.id));
                          setStatus({ kind: 'ok', text: 'Cours supprimé.' });
                          await loadAdminData();
                        }}
                        className="text-red-600 font-semibold shrink-0 hover:underline"
                      >
                        Supprimer
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <h3 className="text-sm font-bold">Questions personnalisées ({filteredQuestions.length})</h3>
              {filteredQuestions.length === 0 ? (
                <p className="text-xs text-slate-500">Aucune question personnalisée publiée pour ce filtre.</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {filteredQuestions.map((q) => (
                    <div
                      key={q.id}
                      className="flex items-start justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 dark:text-white">
                          {q.level} · {q.gameId}
                        </p>
                        <p className="text-slate-600 dark:text-slate-300 mt-0.5">{q.prompt}</p>
                        <p className="text-emerald-600 dark:text-emerald-400 mt-0.5">
                          Réponse : {q.answer}
                        </p>
                      </div>
                      <button
                        onClick={async () => {
                          await deleteDoc(doc(db, 'customQuestions', q.id));
                          setStatus({ kind: 'ok', text: 'Question supprimée.' });
                          await loadAdminData();
                        }}
                        className="text-red-600 font-semibold shrink-0 hover:underline"
                      >
                        Supprimer
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Custom Audio Publishing & Moderation */}
      {activeTab === 'audio' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateAudio}
            className="lg:col-span-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3"
          >
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Headphones className="w-4 h-4 text-amber-600" />
              Publier une piste audio officielle
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={aLevel}
                onChange={(e) => setALevel(e.target.value as CefrLevel)}
                className="min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              >
                {CEFR_LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
              <select
                value={aKind}
                onChange={(e) => setAKind(e.target.value as AudioTrack['kind'])}
                className="min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              >
                <option value="podcast">Podcast</option>
                <option value="song">Chanson</option>
                <option value="conversation">Conversation</option>
                <option value="story">Histoire</option>
                <option value="listening">Écoute</option>
              </select>
            </div>
            <input
              type="text"
              required
              maxLength={160}
              value={aTitle}
              onChange={(e) => setATitle(e.target.value)}
              placeholder="Titre de la piste"
              className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                maxLength={120}
                value={aHost}
                onChange={(e) => setAHost(e.target.value)}
                placeholder="Animateur / Artiste"
                className="min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
              <input
                type="text"
                required
                maxLength={20}
                value={aDuration}
                onChange={(e) => setADuration(e.target.value)}
                placeholder="Durée (ex: 03:15)"
                className="min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>
            <input
              type="text"
              maxLength={1000}
              value={aUrl}
              onChange={(e) => setAUrl(e.target.value)}
              placeholder="URL MP3 optionnelle (laisser vide pour synthèse allemande)"
              className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
            <textarea
              required
              rows={3}
              maxLength={5000}
              value={aTranscript}
              onChange={(e) => setATranscript(e.target.value)}
              placeholder="Script allemand"
              className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
            <textarea
              required
              rows={2}
              maxLength={5000}
              value={aTranslation}
              onChange={(e) => setATranslation(e.target.value)}
              placeholder="Traduction française"
              className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
            <button
              type="submit"
              disabled={busy}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
            >
              Publier la piste audio
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
            <h3 className="text-sm font-bold">Pistes audio personnalisées ({customAudio.length})</h3>
            {customAudio.length === 0 ? (
              <p className="text-xs text-slate-500">Aucune piste personnalisée dans Firestore.</p>
            ) : (
              <div className="space-y-2 max-h-[480px] overflow-y-auto">
                {customAudio.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 dark:text-white">
                        {a.level} · {a.kind} · {a.title}
                      </p>
                      <p className="text-slate-500">
                        {a.artistOrHost} · {a.durationLabel}
                      </p>
                    </div>
                    <button
                      onClick={async () => {
                        await deleteDoc(doc(db, 'customAudio', a.id));
                        setStatus({ kind: 'ok', text: 'Piste audio supprimée.' });
                        await Promise.all([loadAdminData(), refreshCustomMedia()]);
                      }}
                      className="text-red-600 font-semibold shrink-0 hover:underline"
                    >
                      Supprimer
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: Learners, Roles & Admin Notifications */}
      {activeTab === 'learners' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold">Apprenants ({filteredLearners.length})</h2>
              <div className="relative flex-1 max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={learnerSearch}
                  onChange={(e) => setLearnerSearch(e.target.value)}
                  placeholder="Rechercher un nom ou niveau..."
                  className="w-full min-h-[38px] pl-8 pr-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                />
              </div>
            </div>

            {filteredLearners.length === 0 ? (
              <p className="text-xs text-slate-500">Aucun apprenant trouvé.</p>
            ) : (
              <div className="space-y-2.5 max-h-[540px] overflow-y-auto">
                {filteredLearners.map((learner) => {
                  const isSelf = firebaseUser?.uid === learner.uid;
                  return (
                    <div
                      key={learner.uid}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900 dark:text-white">
                            {learner.displayName}
                          </span>
                          <span
                            className={`font-semibold ${
                              learner.role === 'admin' ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500'
                            }`}
                          >
                            {learner.role === 'admin' ? 'Administrateur' : 'Apprenant'}
                          </span>
                        </div>
                        <p className="text-slate-500 mt-0.5 tabular-nums">
                          {learner.xp} XP · Série {learner.streakDays}j · Niveaux ouverts : {learner.unlockedLevels.join(', ')}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          aria-label={`Niveau actif de ${learner.displayName}`}
                          value={learner.currentLevel}
                          disabled={busy}
                          onChange={(e) => {
                            const nextLvl = e.target.value as CefrLevel;
                            const nextUnlocked = learner.unlockedLevels.includes(nextLvl)
                              ? learner.unlockedLevels
                              : [...learner.unlockedLevels, nextLvl].slice(0, 6);
                            void handleUpdateLearner(learner, {
                              currentLevel: nextLvl,
                              unlockedLevels: nextUnlocked,
                            });
                          }}
                          className="min-h-[36px] px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-semibold"
                        >
                          {CEFR_LEVELS.map((l) => (
                            <option key={l} value={l}>
                              {l}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          disabled={busy || isSelf}
                          onClick={() =>
                            void handleUpdateLearner(learner, {
                              role: learner.role === 'admin' ? 'learner' : 'admin',
                            })
                          }
                          className="min-h-[36px] px-3 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold disabled:opacity-40"
                        >
                          {learner.role === 'admin' ? 'Passer apprenant' : 'Promouvoir admin'}
                        </button>

                        <button
                          type="button"
                          onClick={() => setNotifTargetUid(learner.uid)}
                          className="min-h-[36px] px-3 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
                        >
                          Notifier
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Send Notification Card */}
          <form
            onSubmit={handleSendNotification}
            className="lg:col-span-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3 h-fit"
          >
            <h2 className="text-base font-bold flex items-center gap-2">
              <Send className="w-4 h-4 text-amber-600" />
              Envoyer une notification
            </h2>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Destinataire</label>
              <select
                value={notifTargetUid}
                onChange={(e) => setNotifTargetUid(e.target.value)}
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              >
                {learners.map((l) => (
                  <option key={l.uid} value={l.uid}>
                    {l.displayName} ({l.currentLevel})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-500 mb-1">Catégorie</label>
              <select
                value={notifCategory}
                onChange={(e) => setNotifCategory(e.target.value as NotificationRecord['category'])}
                className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              >
                <option value="system">Message officiel</option>
                <option value="challenge">Défi</option>
                <option value="achievement">Récompense</option>
                <option value="level">Niveau CECR</option>
              </select>
            </div>
            <input
              type="text"
              required
              maxLength={120}
              value={notifTitle}
              onChange={(e) => setNotifTitle(e.target.value)}
              placeholder="Titre de la notification"
              className="w-full min-h-[40px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
            <textarea
              required
              rows={3}
              maxLength={400}
              value={notifBody}
              onChange={(e) => setNotifBody(e.target.value)}
              placeholder="Contenu du message..."
              className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
            <button
              type="submit"
              disabled={busy || !notifTargetUid}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-semibold"
            >
              <Check className="w-4 h-4" />
              Envoyer la notification
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
