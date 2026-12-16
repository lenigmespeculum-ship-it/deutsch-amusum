import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Backpack,
  CheckCircle2,
  Compass,
  Footprints,
  KeyRound,
  Lock,
  Map as MapIcon,
  MessageCircle,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  UserCheck,
  Volume2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  ADVENTURE_CHARACTERS,
  ADVENTURE_VILLAGES,
  type AdventureCharacter,
  type AdventureVillage,
  type VillageNpc,
} from '../data/villageAdventureData';
import { LEVEL_COLORS } from '../lib/gamesMeta';
import { playSoundEffect, speakGerman } from '../lib/speech';
import { GENERATED_IMAGES, SafeImage } from '../components/common/VisualAssets';

type AdventurePhase = 'SELECT_CHARACTER' | 'WORLD_MAP' | 'EXPLORE_VILLAGE';

interface SavedAdventureState {
  characterId: string | null;
  currentVillageId: AdventureVillage['id'];
  unlockedVillages: AdventureVillage['id'][];
  convincedNpcIds: string[];
  collectedItems: string[];
  insultsSuffered: number;
  stepsTaken: number;
  adventureXp: number;
}

const DEFAULT_SAVED_STATE: SavedAdventureState = {
  characterId: null,
  currentVillageId: 'sonnental',
  unlockedVillages: ['sonnental'],
  convincedNpcIds: [],
  collectedItems: [],
  insultsSuffered: 0,
  stepsTaken: 0,
  adventureXp: 0,
};

const WALKABLE_TILES = new Set(['R', 'P', 'B', 'G', 'E']);

function findShortestPath(
  grid: string[],
  startX: number,
  startY: number,
  goalX: number,
  goalY: number
): [number, number][] {
  if (startX === goalX && startY === goalY) return [];
  const rows = grid.length;
  const cols = grid[0]?.length || 0;
  const visited = new Set<string>([`${startX},${startY}`]);
  const parent = new Map<string, string>();
  const queue: [number, number][] = [[startX, startY]];

  while (queue.length > 0) {
    const [cx, cy] = queue.shift()!;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || ny >= rows || nx >= cols) continue;
      if (!WALKABLE_TILES.has(grid[ny][nx])) continue;
      const key = `${nx},${ny}`;
      if (visited.has(key)) continue;
      visited.add(key);
      parent.set(key, `${cx},${cy}`);
      if (nx === goalX && ny === goalY) {
        const path: [number, number][] = [];
        let cur = key;
        while (cur !== `${startX},${startY}`) {
          const [px, py] = cur.split(',').map(Number);
          path.unshift([px, py]);
          cur = parent.get(cur) || `${startX},${startY}`;
        }
        return path;
      }
      queue.push([nx, ny]);
    }
  }
  return [];
}

