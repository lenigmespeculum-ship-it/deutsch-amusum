import { openDB, type IDBPDatabase } from 'idb';
import type {
  AudioTrack,
  CefrLevel,
  CourseLesson,
  DictionaryEntry,
  GameId,
  QuestionItem,
} from '../types/learning';

export interface OfflineLevelPack {
  level: CefrLevel;
  downloadedAt: string;
  counts: {
    questions: number;
    courses: number;
    dictionary: number;
    media: number;
  };
  questions: QuestionItem[];
  courses: CourseLesson[];
  dictionary: DictionaryEntry[];
  media: AudioTrack[];
}

export interface PendingSyncEvent {
  id: string;
  kind: 'session' | 'lesson' | 'error' | 'xp';
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface LocalAudioAsset {
  id: string;
  title: string;
  level: CefrLevel;
  kind: AudioTrack['kind'];
  transcriptDe: string;
  translationFr: string;
  mimeType: string;
  blob: Blob;
  createdAt: string;
}

export interface CachedAudioTrackRecord {
  id: string;
  level: CefrLevel;
  kind: AudioTrack['kind'];
  track: AudioTrack;
  audioBlob?: Blob;
  mimeType?: string;
  audioSourceType: 'mp3' | 'studio-tts' | 'local' | 'transcript-only';
  hasAudioBinary: boolean;
  byteSize: number;
  cachedAt: string;
}

export const OFFLINE_MP3_CACHE_NAME = 'da-offline-mp3-cache';

const DB_NAME = 'deutsch-amusum-offline';
const DB_VERSION = 2;

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(database) {
        if (!database.objectStoreNames.contains('packs')) {
          database.createObjectStore('packs', { keyPath: 'level' });
        }
        if (!database.objectStoreNames.contains('syncQueue')) {
          database.createObjectStore('syncQueue', { keyPath: 'id' });
        }
        if (!database.objectStoreNames.contains('customAudioFiles')) {
          database.createObjectStore('customAudioFiles', { keyPath: 'id' });
        }
        if (!database.objectStoreNames.contains('cachedAudioTracks')) {
          database.createObjectStore('cachedAudioTracks', { keyPath: 'id' });
        }
      },
    });
  }
  return dbPromise;
}

export function formatBytesFr(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 Ko';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} Mo`;
}

export function dataUrlToBlob(dataUrl: string): Blob | null {
  try {
    const [header, base64] = dataUrl.split(',');
    if (!base64) return null;
    const mimeMatch = /data:([^;]+);base64/i.exec(header || '');
    const mimeType = mimeMatch?.[1] || 'audio/wav';
    const binary = atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Blob([bytes], { type: mimeType });
  } catch {
    return null;
  }
}

export async function saveOfflinePack(pack: OfflineLevelPack): Promise<void> {
  const database = await getDb();
  await database.put('packs', pack);
}

export async function getOfflinePack(level: CefrLevel): Promise<OfflineLevelPack | undefined> {
  const database = await getDb();
  return database.get('packs', level);
}

export async function listOfflinePacks(): Promise<OfflineLevelPack[]> {
  const database = await getDb();
  return database.getAll('packs');
}

export async function removeOfflinePack(level: CefrLevel): Promise<void> {
  const database = await getDb();
  await database.delete('packs', level);
}

export async function getOfflineQuestions(
  level: CefrLevel,
  gameId: GameId,
  limit = 15
): Promise<QuestionItem[]> {
  const pack = await getOfflinePack(level);
  if (!pack) return [];
  const filtered = pack.questions.filter((q) => q.gameId === gameId);
  return [...filtered].sort(() => Math.random() - 0.5).slice(0, limit);
}

export async function enqueueSyncEvent(event: Omit<PendingSyncEvent, 'id' | 'createdAt'>): Promise<void> {
  const database = await getDb();
  const record: PendingSyncEvent = {
    id: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    kind: event.kind,
    payload: event.payload,
    createdAt: new Date().toISOString(),
  };
  await database.put('syncQueue', record);
}

export async function listSyncQueue(): Promise<PendingSyncEvent[]> {
  const database = await getDb();
  return database.getAll('syncQueue');
}

export async function removeSyncEvent(id: string): Promise<void> {
  const database = await getDb();
  await database.delete('syncQueue', id);
}

export async function saveLocalAudioAsset(asset: LocalAudioAsset): Promise<void> {
  const database = await getDb();
  await database.put('customAudioFiles', asset);
}