const CharacterPortraitSvg: React.FC<{
  skinColor: string;
  hairColor: string;
  tunicColor: string;
  hatColor?: string;
  mood?: 'happy' | 'neutral' | 'angry';
  hatType?: VillageNpc['hatType'] | 'traveler';
  size?: 'sm' | 'md' | 'lg';
}> = ({
  skinColor,
  hairColor,
  tunicColor,
  hatColor = '#1E293B',
  mood = 'neutral',
  hatType = 'traveler',
  size = 'md',
}) => {
  const cls = size === 'lg' ? 'w-24 h-24' : size === 'sm' ? 'w-12 h-12' : 'w-16 h-16';
  return (
    <svg viewBox="0 0 80 80" className={cls} aria-hidden="true">
      <rect
        x="2"
        y="2"
        width="76"
        height="76"
        rx="18"
        fill={mood === 'angry' ? '#FEE2E2' : mood === 'happy' ? '#DCFCE7' : '#F1F5F9'}
      />
      {/* Shoulders */}
      <path d="M14 78 C14 54 66 54 66 78 Z" fill={tunicColor} />
      {/* Neck & Face */}
      <rect x="34" y="48" width="12" height="10" rx="4" fill={skinColor} />
      <circle cx="40" cy="36" r="17" fill={skinColor} />
      {/* Hair */}
      <path d="M23 34 C23 18 57 18 57 34 C53 27 27 27 23 34 Z" fill={hairColor} />
      {/* Hats */}
      {hatType === 'baker' && (
        <path d="M24 24 C20 12 60 12 56 24 Z" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
      )}
      {hatType === 'guard' && (
        <path d="M22 25 L40 12 L58 25 Z" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
      )}
      {hatType === 'captain' && (
        <>
          <rect x="24" y="16" width="32" height="9" rx="3" fill="#0F172A" />
          <rect x="22" y="23" width="36" height="4" rx="2" fill="#F59E0B" />
        </>
      )}
      {hatType === 'clockmaker' && (
        <ellipse cx="40" cy="22" rx="18" ry="6" fill="#78350F" />
      )}
      {hatType === 'merchant' && (
        <path d="M22 24 Q40 10 58 24 Z" fill={hatColor} />
      )}
      {hatType === 'traveler' && (
        <>
          <ellipse cx="40" cy="22" rx="22" ry="4" fill={hatColor} />
          <path d="M27 22 L31 11 L49 11 L53 22 Z" fill={hatColor} />
        </>
      )}
      {/* Eyes */}
      <circle cx="33" cy="36" r="2.3" fill="#0F172A" />
      <circle cx="47" cy="36" r="2.3" fill="#0F172A" />
      {/* Eyebrows / Mood */}
      {mood === 'angry' && (
        <>
          <line x1="28" y1="30" x2="37" y2="33" stroke="#991B1B" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="52" y1="30" x2="43" y2="33" stroke="#991B1B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M33 46 Q40 40 47 46" stroke="#991B1B" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </>
      )}
      {mood === 'happy' && (
        <path d="M33 42 Q40 49 47 42" stroke="#166534" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      )}
      {mood === 'neutral' && (
        <path d="M35 43 Q40 45 45 43" stroke="#78350F" strokeWidth="2" fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
};

const TileCellVisual: React.FC<{ code: string; isExitOpen?: boolean }> = ({
  code,
  isExitOpen,
}) => {
  switch (code) {
    case 'T':
      return (
        <div className="w-full h-full bg-emerald-800/90 dark:bg-emerald-950 flex items-center justify-center">
          <svg viewBox="0 0 32 32" className="w-7 h-7" aria-hidden="true">
            <rect x="14" y="21" width="4" height="7" fill="#78350F" />
            <polygon points="16,4 7,17 25,17" fill="#16A34A" />
            <polygon points="16,9 6,22 26,22" fill="#15803D" />
          </svg>
        </div>
      );
    case 'W':
      return (
        <div className="w-full h-full bg-sky-500/85 dark:bg-sky-900 flex items-center justify-center">
          <svg viewBox="0 0 32 32" className="w-6 h-6 opacity-75" aria-hidden="true">
            <path d="M4 12 Q10 8 16 12 T28 12" stroke="#BAE6FD" strokeWidth="2.2" fill="none" strokeLinecap="round" />
            <path d="M4 21 Q10 17 16 21 T28 21" stroke="#E0F2FE" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 'B':
      return (
        <div className="w-full h-full bg-sky-500/70 dark:bg-sky-900 flex items-center justify-center">
          <div className="w-full h-3/4 bg-amber-700 border-y-2 border-amber-900 flex items-center justify-around px-0.5">
            <span className="w-0.5 h-full bg-amber-900/60" />
            <span className="w-0.5 h-full bg-amber-900/60" />
          </div>
        </div>
      );
    case 'H':
      return (
        <div className="w-full h-full bg-emerald-200/70 dark:bg-slate-800 flex items-center justify-center">
          <svg viewBox="0 0 32 32" className="w-7 h-7" aria-hidden="true">
            <rect x="6" y="14" width="20" height="14" rx="1.5" fill="#FEF3C7" stroke="#92400E" strokeWidth="1.5" />
            <polygon points="4,15 16,5 28,15" fill="#DC2626" />
            <rect x="13" y="20" width="6" height="8" fill="#78350F" />
          </svg>
        </div>
      );
    case 'K':
      return (
        <div className="w-full h-full bg-amber-100/80 dark:bg-amber-950/60 flex items-center justify-center">
          <svg viewBox="0 0 32 32" className="w-7 h-7" aria-hidden="true">
            <rect x="5" y="14" width="22" height="14" rx="2" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.5" />
            <polygon points="4,14 8,7 24,7 28,14" fill="#EA580C" />
            <rect x="10" y="18" width="12" height="6" rx="1" fill="#FDE047" />
          </svg>
        </div>
      );
    case 'I':
      return (
        <div className="w-full h-full bg-rose-100/70 dark:bg-rose-950/50 flex items-center justify-center">
          <svg viewBox="0 0 32 32" className="w-7 h-7" aria-hidden="true">
            <rect x="5" y="12" width="22" height="16" rx="2" fill="#FDE68A" stroke="#78350F" strokeWidth="1.5" />
            <polygon points="3,13 16,4 29,13" fill="#B91C1C" />
            <circle cx="16" cy="20" r="3.5" fill="#F59E0B" />
          </svg>
        </div>
      );
    case 'C':
      return (
        <div className="w-full h-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center">
          <svg viewBox="0 0 32 32" className="w-7 h-7" aria-hidden="true">
            <rect x="7" y="10" width="18" height="18" rx="1" fill="#94A3B8" stroke="#475569" strokeWidth="1.5" />
            <rect x="7" y="6" width="4" height="5" fill="#64748B" />
            <rect x="14" y="6" width="4" height="5" fill="#64748B" />
            <rect x="21" y="6" width="4" height="5" fill="#64748B" />
            <rect x="13" y="19" width="6" height="9" rx="3" fill="#334155" />
          </svg>
        </div>
      );
    case 'F':
      return (
        <div className="w-full h-full bg-amber-100/90 dark:bg-slate-700 flex items-center justify-center">
          <svg viewBox="0 0 32 32" className="w-7 h-7" aria-hidden="true">
            <circle cx="16" cy="17" r="10" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.5" />
            <circle cx="16" cy="17" r="7" fill="#38BDF8" />
            <circle cx="16" cy="17" r="2.5" fill="#FFFFFF" />
          </svg>
        </div>
      );
    case 'E':
      return (
        <div
          className={`w-full h-full flex items-center justify-center ${
            isExitOpen
              ? 'bg-emerald-500/90 text-white'
              : 'bg-amber-500/80 text-slate-950'
          }`}
        >
          {isExitOpen ? <ArrowRight className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
        </div>
      );
    case 'P':
      return (
        <div className="w-full h-full bg-amber-100/90 dark:bg-amber-950/35 border border-amber-200/50 dark:border-amber-900/40" />
      );
    case 'R':
      return (
        <div className="w-full h-full bg-stone-200/90 dark:bg-slate-700/80 border border-stone-300/40 dark:border-slate-600/40" />
      );
    case 'G':
    default:
      return (
        <div className="w-full h-full bg-emerald-200/65 dark:bg-emerald-950/45" />
      );
  }
};

export const VillageAdventureScreen: React.FC = () => {
  const {
    firebaseUser,
    activeLevel,
    audioSpeed,
    recordGameResult,
    recordMistake,
    navigate,
  } = useApp();

  const storageKey = `da_village_adventure_${firebaseUser?.uid || 'guest'}`;

  const [saved, setSaved] = useState<SavedAdventureState>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) return { ...DEFAULT_SAVED_STATE, ...JSON.parse(raw) };
    } catch {
      // Ignore corrupt cache
    }
    return DEFAULT_SAVED_STATE;
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        setSaved({ ...DEFAULT_SAVED_STATE, ...JSON.parse(raw) });
      }
    } catch {
      // Ignore
    }
  }, [storageKey]);

  const persistAdventure = useCallback(
    (updater: (prev: SavedAdventureState) => SavedAdventureState) => {
      setSaved((prev) => {
        const next = updater(prev);
        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
        } catch {
          // Ignore quota issues
        }
        return next;
      });
    },
    [storageKey]
  );

  const [phase, setPhase] = useState<AdventurePhase>(() =>
    saved.characterId ? 'WORLD_MAP' : 'SELECT_CHARACTER'
  );
  const [selectedCharDraft, setSelectedCharDraft] = useState<string>(
    saved.characterId || ADVENTURE_CHARACTERS[0].id
  );

  const village = useMemo(
    () =>
      ADVENTURE_VILLAGES.find((v) => v.id === saved.currentVillageId) ||
      ADVENTURE_VILLAGES[0],
    [saved.currentVillageId]
  );

  const character = useMemo(
    () =>
      ADVENTURE_CHARACTERS.find((c) => c.id === saved.characterId) ||
      ADVENTURE_CHARACTERS[0],
    [saved.characterId]
  );

  const [playerPos, setPlayerPos] = useState<{ x: number; y: number }>({
    x: village.spawnX,
    y: village.spawnY,
  });
  const [statusBanner, setStatusBanner] = useState<string>(
    'Explorez le village avec les flèches, ZQSD ou en cliquant sur les cases et les habitants.'
  );
  const [activeNpc, setActiveNpc] = useState<VillageNpc | null>(null);
  const [dialogueStepIdx, setDialogueStepIdx] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState('');
  const [dialogueOutcome, setDialogueOutcome] = useState<
    null | 'success' | 'angry'
  >(null);
  const [fledNpcIds, setFledNpcIds] = useState<string[]>([]);
  const [villageCelebration, setVillageCelebration] = useState<string | null>(null);
  const autoWalkTimerRef = useRef<number | null>(null);

  const clearAutoWalk = useCallback(() => {
    if (autoWalkTimerRef.current !== null) {
      window.clearInterval(autoWalkTimerRef.current);
      autoWalkTimerRef.current = null;
    }
  }, []);

  useEffect(() => () => clearAutoWalk(), [clearAutoWalk]);

  const enterVillage = useCallback(
    (targetVillage: AdventureVillage) => {
      clearAutoWalk();
      persistAdventure((prev) => ({
        ...prev,
        currentVillageId: targetVillage.id,
      }));
      setPlayerPos({ x: targetVillage.spawnX, y: targetVillage.spawnY });
      setActiveNpc(null);
      setDialogueOutcome(null);
      setFledNpcIds([]);
      setVillageCelebration(null);
      setStatusBanner(
        `Vous entrez dans ${targetVillage.name} (${targetVillage.subtitleFr}). Allez à la rencontre des habitants !`
      );
      setPhase('EXPLORE_VILLAGE');
    },
    [clearAutoWalk, persistAdventure]
  );

  const convincedSet = useMemo(
    () => new Set(saved.convincedNpcIds),
    [saved.convincedNpcIds]
  );
  const villageNpcsConvinced = village.npcs.filter((n) =>
    convincedSet.has(n.id)
  ).length;
  const allVillageNpcsConvinced =
    villageNpcsConvinced === village.npcs.length;

  const openNpcDialogue = useCallback(
    (npc: VillageNpc) => {
      clearAutoWalk();
      if (convincedSet.has(npc.id)) {
        setStatusBanner(
          `${npc.name} vous salue amicalement : « Weiterhin gute Reise, Freund! »`
        );
        speakGerman('Weiterhin gute Reise, Freund!', audioSpeed);
        return;
      }
      if (fledNpcIds.includes(npc.id)) {
        setStatusBanner(
          `${npc.name} est parti après l’affront. Revenez d’abord vers l’entrée du village pour calmer le jeu !`
        );
        return;
      }
      setActiveNpc(npc);
      setDialogueStepIdx(0);
      setSelectedChoice('');
      setDialogueOutcome(null);
      playSoundEffect('click');
      speakGerman(npc.steps[0].npcLineDe, audioSpeed);
    },
    [audioSpeed, clearAutoWalk, convincedSet, fledNpcIds]
  );

  const attemptMoveTo = useCallback(
    (nx: number, ny: number) => {
      if (activeNpc || phase !== 'EXPLORE_VILLAGE') return;
      if (
        ny < 0 ||
        ny >= village.grid.length ||
        nx < 0 ||
        nx >= village.grid[0].length
      ) {
        return;
      }
      const tile = village.grid[ny][nx];
      if (!WALKABLE_TILES.has(tile)) {
        return;
      }

      // Restore fled NPCs once player retreats and walks away/moves back
      if (fledNpcIds.length > 0 && nx === village.spawnX && ny === village.spawnY) {
        setFledNpcIds([]);
      }

      // Check exit gate
      if (tile === 'E') {
        if (!allVillageNpcsConvinced) {
          playSoundEffect('wrong');
          setStatusBanner(
            `Le passage est encore bloqué ! Convainquez d’abord tous les habitants de ${village.name} (${villageNpcsConvinced}/${village.npcs.length}).`
          );
          return;
        }
        playSoundEffect('levelup');
        if (village.nextVillageId) {
          const nextV = ADVENTURE_VILLAGES.find(
            (v) => v.id === village.nextVillageId
          );
          if (nextV) {
            persistAdventure((prev) => ({
              ...prev,
              unlockedVillages: Array.from(
                new Set([...prev.unlockedVillages, nextV.id])
              ),
              adventureXp: prev.adventureXp + 120,
            }));
            void recordGameResult({
              gameId: 'alltagssimulator',
              level: village.recommendedLevel,
              score: village.npcs.length,
              maxScore: village.npcs.length,
              xpEarned: 120,
              accuracy: 100,
              durationSec: 90,
              mistakesCount: 0,
            });
            enterVillage(nextV);
            return;
          }
        } else {
          setVillageCelebration(
            'Félicitations ! Vous avez traversé les 4 villages allemands et convaincu tous les habitants !'
          );
          return;
        }
      }

      setPlayerPos({ x: nx, y: ny });
      persistAdventure((prev) => ({
        ...prev,
        stepsTaken: prev.stepsTaken + 1,
      }));
      // When the player moves after retreating to spawn, fled NPCs return to their posts
      if (fledNpcIds.length > 0) {
        setFledNpcIds([]);
      }

      // Check if an unconvinced NPC stands on this tile
      const npcHere = village.npcs.find((n) => n.x === nx && n.y === ny);
      if (npcHere && !convincedSet.has(npcHere.id)) {
        openNpcDialogue(npcHere);
        return;
      }

      // Describe adjacent landmark if near one
      const nearLandmark = village.landmarks.find(
        (l) => Math.abs(l.x - nx) + Math.abs(l.y - ny) <= 1
      );
      if (nearLandmark) {
        setStatusBanner(
          `${nearLandmark.nameDe} (${nearLandmark.nameFr}) — ${nearLandmark.descriptionFr}`
        );
      }
    },
    [
      activeNpc,
      allVillageNpcsConvinced,
      convincedSet,
      enterVillage,
      fledNpcIds.length,
      openNpcDialogue,
      persistAdventure,
      phase,
      recordGameResult,
      village,
      villageNpcsConvinced,
    ]
  );

  // Keyboard movement
  useEffect(() => {
    if (phase !== 'EXPLORE_VILLAGE' || activeNpc) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      const key = e.key.toLowerCase();
      if (key === 'arrowup' || key === 'w' || key === 'z') {
        clearAutoWalk();
        attemptMoveTo(playerPos.x, playerPos.y - 1);
      } else if (key === 'arrowdown' || key === 's') {
        clearAutoWalk();
        attemptMoveTo(playerPos.x, playerPos.y + 1);
      } else if (key === 'arrowleft' || key === 'a' || key === 'q') {
        clearAutoWalk();
        attemptMoveTo(playerPos.x - 1, playerPos.y);
      } else if (key === 'arrowright' || key === 'd') {
        clearAutoWalk();
        attemptMoveTo(playerPos.x + 1, playerPos.y);
      } else if (key === ' ' || key === 'enter') {
        const adjacentNpc = village.npcs.find(
          (n) =>
            !convincedSet.has(n.id) &&
            Math.abs(n.x - playerPos.x) + Math.abs(n.y - playerPos.y) <= 1
        );
        if (adjacentNpc) {
          e.preventDefault();
          openNpcDialogue(adjacentNpc);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeNpc,
    attemptMoveTo,
    clearAutoWalk,
    convincedSet,
    openNpcDialogue,
    phase,
    playerPos,
    village.npcs,
  ]);

  const handleTileClick = (tx: number, ty: number) => {
    if (activeNpc) return;
    const npcAtTile = village.npcs.find((n) => n.x === tx && n.y === ty);
    const dist = Math.abs(tx - playerPos.x) + Math.abs(ty - playerPos.y);
    if (npcAtTile && dist <= 1) {
      openNpcDialogue(npcAtTile);
      return;
    }
    if (!WALKABLE_TILES.has(village.grid[ty][tx])) {
      const lm = village.landmarks.find((l) => l.x === tx && l.y === ty);
      if (lm) {
        setStatusBanner(`${lm.nameDe} : ${lm.descriptionDe} (${lm.descriptionFr})`);
        speakGerman(lm.descriptionDe, audioSpeed);
      }
      return;
    }

    const path = findShortestPath(
      village.grid,
      playerPos.x,
      playerPos.y,
      tx,
      ty
    );
    if (path.length === 0) return;

    clearAutoWalk();
    if (path.length === 1) {
      attemptMoveTo(path[0][0], path[0][1]);
      return;
    }

    let stepIdx = 0;
    autoWalkTimerRef.current = window.setInterval(() => {
      if (stepIdx >= path.length) {
        clearAutoWalk();
        return;
      }
      const [sx, sy] = path[stepIdx];
      stepIdx += 1;
      setPlayerPos({ x: sx, y: sy });
      persistAdventure((prev) => ({ ...prev, stepsTaken: prev.stepsTaken + 1 }));
      if (fledNpcIds.length > 0) setFledNpcIds([]);

      const npcOnStep = village.npcs.find((n) => n.x === sx && n.y === sy);
      if (npcOnStep && !convincedSet.has(npcOnStep.id)) {
        clearAutoWalk();
        openNpcDialogue(npcOnStep);
        return;
      }
      if (village.grid[sy][sx] === 'E') {
        clearAutoWalk();
        attemptMoveTo(sx, sy);
      }
    }, 150);
  };

  const currentStep = activeNpc ? activeNpc.steps[dialogueStepIdx] : null;

  const handleValidateDialogueChoice = async () => {
    if (!activeNpc || !currentStep || !selectedChoice || dialogueOutcome) return;
    const ok = selectedChoice === currentStep.correctAnswer;

    if (ok) {
      playSoundEffect('correct');
      setDialogueOutcome('success');
      speakGerman(currentStep.successReplyDe, audioSpeed);
    } else {
      playSoundEffect('wrong');
      setDialogueOutcome('angry');
      speakGerman(currentStep.insultDe, audioSpeed);
      persistAdventure((prev) => ({
        ...prev,
        insultsSuffered: prev.insultsSuffered + 1,
      }));
      void recordMistake({
        level: village.recommendedLevel,
        sourceType: 'game',
        sourceId: `${activeNpc.id}-step-${dialogueStepIdx}`,
        prompt: `[${village.name} · ${activeNpc.name}] ${currentStep.npcLineDe} — ${currentStep.questionFr}`,
        userAnswer: selectedChoice,
        correctAnswer: currentStep.correctAnswer,
        explanation: currentStep.explanationFr,
        resolved: false,
        attempts: 1,
      });
    }
  };

  const handleAdvanceOrRetreat = () => {
    if (!activeNpc || !currentStep) return;

    if (dialogueOutcome === 'angry') {
      // NPC storms off and forces player back to retreat coordinates!
      const npcName = activeNpc.name;
      const rx = activeNpc.retreatX;
      const ry = activeNpc.retreatY;
      setFledNpcIds((prev) => Array.from(new Set([...prev, activeNpc.id])));
      setActiveNpc(null);
      setDialogueOutcome(null);
      setSelectedChoice('');
      setPlayerPos({ x: rx, y: ry });
      setStatusBanner(
        `${npcName} vous a insulté et est parti ! Vous êtes forcé de revenir en arrière pour vous ressaisir avant de retenter votre chance.`
      );
      return;
    }

    if (dialogueStepIdx + 1 < activeNpc.steps.length) {
      const nextIdx = dialogueStepIdx + 1;
      setDialogueStepIdx(nextIdx);
      setSelectedChoice('');
      setDialogueOutcome(null);
      speakGerman(activeNpc.steps[nextIdx].npcLineDe, audioSpeed);
    } else {
      // NPC convinced!
      const newlyEarned = !convincedSet.has(activeNpc.id);
      const nextConvinced = Array.from(
        new Set([...saved.convincedNpcIds, activeNpc.id])
      );
      const nextItems = Array.from(
        new Set([...saved.collectedItems, activeNpc.rewardItemDe])
      );
      const nextVillageDone = village.npcs.every((n) =>
        nextConvinced.includes(n.id)
      );

      persistAdventure((prev) => ({
        ...prev,
        convincedNpcIds: nextConvinced,
        collectedItems: nextItems,
        unlockedVillages:
          nextVillageDone && village.nextVillageId
            ? Array.from(
                new Set([...prev.unlockedVillages, village.nextVillageId])
              )
            : prev.unlockedVillages,
        adventureXp: prev.adventureXp + (newlyEarned ? 45 : 0),
      }));

      if (newlyEarned) {
        playSoundEffect('levelup');
        void recordGameResult({
          gameId: 'dialogmeister',
          level: village.recommendedLevel,
          score: activeNpc.steps.length,
          maxScore: activeNpc.steps.length,
          xpEarned: 45,
          accuracy: 100,
          durationSec: 45,
          mistakesCount: 0,
        });
      }

      setStatusBanner(
        nextVillageDone
          ? `Bravo ! Tous les habitants de ${village.name} sont convaincus. Dirigez-vous vers la sortie dorée (→) pour passer au village suivant !`
          : `${activeNpc.name} vous remet « ${activeNpc.rewardItemDe} » (+45 XP) ! Continuez votre exploration du village.`
      );
      setActiveNpc(null);
      setDialogueOutcome(null);
      setSelectedChoice('');
    }
  };

  const adjacentNpc = useMemo(
    () =>
      village.npcs.find(
        (n) =>
          !fledNpcIds.includes(n.id) &&
          Math.abs(n.x - playerPos.x) + Math.abs(n.y - playerPos.y) <= 1
      ) || null,
    [fledNpcIds, playerPos, village.npcs]
  );

  // PHASE 1: Character Selection
  if (phase === 'SELECT_CHARACTER') {
    const chosen =
      ADVENTURE_CHARACTERS.find((c) => c.id === selectedCharDraft) ||
      ADVENTURE_CHARACTERS[0];

    return (
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-bold text-amber-700 dark:text-amber-400">
                  Dorf-Abenteuer RPG
                </span>
                <span aria-hidden="true">·</span>
                <span>4 villages entiers à explorer</span>
                <span aria-hidden="true">·</span>
                <span>Niveau conseillé {activeLevel}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-2">
                Choisissez votre personnage et partez à l’aventure !
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                Parcourez des villages allemands rue par rue, croisez boulangers, châtelains, horlogers et capitaines, et menez chaque discussion avec justesse. Attention : si vous répondez mal, le PNJ vous insulte, quitte les lieux et vous force à revenir en arrière !
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ADVENTURE_CHARACTERS.map((char) => {
                const selected = char.id === selectedCharDraft;
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => {
                      setSelectedCharDraft(char.id);
                      speakGerman(char.catchphraseDe, audioSpeed);
                    }}
                    className={`p-3.5 rounded-2xl border text-left transition flex items-start gap-3 ${
                      selected
                        ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/30 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-400 bg-white dark:bg-slate-900'
                    }`}
                  >
                    <CharacterPortraitSvg
                      skinColor={char.skinColor}
                      hairColor={char.hairColor}
                      tunicColor={char.tunicColor}
                      hatColor={char.hatColor}
                      mood={selected ? 'happy' : 'neutral'}
                      hatType="traveler"
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {char.name}
                      </p>
                      <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                        {char.titleFr}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                        {char.bonusFr}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  « {chosen.catchphraseDe} »
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{chosen.catchphraseFr}</p>
              </div>
              <button
                type="button"
                onClick={() => speakGerman(chosen.catchphraseDe, audioSpeed)}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-semibold shrink-0"
              >
                <Volume2 className="w-4 h-4 text-amber-600" />
                Voix
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  persistAdventure((prev) => ({
                    ...prev,
                    characterId: chosen.id,
                  }));
                  playSoundEffect('levelup');
                  setPhase('WORLD_MAP');
                }}
                className="inline-flex items-center gap-2 min-h-[46px] px-6 py-2.5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-sm font-bold whitespace-nowrap"
              >
                <Compass className="w-4 h-4" />
                Partir avec {chosen.name.split(' ')[0]}
              </button>
              <button
                type="button"
                onClick={() => navigate('games-hub')}
                className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
              >
                Retour aux 20 jeux
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[260px]">
            <SafeImage
              src={GENERATED_IMAGES.villageBanner}
              alt="Place du village allemand Sonnental"
              className="w-full h-full object-cover"
              fallbackTitle="Dorf-Abenteuer"
            />
          </div>
        </div>
      </div>
    );
  }

  // PHASE 2: World Map across all 4 Villages
  if (phase === 'WORLD_MAP') {
    return (
      <div className="space-y-6 max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CharacterPortraitSvg
              skinColor={character.skinColor}
              hairColor={character.hairColor}
              tunicColor={character.tunicColor}
              hatColor={character.hatColor}
              mood="happy"
              size="sm"
            />
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Carte des Villages — {character.name}
              </h1>
              <p className="text-xs text-slate-500 tabular-nums">
                {saved.convincedNpcIds.length} /{' '}
                {ADVENTURE_VILLAGES.reduce((acc, v) => acc + v.npcs.length, 0)} PNJ convaincus ·{' '}
                {saved.collectedItems.length} sceaux · {saved.insultsSuffered} affront(s) subis ·{' '}
                {saved.adventureXp} XP d’aventure
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPhase('SELECT_CHARACTER')}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
            >
              <UserCheck className="w-4 h-4" />
              Changer de personnage
            </button>
            <button
              type="button"
              onClick={() => {
                persistAdventure(() => ({
                  ...DEFAULT_SAVED_STATE,
                  characterId: character.id,
                }));
              }}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-rose-600 dark:text-rose-400"
            >
              <RotateCcw className="w-4 h-4" />
              Réinitialiser l’aventure
            </button>
          </div>
        </div>

        <div className="rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
          <div className="aspect-[21/9] w-full overflow-hidden border-b border-slate-200 dark:border-slate-800 relative">
            <SafeImage
              src={GENERATED_IMAGES.villageWorldMap}
              alt="Carte des 4 villages allemands"
              className="w-full h-full object-cover"
              fallbackTitle="Carte du monde germanophone"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent flex items-end p-5">
              <p className="text-xs sm:text-sm font-medium text-white">
                Explorez Sonnental, Flussschloss, Düsterwald et Nordhafen du niveau A1 jusqu’au niveau C1.
              </p>
            </div>
          </div>

          <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {ADVENTURE_VILLAGES.map((v) => {
              const unlocked = saved.unlockedVillages.includes(v.id);
              const doneCount = v.npcs.filter((n) =>
                convincedSet.has(n.id)
              ).length;
              const palette = LEVEL_COLORS[v.recommendedLevel];
              return (
                <div
                  key={v.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between transition ${
                    unlocked
                      ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                      : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-75'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className={`px-2 py-0.5 rounded font-bold ${palette.badge}`}>
                        {v.recommendedLevel}
                      </span>
                      <span className="text-slate-500 tabular-nums">
                        {doneCount} / {v.npcs.length} PNJ
                      </span>
                    </div>
                    <h2 className="mt-2.5 text-lg font-bold text-slate-900 dark:text-white">
                      {v.order}. {v.name}
                    </h2>
                    <p className={`text-xs font-semibold ${palette.textAccent}`}>
                      {v.subtitleFr}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                      {v.atmosphereFr}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                    {unlocked ? (
                      <button
                        type="button"
                        onClick={() => enterVillage(v)}
                        className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-bold"
                      >
                        {doneCount === v.npcs.length
                          ? 'Revisiter le village'
                          : 'Explorer ce village'}
                      </button>
                    ) : (
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Lock className="w-3.5 h-3.5" />
                          Village verrouillé
                        </span>
                        <button
                          type="button"
                          onClick={() => enterVillage(v)}
                          className="text-amber-700 dark:text-amber-400 font-semibold hover:underline"
                        >
                          Accès libre
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // PHASE 3: Full Interactive Village Exploration
  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* Top Village HUD */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              clearAutoWalk();
              setPhase('WORLD_MAP');
            }}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
          >
            <MapIcon className="w-4 h-4" />
            Carte des villages
          </button>
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className={`px-2 py-0.5 rounded font-bold ${LEVEL_COLORS[village.recommendedLevel].badge}`}>
                {village.recommendedLevel}
              </span>
              <span className="font-bold text-slate-900 dark:text-white text-sm">
                {village.order}. {village.name}
              </span>
              <span>— {village.subtitleFr}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold tabular-nums">
          <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
            <KeyRound className="w-4 h-4" />
            PNJ convaincus : {villageNpcsConvinced}/{village.npcs.length}
          </span>
          <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
            <ShieldAlert className="w-4 h-4" />
            Revers : {saved.insultsSuffered}
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
            <Footprints className="w-4 h-4" />
            {saved.stepsTaken} pas
          </span>
        </div>
      </div>

      {villageCelebration && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Award className="w-8 h-8 text-emerald-600 shrink-0" />
            <div>
              <h2 className="text-base font-bold text-emerald-950 dark:text-emerald-100">
                {villageCelebration}
              </h2>
              <p className="text-xs text-emerald-800 dark:text-emerald-300">
                Vous avez conquis tous les villages et amassé {saved.adventureXp} XP d’aventure.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setPhase('WORLD_MAP')}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
          >
            Voir mon diplôme sur la carte
          </button>
        </div>
      )}

      {/* Main Split: 2D Explorable Grid (8 cols) + Village Sidebar (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Explorable 12x8 Village Grid */}
        <div className="lg:col-span-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="font-medium text-slate-700 dark:text-slate-200 flex-1 min-w-[200px]">
              {statusBanner}
            </p>
            {adjacentNpc && !activeNpc && (
              <button
                type="button"
                onClick={() => openNpcDialogue(adjacentNpc)}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs shadow-xs shrink-0"
              >
                <MessageCircle className="w-4 h-4" />
                Parler à {adjacentNpc.name}
              </button>
            )}
          </div>

          <div
            className="grid grid-cols-12 rounded-2xl overflow-hidden border-2 border-slate-300 dark:border-slate-700 select-none"
            role="grid"
            aria-label={`Carte interactive du village ${village.name}`}
          >
            {village.grid.map((row, y) =>
              row.split('').map((code, x) => {
                const isPlayer = playerPos.x === x && playerPos.y === y;
                const npcHere = village.npcs.find(
                  (n) => n.x === x && n.y === y && !fledNpcIds.includes(n.id)
                );
                const npcConvinced = npcHere
                  ? convincedSet.has(npcHere.id)
                  : false;

                return (
                  <button
                    key={`${x}-${y}`}
                    type="button"
                    onClick={() => handleTileClick(x, y)}
                    className="aspect-square relative focus:z-10 hover:brightness-105 transition-transform"
                    title={
                      npcHere
                        ? `${npcHere.name} (${npcHere.roleFr})`
                        : code === 'E'
                        ? allVillageNpcsConvinced
                          ? 'Sortie ouverte vers le village suivant'
                          : 'Sortie verrouillée'
                        : `Case (${x + 1}, ${y + 1})`
                    }
                  >
                    <TileCellVisual
                      code={code}
                      isExitOpen={allVillageNpcsConvinced}
                    />

                    {/* NPC Marker */}
                    {npcHere && !isPlayer && (
                      <div className="absolute inset-0 flex items-center justify-center p-0.5">
                        <div
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center shadow-sm ${
                            npcConvinced
                              ? 'border-emerald-500 bg-emerald-100 text-emerald-800'
                              : 'border-amber-500 bg-white text-amber-700'
                          }`}
                        >
                          <span className="text-[11px] font-bold">
                            {npcConvinced ? '✓' : '!'}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Player Avatar Token */}
                    {isPlayer && (
                      <div className="absolute inset-0 flex items-center justify-center z-10 p-0.5">
                        <div
                          className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white font-bold text-xs"
                          style={{ backgroundColor: character.tunicColor }}
                        >
                          {character.name[0]}
                        </div>
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Controls Bar: Tactile D-Pad + Legend */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Aller à gauche"
                onClick={() => attemptMoveTo(playerPos.x - 1, playerPos.y)}
                className="w-10 h-10 rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="flex flex-col gap-1">
                <button
                  type="button"
                  aria-label="Aller en haut"
                  onClick={() => attemptMoveTo(playerPos.x, playerPos.y - 1)}
                  className="w-10 h-10 rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Aller en bas"
                  onClick={() => attemptMoveTo(playerPos.x, playerPos.y + 1)}
                  className="w-10 h-10 rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                aria-label="Aller à droite"
                onClick={() => attemptMoveTo(playerPos.x + 1, playerPos.y)}
                className="w-10 h-10 rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-xs text-slate-500 ml-2 hidden sm:inline">
                Flèches / ZQSD ou clic sur la carte
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
              <span>! = Habitant à convaincre</span>
              <span aria-hidden="true">·</span>
              <span>✓ = Convaincu</span>
              <span aria-hidden="true">·</span>
              <span>→ = Sortie du village</span>
            </div>
          </div>
        </div>

        {/* Right: Hero Backpack + Village NPCs List */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <div className="flex items-center gap-3">
              <CharacterPortraitSvg
                skinColor={character.skinColor}
                hairColor={character.hairColor}
                tunicColor={character.tunicColor}
                hatColor={character.hatColor}
                mood="happy"
                size="sm"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {character.name}
                </p>
                <p className="text-xs text-slate-500">{character.titleFr}</p>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 mb-2">
                <Backpack className="w-3.5 h-3.5 text-amber-600" />
                Besace des récompenses ({saved.collectedItems.length})
              </p>
              {saved.collectedItems.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Réussissez des discussions avec les villageois pour gagner leurs sceaux.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {saved.collectedItems.map((item) => (
                    <span
                      key={item}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 font-medium"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Habitants de {village.name} ({villageNpcsConvinced}/{village.npcs.length})
            </h2>
            <div className="space-y-2">
              {village.npcs.map((npc) => {
                const done = convincedSet.has(npc.id);
                const fled = fledNpcIds.includes(npc.id);
                return (
                  <button
                    key={npc.id}
                    type="button"
                    onClick={() => handleTileClick(npc.x, npc.y)}
                    className={`w-full p-2.5 rounded-xl border text-left flex items-center gap-2.5 transition ${
                      done
                        ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20'
                        : fled
                        ? 'border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/20 opacity-75'
                        : 'border-slate-200 dark:border-slate-800 hover:border-amber-500'
                    }`}
                  >
                    <CharacterPortraitSvg
                      skinColor={npc.skinColor}
                      hairColor={npc.hairColor}
                      tunicColor={npc.outfitColor}
                      hatType={npc.hatType}
                      mood={done ? 'happy' : fled ? 'angry' : 'neutral'}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {npc.name}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {npc.locationLabel}
                      </p>
                    </div>
                    <span className="text-[11px] font-bold shrink-0">
                      {done ? (
                        <span className="text-emerald-600">Convaincu</span>
                      ) : fled ? (
                        <span className="text-rose-600">Parti</span>
                      ) : (
                        <span className="text-amber-600">Aller →</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* NPC Branching Dialogue Modal */}
      {activeNpc && currentStep && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label={`Discussion avec ${activeNpc.name}`}
        >
          <div className="w-full max-w-2xl rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-6 sm:p-7 space-y-5 shadow-xl my-auto">
            {/* Portraits Header */}
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <CharacterPortraitSvg
                  skinColor={activeNpc.skinColor}
                  hairColor={activeNpc.hairColor}
                  tunicColor={activeNpc.outfitColor}
                  hatType={activeNpc.hatType}
                  mood={
                    dialogueOutcome === 'angry'
                      ? 'angry'
                      : dialogueOutcome === 'success'
                      ? 'happy'
                      : 'neutral'
                  }
                  size="md"
                />
                <div>
                  <p className="text-xs text-slate-500">
                    {activeNpc.roleFr} · Échange {dialogueStepIdx + 1}/{activeNpc.steps.length}
                  </p>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {activeNpc.name}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakGerman(currentStep.npcLineDe, audioSpeed)}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
                >
                  <Volume2 className="w-4 h-4 text-amber-600" />
                  Écouter
                </button>
              </div>
            </div>

            {/* NPC Speech Bubble */}
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4 space-y-1.5">
              <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                « {currentStep.npcLineDe} »
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {currentStep.npcLineFr}
              </p>
            </div>

            {/* Player Question */}
            <div className="space-y-3">
              <p className="text-xs font-bold text-amber-700 dark:text-amber-400">
                {character.name.split(' ')[0]} doit répondre : {currentStep.questionFr}
              </p>
              <div className="space-y-2">
                {currentStep.options.map((opt, idx) => {
                  const chosen = selectedChoice === opt;
                  const right =
                    dialogueOutcome !== null && opt === currentStep.correctAnswer;
                  const wrong =
                    dialogueOutcome === 'angry' &&
                    chosen &&
                    opt !== currentStep.correctAnswer;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={dialogueOutcome !== null}
                      onClick={() => setSelectedChoice(opt)}
                      className={`w-full min-h-[46px] px-4 py-2.5 rounded-2xl border text-left text-xs sm:text-sm font-semibold transition flex items-center gap-3 ${
                        right
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100'
                          : wrong
                          ? 'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100'
                          : chosen
                          ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-slate-900 dark:text-white'
                          : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                      }`}
                    >
                      <span className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="flex-1">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Outcome: Success OR Angry Insult & Forced Retreat */}
            {dialogueOutcome === 'success' && (
              <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-300 dark:border-emerald-800 p-4 space-y-2">
                <p className="text-sm font-bold text-emerald-900 dark:text-emerald-100 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  {currentStep.successReplyDe}
                </p>
                <p className="text-xs text-emerald-800 dark:text-emerald-200">
                  {currentStep.successReplyFr}
                </p>
                <p className="text-xs text-slate-700 dark:text-slate-300 pt-1 border-t border-emerald-200/70 dark:border-emerald-800/70">
                  <strong>Astuce :</strong> {currentStep.explanationFr}
                </p>
              </div>
            )}

            {dialogueOutcome === 'angry' && (
              <div className="rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-bold text-red-900 dark:text-red-100 flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                    {activeNpc.name} s’emporte et quitte les lieux !
                  </p>
                  <button
                    type="button"
                    onClick={() => speakGerman(currentStep.insultDe, audioSpeed)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-red-200 dark:border-red-800 text-xs font-semibold shrink-0"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-red-600" />
                    Réécouter
                  </button>
                </div>
                <p className="text-sm font-bold italic text-red-800 dark:text-red-200">
                  « {currentStep.insultDe} »
                </p>
                <p className="text-xs text-red-700 dark:text-red-300">
                  ({currentStep.insultFr})
                </p>
                <div className="pt-2 border-t border-red-200/80 dark:border-red-800/60 text-xs text-slate-800 dark:text-slate-200 space-y-1">
                  <p>
                    <strong>Réponse attendue :</strong> {currentStep.correctAnswer}
                  </p>
                  <p>{currentStep.explanationFr}</p>
                </div>
              </div>
            )}

            {/* Modal Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {dialogueOutcome === null ? (
                <>
                  <button
                    type="button"
                    onClick={() => setActiveNpc(null)}
                    className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold"
                  >
                    Reporter la discussion
                  </button>
                  <button
                    type="button"
                    disabled={!selectedChoice}
                    onClick={() => void handleValidateDialogueChoice()}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 text-xs font-bold disabled:opacity-50"
                  >
                    Répondre à {activeNpc.name}
                  </button>
                </>
              ) : dialogueOutcome === 'angry' ? (
                <button
                  type="button"
                  onClick={handleAdvanceOrRetreat}
                  className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-red-600 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Revenir en arrière (retour à la rue précédente)
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleAdvanceOrRetreat}
                  className="w-full min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  {dialogueStepIdx + 1 < activeNpc.steps.length
                    ? 'Poursuivre la discussion →'
                    : `Recevoir « ${activeNpc.rewardItemDe} » (+45 XP)`}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