export async function listLocalAudioAssets(): Promise<LocalAudioAsset[]> {
  const database = await getDb();
  return database.getAll('customAudioFiles');
}

export async function deleteLocalAudioAsset(id: string): Promise<void> {
  const database = await getDb();
  await database.delete('customAudioFiles', id);
}

export async function getCachedAudioTrack(
  id: string
): Promise<CachedAudioTrackRecord | undefined> {
  const database = await getDb();
  return database.get('cachedAudioTracks', id);
}

export async function listCachedAudioTracks(): Promise<CachedAudioTrackRecord[]> {
  const database = await getDb();
  return database.getAll('cachedAudioTracks');
}

export async function removeCachedAudioTrack(id: string, audioUrl?: string): Promise<void> {
  const database = await getDb();
  await database.delete('cachedAudioTracks', id);
  if (audioUrl && typeof window !== 'undefined' && 'caches' in window && !audioUrl.startsWith('local://')) {
    try {
      const cache = await window.caches.open(OFFLINE_MP3_CACHE_NAME);
      await cache.delete(audioUrl);
    } catch {
      // Ignore cache storage deletion failure
    }
  }
}

export async function saveAudioBlobToTrackCache(
  track: AudioTrack,
  blob: Blob,
  audioSourceType: CachedAudioTrackRecord['audioSourceType']
): Promise<CachedAudioTrackRecord> {
  const database = await getDb();
  const record: CachedAudioTrackRecord = {
    id: track.id,
    level: track.level,
    kind: track.kind,
    track,
    audioBlob: blob,
    mimeType: blob.type || (audioSourceType === 'mp3' ? 'audio/mpeg' : 'audio/wav'),
    audioSourceType,
    hasAudioBinary: true,
    byteSize: blob.size,
    cachedAt: new Date().toISOString(),
  };
  await database.put('cachedAudioTracks', record);
  return record;
}

export async function cacheAudioTrackOffline(
  track: AudioTrack,
  options?: { fetchTts?: (text: string) => Promise<string | null> }
): Promise<CachedAudioTrackRecord> {
  const database = await getDb();

  // 1. Custom locally uploaded track
  if (track.audioUrl?.startsWith('local://')) {
    const assetId = track.audioUrl.replace('local://', '');
    const assets = await listLocalAudioAssets();
    const found = assets.find((a) => a.id === assetId);
    if (found) {
      return saveAudioBlobToTrackCache(track, found.blob, 'local');
    }
  }

  // 2. Real bundled or remote audio file (MP3 / WAV / OGG)
  if (track.audioUrl && !track.audioUrl.startsWith('local://')) {
    try {
      const res = await fetch(track.audioUrl);
      if (res.ok) {
        const cloned = res.clone();
        const blob = await res.blob();
        if (blob.size > 0) {
          if (typeof window !== 'undefined' && 'caches' in window) {
            try {
              const cache = await window.caches.open(OFFLINE_MP3_CACHE_NAME);
              await cache.put(track.audioUrl, cloned);
            } catch {
              // Ignore Cache Storage quota errors if IDB succeeded
            }
          }
          return saveAudioBlobToTrackCache(track, blob, 'mp3');
        }
      }
    } catch {
      // Fall through cleanly if offline or fetch failed
    }
  }

  // 3. Optional Studio IA TTS audio synthesis for tracks without an MP3 file
  if (options?.fetchTts && track.transcriptDe.trim()) {
    try {
      const excerpt = track.transcriptDe.trim().slice(0, 1450);
      const dataUrl = await options.fetchTts(excerpt);
      if (dataUrl) {
        const blob = dataUrlToBlob(dataUrl);
        if (blob && blob.size > 0) {
          return saveAudioBlobToTrackCache(track, blob, 'studio-tts');
        }
      }
    } catch {
      // Fall back to transcript-only offline mode
    }
  }

  // 4. Transcript + Translation + Vocabulary + Comprehension Quiz offline bundle (played with offline Web Speech)
  const metadataSize = new Blob([JSON.stringify(track)]).size;
  const fallbackRecord: CachedAudioTrackRecord = {
    id: track.id,
    level: track.level,
    kind: track.kind,
    track,
    audioSourceType: 'transcript-only',
    hasAudioBinary: false,
    byteSize: metadataSize,
    cachedAt: new Date().toISOString(),
  };
  await database.put('cachedAudioTracks', fallbackRecord);
  return fallbackRecord;
}
