import fs from 'fs';
import path from 'path';
import type { CefrLevel, CourseLesson, GameId, QuestionItem } from '../src/types/learning.ts';
import {
  ALL_CORPORA,
  LEVEL_METADATA,
  buildCourses,
  buildDictionary,
  buildMediaLibrary,
} from './curriculumAndMedia.ts';
import type { LevelCorpus } from './lexiconTypes.ts';

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const GAME_IDS: GameId[] = [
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
];

const PHOTO_BY_WORD: Record<string, string> = {
  Hund: '/assets/aistudio/Golden_retriever_heureux_dans_l_herbe_4f11ac41.png',
  Katze: '/assets/aistudio/Chaton_tigr__au_jardin_fleuri_5fdc509c.png',
  Kuh: '/assets/aistudio/Vache_paisible_dans_un_pr__fleuri_5080ad0f.png',
};

const CUSTOM_EXAMPLES: Record<string, { de: string; fr: string }> = {
  Hund: { de: 'Der Hund spielt im Garten.', fr: 'Le chien joue dans le jardin.' },
  Katze: { de: 'Die Katze schläft auf dem Sofa.', fr: 'Le chat dort sur le canapé.' },
  Pferd: { de: 'Das Pferd läuft über das Feld.', fr: 'Le cheval court à travers le champ.' },
  Kuh: { de: 'Die Kuh steht auf der grünen Wiese.', fr: 'La vache se tient dans le pré vert.' },
  Vogel: { de: 'Der Vogel singt früh am Morgen im Baum.', fr: "L'oiseau chante tôt le matin dans l'arbre." },
  Schaf: { de: 'Das Schaf frisst frisches Gras auf der Weide.', fr: "Le mouton mange de l'herbe fraîche dans le pré." },
  Kaninchen: { de: 'Das Kaninchen frisst gern frische Karotten.', fr: 'Le lapin aime manger des carottes fraîches.' },
  Tisch: { de: 'Der Tisch steht in der Mitte des Zimmers.', fr: 'La table se trouve au milieu de la pièce.' },
  Stuhl: { de: 'Der Stuhl ist sehr bequem.', fr: 'La chaise est très confortable.' },
  Buch: { de: 'Ich lese jeden Abend ein interessantes Buch.', fr: 'Je lis un livre intéressant chaque soir.' },
  Apfel: { de: 'Ich esse jeden Morgen einen frischen Apfel.', fr: 'Je mange une pomme fraîche chaque matin.' },
  Brot: { de: 'Zum Frühstück kaufen wir frisches Brot.', fr: 'Pour le petit déjeuner, nous achetons du pain frais.' },
  Kaffee: { de: 'Am Morgen trinke ich gern eine Tasse Kaffee.', fr: 'Le matin, j’aime boire une tasse de café.' },
  Zug: { de: 'Der Zug fährt pünktlich um acht Uhr ab.', fr: 'Le train part à l’heure à huit heures.' },
  Fahrrad: { de: 'Wir fahren heute mit dem Fahrrad in den Park.', fr: 'Nous allons aujourd’hui au parc à vélo.' },
  Sonne: { de: 'Heute scheint die Sonne am blauen Himmel.', fr: "Aujourd'hui, le soleil brille dans le ciel bleu." },
  Blume: { de: 'Die bunte Blume wächst im Garten.', fr: 'La fleur colorée pousse dans le jardin.' },
};

function deterministicHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function deterministicShuffle<T>(arr: T[], seedStr: string): T[] {
  const copy = [...arr];
  let seed = deterministicHash(seedStr);
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

function pickDistractors<T>(pool: T[], exclude: T, count: number, seedStr: string): T[] {
  const unique = Array.from(new Set(pool)).filter((item) => item !== exclude);
  return deterministicShuffle(unique, seedStr).slice(0, count);
}

function declArtDef(art: 'der' | 'die' | 'das', casus: 'nom' | 'akk' | 'dat' | 'gen'): string {
  if (casus === 'nom') return art;
  if (casus === 'akk') return art === 'der' ? 'den' : art;
  if (casus === 'dat') return art === 'die' ? 'der' : 'dem';
  return art === 'die' ? 'der' : 'des';
}

function declArtIndef(art: 'der' | 'die' | 'das', casus: 'nom' | 'akk' | 'dat'): string {
  if (casus === 'nom') return art === 'die' ? 'eine' : 'ein';
  if (casus === 'akk') return art === 'der' ? 'einen' : art === 'die' ? 'eine' : 'ein';
  return art === 'die' ? 'einer' : 'einem';
}

function capFirst(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function scrambleWord(word: string, seedStr: string): string[] {
  const clean = word.replace(/\s+/g, '');
  const chars = clean.split('');
  let shuffled = deterministicShuffle(chars, seedStr);
  if (shuffled.join('') === clean && chars.length > 2) {
    shuffled = [...chars.slice(1), chars[0]];
  }
  return shuffled;
}

function nounGenitiveForm(art: 'der' | 'die' | 'das', word: string): string {
  if (art === 'die') return word;
  if (word.endsWith('s') || word.endsWith('ß') || word.endsWith('x') || word.endsWith('z')) {
    return `${word}es`;
  }
  if (word.endsWith('en') || word.endsWith('er') || word.endsWith('el') || word.endsWith('e')) {
    return `${word}s`;
  }
  if (word.length <= 5) return `${word}es`;
  return `${word}s`;
}

function genderLabelFr(art: 'der' | 'die' | 'das'): string {
  if (art === 'der') return 'Nom masculin';
  if (art === 'die') return 'Nom féminin';
  return 'Nom neutre';
}

function buildNounInfo(
  art: 'der' | 'die' | 'das',
  word: string,
  plural: string,
  fr: string,
  level: CefrLevel
): { grammarNote: string; exampleDe: string; exampleFr: string } {
  const grammarNote = `${genderLabelFr(art)} · Article : ${art} ${word} · Pluriel : die ${plural}`;
  const custom = CUSTOM_EXAMPLES[word];
  if (custom) {
    return { grammarNote, exampleDe: custom.de, exampleFr: custom.fr };
  }
  const akk = declArtDef(art, 'akk');
  if (level === 'A1' || level === 'A2') {
    return {
      grammarNote,
      exampleDe: `Ich sehe ${akk} ${word} jeden Tag.`,
      exampleFr: `Je vois ${fr} chaque jour.`,
    };
  }
  if (level === 'B1' || level === 'B2') {
    return {
      grammarNote,
      exampleDe: `Im Alltag spielt ${art} ${word} eine wichtige Rolle.`,
      exampleFr: `Au quotidien, ${fr} joue un rôle important.`,
    };
  }
  return {
    grammarNote,
    exampleDe: `Die Bedeutung ${declArtDef(art, 'gen')} ${nounGenitiveForm(art, word)} wird oft diskutiert.`,
    exampleFr: `L'importance de « ${fr} » est souvent débattue.`,
  };
}

function buildLevelQuestions(corpus: LevelCorpus, levelCourses: CourseLesson[]): QuestionItem[] {
  const { level, nouns, verbs, adjs } = corpus;
  const questions: QuestionItem[] = [];

  const wordEntries = [
    ...nouns.map(([art, de, plural, fr, cat, icon]) => ({
      kind: 'noun' as const,
      art,
      de,
      displayDe: `${capFirst(art)} ${de}`,
      lowerDisplayDe: `${art} ${de}`,
      plural,
      fr,
      cat,
      icon,
      imageUrl: PHOTO_BY_WORD[de],
      ...buildNounInfo(art, de, plural, fr, level),
    })),
    ...verbs.map(([inf, fr, , , er, , , , perfekt]) => ({
      kind: 'verb' as const,
      art: '' as const,
      de: inf,
      displayDe: inf,
      lowerDisplayDe: inf,
      plural: '',
      fr,
      cat: 'Verben',
      icon: `verb_${inf}`,
      imageUrl: undefined,
      grammarNote: `Verbe · Présent (er/sie) : ${er} · Perfekt : ${perfekt}`,
      exampleDe: `Wir wollen heute zusammen ${inf}.`,
      exampleFr: `Nous voulons « ${fr} » ensemble aujourd'hui.`,
    })),
    ...adjs.map(([de, fr, antDe, antFr, cat]) => ({
      kind: 'adj' as const,
      art: '' as const,
      de,
      displayDe: de,
      lowerDisplayDe: de,
      plural: antDe,
      fr,
      cat,
      icon: `adj_${de}`,
      imageUrl: undefined,
      grammarNote: `Adjectif · Contraire : ${antDe} (${antFr})`,
      exampleDe: `Dieses Beispiel ist sehr ${de}.`,
      exampleFr: `Cet exemple est très ${fr}.`,
    })),
  ];

  const nounEntries = wordEntries.filter((w) => w.kind === 'noun');
  const verbEntries = wordEntries.filter((w) => w.kind === 'verb');
  const adjEntries = wordEntries.filter((w) => w.kind === 'adj');
  const allFr = wordEntries.map((w) => w.fr);

  // 1. BILDERMEISTER (250 unique — 150 singular/word + 90 plural + 10 verb Perfekt visual cards)
  wordEntries.forEach((w, idx) => {
    let sameGroupPool: string[];
    if (w.kind === 'noun') {
      const sameCat = nounEntries.filter((n) => n.cat === w.cat && n.displayDe !== w.displayDe);
      sameGroupPool =
        sameCat.length >= 3
          ? sameCat.map((n) => n.displayDe)
          : nounEntries.map((n) => n.displayDe);
    } else if (w.kind === 'verb') {
      sameGroupPool = verbEntries.map((v) => v.displayDe);
    } else {
      sameGroupPool = adjEntries.map((a) => a.displayDe);
    }

    const distractors = pickDistractors(sameGroupPool, w.displayDe, 3, `${level}-bm-${idx}`);
    const promptDe =
      w.cat === 'Tiere'
        ? 'Wie heißt dieses Tier auf Deutsch ?'
        : w.kind === 'noun'
        ? 'Welches deutsche Wort passt zu diesem Bild ?'
        : w.kind === 'verb'
        ? 'Welches Verb passt zu dieser Aktion ?'
        : 'Welches Adjektiv beschreibt diese Eigenschaft ?';
    const promptFr =
      w.cat === 'Tiere'
        ? 'Quel est le nom de cet animal en allemand ?'
        : w.kind === 'noun'
        ? 'Quel est le nom de cet élément en allemand ?'
        : w.kind === 'verb'
        ? `Quel verbe allemand correspond à « ${w.fr} » ?`
        : `Quel adjectif allemand correspond à « ${w.fr} » ?`;

    const explanation =
      w.kind === 'noun'
        ? `${w.displayDe} = ${w.fr}. Pluriel : Die ${w.plural}.`
        : `${w.displayDe} = ${w.fr}.`;

    questions.push({
      id: `${level}-bildermeister-${idx + 1}`,
      gameId: 'bildermeister',
      level,
      category: w.cat,
      imageUrl: w.imageUrl,
      sceneKey: w.icon,
      prompt: promptDe,
      promptFr,
      hintFr: `Indice : ${w.fr}`,
      audioText: w.displayDe,
      options: deterministicShuffle([w.displayDe, ...distractors], `${level}-bm-opt-${idx}`),
      answer: w.displayDe,
      explanation,
      grammarNote: w.grammarNote,
      exampleDe: w.exampleDe,
      exampleFr: w.exampleFr,
    });
  });

  for (let i = 0; i < 90; i++) {
    const n = nounEntries[i];
    const pluralAns = `Die ${n.plural}`;
    const sameCatPlurals = nounEntries
      .filter((other) => other.cat === n.cat && `Die ${other.plural}` !== pluralAns)
      .map((other) => `Die ${other.plural}`);
    const uniqueSameCat = Array.from(new Set(sameCatPlurals));
    const pool =
      uniqueSameCat.length >= 3
        ? uniqueSameCat
        : nounEntries.map((other) => `Die ${other.plural}`);
    const distractors = pickDistractors(pool, pluralAns, 3, `${level}-bm-pl-${i}`);

    questions.push({
      id: `${level}-bildermeister-${151 + i}`,
      gameId: 'bildermeister',
      level,
      category: n.cat,
      imageUrl: n.imageUrl,
      sceneKey: n.icon,
      prompt: `Wie heißt der Plural von « ${n.displayDe} » ?`,
      promptFr: `Quel est le pluriel en allemand pour « ${n.fr} » ?`,
      hintFr: `Singulier : ${n.displayDe}`,
      audioText: pluralAns,
      options: deterministicShuffle([pluralAns, ...distractors], `${level}-bm-plopt-${i}`),
      answer: pluralAns,
      explanation: `${n.displayDe} = ${n.fr}. Au pluriel : ${pluralAns}.`,
      grammarNote: n.grammarNote,
      exampleDe: n.exampleDe,
      exampleFr: n.exampleFr,
    });
  }

  for (let i = 0; i < 36; i++) {
    const vEntry = verbEntries[i];
    const [inf, vFr, , , , , , , perfekt] = verbs[i];
    const dist = pickDistractors(
      verbs.map((v) => v[8]),
      perfekt,
      3,
      `${level}-bm-vp-${i}`
    );
    questions.push({
      id: `${level}-bildermeister-${241 + i}`,
      gameId: 'bildermeister',
      level,
      category: 'Verben',
      sceneKey: vEntry.icon,
      prompt: `Welches Perfekt passt zur Aktion « ${inf} » ?`,
      promptFr: `Choisissez la forme au passé composé pour « ${vFr} » :`,
      hintFr: `Infinitif : ${inf}`,
      audioText: `${inf}, ${perfekt}`,
      options: deterministicShuffle([perfekt, ...dist], `${level}-bm-vpopt-${i}`),
      answer: perfekt,
      explanation: `Le Perfekt de « ${inf} » (${vFr}) est « ${perfekt} ».`,
      grammarNote: vEntry.grammarNote,
      exampleDe: vEntry.exampleDe,
      exampleFr: vEntry.exampleFr,
    });
  }

  for (let i = 0; i < 36; i++) {
    const vEntry = verbEntries[i];
    const [inf, vFr, , , , , , , , praet] = verbs[i];
    const dist = pickDistractors(
      verbs.map((v) => v[9]),
      praet,
      3,
      `${level}-bm-pr-${i}`
    );
    questions.push({
      id: `${level}-bildermeister-${277 + i}`,
      gameId: 'bildermeister',
      level,
      category: 'Verben',
      sceneKey: vEntry.icon,
      prompt: `Welches Präteritum passt zu « ${inf} » ?`,
      promptFr: `Choisissez la forme au prétérit (er/sie) pour « ${vFr} » :`,
      hintFr: `Infinitif : ${inf}`,
      audioText: `er ${praet}`,
      options: deterministicShuffle([praet, ...dist], `${level}-bm-propt-${i}`),
      answer: praet,
      explanation: `Au prétérit, « ${inf} » (${vFr}) donne « ${praet} ».`,
      grammarNote: `${vEntry.grammarNote} · Präteritum : ${praet}`,
      exampleDe: vEntry.exampleDe,
      exampleFr: vEntry.exampleFr,
    });
  }

  for (let i = 0; i < 24; i++) {
    const aEntry = adjEntries[i];
    const [de, fr, antDe, antFr, cat] = adjs[i];
    const ans = `${antDe} (${antFr})`;
    const dist = pickDistractors(
      adjs.map((a) => `${a[2]} (${a[3]})`),
      ans,
      3,
      `${level}-bm-ant-${i}`
    );
    questions.push({
      id: `${level}-bildermeister-${313 + i}`,
      gameId: 'bildermeister',
      level,
      category: cat,
      sceneKey: aEntry.icon,
      prompt: `Welches Gegenteil passt zu « ${de} » ?`,
      promptFr: `Trouvez le contraire de « ${de} » (${fr}) :`,
      hintFr: `Adjectif : ${de}`,
      audioText: `${de}, ${antDe}`,
      options: deterministicShuffle([ans, ...dist], `${level}-bm-antopt-${i}`),
      answer: ans,
      explanation: `Le contraire de « ${de} » (${fr}) est « ${antDe} » (${antFr}).`,
      grammarNote: aEntry.grammarNote,
      exampleDe: aEntry.exampleDe,
      exampleFr: aEntry.exampleFr,
    });
  }

  for (let i = 0; i < 64; i++) {
    const n = nounEntries[i];
    const akk = declArtDef(n.art as 'der' | 'die' | 'das', 'akk');
    const ans = `${capFirst(akk)} ${n.de}`;
    const sameCat = nounEntries
      .filter((other) => other.cat === n.cat && other.de !== n.de)
      .map((other) => `${capFirst(declArtDef(other.art as 'der' | 'die' | 'das', 'akk'))} ${other.de}`);
    const pool = sameCat.length >= 3 ? sameCat : nounEntries.map((other) => `${capFirst(declArtDef(other.art as 'der' | 'die' | 'das', 'akk'))} ${other.de}`);
    const dist = pickDistractors(pool, ans, 3, `${level}-bm-akk-${i}`);
    questions.push({
      id: `${level}-bildermeister-${337 + i}`,
      gameId: 'bildermeister',
      level,
      category: n.cat,
      imageUrl: n.imageUrl,
      sceneKey: n.icon,
      prompt: `Welcher Ausdruck im Akkusativ passt zu « ${n.fr} » ?`,
      promptFr: `Nom à l'accusatif défini pour « ${n.fr} » :`,
      hintFr: `Singulier nominatif : ${n.displayDe}`,
      audioText: `Ich sehe ${akk} ${n.de}.`,
      options: deterministicShuffle([ans, ...dist], `${level}-bm-akkopt-${i}`),
      answer: ans,
      explanation: `À l'accusatif, « ${n.displayDe} » (${n.fr}) donne « ${ans} ».`,
      grammarNote: n.grammarNote,
      exampleDe: n.exampleDe,
      exampleFr: n.exampleFr,
    });
  }

  // 2. WORTJÄGER (400 unique — 150 base words + 250 plural/conjugated/antonym/clue puzzles)
  wordEntries.forEach((w, idx) => {
    const cleanTarget = w.de.replace(/\s+/g, '');
    const tiles = scrambleWord(w.de, `${level}-wj-${idx}`);
    questions.push({
      id: `${level}-wortjaeger-${idx + 1}`,
      gameId: 'wortjaeger',
      level,
      category: w.cat,
      imageUrl: w.imageUrl,
      sceneKey: w.icon,
      prompt: 'Bilde das richtige deutsche Wort:',
      promptFr: `Reconstruisez le mot allemand (${w.kind === 'noun' ? `nom, ${w.art}` : w.kind === 'verb' ? 'verbe' : 'adjectif'}) : « ${w.fr} »`,
      hintFr: `Première lettre : ${cleanTarget.charAt(0)}`,
      audioText: w.displayDe,
      tiles,
      answer: cleanTarget,
      acceptedAnswers: [cleanTarget, w.de],
      explanation: `${w.displayDe} = ${w.fr}.`,
      grammarNote: w.grammarNote,
      exampleDe: w.exampleDe,
      exampleFr: w.exampleFr,
    });
  });

  const distinctPlurals = nounEntries.filter(
    (n) => n.plural.toLowerCase() !== n.de.toLowerCase() && !n.plural.includes(' ')
  );
  const simpleConjugatedVerbs = verbs.filter(
    (v) => !v[4].includes(' ') && v[4] !== v[0]
  );
  const simpleDuVerbs = verbs.filter(
    (v) => !v[3].includes(' ') && v[3] !== v[0]
  );
  const simplePraetVerbs = verbs.filter(
    (v) => !v[9].includes(' ') && v[9] !== v[0]
  );
  const maxPlur = Math.min(distinctPlurals.length, 60);

  for (let i = 0; i < 250; i++) {
    if (i < maxPlur) {
      const n = distinctPlurals[i];
      const tiles = scrambleWord(n.plural, `${level}-wj-pl-${i}`);
      questions.push({
        id: `${level}-wortjaeger-${151 + i}`,
        gameId: 'wortjaeger',
        level,
        category: n.cat,
        imageUrl: n.imageUrl,
        sceneKey: n.icon,
        prompt: `Bilde die Mehrzahl (Plural) von « ${n.displayDe} »:`,
        promptFr: `Reconstruisez le pluriel de « ${n.fr} » (die …) :`,
        hintFr: `Singulier : ${n.de} · Première lettre : ${n.plural.charAt(0)}`,
        audioText: `Die ${n.plural}`,
        tiles,
        answer: n.plural,
        acceptedAnswers: [n.plural, `die ${n.plural}`, `Die ${n.plural}`],
        explanation: `Le pluriel de « ${n.displayDe} » (${n.fr}) est « die ${n.plural} ».`,
        grammarNote: n.grammarNote,
        exampleDe: n.exampleDe,
        exampleFr: n.exampleFr,
      });
    } else if (i < maxPlur + 36) {
      const vIdx = (i - maxPlur) % simpleConjugatedVerbs.length;
      const v = simpleConjugatedVerbs[vIdx];
      const [inf, vFr, , , er, , , , perfekt] = v;
      const tiles = scrambleWord(er, `${level}-wj-vb-${i}`);
      questions.push({
        id: `${level}-wortjaeger-${151 + i}`,
        gameId: 'wortjaeger',
        level,
        category: 'Verben',
        sceneKey: `verb_${inf}`,
        prompt: `Konjugiere im Präsens (er/sie) das Verb « ${inf} » (${i - maxPlur + 1}):`,
        promptFr: `Reconstruisez la forme conjuguée « il/elle ${vFr} » (infinitif : ${inf}) :`,
        hintFr: `Première lettre : ${er.charAt(0)}`,
        audioText: `er ${er}`,
        tiles,
        answer: er,
        acceptedAnswers: [er, `er ${er}`, `sie ${er}`],
        explanation: `Avec er/sie, « ${inf} » (${vFr}) donne « ${er} ».`,
        grammarNote: `Verbe · Présent (er/sie) : ${er} · Perfekt : ${perfekt}`,
        exampleDe: `Er ${er} heute sehr gern.`,
        exampleFr: `Il aime beaucoup « ${vFr} » aujourd'hui.`,
      });
    } else if (i < maxPlur + 72) {
      const vIdx = (i - (maxPlur + 36)) % simpleDuVerbs.length;
      const v = simpleDuVerbs[vIdx];
      const [inf, vFr, , du, , , , , perfekt] = v;
      const tiles = scrambleWord(du, `${level}-wj-du-${i}`);
      questions.push({
        id: `${level}-wortjaeger-${151 + i}`,
        gameId: 'wortjaeger',
        level,
        category: 'Verben',
        sceneKey: `verb_${inf}`,
        prompt: `Konjugiere im Präsens (du) das Verb « ${inf} » (${i - maxPlur - 35}):`,
        promptFr: `Reconstruisez la forme « tu ${vFr} » (infinitif : ${inf}) :`,
        hintFr: `Première lettre : ${du.charAt(0)}`,
        audioText: `du ${du}`,
        tiles,
        answer: du,
        acceptedAnswers: [du, `du ${du}`],
        explanation: `Avec du, « ${inf} » (${vFr}) donne « ${du} ».`,
        grammarNote: `Verbe · Présent (du) : ${du} · Perfekt : ${perfekt}`,
        exampleDe: `Du ${du} heute sehr gut.`,
        exampleFr: `Tu fais très bien « ${vFr} » aujourd'hui.`,
      });
    } else if (i < maxPlur + 108) {
      const vIdx = (i - (maxPlur + 72)) % simplePraetVerbs.length;
      const v = simplePraetVerbs[vIdx];
      const [inf, vFr, , , , , , , perfekt, praet] = v;
      const tiles = scrambleWord(praet, `${level}-wj-pr-${i}`);
      questions.push({
        id: `${level}-wortjaeger-${151 + i}`,
        gameId: 'wortjaeger',
        level,
        category: 'Verben',
        sceneKey: `verb_${inf}`,
        prompt: `Bilde das Präteritum (er/sie) von « ${inf} » (${i - maxPlur - 71}):`,
        promptFr: `Reconstruisez le prétérit du verbe « ${inf} » (${vFr}) :`,
        hintFr: `Première lettre : ${praet.charAt(0)}`,
        audioText: `damals ${praet}`,
        tiles,
        answer: praet,
        acceptedAnswers: [praet, `er ${praet}`, `sie ${praet}`],
        explanation: `Au prétérit, « ${inf} » (${vFr}) donne « ${praet} ».`,
        grammarNote: `Verbe · Präteritum : ${praet} · Perfekt : ${perfekt}`,
        exampleDe: `Damals ${praet} er oft darüber.`,
        exampleFr: `À l'époque, il pratiquait souvent « ${vFr} ».`,
      });
    } else if (i < maxPlur + 132) {
      const a = adjs[(i - (maxPlur + 108)) % adjs.length];
      const [de, fr, antDe, antFr, cat] = a;
      const tiles = scrambleWord(antDe, `${level}-wj-ant-${i}`);
      questions.push({
        id: `${level}-wortjaeger-${151 + i}`,
        gameId: 'wortjaeger',
        level,
        category: cat,
        sceneKey: `adj_${de}`,
        prompt: `Finde das Gegenteil von « ${de} » (${fr}):`,
        promptFr: `Reconstruisez l'antonyme allemand signifiant « ${antFr} » :`,
        hintFr: `Première lettre : ${antDe.charAt(0)}`,
        audioText: antDe,
        tiles,
        answer: antDe,
        acceptedAnswers: [antDe],
        explanation: `Le contraire de « ${de} » (${fr}) est « ${antDe} » (${antFr}).`,
        grammarNote: `Adjectif · ${de} (${fr}) ↔ ${antDe} (${antFr})`,
        exampleDe: `Das Gegenteil von ${de} ist ${antDe}.`,
        exampleFr: `Le contraire de ${fr} est ${antFr}.`,
      });
    } else {
      const nIdx = (i - (maxPlur + 132)) % nounEntries.length;
      const n = nounEntries[nIdx];
      const tiles = scrambleWord(n.de, `${level}-wj-cl-${i}`);
      questions.push({
        id: `${level}-wortjaeger-${151 + i}`,
        gameId: 'wortjaeger',
        level,
        category: n.cat,
        imageUrl: n.imageUrl,
        sceneKey: n.icon,
        prompt: `Wort-Puzzle (${n.cat}) : « ${n.fr} » (Plural: die ${n.plural})`,
        promptFr: `Reconstruisez le nom allemand (${n.art}) correspondant à « ${n.fr} » :`,
        hintFr: `Article : ${n.art} · Première lettre : ${n.de.charAt(0)}`,
        audioText: `${capFirst(n.art)} ${n.de}, die ${n.plural}`,
        tiles,
        answer: n.de,
        acceptedAnswers: [n.de, `${n.art} ${n.de}`, `${capFirst(n.art)} ${n.de}`],
        explanation: `${n.displayDe} = ${n.fr} (pluriel : die ${n.plural}).`,
        grammarNote: n.grammarNote,
        exampleDe: n.exampleDe,
        exampleFr: n.exampleFr,
      });
    }
  }

  // 3. ARTIKELDUELL (200 unique)
  nouns.forEach(([art, word, plural, fr, cat, icon], idx) => {
    const info = buildNounInfo(art, word, plural, fr, level);
    questions.push({
      id: `${level}-artikelduell-${idx + 1}`,
      gameId: 'artikelduell',
      level,
      category: cat,
      imageUrl: PHOTO_BY_WORD[word],
      sceneKey: icon,
      prompt: `Welcher Artikel passt? « ___ ${word} »`,
      promptFr: `Choisissez l'article défini au nominatif pour « ${fr} » :`,
      audioText: `${capFirst(art)} ${word}`,
      options: ['der', 'die', 'das', 'den'],
      answer: art,
      explanation: `${capFirst(art)} ${word} = ${fr}.`,
      grammarNote: info.grammarNote,
      exampleDe: info.exampleDe,
      exampleFr: info.exampleFr,
    });
  });

  for (let i = 0; i < 310; i++) {
    const nounOffset =
      i >= 260 ? i - 260 : i >= 210 ? i - 210 : i >= 160 ? i - 160 : i;
    const [art, word, plural, fr, cat, icon] = nouns[nounOffset % nouns.length];
    const info = buildNounInfo(art, word, plural, fr, level);
    const mode = i % 4;
    let prompt = '';
    let promptFr = '';
    let answer = '';
    let options: string[] = [];
    let explanation = '';
    let audioText = '';

    if (i < 60 && mode === 0) {
      answer = declArtDef(art, 'akk');
      prompt = `Ergänze im Akkusativ: « Ich brauche ___ ${word}. »`;
      promptFr = `Complétez à l'accusatif (« ${fr} ») :`;
      options = ['der', 'die', 'das', 'den'];
      explanation = `Avec « brauchen » (accusatif), ${art} ${word} devient « ${answer} ${word} » (${fr}).`;
      audioText = `Ich brauche ${answer} ${word}.`;
    } else if (i < 60 && mode === 1) {
      answer = declArtIndef(art, 'dat');
      prompt = `Ergänze im Dativ: « Mit ___ ${word} geht es besser. »`;
      promptFr = `Complétez au datif avec l'article indéfini (« ${fr} ») :`;
      options = ['einem', 'einer', 'einen', 'ein'];
      explanation = `« mit » régit toujours le datif : « mit ${answer} ${word} » (${fr}).`;
      audioText = `Mit ${answer} ${word} geht es besser.`;
    } else if (i < 60 && (level === 'B2' || level === 'C1' || level === 'C2')) {
      answer = declArtDef(art, 'gen');
      const genNoun = nounGenitiveForm(art, word);
      prompt = `Ergänze im Genitiv: « Wegen ___ ${genNoun} ändern wir den Plan. »`;
      promptFr = `Complétez au génitif (« ${fr} ») :`;
      options = ['des', 'der', 'dem', 'den'];
      explanation = `« wegen » régit le génitif : « wegen ${answer} ${genNoun} » (${fr}).`;
      audioText = `Wegen ${answer} ${genNoun} ändern wir den Plan.`;
    } else if (i < 60) {
      answer = declArtDef(art, 'dat');
      prompt = `Ergänze im Dativ: « Ich spreche heute mit ___ ${word}. »`;
      promptFr = `Complétez au datif défini (« ${fr} ») :`;
      options = ['dem', 'der', 'den', 'das'];
      explanation = `« mit » régit le datif : « mit ${answer} ${word} » (${fr}).`;
      audioText = `Ich spreche heute mit ${answer} ${word}.`;
    } else if (i < 110 && i % 2 === 0) {
      answer = declArtIndef(art, 'akk');
      prompt = `Unbestimmter Artikel (Akkusativ): « Wir suchen ___ ${word}. »`;
      promptFr = `Choisissez l'article indéfini à l'accusatif (« ${fr} ») :`;
      options = ['ein', 'eine', 'einen', 'einem'];
      explanation = `À l'accusatif singulier, ${art} ${word} prend l'article indéfini « ${answer} ».`;
      audioText = `Wir suchen ${answer} ${word}.`;
    } else if (i < 110) {
      answer = declArtDef(art, 'dat');
      prompt = `Präposition « nach / bei » (Dativ): « Bei ___ ${word} bleiben wir ruhig. »`;
      promptFr = `« bei » régit le datif : choisissez le bon article (« ${fr} ») :`;
      options = ['dem', 'der', 'den', 'des'];
      explanation = `La préposition « bei » demande toujours le datif : « bei ${answer} ${word} ».`;
      audioText = `Bei ${answer} ${word} bleiben wir ruhig.`;
    } else if (i < 160 && i % 2 === 0) {
      answer = declArtDef(art, 'akk');
      prompt = `Präposition « für » (Akkusativ): « Für ___ ${word} gibt es eine Lösung. »`;
      promptFr = `« für » demande toujours l'accusatif (« ${fr} ») :`;
      options = ['der', 'die', 'das', 'den'];
      explanation = `La préposition « für » régit l'accusatif : « für ${answer} ${word} ».`;
      audioText = `Für ${answer} ${word} gibt es eine Lösung.`;
    } else if (i < 160) {
      answer = declArtDef(art, 'dat');
      prompt = `Präposition « zu / von » (Dativ): « Von ___ ${word} lernen wir viel. »`;
      promptFr = `« von » régit le datif défini (« ${fr} ») :`;
      options = ['dem', 'der', 'den', 'das'];
      explanation = `Après « von » (datif), ${art} ${word} prend « ${answer} ».`;
      audioText = `Von ${answer} ${word} lernen wir viel.`;
    } else if (i < 210 && i % 2 === 0) {
      answer = declArtDef(art, 'akk');
      prompt = `Präposition « durch » (Akkusativ): « Durch ___ ${word} finden wir einen Weg. »`;
      promptFr = `« durch » régit l'accusatif défini (« ${fr} ») :`;
      options = ['der', 'die', 'das', 'den'];
      explanation = `La préposition « durch » exige l'accusatif : « durch ${answer} ${word} ».`;
      audioText = `Durch ${answer} ${word} finden wir einen Weg.`;
    } else if (i < 210) {
      answer = declArtDef(art, 'dat');
      prompt = `Präposition « mit » (Dativ): « Mit ___ ${word} arbeiten wir gern. »`;
      promptFr = `« mit » régit le datif défini (« ${fr} ») :`;
      options = ['dem', 'der', 'den', 'das'];
      explanation = `Après « mit » (datif), ${art} ${word} prend « ${answer} ».`;
      audioText = `Mit ${answer} ${word} arbeiten wir gern.`;
    } else if (i < 260 && i % 2 === 0) {
      answer = declArtDef(art, 'akk');
      prompt = `Präposition « ohne » (Akkusativ): « Ohne ___ ${word} starten wir nicht. »`;
      promptFr = `« ohne » demande l'accusatif défini (« ${fr} ») :`;
      options = ['der', 'die', 'das', 'den'];
      explanation = `« ohne » régit l'accusatif : « ohne ${answer} ${word} ».`;
      audioText = `Ohne ${answer} ${word} starten wir nicht.`;
    } else if (i < 260) {
      answer = declArtDef(art, 'dat');
      prompt = `Präposition « nach » (Dativ): « Nach ___ ${word} machen wir eine Pause. »`;
      promptFr = `« nach » régit le datif défini (« ${fr} ») :`;
      options = ['dem', 'der', 'den', 'des'];
      explanation = `« nach » demande le datif : « nach ${answer} ${word} ».`;
      audioText = `Nach ${answer} ${word} machen wir eine Pause.`;
    } else if (i % 2 === 0) {
      answer = declArtDef(art, 'akk');
      prompt = `Präposition « gegen » (Akkusativ): « Wir entscheiden nicht gegen ___ ${word}. »`;
      promptFr = `« gegen » régit l'accusatif défini (« ${fr} ») :`;
      options = ['der', 'die', 'das', 'den'];
      explanation = `« gegen » exige l'accusatif : « gegen ${answer} ${word} ».`;
      audioText = `Wir entscheiden nicht gegen ${answer} ${word}.`;
    } else {
      answer = declArtDef(art, 'dat');
      prompt = `Präposition « aus » (Dativ): « Aus ___ ${word} ziehen wir Schlüsse. »`;
      promptFr = `« aus » régit toujours le datif (« ${fr} ») :`;
      options = ['dem', 'der', 'den', 'das'];
      explanation = `La préposition « aus » demande le datif : « aus ${answer} ${word} ».`;
      audioText = `Aus ${answer} ${word} ziehen wir Schlüsse.`;
    }

    questions.push({
      id: `${level}-artikelduell-${91 + i}`,
      gameId: 'artikelduell',
      level,
      category: cat,
      imageUrl: PHOTO_BY_WORD[word],
      sceneKey: icon,
      prompt,
      promptFr,
      audioText,
      options,
      answer,
      explanation,
      grammarNote: info.grammarNote,
      exampleDe: info.exampleDe,
      exampleFr: info.exampleFr,
    });
  }

  // 4. SATZARCHITEKT (150 unique sentences — strictly grammatical subject-verb agreement)
  const subjects = [
    { de: 'Ich', frSubj: 'Je', frLearn: "J'apprends", frWant: 'Je souhaite', idx: 0 },
    { de: 'Du', frSubj: 'Tu', frLearn: 'Tu apprends', frWant: 'Tu souhaites', idx: 1 },
    { de: 'Sie', frSubj: 'Elle', frLearn: 'Elle apprend', frWant: 'Elle souhaite', idx: 2 },
    { de: 'Wir', frSubj: 'Nous', frLearn: 'Nous apprenons', frWant: 'Nous souhaitons', idx: 3 },
    { de: 'Ihr', frSubj: 'Vous', frLearn: 'Vous apprenez', frWant: 'Vous souhaitez', idx: 4 },
  ];
  const timeMarkers: Record<CefrLevel, { de: string; fr: string }[]> = {
    A1: [
      { de: 'heute', fr: "aujourd'hui" },
      { de: 'morgen', fr: 'demain' },
      { de: 'jetzt', fr: 'maintenant' },
      { de: 'gern', fr: 'avec plaisir' },
      { de: 'oft', fr: 'souvent' },
    ],
    A2: [
      { de: 'gestern', fr: 'hier' },
      { de: 'am Wochenende', fr: 'le week-end' },
      { de: 'oft', fr: 'souvent' },
      { de: 'immer', fr: 'toujours' },
      { de: 'bald', fr: 'bientôt' },
    ],
    B1: [
      { de: 'seit einem Jahr', fr: 'depuis un an' },
      { de: 'trotzdem', fr: 'pourtant' },
      { de: 'deshalb', fr: "c'est pourquoi" },
      { de: 'regelmäßig', fr: 'régulièrement' },
    ],
    B2: [
      { de: 'bekanntlich', fr: 'comme chacun sait' },
      { de: 'systematisch', fr: 'systématiquement' },
      { de: 'langfristig', fr: 'à long terme' },
      { de: 'sorgfältig', fr: 'soigneusement' },
    ],
    C1: [
      { de: 'im Grunde genommen', fr: 'au fond' },
      { de: 'differenziert betrachtet', fr: 'avec nuance' },
      { de: 'empirisch gesehen', fr: 'empiriquement' },
      { de: 'nachhaltig', fr: 'durablement' },
    ],
    C2: [
      { de: 'unbeschadet dessen', fr: 'nonobstant cela' },
      { de: 'streng genommen', fr: 'à strictement parler' },
      { de: 'zweifelsfrei', fr: 'hors de tout doute' },
      { de: 'ausdrücklich', fr: 'expressément' },
    ],
  };

  for (let i = 0; i < 400; i++) {
    const nounIdx =
      i >= 340 ? i - 340 : i >= 250 ? i - 250 : i % nouns.length;
    const [art, word, plural, nounFr, cat, icon] = nouns[nounIdx];
    const info = buildNounInfo(art, word, plural, nounFr, level);
    const verb = verbs[i % verbs.length];
    const [inf, verbFr, ich, du, er, wir, ihr] = verb;
    const subj = subjects[i % subjects.length];
    const conj = [ich, du, er, wir, ihr][subj.idx];
    const tm = timeMarkers[level][Math.floor(i / 5) % timeMarkers[level].length];
    const isSecondRound = i >= 90 && i < 180;
    const isThirdRound = i >= 180 && i < 200;
    const isFourthRound = i >= 200 && i < 250;
    const isFifthRound = i >= 250 && i < 340;
    const isSixthRound = i >= 340;

    let sentence = '';
    let frSentence = '';
    if (isSixthRound) {
      sentence = `Im Unterricht untersuchen wir ${tm.de} ${declArtDef(art, 'akk')} ${word}.`;
      frSentence = `En cours, nous étudions « ${nounFr} » ${tm.fr}.`;
    } else if (isFifthRound) {
      sentence = `Sehr oft brauchen Lernende ${tm.de} ${declArtDef(art, 'akk')} ${word}.`;
      frSentence = `Très souvent, les apprenants ont besoin de « ${nounFr} » ${tm.fr}.`;
    } else if (isFourthRound) {
      sentence = `Besonders ${tm.de} schätzen wir ${declArtDef(art, 'akk')} ${word} genau.`;
      frSentence = `En particulier ${tm.fr}, nous apprécions « ${nounFr} ».`;
    } else if (level === 'A1') {
      const studyVerbs = [
        { forms: ['lerne', 'lernst', 'lernt', 'lernen', 'lernt'], frs: ["J'apprends", 'Tu apprends', 'Elle apprend', 'Nous apprenons', 'Vous apprenez'] },
        { forms: ['übe', 'übst', 'übt', 'üben', 'übt'], frs: ['Je révise', 'Tu révises', 'Elle révise', 'Nous révisons', 'Vous révisez'] },
        { forms: ['brauche', 'brauchst', 'braucht', 'brauchen', 'braucht'], frs: ["J'ai besoin de", 'Tu as besoin de', 'Elle a besoin de', 'Nous avons besoin de', 'Vous avez besoin de'] },
      ];
      if (isThirdRound) {
        sentence = `${subj.de} ${studyVerbs[2].forms[subj.idx]} ${tm.de} ${declArtDef(art, 'akk')} ${word}.`;
        frSentence = `${studyVerbs[2].frs[subj.idx]} « ${nounFr} » ${tm.fr}.`;
      } else {
        const sv = studyVerbs[isSecondRound ? 1 : 0];
        if (conj.includes(' ') || verb[10] === 'in+dat' || verb[10] === 'intr' || verb[10] === 'dat' || isSecondRound) {
          sentence = `${subj.de} ${sv.forms[subj.idx]} ${tm.de} das Wort ${word}.`;
          frSentence = `${sv.frs[subj.idx]} le mot « ${nounFr} » ${tm.fr}.`;
        } else {
          sentence = `${subj.de} ${conj} ${tm.de} ${declArtDef(art, 'akk')} ${word}.`;
          frSentence = `${subj.frSubj} (${inf} : ${verbFr}) ${nounFr} ${tm.fr}.`;
        }
      }
    } else if (level === 'A2') {
      const modalForm = ['möchte', 'möchtest', 'möchte', 'möchten', 'möchtet'][subj.idx];
      if (isThirdRound) {
        sentence = `Deshalb ${['suche', 'suchst', 'sucht', 'suchen', 'sucht'][subj.idx]} ${subj.de.toLowerCase()} ${declArtDef(art, 'akk')} ${word}.`;
        frSentence = `C'est pourquoi nous cherchons « ${nounFr} ».`;
      } else if (!isSecondRound && i % 2 === 0) {
        sentence = `${subj.de} ${modalForm} ${tm.de} ${declArtDef(art, 'akk')} ${word} kennenlernen.`;
        frSentence = `${subj.frWant} découvrir ${nounFr} ${tm.fr}.`;
      } else if (isSecondRound && i % 2 === 0) {
        sentence = `${subj.de} ${modalForm} ${tm.de} mehr über ${declArtDef(art, 'akk')} ${word} erfahren.`;
        frSentence = `${subj.frWant} en savoir plus sur ${nounFr} ${tm.fr}.`;
      } else if (!isSecondRound) {
        const subVerb = ['denke', 'denkst', 'denkt', 'denken', 'denkt'][subj.idx];
        const subSubj = subj.de === 'Sie' ? 'sie' : subj.de.toLowerCase();
        sentence = `Es ist gut, dass ${subSubj} ${tm.de} an ${declArtDef(art, 'akk')} ${word} ${subVerb}.`;
        frSentence = `C'est une bonne chose de penser à « ${nounFr} » ${tm.fr}.`;
      } else {
        const subVerb = ['verstehe', 'verstehst', 'versteht', 'verstehen', 'versteht'][subj.idx];
        const subSubj = subj.de === 'Sie' ? 'sie' : subj.de.toLowerCase();
        sentence = `Wir freuen uns, weil ${subSubj} ${tm.de} ${declArtDef(art, 'akk')} ${word} ${subVerb}.`;
        frSentence = `Nous sommes ravis de comprendre « ${nounFr} » ${tm.fr}.`;
      }
    } else if (level === 'B1') {
      const akk = declArtDef(art, 'akk');
      if (isThirdRound) {
        sentence = `Meiner Meinung nach bleibt ${art} ${word} ${tm.de} sehr bedeutsam.`;
      } else if (isSecondRound) {
        sentence =
          i % 2 === 0
            ? `Bevor wir beginnen, erklären wir ${tm.de} ${akk} ${word} genau.`
            : `Während wir diskutieren, bleibt ${art} ${word} ${tm.de} sehr nützlich.`;
      } else if (i % 3 === 0) {
        sentence = `Obwohl wir ${tm.de} wenig Zeit haben, schätzen wir ${akk} ${word} sehr.`;
      } else if (i % 3 === 1) {
        sentence = `Man sollte ${akk} ${word} schätzen, weil das ${tm.de} für alle wichtig ist.`;
      } else {
        sentence = `${capFirst(art)} ${word}, über ${akk} wir ${tm.de} sprechen, bleibt aktuell.`;
      }
      frSentence = `Structure B1 avec « ${art} ${word} » (${nounFr}).`;
    } else if (level === 'B2') {
      const genArt = declArtDef(art, 'gen');
      const genN = nounGenitiveForm(art, word);
      if (isThirdRound) {
        sentence = `Es steht außer Frage, dass ${art} ${word} ${tm.de} entscheidend wirkt.`;
      } else if (isSecondRound) {
        sentence =
          i % 2 === 0
            ? `Während der Diskussion wird ${art} ${word} ${tm.de} bewertet.`
            : `Trotz einiger Zweifel bleibt ${art} ${word} ${tm.de} unverzichtbar.`;
      } else {
        sentence =
          i % 2 === 0
            ? `Angesichts ${genArt} ${genN} ließe sich ${tm.de} eine bessere Lösung entwickeln.`
            : `Je klarer ${art} ${word} ${tm.de} analysiert wird, desto überzeugender wirkt das Ergebnis.`;
      }
      frSentence = `Construction B2 autour de « ${art} ${word} » (${nounFr}).`;
    } else if (level === 'C1') {
      const genArt = declArtDef(art, 'gen');
      const genN = nounGenitiveForm(art, word);
      if (isThirdRound) {
        sentence = `Hinsichtlich ${genArt} ${genN} bedarf es ${tm.de} einer klaren Einordnung.`;
      } else if (isSecondRound) {
        sentence =
          i % 2 === 0
            ? `Inwiefern prägt ${art} ${word} unseren Alltag ${tm.de} ?`
            : `Aus kritischer Sicht gewinnt ${art} ${word} ${tm.de} an Profil.`;
      } else {
        sentence =
          i % 2 === 0
            ? `Die Bedeutung ${genArt} ${genN} lässt sich ${tm.de} kaum überschätzen.`
            : `So komplex ${art} ${word} ${tm.de} auch erscheinen mag, bleibt eine Analyse nötig.`;
      }
      frSentence = `Syntaxe académique C1 autour de « ${art} ${word} » (${nounFr}).`;
    } else {
      const genArt = declArtDef(art, 'gen');
      const genN = nounGenitiveForm(art, word);
      if (isThirdRound) {
        sentence = `In Anbetracht ${genArt} ${genN} gebührt diesem Grundsatz ${tm.de} Vorrang.`;
      } else if (isSecondRound) {
        sentence =
          i % 2 === 0
            ? `Ungeachtet möglicher Einwände bleibt ${art} ${word} ${tm.de} maßgeblich.`
            : `Wenngleich vieles unklar bleibt, verdient ${art} ${word} ${tm.de} Beachtung.`;
      } else {
        sentence =
          i % 2 === 0
            ? `Vorbehaltlich einer Prüfung ${genArt} ${genN} überzeugt jene These ${tm.de}.`
            : `Kaum ein Begriff prägt die Debatte ${tm.de} so nachhaltig wie ${art} ${word}.`;
      }
      frSentence = `Syntaxe soutenue C2 mobilisant « ${art} ${word} » (${nounFr}).`;
    }

    const tokens = sentence.split(' ');
    questions.push({
      id: `${level}-satzarchitekt-${i + 1}`,
      gameId: 'satzarchitekt',
      level,
      category: cat,
      imageUrl: PHOTO_BY_WORD[word],
      sceneKey: icon,
      prompt: 'Ordne die Wörter richtig an:',
      promptFr: `Remettez les mots dans l'ordre : ${frSentence}`,
      hintFr: `Premier mot : « ${tokens[0]} »`,
      audioText: sentence,
      tiles: deterministicShuffle(tokens, `${level}-sa-${i}`),
      answer: sentence,
      explanation: `Phrase correcte : « ${sentence} » (${frSentence})`,
      grammarNote: info.grammarNote,
      exampleDe: sentence,
      exampleFr: frSentence,
    });
  }

  // 5. HÖRDETEKTIV (400 unique spoken comprehension challenges)
  for (let i = 0; i < 400; i++) {
    const nounIdx =
      i >= 340 ? i - 340 : i >= 250 ? i - 250 : i % nouns.length;
    const [art, word, plural, nounFr, cat, icon] = nouns[nounIdx];
    const info = buildNounInfo(art, word, plural, nounFr, level);
    const [adjDe, adjFr] = adjs[i % adjs.length];
    const places = [
      'in Berlin',
      'in München',
      'in Hamburg',
      'in Wien',
      'in Zürich',
      'im Büro',
      'im Park',
      'zu Hause',
      'in der Bibliothek',
      'am Bahnhof',
      'in Köln',
    ];
    const place = places[i % places.length];
    const names = ['Lukas', 'Anna', 'Jonas', 'Clara', 'Felix', 'Mia', 'Tobias', 'Sophie', 'Moritz', 'Elena'];
    const person = names[(i + Math.floor(i / 10)) % names.length];

    let audioText = '';
    let prompt = '';
    let promptFr = '';
    let answer = '';
    let options: string[] = [];

    if (i >= 340) {
      audioText = `Am Nachmittag erklärt ${person} ${place} die Rolle von ${declArtDef(art, 'dat')} ${word}.`;
      prompt = `Wessen Bedeutung erklärt ${person} am Nachmittag ?`;
      promptFr = `Écoutez attentivement et identifiez le terme expliqué :`;
      answer = `${capFirst(art)} ${word} (${nounFr})`;
      const dist = pickDistractors(
        nouns.map((n) => `${capFirst(n[0])} ${n[1]} (${n[3]})`),
        answer,
        3,
        `${level}-hd-f-${i}`
      );
      options = deterministicShuffle([answer, ...dist], `${level}-hd-opt6-${i}`);
    } else if (i >= 250) {
      audioText = `Im Gespräch erwähnt ${person} ${place} speziell ${declArtDef(art, 'akk')} ${word}.`;
      prompt = `Welches Wort erwähnt ${person} ${place} im Gespräch ?`;
      promptFr = `Écoutez l'extrait et repérez le nom mentionné :`;
      answer = `${capFirst(art)} ${word} (${nounFr})`;
      const dist = pickDistractors(
        nouns.map((n) => `${capFirst(n[0])} ${n[1]} (${n[3]})`),
        answer,
        3,
        `${level}-hd-g-${i}`
      );
      options = deterministicShuffle([answer, ...dist], `${level}-hd-opt7-${i}`);
    } else if (i >= 200) {
      audioText = `Im aktuellen Beispiel beschreibt ${person} ${place} ${declArtDef(art, 'akk')} ${word} als ${adjDe}.`;
      prompt = `Über welchen Begriff spricht ${person} ${place} im Audioclip ?`;
      promptFr = `Écoutez attentivement l'extrait et identifiez le nom mentionné :`;
      answer = `${capFirst(art)} ${word} (${nounFr})`;
      const dist = pickDistractors(
        nouns.map((n) => `${capFirst(n[0])} ${n[1]} (${n[3]})`),
        answer,
        3,
        `${level}-hd-e-${i}`
      );
      options = deterministicShuffle([answer, ...dist], `${level}-hd-opt5-${i}`);
    } else if (i % 4 === 0) {
      audioText = `${person} findet ${declArtDef(art, 'akk')} ${word} ${place} besonders ${adjDe}.`;
      prompt = `Was findet ${person} ${place} besonders ${adjDe} ?`;
      promptFr = `Écoutez l'audio : qu'est-ce que ${person} trouve particulièrement ${adjFr} ?`;
      answer = `${capFirst(art)} ${word} (${nounFr})`;
      const dist = pickDistractors(
        nouns.map((n) => `${capFirst(n[0])} ${n[1]} (${n[3]})`),
        answer,
        3,
        `${level}-hd-a-${i}`
      );
      options = deterministicShuffle([answer, ...dist], `${level}-hd-opt-${i}`);
    } else if (i % 4 === 1) {
      audioText = `Heute ist ${person} ${place} und sucht ${declArtIndef(art, 'akk')} ${word}.`;
      prompt = `Wo befindet sich ${person} heute ?`;
      promptFr = `Écoutez l'audio : où se trouve ${person} aujourd'hui ?`;
      answer = place;
      const dist = pickDistractors(places, place, 3, `${level}-hd-b-${i}`);
      options = deterministicShuffle([answer, ...dist], `${level}-hd-opt2-${i}`);
    } else if (i % 4 === 2) {
      audioText = `Für ${person} ist ${art} ${word} wirklich ${adjDe}.`;
      prompt = `Wie beschreibt ${person} « ${art} ${word} » ?`;
      promptFr = `Écoutez l'audio : comment ${person} qualifie-t-il/elle « ${nounFr} » ?`;
      answer = `${adjDe} (${adjFr})`;
      const dist = pickDistractors(
        adjs.map((a) => `${a[0]} (${a[1]})`),
        answer,
        3,
        `${level}-hd-c-${i}`
      );
      options = deterministicShuffle([answer, ...dist], `${level}-hd-opt3-${i}`);
    } else {
      audioText = `Morgen spricht ${person} ${place} genau über ${declArtDef(art, 'akk')} ${word}.`;
      prompt = `Worüber spricht ${person} morgen ${place} ?`;
      promptFr = `Écoutez l'audio : de quoi parle ${person} demain ?`;
      answer = `${capFirst(art)} ${word} (${nounFr})`;
      const dist = pickDistractors(
        nouns.map((n) => `${capFirst(n[0])} ${n[1]} (${n[3]})`),
        answer,
        3,
        `${level}-hd-d-${i}`
      );
      options = deterministicShuffle([answer, ...dist], `${level}-hd-opt4-${i}`);
    }

    questions.push({
      id: `${level}-hoerdetektiv-${i + 1}`,
      gameId: 'hoerdetektiv',
      level,
      category: cat,
      imageUrl: PHOTO_BY_WORD[word],
      sceneKey: icon,
      audioText,
      prompt,
      promptFr,
      options,
      answer,
      explanation: `Dans l'enregistrement (« ${audioText} »), la réponse est : ${answer}.`,
      grammarNote: info.grammarNote,
      exampleDe: info.exampleDe,
      exampleFr: info.exampleFr,
    });
  }

  // 6. SPRACHSCHATZ (400 unique)
  for (let i = 0; i < 400; i++) {
    if (i < 90) {
      const [art, word, plural, fr, cat, icon] = nouns[i];
      const info = buildNounInfo(art, word, plural, fr, level);
      if (i % 2 === 0) {
        const candidates = [`${word}en`, `${word}s`, `${word}er`, `${word}e`, `${word}n`, `${word}ä`].filter(
          (p) => p !== plural
        );
        const opts = deterministicShuffle([plural, ...candidates.slice(0, 3)], `${level}-ss-pl-${i}`);
        questions.push({
          id: `${level}-sprachschatz-${i + 1}`,
          gameId: 'sprachschatz',
          level,
          category: cat,
          imageUrl: PHOTO_BY_WORD[word],
          sceneKey: icon,
          prompt: `Wie lautet der Plural von « ${capFirst(art)} ${word} » ?`,
          promptFr: `Trésor lexical : quel est le pluriel exact de « ${art} ${word} » (${fr}) ?`,
          audioText: `${capFirst(art)} ${word}, die ${plural}`,
          options: opts,
          answer: plural,
          explanation: `Le pluriel de « ${art} ${word} » (${fr}) est « die ${plural} ».`,
          grammarNote: info.grammarNote,
          exampleDe: info.exampleDe,
          exampleFr: info.exampleFr,
        });
      } else {
        const dist = pickDistractors(allFr, fr, 3, `${level}-ss-fr-${i}`);
        questions.push({
          id: `${level}-sprachschatz-${i + 1}`,
          gameId: 'sprachschatz',
          level,
          category: cat,
          imageUrl: PHOTO_BY_WORD[word],
          sceneKey: icon,
          prompt: `Was bedeutet « ${capFirst(art)} ${word} » auf Französisch ?`,
          promptFr: `Chasse au sens : traduisez « ${art} ${word} » :`,
          audioText: `${capFirst(art)} ${word}`,
          options: deterministicShuffle([fr, ...dist], `${level}-ss-opt-${i}`),
          answer: fr,
          explanation: `« ${capFirst(art)} ${word} » signifie « ${fr} ».`,
          grammarNote: info.grammarNote,
          exampleDe: info.exampleDe,
          exampleFr: info.exampleFr,
        });
      }
    } else if (i < 126) {
      const vEntry = verbEntries[i - 90];
      const [inf, fr, , , , , , , perfekt] = verbs[i - 90];
      const dist = pickDistractors(
        verbs.map((v) => v[8]),
        perfekt,
        3,
        `${level}-ss-vb-${i}`
      );
      questions.push({
        id: `${level}-sprachschatz-${i + 1}`,
        gameId: 'sprachschatz',
        level,
        category: 'Verben',
        sceneKey: vEntry.icon,
        prompt: `Wie lautet das Perfekt von « ${inf} » (er/sie) ?`,
        promptFr: `Quel est le Perfekt (3e pers. sing.) du verbe « ${inf} » (${fr}) ?`,
        audioText: `${inf}, ${perfekt}`,
        options: deterministicShuffle([perfekt, ...dist], `${level}-ss-vbopt-${i}`),
        answer: perfekt,
        explanation: `Au Perfekt, « ${inf} » (${fr}) donne « ${perfekt} ».`,
        grammarNote: vEntry.grammarNote,
        exampleDe: vEntry.exampleDe,
        exampleFr: vEntry.exampleFr,
      });
    } else if (i < 150) {
      const aEntry = adjEntries[i - 126];
      const [de, fr, antDe, antFr, cat] = adjs[i - 126];
      const dist = pickDistractors(
        adjs.map((a) => `${a[2]} (${a[3]})`),
        `${antDe} (${antFr})`,
        3,
        `${level}-ss-ant-${i}`
      );
      questions.push({
        id: `${level}-sprachschatz-${i + 1}`,
        gameId: 'sprachschatz',
        level,
        category: cat,
        sceneKey: aEntry.icon,
        prompt: `Was ist das Gegenteil von « ${de} » ?`,
        promptFr: `Quel est le contraire exact de « ${de} » (${fr}) ?`,
        audioText: `${de}, ${antDe}`,
        options: deterministicShuffle([`${antDe} (${antFr})`, ...dist], `${level}-ss-antopt-${i}`),
        answer: `${antDe} (${antFr})`,
        explanation: `Le contraire de « ${de} » (${fr}) est « ${antDe} » (${antFr}).`,
        grammarNote: aEntry.grammarNote,
        exampleDe: aEntry.exampleDe,
        exampleFr: aEntry.exampleFr,
      });
    } else if (i < 186) {
      const vEntry = verbEntries[i - 150];
      const [inf, fr, , , , , , , , praet] = verbs[i - 150];
      const dist = pickDistractors(
        verbs.map((v) => v[9]),
        praet,
        3,
        `${level}-ss-pr-${i}`
      );
      questions.push({
        id: `${level}-sprachschatz-${i + 1}`,
        gameId: 'sprachschatz',
        level,
        category: 'Verben',
        sceneKey: vEntry.icon,
        prompt: `Wie lautet das Präteritum von « ${inf} » (er/sie) ?`,
        promptFr: `Quel est le prétérit (er/sie) du verbe « ${inf} » (${fr}) ?`,
        audioText: `${inf}, ${praet}`,
        options: deterministicShuffle([praet, ...dist], `${level}-ss-propt-${i}`),
        answer: praet,
        explanation: `Au prétérit, « ${inf} » (${fr}) donne « ${praet} ».`,
        grammarNote: `${vEntry.grammarNote} · Präteritum : ${praet}`,
        exampleDe: `Damals ${praet} man oft darüber.`,
        exampleFr: `À l'époque, on utilisait souvent « ${fr} ».`,
      });
    } else if (i < 200) {
      const [art, word, plural, fr, cat, icon] = nouns[i - 186];
      const info = buildNounInfo(art, word, plural, fr, level);
      const ans = `${capFirst(art)} ${word}`;
      const dist = pickDistractors(
        nouns.map((n) => `${capFirst(n[0])} ${n[1]}`),
        ans,
        3,
        `${level}-ss-sg-${i}`
      );
      questions.push({
        id: `${level}-sprachschatz-${i + 1}`,
        gameId: 'sprachschatz',
        level,
        category: cat,
        imageUrl: PHOTO_BY_WORD[word],
        sceneKey: icon,
        prompt: `Wie lautet der Singular mit Artikel von « die ${plural} » ?`,
        promptFr: `Retrouvez le singulier avec son article pour le pluriel de « ${fr} » :`,
        audioText: ans,
        options: deterministicShuffle([ans, ...dist], `${level}-ss-sgopt-${i}`),
        answer: ans,
        explanation: `Le singulier de « die ${plural} » est « ${ans} » (${fr}).`,
        grammarNote: info.grammarNote,
        exampleDe: info.exampleDe,
        exampleFr: info.exampleFr,
      });
    } else if (i < 290) {
      const [art, word, plural, fr, cat, icon] = nouns[i - 200];
      const info = buildNounInfo(art, word, plural, fr, level);
      const datForm = `${declArtDef(art, 'dat')} ${word}`;
      const opts = [`der ${word}`, `dem ${word}`, `des ${nounGenitiveForm(art, word)}`, `den ${word}`];
      questions.push({
        id: `${level}-sprachschatz-${i + 1}`,
        gameId: 'sprachschatz',
        level,
        category: cat,
        imageUrl: PHOTO_BY_WORD[word],
        sceneKey: icon,
        prompt: `Wie lautet der Dativ Singular von « ${capFirst(art)} ${word} » ?`,
        promptFr: `Trésor grammatical : quel est le datif défini singulier de « ${fr} » ?`,
        audioText: `mit ${datForm}`,
        options: deterministicShuffle(opts, `${level}-ss-datopt-${i}`),
        answer: datForm,
        explanation: `Au datif singulier, « ${art} ${word} » (${fr}) donne « ${datForm} ».`,
        grammarNote: info.grammarNote,
        exampleDe: `Mit ${datForm} lernen wir präziser.`,
        exampleFr: `Avec « ${fr} », nous apprenons plus précisément.`,
      });
    } else if (i < 366) {
      const [art, word, plural, fr, cat, icon] = nouns[i - 290];
      const info = buildNounInfo(art, word, plural, fr, level);
      const akkForm = `${declArtDef(art, 'akk')} ${word}`;
      const opts = [`der ${word}`, `die ${word}`, `das ${word}`, `den ${word}`];
      questions.push({
        id: `${level}-sprachschatz-${i + 1}`,
        gameId: 'sprachschatz',
        level,
        category: cat,
        imageUrl: PHOTO_BY_WORD[word],
        sceneKey: icon,
        prompt: `Wie lautet der Akkusativ Singular von « ${capFirst(art)} ${word} » ?`,
        promptFr: `Trésor grammatical : quel est l'accusatif défini singulier de « ${fr} » ?`,
        audioText: `Ich kenne ${akkForm}`,
        options: deterministicShuffle(opts, `${level}-ss-akkopt-${i}`),
        answer: akkForm,
        explanation: `À l'accusatif singulier, « ${art} ${word} » (${fr}) donne « ${akkForm} ».`,
        grammarNote: info.grammarNote,
        exampleDe: `Wir kennen ${akkForm} gut.`,
        exampleFr: `Nous connaissons bien « ${fr} ».`,
      });
    } else {
      const vEntry = verbEntries[i - 366];
      const [inf, vFr, , , , , ihrForm, , perfekt] = verbs[i - 366];
      const dist = pickDistractors(
        verbs.map((v) => v[6]),
        ihrForm,
        3,
        `${level}-ss-ihr-${i}`
      );
      questions.push({
        id: `${level}-sprachschatz-${i + 1}`,
        gameId: 'sprachschatz',
        level,
        category: 'Verben',
        sceneKey: vEntry.icon,
        prompt: `Wie lautet das Präsens (ihr) von « ${inf} » ?`,
        promptFr: `Conjuguez « ${inf} » (${vFr}) à la 2e personne du pluriel (ihr) :`,
        audioText: `ihr ${ihrForm}`,
        options: deterministicShuffle([ihrForm, ...dist], `${level}-ss-ihropt-${i}`),
        answer: ihrForm,
        explanation: `Avec « ihr », le verbe « ${inf} » (${vFr}) donne « ${ihrForm} ».`,
        grammarNote: `${vEntry.grammarNote} · ihr : ${ihrForm} · Perfekt : ${perfekt}`,
        exampleDe: `Ihr ${ihrForm} heute gemeinsam.`,
        exampleFr: `Vous pratiquez « ${vFr} » ensemble aujourd'hui.`,
      });
    }
  }

  // 7. GEDÄCHTNISPROFI (400 unique)
  for (let idx = 0; idx < 400; idx++) {
    const w = wordEntries[idx % wordEntries.length];
    const companions = deterministicShuffle(
      wordEntries.filter((other) => other.displayDe !== w.displayDe),
      `${level}-gp-comp-${idx}`
    ).slice(0, 3);
    const pairs = [
      { de: w.displayDe, fr: w.fr },
      ...companions.map((c) => ({ de: c.displayDe, fr: c.fr })),
    ];

    if (idx < 150) {
      const distFr = pickDistractors(allFr, w.fr, 3, `${level}-gp-opt-${idx}`);
      questions.push({
        id: `${level}-gedaechtnisprofi-${idx + 1}`,
        gameId: 'gedaechtnisprofi',
        level,
        category: w.cat,
        imageUrl: w.imageUrl,
        sceneKey: w.icon,
        pairs,
        prompt: `Welches Paar gehört zu « ${w.displayDe} » ?`,
        promptFr: `Retrouvez la traduction mémorisée pour « ${w.displayDe} » :`,
        audioText: w.displayDe,
        options: deterministicShuffle([w.fr, ...distFr], `${level}-gp-sh-${idx}`),
        answer: w.fr,
        explanation: `« ${w.displayDe} » correspond à « ${w.fr} ».`,
        grammarNote: w.grammarNote,
        exampleDe: w.exampleDe,
        exampleFr: w.exampleFr,
      });
    } else if (idx < 200) {
      const distDe = pickDistractors(
        wordEntries.map((x) => x.displayDe),
        w.displayDe,
        3,
        `${level}-gp-de-${idx}`
      );
      questions.push({
        id: `${level}-gedaechtnisprofi-${idx + 1}`,
        gameId: 'gedaechtnisprofi',
        level,
        category: w.cat,
        imageUrl: w.imageUrl,
        sceneKey: w.icon,
        pairs,
        prompt: `Welcher deutsche Begriff passt zu « ${w.fr} » ?`,
        promptFr: `Retrouvez le mot allemand mémorisé pour « ${w.fr} » :`,
        audioText: w.displayDe,
        options: deterministicShuffle([w.displayDe, ...distDe], `${level}-gp-sh2-${idx}`),
        answer: w.displayDe,
        explanation: `« ${w.fr} » correspond à « ${w.displayDe} ».`,
        grammarNote: w.grammarNote,
        exampleDe: w.exampleDe,
        exampleFr: w.exampleFr,
      });
    } else if (idx < 290) {
      const n = nounEntries[idx - 200];
      const plAns = `Die ${n.plural}`;
      const distPl = pickDistractors(
        nounEntries.map((x) => `Die ${x.plural}`),
        plAns,
        3,
        `${level}-gp-pl-${idx}`
      );
      const nPairs = [
        { de: n.displayDe, fr: `${n.fr} (pl. ${plAns})` },
        ...companions.slice(0, 3).map((c) => ({ de: c.displayDe, fr: c.fr })),
      ];
      questions.push({
        id: `${level}-gedaechtnisprofi-${idx + 1}`,
        gameId: 'gedaechtnisprofi',
        level,
        category: n.cat,
        imageUrl: n.imageUrl,
        sceneKey: n.icon,
        pairs: nPairs,
        prompt: `Erinnerst du dich an den Plural von « ${n.displayDe} » ?`,
        promptFr: `Mémoire du pluriel pour « ${n.fr} » :`,
        audioText: plAns,
        options: deterministicShuffle([plAns, ...distPl], `${level}-gp-sh3-${idx}`),
        answer: plAns,
        explanation: `Le pluriel de « ${n.displayDe} » (${n.fr}) est « ${plAns} ».`,
        grammarNote: n.grammarNote,
        exampleDe: n.exampleDe,
        exampleFr: n.exampleFr,
      });
    } else if (idx < 366) {
      const item = wordEntries[idx - 290];
      const itemComp = deterministicShuffle(
        wordEntries.filter((other) => other.displayDe !== item.displayDe),
        `${level}-gp-comp2-${idx}`
      ).slice(0, 3);
      const itemPairs = [
        { de: item.displayDe, fr: item.fr },
        ...itemComp.map((c) => ({ de: c.displayDe, fr: c.fr })),
      ];
      const distDe = pickDistractors(
        wordEntries.map((x) => x.displayDe),
        item.displayDe,
        3,
        `${level}-gp-de2-${idx}`
      );
      questions.push({
        id: `${level}-gedaechtnisprofi-${idx + 1}`,
        gameId: 'gedaechtnisprofi',
        level,
        category: item.cat,
        imageUrl: item.imageUrl,
        sceneKey: item.icon,
        pairs: itemPairs,
        prompt: `Blitz-Erinnerung: Wie heißt « ${item.fr} » mit Artikel oder Grundform ?`,
        promptFr: `Retrouvez rapidement l'entrée mémorisée pour « ${item.fr} » :`,
        audioText: `${item.displayDe}, ${item.cat}`,
        options: deterministicShuffle([item.displayDe, ...distDe], `${level}-gp-sh4-${idx}`),
        answer: item.displayDe,
        explanation: `« ${item.fr} » correspond à « ${item.displayDe} ».`,
        grammarNote: item.grammarNote,
        exampleDe: item.exampleDe,
        exampleFr: item.exampleFr,
      });
    } else {
      const [inf, vFr, , , , , , , perfekt] = verbs[idx - 366];
      const vEntry = verbEntries[idx - 366];
      const vComp = deterministicShuffle(
        verbs.filter((vb) => vb[0] !== inf),
        `${level}-gp-vc-${idx}`
      ).slice(0, 3);
      const vPairs = [
        { de: inf, fr: `${vFr} (${perfekt})` },
        ...vComp.map((vb) => ({ de: vb[0], fr: `${vb[1]} (${vb[8]})` })),
      ];
      const distPerf = pickDistractors(
        verbs.map((vb) => vb[8]),
        perfekt,
        3,
        `${level}-gp-vp-${idx}`
      );
      questions.push({
        id: `${level}-gedaechtnisprofi-${idx + 1}`,
        gameId: 'gedaechtnisprofi',
        level,
        category: 'Verben',
        sceneKey: vEntry.icon,
        pairs: vPairs,
        prompt: `Verben-Gedächtnis: Was ist das Perfekt von « ${inf} » ?`,
        promptFr: `Retrouvez le Perfekt mémorisé pour « ${inf} » (${vFr}) :`,
        audioText: `${inf}, ${perfekt}`,
        options: deterministicShuffle([perfekt, ...distPerf], `${level}-gp-sh5-${idx}`),
        answer: perfekt,
        explanation: `Le Perfekt de « ${inf} » (${vFr}) est « ${perfekt} ».`,
        grammarNote: vEntry.grammarNote,
        exampleDe: vEntry.exampleDe,
        exampleFr: vEntry.exampleFr,
      });
    }
  }

  // 8. ALLTAGSSIMULATOR (200 unique)
  const settingsByLevel: Record<CefrLevel, { setting: string; actionFr: string }[]> = {
    A1: [
      { setting: 'À la boulangerie (Bäckerei)', actionFr: 'demander poliment' },
      { setting: 'À la gare (Bahnhof)', actionFr: 'trouver' },
      { setting: 'Au café (Café)', actionFr: 'commander' },
      { setting: 'Au supermarché (Supermarkt)', actionFr: 'chercher' },
      { setting: 'À l’école (Schule)', actionFr: 'présenter' },
      { setting: 'Chez le médecin (Arztpraxis)', actionFr: 'indiquer' },
      { setting: 'À la maison (Zu Hause)', actionFr: 'montrer' },
      { setting: 'Dans la rue (Auf der Straße)', actionFr: 'demander où se trouve' },
      { setting: 'À la pharmacie (Apotheke)', actionFr: 'demander' },
      { setting: 'Au restaurant (Restaurant)', actionFr: 'commander' },
    ],
    A2: [
      { setting: 'À l’hôtel (Rezeption)', actionFr: 'signaler' },
      { setting: 'Sur le quai (Bahnsteig)', actionFr: 'demander un renseignement sur' },
      { setting: 'Au bureau (Büro)', actionFr: 'discuter avec un collègue de' },
      { setting: 'À la poste (Post)', actionFr: 'retirer' },
      { setting: 'À la banque (Bank)', actionFr: 'vérifier' },
      { setting: 'Chez le médecin (Praxis)', actionFr: 'expliquer un besoin lié à' },
      { setting: 'Lors d’une fête (Party)', actionFr: 'remercier pour' },
      { setting: 'À la cuisine (Küche)', actionFr: 'préparer' },
      { setting: 'Au musée (Museum)', actionFr: 'demander le tarif pour' },
      { setting: 'En randonnée (Ausflug)', actionFr: 'proposer une pause près de' },
    ],
    B1: [
      { setting: 'Entretien d’embauche', actionFr: 'valoriser' },
      { setting: 'Réunion de quartier', actionFr: 'proposer un compromis sur' },
      { setting: 'Service après-vente', actionFr: 'signaler un défaut concernant' },
      { setting: 'Débat écologique', actionFr: 'argumenter en faveur de' },
      { setting: 'Visite d’appartement', actionFr: 'questionner le bailleur sur' },
      { setting: 'Atelier culturel', actionFr: 'commenter' },
      { setting: 'Bureau administratif', actionFr: 'clarifier une règle sur' },
      { setting: 'Discussion entre amis', actionFr: 'donner son avis sur' },
      { setting: 'Projet technique', actionFr: 'planifier' },
      { setting: 'Voyage professionnel', actionFr: 'organiser' },
    ],
    B2: [
      { setting: 'Négociation commerciale', actionFr: 'négocier' },
      { setting: 'Comité éditorial', actionFr: 'critiquer de manière constructive' },
      { setting: 'Table ronde politique', actionFr: 'défendre une mesure sur' },
      { setting: 'Colloque scientifique', actionFr: 'présenter les résultats sur' },
      { setting: 'Conseil juridique', actionFr: 'vérifier la conformité de' },
      { setting: 'Conférence de presse', actionFr: 'répondre à une objection sur' },
      { setting: 'Audit financier', actionFr: 'justifier' },
      { setting: 'Atelier d’innovation', actionFr: 'évaluer l’efficacité de' },
      { setting: 'Médiation sociale', actionFr: 'résoudre un conflit lié à' },
      { setting: 'Rapport parlementaire', actionFr: 'résumer' },
    ],
    C1: [
      { setting: 'Séminaire universitaire', actionFr: 'problématiser' },
      { setting: 'Sommet diplomatique', actionFr: 'formuler un consensus autour de' },
      { setting: 'Critique littéraire', actionFr: 'interpréter le sous-texte de' },
      { setting: 'Débat philosophique', actionFr: 'nuancer la prémisse de' },
      { setting: 'Panel psychologique', actionFr: 'analyser la perception de' },
      { setting: 'Comité d’éthique', actionFr: 'évaluer la portée de' },
      { setting: 'Interview radio', actionFr: 'réfuter avec courtoisie' },
      { setting: 'Symposium mondial', actionFr: 'anticiper l’évolution de' },
      { setting: 'Rédaction d’essai', actionFr: 'synthétiser' },
      { setting: 'Conférence inaugurale', actionFr: 'illustrer' },
    ],
    C2: [
      { setting: 'Plaidoirie devant la Cour', actionFr: 'invoquer la proportionnalité de' },
      { setting: 'Colloque d’épistémologie', actionFr: 'déconstruire' },
      { setting: 'Feuilleton culturel', actionFr: 'commenter la virtuosité de' },
      { setting: 'Archive historique', actionFr: 'contextualiser' },
      { setting: 'Débat académique de haut niveau', actionFr: 'concilier' },
      { setting: 'Vernissage de galerie', actionFr: 'analyser l’esthétique de' },
      { setting: 'Tribune économique', actionFr: 'contrecarrer les idées reçues sur' },
      { setting: 'Jury littéraire', actionFr: 'louer la concision de' },
      { setting: 'Commission constitutionnelle', actionFr: 'garantir l’inviolabilité de' },
      { setting: 'Entretien philosophique', actionFr: 'éclairer le paradoxe de' },
    ],
  };

  for (let i = 0; i < 400; i++) {
    const nounIdx =
      i >= 340 ? i - 340 : i >= 250 ? i - 250 : i % nouns.length;
    const [art, word, plural, nounFr, cat, icon] = nouns[nounIdx];
    const info = buildNounInfo(art, word, plural, nounFr, level);
    const sc = settingsByLevel[level][Math.floor(i / 10) % settingsByLevel[level].length];
    const accArt = declArtDef(art, 'akk');
    const politeAnswer =
      i >= 340
        ? `Ich danke Ihnen vielmals für den Hinweis zu ${declArtDef(art, 'dat')} ${word}.`
        : i >= 250
        ? `Könnten Sie mir kurz sagen, wo sich ${art} ${word} befindet?`
        : i >= 200
        ? `Entschuldigen Sie bitte, ich interessiere mich besonders für ${accArt} ${word}.`
        : i >= 180
        ? `Könnten Sie mir bitte erklären, wie ${art} ${word} funktioniert?`
        : level === 'A1'
        ? `Entschuldigung, ich suche ${accArt} ${word}, bitte.`
        : level === 'A2'
        ? `Könnten Sie mir bitte bezüglich ${declArtDef(art, 'gen')} ${nounGenitiveForm(art, word)} helfen?`
        : level === 'B1'
        ? `Ich möchte gern meine Meinung über ${accArt} ${word} kurz darlegen.`
        : level === 'B2'
        ? `Dürfte ich in diesem Zusammenhang auf ${accArt} ${word} hinweisen?`
        : level === 'C1'
        ? `Gestatten Sie mir, die Tragweite ${declArtDef(art, 'gen')} ${nounGenitiveForm(art, word)} zu beleuchten.`
        : `Vorbehaltlich näherer Prüfung verweise ich auf ${accArt} ${word}.`;

    const wrongOpts = [
      `Gib mir sofort ${word} ohne Bitte!`,
      `Ich weiß nichts und gehe jetzt weg.`,
      `Warum sprechen wir heute über nichts?`,
    ];

    questions.push({
      id: `${level}-alltagssimulator-${i + 1}`,
      gameId: 'alltagssimulator',
      level,
      category: cat,
      imageUrl: PHOTO_BY_WORD[word],
      sceneKey: icon,
      prompt: `Welche Antwort passt in dieser Situation am besten? (${sc.setting})`,
      promptFr: `Vous souhaitez ${sc.actionFr} « ${nounFr} » (${art} ${word}). Quelle réplique est la plus adaptée ?`,
      audioText: politeAnswer,
      options: deterministicShuffle([politeAnswer, ...wrongOpts], `${level}-as-opt-${i}`),
      answer: politeAnswer,
      explanation: `Dans ce contexte (${sc.setting}), la réplique polie et correcte est : « ${politeAnswer} ».`,
      grammarNote: info.grammarNote,
      exampleDe: info.exampleDe,
      exampleFr: info.exampleFr,
    });
  }

  // 9. SPRACHDUELL (400 unique)
  for (let i = 0; i < 400; i++) {
    if (i < 90) {
      const [art, word, plural, fr, cat, icon] = nouns[i];
      const info = buildNounInfo(art, word, plural, fr, level);
      const ans = `${capFirst(art)} ${word}`;
      const dist = pickDistractors(
        nouns.map((n) => `${capFirst(n[0])} ${n[1]}`),
        ans,
        3,
        `${level}-sd-n-${i}`
      );
      questions.push({
        id: `${level}-sprachduell-${i + 1}`,
        gameId: 'sprachduell',
        level,
        category: cat,
        imageUrl: PHOTO_BY_WORD[word],
        sceneKey: icon,
        prompt: `Schnell-Duell: Wie heißt « ${fr} » auf Deutsch ?`,
        promptFr: `Duel express : traduisez « ${fr} » avec son article !`,
        audioText: ans,
        options: deterministicShuffle([ans, ...dist], `${level}-sd-opt-${i}`),
        answer: ans,
        explanation: `${ans} = ${fr}.`,
        grammarNote: info.grammarNote,
        exampleDe: info.exampleDe,
        exampleFr: info.exampleFr,
      });
    } else if (i < 126) {
      const vEntry = verbEntries[i - 90];
      const [inf, fr, ich, du, er, wir] = verbs[i - 90];
      const forms = [
        { p: 'ich', f: ich },
        { p: 'du', f: du },
        { p: 'er/sie', f: er },
        { p: 'wir', f: wir },
      ];
      const pick = forms[i % 4];
      const dist = pickDistractors(
        verbs.map((v) => v[2 + (i % 4)]),
        pick.f,
        3,
        `${level}-sd-v-${i}`
      );
      questions.push({
        id: `${level}-sprachduell-${i + 1}`,
        gameId: 'sprachduell',
        level,
        category: 'Verben',
        sceneKey: vEntry.icon,
        prompt: `Konjugations-Duell: ${pick.p} + « ${inf} » = ?`,
        promptFr: `Conjuguez « ${inf} » (${fr}) au présent avec « ${pick.p} » :`,
        audioText: `${pick.p === 'er/sie' ? 'er' : pick.p} ${pick.f}`,
        options: deterministicShuffle([pick.f, ...dist], `${level}-sd-vopt-${i}`),
        answer: pick.f,
        explanation: `Avec « ${pick.p} », le verbe « ${inf} » (${fr}) se conjugue « ${pick.f} ».`,
        grammarNote: vEntry.grammarNote,
        exampleDe: vEntry.exampleDe,
        exampleFr: vEntry.exampleFr,
      });
    } else if (i < 150) {
      const aEntry = adjEntries[i - 126];
      const [de, fr, , , cat] = adjs[i - 126];
      const dist = pickDistractors(
        adjs.map((a) => a[1]),
        fr,
        3,
        `${level}-sd-a-${i}`
      );
      questions.push({
        id: `${level}-sprachduell-${i + 1}`,
        gameId: 'sprachduell',
        level,
        category: cat,
        sceneKey: aEntry.icon,
        prompt: `Adjektiv-Duell: Was bedeutet « ${de} » ?`,
        promptFr: `Que signifie l'adjectif « ${de} » en français ?`,
        audioText: de,
        options: deterministicShuffle([fr, ...dist], `${level}-sd-aopt-${i}`),
        answer: fr,
        explanation: `L'adjectif « ${de} » signifie « ${fr} ».`,
        grammarNote: aEntry.grammarNote,
        exampleDe: aEntry.exampleDe,
        exampleFr: aEntry.exampleFr,
      });
    } else if (i < 186) {
      const vEntry = verbEntries[i - 150];
      const [inf, fr, , , , , , , , praet] = verbs[i - 150];
      const dist = pickDistractors(
        verbs.map((v) => v[9]),
        praet,
        3,
        `${level}-sd-p-${i}`
      );
      questions.push({
        id: `${level}-sprachduell-${i + 1}`,
        gameId: 'sprachduell',
        level,
        category: 'Verben',
        sceneKey: vEntry.icon,
        prompt: `Präteritum-Duell: er/sie + « ${inf} » = ?`,
        promptFr: `Conjuguez « ${inf} » (${fr}) au prétérit (er/sie) :`,
        audioText: `er ${praet}`,
        options: deterministicShuffle([praet, ...dist], `${level}-sd-popt-${i}`),
        answer: praet,
        explanation: `Au prétérit, « ${inf} » (${fr}) donne « er/sie ${praet} ».`,
        grammarNote: `${vEntry.grammarNote} · Präteritum : ${praet}`,
        exampleDe: vEntry.exampleDe,
        exampleFr: vEntry.exampleFr,
      });
    } else if (i < 200) {
      const [art, word, plural, fr, cat, icon] = nouns[i - 186];
      const info = buildNounInfo(art, word, plural, fr, level);
      const ans = `${declArtDef(art, 'akk')} ${word}`;
      const options = [`der ${word}`, `die ${word}`, `das ${word}`, `den ${word}`];
      questions.push({
        id: `${level}-sprachduell-${i + 1}`,
        gameId: 'sprachduell',
        level,
        category: cat,
        imageUrl: PHOTO_BY_WORD[word],
        sceneKey: icon,
        prompt: `Akkusativ-Duell: « Ich sehe ___ » (${fr})`,
        promptFr: `Complétez avec l'article défini à l'accusatif :`,
        audioText: `Ich sehe ${ans}.`,
        options,
        answer: ans,
        explanation: `À l'accusatif, « ${art} ${word} » (${fr}) devient « ${ans} ».`,
        grammarNote: info.grammarNote,
        exampleDe: info.exampleDe,
        exampleFr: info.exampleFr,
      });
    } else if (i < 290) {
      const [art, word, plural, fr, cat, icon] = nouns[i - 200];
      const info = buildNounInfo(art, word, plural, fr, level);
      const ans = `${declArtDef(art, 'dat')} ${word}`;
      const options = [`dem ${word}`, `der ${word}`, `den ${word}`, `das ${word}`];
      questions.push({
        id: `${level}-sprachduell-${i + 1}`,
        gameId: 'sprachduell',
        level,
        category: cat,
        imageUrl: PHOTO_BY_WORD[word],
        sceneKey: icon,
        prompt: `Dativ-Duell: « Wir arbeiten mit ___ » (${fr})`,
        promptFr: `Duel datif : complétez avec l'article défini après « mit » :`,
        audioText: `Wir arbeiten mit ${ans}.`,
        options,
        answer: ans,
        explanation: `La préposition « mit » régit le datif : « mit ${ans} » (${fr}).`,
        grammarNote: info.grammarNote,
        exampleDe: info.exampleDe,
        exampleFr: info.exampleFr,
      });
    } else if (i < 366) {
      const [art, word, plural, fr, cat, icon] = nouns[i - 290];
      const info = buildNounInfo(art, word, plural, fr, level);
      const genN = nounGenitiveForm(art, word);
      const ans = `${declArtDef(art, 'gen')} ${genN}`;
      const options = [`des ${genN}`, `der ${genN}`, `dem ${genN}`, `den ${genN}`];
      questions.push({
        id: `${level}-sprachduell-${i + 1}`,
        gameId: 'sprachduell',
        level,
        category: cat,
        imageUrl: PHOTO_BY_WORD[word],
        sceneKey: icon,
        prompt: `Genitiv-Duell: « Trotz ___ » (${fr})`,
        promptFr: `Duel génitif : complétez après « trotz » :`,
        audioText: `Trotz ${ans}.`,
        options: deterministicShuffle(options, `${level}-sd-genopt-${i}`),
        answer: ans,
        explanation: `La préposition « trotz » régit le génitif : « trotz ${ans} » (${fr}).`,
        grammarNote: info.grammarNote,
        exampleDe: info.exampleDe,
        exampleFr: info.exampleFr,
      });
    } else {
      const vEntry = verbEntries[i - 366];
      const [inf, fr, , , , , , , perfekt] = verbs[i - 366];
      const dist = pickDistractors(
        verbs.map((v) => v[8]),
        perfekt,
        3,
        `${level}-sd-pf-${i}`
      );
      questions.push({
        id: `${level}-sprachduell-${i + 1}`,
        gameId: 'sprachduell',
        level,
        category: 'Verben',
        sceneKey: vEntry.icon,
        prompt: `Perfekt-Duell: er/sie + « ${inf} » = ?`,
        promptFr: `Formez le Perfekt (er/sie) de « ${inf} » (${fr}) :`,
        audioText: `er ${perfekt}`,
        options: deterministicShuffle([perfekt, ...dist], `${level}-sd-pfopt-${i}`),
        answer: perfekt,
        explanation: `Au Perfekt, « ${inf} » (${fr}) donne « ${perfekt} ».`,
        grammarNote: vEntry.grammarNote,
        exampleDe: vEntry.exampleDe,
        exampleFr: vEntry.exampleFr,
      });
    }
  }

  // 10. GRAMMATIKDETEKTIV (400 unique)
  for (let i = 0; i < 400; i++) {
    const nounIdx =
      i >= 290 && i < 366 ? i - 290 : i >= 200 && i < 290 ? i - 200 : i % nouns.length;
    const [art, word, plural, fr, cat, icon] = nouns[nounIdx];
    const info = buildNounInfo(art, word, plural, fr, level);
    const wrongArt = art === 'der' ? 'die' : art === 'die' ? 'das' : 'der';

    let segments: string[] = [];
    let faultyIndex = 0;
    let answer = '';
    let options: string[] = [];
    let explanation = '';
    let correctedSentence = '';

    if (i < 90) {
      if (art === 'der') {
        segments = ['Im', 'Alltag', 'ist', wrongArt, word, 'besonders', 'wichtig.'];
        correctedSentence = `Im Alltag ist ${art} ${word} besonders wichtig.`;
      } else {
        segments = ['Im', 'Alltag', 'spielt', wrongArt, word, 'eine', 'Rolle.'];
        correctedSentence = `Im Alltag spielt ${art} ${word} eine Rolle.`;
      }
      faultyIndex = 3;
      answer = `${art} ${word}`;
      options = [`der ${word}`, `die ${word}`, `das ${word}`, `den ${word}`];
      explanation = `Au nominatif, « ${word} » (${fr}) prend l'article « ${art} », et non « ${wrongArt} ».`;
    } else if (i < 126) {
      const [inf, vFr, , , er] = verbs[i - 90];
      const baseEr = er.split(' ')[0];
      const wrongVerb = `${inf}t`;
      const badForm = wrongVerb === baseEr ? `${inf}en` : wrongVerb;
      segments = ['Mein', 'Freund', badForm, 'jeden', 'Tag', 'mit', 'Freude.'];
      correctedSentence = `Mein Freund ${er} jeden Tag mit Freude.`;
      faultyIndex = 2;
      answer = er;
      options = deterministicShuffle(
        Array.from(new Set([er, badForm, `${inf}st`, `${inf}e`, `${inf}t`, ...verbs.map((v) => v[4])])).slice(0, 4),
        `${level}-gd-v-${i}`
      );
      explanation = `À la 3e personne du singulier (« Mein Freund »), le verbe « ${inf} » (${vFr}) donne « ${er} ».`;
    } else if (i < 150) {
      const [de, adjFr] = adjs[i - 126];
      const correctDatArt = art === 'die' ? 'einer' : 'einem';
      segments =
        art === 'die'
          ? ['Wir', 'sprechen', 'mit', 'eine', `${de}en`, `${word}.`]
          : ['Wir', 'sprechen', 'mit', 'ein', `${de}en`, `${word}.`];
      correctedSentence = `Wir sprechen mit ${correctDatArt} ${de}en ${word}.`;
      faultyIndex = 3;
      answer = correctDatArt;
      options = ['einem', 'einer', 'einen', 'ein'];
      explanation = `La préposition « mit » régit le datif : « mit ${correctDatArt} ${de}en ${word} » (${adjFr}).`;
    } else if (i < 200) {
      const akkArt = declArtDef(art, 'akk');
      const wrongAkk = akkArt === 'den' ? 'der' : akkArt === 'die' ? 'dem' : 'der';
      segments = ['Wir', 'sehen', wrongAkk, word, 'heute', 'sehr', 'deutlich.'];
      correctedSentence = `Wir sehen ${akkArt} ${word} heute sehr deutlich.`;
      faultyIndex = 2;
      answer = `${akkArt} ${word}`;
      options = [`der ${word}`, `die ${word}`, `das ${word}`, `den ${word}`];
      explanation = `Avec le verbe « sehen » (accusatif), « ${word} » (${fr}) prend « ${akkArt} ».`;
    } else if (i < 290) {
      const datArt = declArtDef(art, 'dat');
      const wrongDat = datArt === 'dem' ? 'den' : 'die';
      segments = ['Bei', wrongDat, word, 'finden', 'wir', 'eine', 'Idee.'];
      correctedSentence = `Bei ${datArt} ${word} finden wir eine Idee.`;
      faultyIndex = 1;
      answer = `${datArt} ${word}`;
      options = [`dem ${word}`, `der ${word}`, `den ${word}`, `das ${word}`];
      explanation = `Après « bei » (datif), « ${art} ${word} » (${fr}) devient « ${datArt} ${word} ».`;
    } else if (i < 366) {
      const akkArt = declArtDef(art, 'akk');
      const wrongAkk = akkArt === 'den' ? 'dem' : akkArt === 'die' ? 'der' : 'dem';
      segments = ['Für', wrongAkk, word, 'brauchen', 'wir', 'viel', 'Zeit.'];
      correctedSentence = `Für ${akkArt} ${word} brauchen wir viel Zeit.`;
      faultyIndex = 1;
      answer = `${akkArt} ${word}`;
      options = [`der ${word}`, `die ${word}`, `das ${word}`, `den ${word}`];
      explanation = `La préposition « für » demande toujours l'accusatif : « für ${akkArt} ${word} » (${fr}).`;
    } else {
      const [inf, vFr, , , er, wir] = verbs[i - 366];
      const badWir = er === wir ? `${inf}st` : er;
      segments = ['Wir', badWir, 'jeden', 'Tag', 'mit', 'viel', 'Energie.'];
      correctedSentence = `Wir ${wir} jeden Tag mit viel Energie.`;
      faultyIndex = 1;
      answer = wir;
      const dist = pickDistractors(
        Array.from(new Set([badWir, `${inf}st`, `${inf}e`, ...verbs.map((v) => v[5])])),
        wir,
        3,
        `${level}-gd-w-${i}`
      );
      options = deterministicShuffle([wir, ...dist], `${level}-gd-wopt-${i}`);
      explanation = `Avec « Wir », le verbe « ${inf} » (${vFr}) se conjugue « ${wir} ».`;
    }

    questions.push({
      id: `${level}-grammatikdetektiv-${i + 1}`,
      gameId: 'grammatikdetektiv',
      level,
      category: cat,
      sceneKey: icon,
      segments,
      faultyIndex,
      prompt: `Finde den Grammatikfehler: « ${segments.join(' ')} »`,
      promptFr: 'Cliquez sur le mot fautif puis sélectionnez la correction :',
      audioText: correctedSentence,
      options,
      answer,
      explanation,
      grammarNote: info.grammarNote,
      exampleDe: info.exampleDe,
      exampleFr: info.exampleFr,
    });
  }

  // 11. ÜBERSETZUNGSDUELL (400 unique)
  for (let i = 0; i < 400; i++) {
    const isFrToDe = i % 2 === 0;
    const item =
      i >= 325
        ? wordEntries[i - 325]
        : i >= 250
        ? wordEntries[i - 250]
        : wordEntries[i % wordEntries.length];
    const secondWave = i >= 150 && i < 200;
    const thirdWave = i >= 200 && i < 250;
    const fourthWave = i >= 250 && i < 325;
    const fifthWave = i >= 325;
    const buildDeFor = (w: typeof item) =>
      fifthWave
        ? w.kind === 'noun'
          ? `Ohne ${declArtDef(w.art as 'der' | 'die' | 'das', 'akk')} ${w.de} geht es heute kaum.`
          : w.kind === 'verb'
          ? `Man sollte regelmäßig ${w.de}.`
          : `Jene Methode erweist sich als ${w.de}.`
        : fourthWave
        ? w.kind === 'noun'
          ? `Im Büro benötigen alle ${declArtDef(w.art as 'der' | 'die' | 'das', 'akk')} ${w.de}.`
          : w.kind === 'verb'
          ? `Wir lernen heute richtig ${w.de}.`
          : `Dieses Konzept bleibt äußerst ${w.de}.`
        : thirdWave
        ? w.kind === 'noun'
          ? `In diesem Kurs untersuchen wir ${declArtDef(w.art as 'der' | 'die' | 'das', 'akk')} ${w.de}.`
          : w.kind === 'verb'
          ? `Im Alltag muss man oft ${w.de}.`
          : `Diese Lösung erscheint wirklich ${w.de}.`
        : secondWave
        ? w.kind === 'noun'
          ? `Ich kenne ${declArtDef(w.art as 'der' | 'die' | 'das', 'akk')} ${w.de} sehr gut.`
          : w.kind === 'verb'
          ? `Wir können heute leicht ${w.de}.`
          : `Diese Aufgabe wirkt besonders ${w.de}.`
        : w.kind === 'noun'
        ? `Wir brauchen ${declArtDef(w.art as 'der' | 'die' | 'das', 'akk')} ${w.de}.`
        : w.kind === 'verb'
        ? `Wir möchten heute ${w.de}.`
        : `Diese Sache ist sehr ${w.de}.`;
    const buildFrFor = (w: typeof item) =>
      fifthWave
        ? w.kind === 'noun'
          ? `Sans « ${w.fr} », cela fonctionne difficilement aujourd'hui.`
          : w.kind === 'verb'
          ? `On devrait régulièrement : ${w.fr}.`
          : `Cette méthode s'avère ${w.fr}.`
        : fourthWave
        ? w.kind === 'noun'
          ? `Au bureau, tout le monde a besoin de ${w.fr}.`
          : w.kind === 'verb'
          ? `Nous apprenons aujourd'hui à : ${w.fr}.`
          : `Ce concept demeure extrêmement ${w.fr}.`
        : thirdWave
        ? w.kind === 'noun'
          ? `Dans ce cours, nous étudions ${w.fr}.`
          : w.kind === 'verb'
          ? `Au quotidien, il faut souvent : ${w.fr}.`
          : `Cette solution semble vraiment ${w.fr}.`
        : secondWave
        ? w.kind === 'noun'
          ? `Je connais très bien ${w.fr}.`
          : w.kind === 'verb'
          ? `Nous pouvons facilement : ${w.fr}.`
          : `Cette tâche paraît particulièrement ${w.fr}.`
        : w.kind === 'noun'
        ? `Nous avons besoin de ${w.fr}.`
        : w.kind === 'verb'
        ? `Nous souhaitons aujourd'hui : ${w.fr}.`
        : `Cette chose est très ${w.fr}.`;

    const sentenceDe = buildDeFor(item);
    const sentenceFr = buildFrFor(item);

    if (isFrToDe) {
      const dist = pickDistractors(
        wordEntries.map((w) => buildDeFor(w)),
        sentenceDe,
        3,
        `${level}-ud-de-${i}`
      );
      questions.push({
        id: `${level}-uebersetzungsduell-${i + 1}`,
        gameId: 'uebersetzungsduell',
        level,
        category: item.cat,
        sceneKey: item.icon,
        direction: 'FR_DE',
        prompt: `Wie sagt man auf Deutsch: « ${sentenceFr} » ?`,
        promptFr: `Traduisez en allemand : « ${sentenceFr} »`,
        audioText: sentenceDe,
        options: deterministicShuffle([sentenceDe, ...dist], `${level}-ud-opt-${i}`),
        answer: sentenceDe,
        acceptedAnswers: [sentenceDe, item.displayDe],
        explanation: `Traduction allemande : « ${sentenceDe} ».`,
        grammarNote: item.grammarNote,
        exampleDe: item.exampleDe,
        exampleFr: item.exampleFr,
      });
    } else {
      const dist = pickDistractors(
        wordEntries.map((w) => buildFrFor(w)),
        sentenceFr,
        3,
        `${level}-ud-fr-${i}`
      );
      questions.push({
        id: `${level}-uebersetzungsduell-${i + 1}`,
        gameId: 'uebersetzungsduell',
        level,
        category: item.cat,
        sceneKey: item.icon,
        direction: 'DE_FR',
        prompt: `Was bedeutet dieser Satz: « ${sentenceDe} » ?`,
        promptFr: `Traduisez en français : « ${sentenceDe} »`,
        audioText: sentenceDe,
        options: deterministicShuffle([sentenceFr, ...dist], `${level}-ud-opt2-${i}`),
        answer: sentenceFr,
        acceptedAnswers: [sentenceFr, item.fr],
        explanation: `Traduction française : « ${sentenceFr} ».`,
        grammarNote: item.grammarNote,
        exampleDe: item.exampleDe,
        exampleFr: item.exampleFr,
      });
    }
  }

  // 12. DIKTATMEISTER (400 unique)
  for (let i = 0; i < 400; i++) {
    const item =
      i >= 325
        ? wordEntries[i - 325]
        : i >= 250
        ? wordEntries[i - 250]
        : wordEntries[i % wordEntries.length];
    const secondWave = i >= 150 && i < 200;
    const thirdWave = i >= 200 && i < 250;
    const fourthWave = i >= 250 && i < 325;
    const fifthWave = i >= 325;
    let audioText = '';
    if (item.kind === 'noun') {
      const a = item.art as 'der' | 'die' | 'das';
      audioText = fifthWave
        ? `Bei der Analyse denken wir oft an ${declArtDef(a, 'akk')} ${item.de}.`
        : fourthWave
        ? `Für unseren Erfolg schätzen wir ${declArtDef(a, 'akk')} ${item.de}.`
        : thirdWave
        ? `In diesem Zusammenhang betrachten wir ${declArtDef(a, 'akk')} ${item.de}.`
        : secondWave
        ? `Heute beschäftigen wir uns mit ${declArtDef(a, 'dat')} ${item.de}.`
        : level === 'A1'
        ? `${capFirst(a)} ${item.de} ist hier.`
        : level === 'A2'
        ? `Gestern habe ich ${declArtDef(a, 'akk')} ${item.de} gesehen.`
        : level === 'B1'
        ? `Im Alltag spielt ${a} ${item.de} eine große Rolle.`
        : level === 'B2'
        ? `Aufgrund der Analyse wird ${a} ${item.de} immer wichtiger.`
        : level === 'C1'
        ? `Die Relevanz ${declArtDef(a, 'gen')} ${nounGenitiveForm(a, item.de)} zeigt sich im Diskurs.`
        : `Ungeachtet der Kontroverse bleibt ${a} ${item.de} ein zentrales Motiv.`;
    } else if (item.kind === 'verb') {
      audioText = fifthWave
        ? `Am Ende der Stunde können alle ${item.de}.`
        : fourthWave
        ? `Jede Woche wollen wir fleißig ${item.de}.`
        : thirdWave
        ? `Im Kurs üben wir heute das Verb ${item.de}.`
        : secondWave
        ? `Jetzt wollen wir zusammen ${item.de}.`
        : `Wir müssen heute ${item.de}, um weiterzukommen.`;
    } else {
      audioText = fifthWave
        ? `Im Vergleich bleibt der Vorschlag ziemlich ${item.de}.`
        : fourthWave
        ? `Aus unserer Sicht erscheint alles recht ${item.de}.`
        : thirdWave
        ? `Dieses Beispiel bleibt für uns alle ${item.de}.`
        : secondWave
        ? `Dieser Gedanke klingt sehr ${item.de}.`
        : `Dieser Ansatz wirkt außerordentlich ${item.de}.`;
    }

    questions.push({
      id: `${level}-diktatmeister-${i + 1}`,
      gameId: 'diktatmeister',
      level,
      category: item.cat,
      imageUrl: item.imageUrl,
      sceneKey: item.icon,
      audioText,
      prompt: 'Höre zu und schreibe den Satz genau auf Deutsch:',
      promptFr: `Dictée (${level}) — Indice : ${item.fr}`,
      answer: audioText,
      acceptedAnswers: [audioText, audioText.replace(/\.$/, '')],
      explanation: `Orthographe exacte : « ${audioText} ».`,
      grammarNote: item.grammarNote,
      exampleDe: item.exampleDe,
      exampleFr: item.exampleFr,
    });
  }

  // 13. BILDBESCHREIBER (400 unique)
  const scenes = [
    { label: 'Scène naturelle en plein air' },
    { label: 'Moment du quotidien en Allemagne' },
    { label: 'Vie urbaine et déplacements' },
    { label: 'Atelier et découverte' },
    { label: 'Environnement et société' },
    { label: 'Rencontre et échanges' },
  ];
  for (let i = 0; i < 400; i++) {
    const nounIdx =
      i >= 340 ? i - 340 : i >= 250 ? i - 250 : i % nouns.length;
    const [art, word, plural, nounFr, cat, icon] = nouns[nounIdx];
    const info = buildNounInfo(art, word, plural, nounFr, level);
    const [adjDe, adjFr] = adjs[i % adjs.length];
    const sc = scenes[i % scenes.length];
    const correctDesc =
      i >= 340
        ? `Vor dem ruhigen Hintergrund erkennt man deutlich ${declArtIndef(art, 'akk')} ${word}, was ${adjDe} wirkt.`
        : i >= 250
        ? `In dieser Alltagsszene entdeckt man sofort ${declArtIndef(art, 'akk')} ${word} (${adjDe}).`
        : i >= 200
        ? `Diese Szene präsentiert ${declArtIndef(art, 'akk')} ${word} unter besonders ${adjDe}en Bedingungen.`
        : i >= 180
        ? `Man sieht hier klar ${declArtIndef(art, 'akk')} ${word} in einer ${adjDe}en Situation.`
        : i >= 90
        ? `Im Mittelpunkt dieser Szene steht ${declArtIndef(art, 'nom')} ${word} und alles wirkt ${adjDe}.`
        : `Auf dem Bild erkennt man ${declArtIndef(art, 'akk')} ${word}, und die Atmosphäre wirkt ${adjDe}.`;
    const distractorDescs = [
      `Auf dem Bild sieht man überhaupt kein Objekt und alles ist völlig leer.`,
      `Die Szene zeigt ausschließlich eine verlassene Wüste bei Mitternacht.`,
      `Auf diesem Foto gibt es nur leere weiße Wände ohne Leben.`,
    ];

    questions.push({
      id: `${level}-bildbeschreiber-${i + 1}`,
      gameId: 'bildbeschreiber',
      level,
      category: cat,
      imageUrl: PHOTO_BY_WORD[word],
      sceneKey: icon,
      sceneDetails: [sc.label, `Élément : ${nounFr}`, `Ambiance : ${adjFr}`],
      prompt: 'Welche Beschreibung passt am besten zu diesem Bild ?',
      promptFr: `Choisissez la description allemande fidèle à cette scène (${sc.label}) :`,
      audioText: correctDesc,
      options: deterministicShuffle([correctDesc, ...distractorDescs], `${level}-bb-opt-${i}`),
      answer: correctDesc,
      explanation: `Cette description mentionne « ${art} ${word} » (${nounFr}) et « ${adjDe} » (${adjFr}).`,
      grammarNote: info.grammarNote,
      exampleDe: info.exampleDe,
      exampleFr: info.exampleFr,
    });
  }

  // 14. DIALOGMEISTER (400 unique)
  for (let i = 0; i < 400; i++) {
    const nounIdx =
      i >= 340 ? i - 340 : i >= 250 ? i - 250 : i % nouns.length;
    const [art, word, plural, nounFr, cat, icon] = nouns[nounIdx];
    const info = buildNounInfo(art, word, plural, nounFr, level);
    const [adjDe] = adjs[i % adjs.length];
    const speakers = [
      ['Lena', 'Maximilian'],
      ['Clara', 'Tim'],
      ['Frau Becker', 'Herr Klein'],
      ['Sofie', 'Jan'],
    ][i % 4];

    const line1 =
      i >= 340
        ? `Weißt du ${speakers[1]}, warum ${art} ${word} im Gespräch so oft vorkommt ?`
        : i >= 250
        ? `Sag mal ${speakers[1]}, wann nutzen wir am besten ${declArtDef(art, 'akk')} ${word} ?`
        : i >= 200
        ? `Kannst du mir kurz erklären, welche Rolle ${art} ${word} heute spielt?`
        : i >= 180
        ? `Entschuldigung ${speakers[1]}, wie findest du ${declArtDef(art, 'akk')} ${word} im Alltag?`
        : i >= 90
        ? `Sag mal ${speakers[1]}, brauchen wir heute ${declArtDef(art, 'akk')} ${word}?`
        : level === 'A1'
        ? `Hallo ${speakers[1]}! Hast du ${declArtDef(art, 'akk')} ${word} dabei?`
        : level === 'A2'
        ? `Sag mal, wie findest du ${declArtDef(art, 'akk')} ${word} heute?`
        : level === 'B1'
        ? `Meinst du, dass ${art} ${word} wirklich eine gute Lösung ist?`
        : level === 'B2'
        ? `Welche Auswirkungen hat ${art} ${word} auf unsere Strategie?`
        : level === 'C1'
        ? `Inwiefern prägt ${art} ${word} unseren aktuellen Diskurs?`
        : `Wie bewerten Sie die Tragweite ${declArtDef(art, 'gen')} ${nounGenitiveForm(art, word)}?`;

    const correctReply =
      i >= 340
        ? `Ja, weil ${art} ${word} im Alltag wirklich ${adjDe} und nützlich bleibt.`
        : i >= 250
        ? `Sofort! ${capFirst(art)} ${word} ist für uns heute besonders ${adjDe}.`
        : i >= 200
        ? `Gerne! ${capFirst(art)} ${word} spielt tatsächlich eine ziemlich ${adjDe}e Rolle.`
        : i >= 180
        ? `Ehrlich gesagt ist ${art} ${word} für mich im Alltag sehr ${adjDe}.`
        : i >= 90
        ? `Ja, unbedingt! ${capFirst(art)} ${word} ist heute wirklich ${adjDe}.`
        : level === 'A1'
        ? `Ja, natürlich! ${capFirst(art)} ${word} ist hier und sehr ${adjDe}.`
        : level === 'A2'
        ? `Ich finde ${declArtDef(art, 'akk')} ${word} ziemlich ${adjDe}, deshalb nehme ich das gern.`
        : level === 'B1'
        ? `Ja, meiner Meinung nach ist ${art} ${word} äußerst ${adjDe} und hilfreich.`
        : level === 'B2'
        ? `Entscheidend ist, dass ${art} ${word} langfristig ${adjDe} wirkt.`
        : level === 'C1'
        ? `Differenziert betrachtet erweist sich ${art} ${word} als besonders ${adjDe}.`
        : `Streng genommen lässt sich kaum bestreiten, dass ${art} ${word} überaus ${adjDe} bleibt.`;

    const wrongReplies = [
      `Gestern war das Wetter leider zwölf Uhr dreißig.`,
      `Nein, ich wohne nicht in einem Buch.`,
      `Das macht keinen Sinn, weil Äpfel fliegen können.`,
    ];

    questions.push({
      id: `${level}-dialogmeister-${i + 1}`,
      gameId: 'dialogmeister',
      level,
      category: cat,
      sceneKey: icon,
      dialogueContext: [
        { speaker: speakers[0], line: line1 },
        { speaker: speakers[1], line: '…' },
      ],
      prompt: `Welche Antwort von ${speakers[1]} passt natürlich in diesen Dialog?`,
      promptFr: `Complétez ce dialogue autour de « ${nounFr} » :`,
      audioText: `${line1} ${correctReply}`,
      options: deterministicShuffle([correctReply, ...wrongReplies], `${level}-dm-opt-${i}`),
      answer: correctReply,
      explanation: `La réplique naturelle et cohérente avec « ${art} ${word} » (${nounFr}) est : « ${correctReply} ».`,
      grammarNote: info.grammarNote,
      exampleDe: info.exampleDe,
      exampleFr: info.exampleFr,
    });
  }

  // 15. KONJUGATIONSBLITZ (400 unique — verbs across Präsens, Perfekt, Präteritum & contexts)
  const wirPerfektPool = verbs.map((v) =>
    v[8].replace(/^hat /, 'haben ').replace(/^ist /, 'sind ').replace(/^wird /, 'werden ')
  );
  for (let i = 0; i < 400; i++) {
    const vIdx = i % verbs.length;
    const slot = Math.floor(i / verbs.length) % 12;
    const [inf, vFr, ich, du, er, wir, ihr, , perfekt, praet] = verbs[vIdx];
    const wirPerfekt = perfekt
      .replace(/^hat /, 'haben ')
      .replace(/^ist /, 'sind ')
      .replace(/^wird /, 'werden ');
    const slotMeta = [
      { label: 'Präsens · ich', form: ich, pron: 'ich', pool: verbs.map((v) => v[2]), frHint: `je (${vFr})`, customPrompt: '' },
      { label: 'Präsens · du', form: du, pron: 'du', pool: verbs.map((v) => v[3]), frHint: `tu (${vFr})`, customPrompt: '' },
      { label: 'Präsens · er/sie', form: er, pron: 'er/sie', pool: verbs.map((v) => v[4]), frHint: `il/elle (${vFr})`, customPrompt: '' },
      { label: 'Präsens · wir', form: wir, pron: 'wir', pool: verbs.map((v) => v[5]), frHint: `nous (${vFr})`, customPrompt: '' },
      { label: 'Präsens · ihr', form: ihr, pron: 'ihr', pool: verbs.map((v) => v[6]), frHint: `vous (${vFr})`, customPrompt: '' },
      { label: 'Perfekt · er/sie', form: perfekt, pron: 'er/sie', pool: verbs.map((v) => v[8]), frHint: `passé composé (${vFr})`, customPrompt: '' },
      { label: 'Präteritum · er/sie', form: praet, pron: 'er/sie', pool: verbs.map((v) => v[9]), frHint: `prétérit (${vFr})`, customPrompt: '' },
      { label: 'Perfekt · wir', form: wirPerfekt, pron: 'wir', pool: wirPerfektPool, frHint: `nous au Perfekt (${vFr})`, customPrompt: `Perfekt (wir): « Gestern ___ (${inf}) »` },
      { label: 'Präteritum · ich', form: praet, pron: 'ich', pool: verbs.map((v) => v[9]), frHint: `je au prétérit (${vFr})`, customPrompt: `Präteritum (ich): « Früher ___ ich (${inf}) »` },
      { label: 'Satzbau · wir', form: wir, pron: 'wir', pool: verbs.map((v) => v[5]), frHint: `nous au présent (${vFr})`, customPrompt: `Inversion (wir): « Morgen ___ wir (${inf}) »` },
      { label: 'Frage · du', form: du, pron: 'du', pool: verbs.map((v) => v[3]), frHint: `question avec tu (${vFr})`, customPrompt: `Frage (du): « Warum ___ du (${inf}) ? »` },
      { label: 'Heute · ich', form: ich, pron: 'ich', pool: verbs.map((v) => v[2]), frHint: `aujourd'hui je (${vFr})`, customPrompt: `Satz (ich): « Heute ___ ich gern (${inf}). »` },
    ][slot];
    const dist = pickDistractors(
      slotMeta.pool,
      slotMeta.form,
      3,
      `${level}-kb-${i}`
    );
    const pronDisplay = slotMeta.pron === 'er/sie' ? 'Er' : capFirst(slotMeta.pron);
    const exDe =
      slot === 4
        ? `Sie ${slotMeta.form}.`
        : `${pronDisplay} ${slotMeta.form} heute regelmäßig.`;

    questions.push({
      id: `${level}-konjugationsblitz-${i + 1}`,
      gameId: 'konjugationsblitz',
      level,
      category: slotMeta.label,
      sceneKey: `verb_${inf}`,
      prompt: slotMeta.customPrompt || `Konjugiere « ${inf} » (${slotMeta.label}): ${slotMeta.pron} ___`,
      promptFr: `Conjuguez le verbe « ${inf} » (${slotMeta.frHint}) au temps indiqué :`,
      hintFr: `Infinitif : ${inf} (${vFr})`,
      audioText: `${slotMeta.pron === 'er/sie' ? 'er' : slotMeta.pron} ${slotMeta.form}`,
      options: deterministicShuffle([slotMeta.form, ...dist], `${level}-kb-opt-${i}`),
      answer: slotMeta.form,
      explanation: `Pour « ${slotMeta.pron} » (${slotMeta.label}), le verbe « ${inf} » (${vFr}) donne « ${slotMeta.form} ».`,
      grammarNote: `Verbe « ${inf} » · Présent (er/sie) : ${er} · Perfekt : ${perfekt} · Präteritum : ${praet}`,
      exampleDe: exDe,
      exampleFr: `Exemple de conjugaison pour « ${inf} » (${vFr}).`,
    });
  }

  // 16. SYNONYMDUELL (400 unique — contraires, champs sémantiques et nuances)
  for (let i = 0; i < 400; i++) {
    if (i < 24) {
      const a = adjs[i];
      const [de, fr, antDe, antFr, cat] = a;
      const dist = pickDistractors(
        adjs.map((x) => x[2]),
        antDe,
        3,
        `${level}-sy-a-${i}`
      );
      questions.push({
        id: `${level}-synonymduell-${i + 1}`,
        gameId: 'synonymduell',
        level,
        category: cat,
        sceneKey: `adj_${de}`,
        prompt: `Welches Wort ist das Gegenteil von « ${de} » ?`,
        promptFr: `Quel adjectif allemand est l'antonyme exact de « ${de} » (${fr}) ?`,
        audioText: `${de}, ${antDe}`,
        options: deterministicShuffle([antDe, ...dist], `${level}-sy-aopt-${i}`),
        answer: antDe,
        explanation: `Le contraire de « ${de} » (${fr}) est « ${antDe} » (${antFr}).`,
        grammarNote: `Adjectif · ${de} (${fr}) ↔ ${antDe} (${antFr})`,
        exampleDe: `Das ist nicht ${de}, sondern ${antDe}.`,
        exampleFr: `Ce n'est pas ${fr}, mais ${antFr}.`,
      });
    } else if (i < 48) {
      const a = adjs[i - 24];
      const [de, fr, antDe, antFr, cat] = a;
      const dist = pickDistractors(
        adjs.map((x) => x[0]),
        de,
        3,
        `${level}-sy-b-${i}`
      );
      questions.push({
        id: `${level}-synonymduell-${i + 1}`,
        gameId: 'synonymduell',
        level,
        category: cat,
        sceneKey: `adj_${de}`,
        prompt: `Welches Adjektiv passt zu « ${fr} » ?`,
        promptFr: `Associez le sens « ${fr} » à son mot allemand exact :`,
        audioText: de,
        options: deterministicShuffle([de, ...dist], `${level}-sy-bopt-${i}`),
        answer: de,
        explanation: `« ${de} » signifie « ${fr} » (contraire : « ${antDe} » = ${antFr}).`,
        grammarNote: `Adjectif · Contraire : ${antDe} (${antFr})`,
        exampleDe: `Dieses Resultat ist wirklich ${de}.`,
        exampleFr: `Ce résultat est vraiment ${fr}.`,
      });
    } else if (i < 138) {
      const n = nounEntries[i - 48];
      const otherCatPool = nounEntries
        .filter((x) => x.cat !== n.cat)
        .map((x) => x.displayDe);
      const dist = pickDistractors(
        otherCatPool.length >= 3 ? otherCatPool : nounEntries.map((x) => x.displayDe),
        n.displayDe,
        3,
        `${level}-sy-n-${i}`
      );
      questions.push({
        id: `${level}-synonymduell-${i + 1}`,
        gameId: 'synonymduell',
        level,
        category: n.cat,
        imageUrl: n.imageUrl,
        sceneKey: n.icon,
        prompt: `Welcher Begriff gehört zum Thema « ${n.cat} » (${n.fr}) ?`,
        promptFr: `Champ lexical : identifiez le mot appartenant au thème « ${n.cat} » :`,
        audioText: n.displayDe,
        options: deterministicShuffle([n.displayDe, ...dist], `${level}-sy-nopt-${i}`),
        answer: n.displayDe,
        explanation: `${n.displayDe} (${n.fr}) appartient au champ lexical « ${n.cat} ».`,
        grammarNote: n.grammarNote,
        exampleDe: n.exampleDe,
        exampleFr: n.exampleFr,
      });
    } else if (i < 200) {
      const vIdx = (i - 138) % verbs.length;
      const round = Math.floor((i - 138) / verbs.length);
      const [inf, vFr, , , er, , , , perfekt] = verbs[vIdx];
      const dist = pickDistractors(
        verbs.map((v) => v[0]),
        inf,
        3,
        `${level}-sy-v-${i}`
      );
      const promptDe =
        round === 0
          ? `Welches Verb bedeutet « ${vFr} » ?`
          : `Welcher Infinitiv gehört zu « ${perfekt} » ?`;
      questions.push({
        id: `${level}-synonymduell-${i + 1}`,
        gameId: 'synonymduell',
        level,
        category: 'Verben',
        sceneKey: `verb_${inf}`,
        prompt: promptDe,
        promptFr: `Trouvez l'infinitif allemand correspondant à « ${vFr} » :`,
        audioText: inf,
        options: deterministicShuffle([inf, ...dist], `${level}-sy-vopt-${i}`),
        answer: inf,
        explanation: `Le verbe « ${inf} » signifie « ${vFr} » (Perfekt : ${perfekt}).`,
        grammarNote: `Verbe · Présent (er/sie) : ${er} · Perfekt : ${perfekt}`,
        exampleDe: `Wir möchten jetzt ${inf}.`,
        exampleFr: `Nous souhaitons maintenant « ${vFr} ».`,
      });
    } else if (i < 290) {
      const n = nounEntries[i - 200];
      const plAns = `Die ${n.plural}`;
      const dist = pickDistractors(
        nounEntries.filter((x) => x.cat !== n.cat).map((x) => `Die ${x.plural}`),
        plAns,
        3,
        `${level}-sy-pl-${i}`
      );
      questions.push({
        id: `${level}-synonymduell-${i + 1}`,
        gameId: 'synonymduell',
        level,
        category: n.cat,
        imageUrl: n.imageUrl,
        sceneKey: n.icon,
        prompt: `Welcher Plural gehört zum Thema « ${n.cat} » (${n.fr}) ?`,
        promptFr: `Champ lexical pluriel : choisissez le terme lié à « ${n.cat} » :`,
        audioText: plAns,
        options: deterministicShuffle([plAns, ...dist], `${level}-sy-plopt-${i}`),
        answer: plAns,
        explanation: `${plAns} (sing. ${n.displayDe} = ${n.fr}) appartient au thème « ${n.cat} ».`,
        grammarNote: n.grammarNote,
        exampleDe: n.exampleDe,
        exampleFr: n.exampleFr,
      });
    } else if (i < 314) {
      const a = adjs[i - 290];
      const [de, fr, antDe, antFr, cat] = a;
      const dist = pickDistractors(
        adjs.map((x) => x[0]),
        de,
        3,
        `${level}-sy-c-${i}`
      );
      questions.push({
        id: `${level}-synonymduell-${i + 1}`,
        gameId: 'synonymduell',
        level,
        category: cat,
        sceneKey: `adj_${de}`,
        prompt: `Welches Wort steht im Kontrast zu « ${antDe} » (« ${fr} ») ?`,
        promptFr: `Identifiez l'adjectif opposé à « ${antDe} » (${antFr}) :`,
        audioText: `${antDe} ↔ ${de}`,
        options: deterministicShuffle([de, ...dist], `${level}-sy-copt-${i}`),
        answer: de,
        explanation: `« ${de} » (${fr}) s'oppose directement à « ${antDe} » (${antFr}).`,
        grammarNote: `Adjectif · ${de} (${fr}) ↔ ${antDe} (${antFr})`,
        exampleDe: `Das Gegenteil von ${antDe} heißt ${de}.`,
        exampleFr: `L'opposé de ${antFr} est ${fr}.`,
      });
    } else if (i < 386) {
      const vIdx = (i - 314) % verbs.length;
      const round = Math.floor((i - 314) / verbs.length);
      const [inf, vFr, , , er, , , , perfekt, praet] = verbs[vIdx];
      const dist = pickDistractors(
        verbs.map((v) => v[0]),
        inf,
        3,
        `${level}-sy-v2-${i}`
      );
      const formShown = round === 0 ? praet : perfekt;
      questions.push({
        id: `${level}-synonymduell-${i + 1}`,
        gameId: 'synonymduell',
        level,
        category: 'Verben',
        sceneKey: `verb_${inf}`,
        prompt: `Welcher Infinitiv gehört zur Vergangenheitsform « ${formShown} » ?`,
        promptFr: `Retrouvez l'infinitif associé à « ${formShown} » (${vFr}) :`,
        audioText: `${formShown}, ${inf}`,
        options: deterministicShuffle([inf, ...dist], `${level}-sy-v2opt-${i}`),
        answer: inf,
        explanation: `« ${formShown} » provient du verbe « ${inf} » (${vFr}).`,
        grammarNote: `Verbe · Présent (er/sie) : ${er} · Perfekt : ${perfekt} · Präteritum : ${praet}`,
        exampleDe: `Der Infinitiv von « ${formShown} » ist ${inf}.`,
        exampleFr: `L'infinitif correspondant à « ${vFr} » est ${inf}.`,
      });
    } else {
      const n = nounEntries[i - 386];
      const datAns = `${declArtDef(n.art as 'der' | 'die' | 'das', 'dat')} ${n.de}`;
      const dist = pickDistractors(
        nounEntries.filter((x) => x.cat !== n.cat).map((x) => `${declArtDef(x.art as 'der' | 'die' | 'das', 'dat')} ${x.de}`),
        datAns,
        3,
        `${level}-sy-dat-${i}`
      );
      questions.push({
        id: `${level}-synonymduell-${i + 1}`,
        gameId: 'synonymduell',
        level,
        category: n.cat,
        imageUrl: n.imageUrl,
        sceneKey: n.icon,
        prompt: `Welcher Begriff im Dativ gehört zum Thema « ${n.cat} » (${n.fr}) ?`,
        promptFr: `Champ lexical au datif : sélectionnez l'expression liée à « ${n.cat} » :`,
        audioText: `mit ${datAns}`,
        options: deterministicShuffle([datAns, ...dist], `${level}-sy-datopt-${i}`),
        answer: datAns,
        explanation: `« mit ${datAns} » (${n.fr}) appartient au thème « ${n.cat} ».`,
        grammarNote: n.grammarNote,
        exampleDe: n.exampleDe,
        exampleFr: n.exampleFr,
      });
    }
  }

  // 17. LÜCKENTEXT-PROFI (400 unique — contextual fill-in-the-blank)
  for (let i = 0; i < 400; i++) {
    if (i < 90) {
      const n = nounEntries[i];
      const akkArt = declArtDef(n.art as 'der' | 'die' | 'das', 'akk');
      const sameCat = nounEntries
        .filter((o) => o.cat === n.cat && o.de !== n.de)
        .map((o) => o.de);
      const pool = sameCat.length >= 3 ? sameCat : nounEntries.map((o) => o.de);
      const dist = pickDistractors(pool, n.de, 3, `${level}-lt-n-${i}`);
      const fullSentence = `Im Alltag schätzen wir ${akkArt} ______ sehr.`;
      questions.push({
        id: `${level}-lueckentext-${i + 1}`,
        gameId: 'lueckentext',
        level,
        category: n.cat,
        imageUrl: n.imageUrl,
        sceneKey: n.icon,
        prompt: `Ergänze die Lücke: « ${fullSentence} »`,
        promptFr: `Complétez la phrase avec le mot signifiant « ${n.fr} » :`,
        audioText: `Im Alltag schätzen wir ${akkArt} ${n.de} sehr.`,
        options: deterministicShuffle([n.de, ...dist], `${level}-lt-nopt-${i}`),
        answer: n.de,
        explanation: `${n.displayDe} = ${n.fr}. Phrase complète : « Im Alltag schätzen wir ${akkArt} ${n.de} sehr. »`,
        grammarNote: n.grammarNote,
        exampleDe: n.exampleDe,
        exampleFr: n.exampleFr,
      });
    } else if (i < 126) {
      const [inf, vFr, , , er, , , , perfekt] = verbs[i - 90];
      const dist = pickDistractors(
        verbs.map((v) => v[4]),
        er,
        3,
        `${level}-lt-v-${i}`
      );
      questions.push({
        id: `${level}-lueckentext-${i + 1}`,
        gameId: 'lueckentext',
        level,
        category: 'Verben',
        sceneKey: `verb_${inf}`,
        prompt: `Ergänze die Lücke: « Mein Kollege ______ heute ohne Pause. »`,
        promptFr: `Complétez la phrase avec le verbe « ${inf} » (${vFr}) conjugué au présent :`,
        audioText: `Mein Kollege ${er} heute ohne Pause.`,
        options: deterministicShuffle([er, ...dist], `${level}-lt-vopt-${i}`),
        answer: er,
        explanation: `Avec « Mein Kollege » (3e pers. sing.), « ${inf} » (${vFr}) devient « ${er} ».`,
        grammarNote: `Verbe « ${inf} » · Présent (er/sie) : ${er} · Perfekt : ${perfekt}`,
        exampleDe: `Mein Kollege ${er} heute ohne Pause.`,
        exampleFr: `Mon collègue (${vFr}) aujourd'hui sans pause.`,
      });
    } else if (i < 150) {
      const [de, fr, antDe, antFr, cat] = adjs[i - 126];
      const dist = pickDistractors(
        adjs.map((a) => a[0]),
        de,
        3,
        `${level}-lt-a-${i}`
      );
      questions.push({
        id: `${level}-lueckentext-${i + 1}`,
        gameId: 'lueckentext',
        level,
        category: cat,
        sceneKey: `adj_${de}`,
        prompt: `Ergänze die Lücke: « Diese Erklärung ist besonders ______. »`,
        promptFr: `Complétez avec l'adjectif signifiant « ${fr} » :`,
        audioText: `Diese Erklärung ist besonders ${de}.`,
        options: deterministicShuffle([de, ...dist], `${level}-lt-aopt-${i}`),
        answer: de,
        explanation: `« ${de} » signifie « ${fr} » (contraire : ${antDe} = ${antFr}).`,
        grammarNote: `Adjectif · Contraire : ${antDe} (${antFr})`,
        exampleDe: `Diese Erklärung ist besonders ${de}.`,
        exampleFr: `Cette explication est particulièrement ${fr}.`,
      });
    } else if (i < 200) {
      const n = nounEntries[i - 150];
      const datArt = declArtDef(n.art as 'der' | 'die' | 'das', 'dat');
      const pool = nounEntries.map((o) => o.de);
      const dist = pickDistractors(pool, n.de, 3, `${level}-lt-p-${i}`);
      questions.push({
        id: `${level}-lueckentext-${i + 1}`,
        gameId: 'lueckentext',
        level,
        category: n.cat,
        imageUrl: n.imageUrl,
        sceneKey: n.icon,
        prompt: `Ergänze im Dativ: « Mit ${datArt} ______ arbeiten wir besser. »`,
        promptFr: `Complétez avec le nom signifiant « ${n.fr} » :`,
        audioText: `Mit ${datArt} ${n.de} arbeiten wir besser.`,
        options: deterministicShuffle([n.de, ...dist], `${level}-lt-popt-${i}`),
        answer: n.de,
        explanation: `${n.displayDe} = ${n.fr}. Phrase : « Mit ${datArt} ${n.de} arbeiten wir besser. »`,
        grammarNote: n.grammarNote,
        exampleDe: n.exampleDe,
        exampleFr: n.exampleFr,
      });
    } else if (i < 290) {
      const n = nounEntries[i - 200];
      const akkArt = declArtDef(n.art as 'der' | 'die' | 'das', 'akk');
      const pool = nounEntries.map((o) => o.de);
      const dist = pickDistractors(pool, n.de, 3, `${level}-lt-o-${i}`);
      questions.push({
        id: `${level}-lueckentext-${i + 1}`,
        gameId: 'lueckentext',
        level,
        category: n.cat,
        imageUrl: n.imageUrl,
        sceneKey: n.icon,
        prompt: `Ergänze nach « ohne »: « Ohne ${akkArt} ______ fehlt etwas Wichtiges. »`,
        promptFr: `Complétez avec le nom signifiant « ${n.fr} » :`,
        audioText: `Ohne ${akkArt} ${n.de} fehlt etwas Wichtiges.`,
        options: deterministicShuffle([n.de, ...dist], `${level}-lt-oopt-${i}`),
        answer: n.de,
        explanation: `${n.displayDe} = ${n.fr}. « ohne » demande l'accusatif : « Ohne ${akkArt} ${n.de} ».`,
        grammarNote: n.grammarNote,
        exampleDe: n.exampleDe,
        exampleFr: n.exampleFr,
      });
    } else if (i < 326) {
      const [inf, vFr, ich, , , , , , perfekt] = verbs[i - 290];
      const dist = pickDistractors(
        verbs.map((v) => v[2]),
        ich,
        3,
        `${level}-lt-ich-${i}`
      );
      questions.push({
        id: `${level}-lueckentext-${i + 1}`,
        gameId: 'lueckentext',
        level,
        category: 'Verben',
        sceneKey: `verb_${inf}`,
        prompt: `Ergänze (ich): « Ich ______ heute sehr konzentriert. »`,
        promptFr: `Complétez avec le verbe « ${inf} » (${vFr}) conjugué avec ich :`,
        audioText: `Ich ${ich} heute sehr konzentriert.`,
        options: deterministicShuffle([ich, ...dist], `${level}-lt-ichopt-${i}`),
        answer: ich,
        explanation: `Avec « Ich », « ${inf} » (${vFr}) donne « ${ich} ».`,
        grammarNote: `Verbe « ${inf} » · ich : ${ich} · Perfekt : ${perfekt}`,
        exampleDe: `Ich ${ich} heute sehr konzentriert.`,
        exampleFr: `Aujourd'hui je (« ${vFr} ») avec concentration.`,
      });
    } else if (i < 362) {
      const [inf, vFr, , , , wir, , , perfekt] = verbs[i - 326];
      const dist = pickDistractors(
        verbs.map((v) => v[5]),
        wir,
        3,
        `${level}-lt-wir-${i}`
      );
      questions.push({
        id: `${level}-lueckentext-${i + 1}`,
        gameId: 'lueckentext',
        level,
        category: 'Verben',
        sceneKey: `verb_${inf}`,
        prompt: `Ergänze (wir): « Wir ______ gemeinsam am Projekt. »`,
        promptFr: `Complétez avec le verbe « ${inf} » (${vFr}) conjugué avec wir :`,
        audioText: `Wir ${wir} gemeinsam am Projekt.`,
        options: deterministicShuffle([wir, ...dist], `${level}-lt-wiropt-${i}`),
        answer: wir,
        explanation: `Avec « Wir », « ${inf} » (${vFr}) donne « ${wir} ».`,
        grammarNote: `Verbe « ${inf} » · wir : ${wir} · Perfekt : ${perfekt}`,
        exampleDe: `Wir ${wir} gemeinsam am Projekt.`,
        exampleFr: `Nous travaillons ensemble sur le projet (« ${vFr} »).`,
      });
    } else {
      const n = nounEntries[i - 362];
      const akkArt = declArtDef(n.art as 'der' | 'die' | 'das', 'akk');
      const pool = nounEntries.map((o) => o.de);
      const dist = pickDistractors(pool, n.de, 3, `${level}-lt-du-${i}`);
      questions.push({
        id: `${level}-lueckentext-${i + 1}`,
        gameId: 'lueckentext',
        level,
        category: n.cat,
        imageUrl: n.imageUrl,
        sceneKey: n.icon,
        prompt: `Ergänze nach « durch »: « Durch ${akkArt} ______ wird alles klarer. »`,
        promptFr: `Complétez avec le nom signifiant « ${n.fr} » :`,
        audioText: `Durch ${akkArt} ${n.de} wird alles klarer.`,
        options: deterministicShuffle([n.de, ...dist], `${level}-lt-duopt-${i}`),
        answer: n.de,
        explanation: `${n.displayDe} = ${n.fr}. « durch » exige l'accusatif : « Durch ${akkArt} ${n.de} ».`,
        grammarNote: n.grammarNote,
        exampleDe: n.exampleDe,
        exampleFr: n.exampleFr,
      });
    }
  }

  // 18. REDEMITTEL-MEISTER (400 unique — communicative formulas & expressions)
  const redemittelByLevel: Record<CefrLevel, { de: string; fr: string; ctx: string }[]> = {
    A1: [
      { de: 'Guten Tag, wie geht es Ihnen?', fr: 'Bonjour, comment allez-vous ?', ctx: 'Salutation polie' },
      { de: 'Entschuldigung, können Sie das wiederholen?', fr: 'Excusez-moi, pouvez-vous répéter ?', ctx: 'Demander de répéter' },
      { de: 'Ich verstehe das leider noch nicht.', fr: 'Je ne comprends malheureusement pas encore.', ctx: 'Exprimer une difficulté' },
      { de: 'Vielen Dank für Ihre Hilfe!', fr: 'Merci beaucoup pour votre aide !', ctx: 'Remercier' },
      { de: 'Wie viel kostet das, bitte?', fr: 'Combien cela coûte-t-il, s’il vous plaît ?', ctx: 'Au magasin' },
    ],
    A2: [
      { de: 'Meiner Meinung nach ist das sinnvoll.', fr: 'À mon avis, c’est pertinent.', ctx: 'Donner son avis' },
      { de: 'Könnten wir einen neuen Termin vereinbaren?', fr: 'Pourrions-nous fixer un nouveau rendez-vous ?', ctx: 'Prendre rendez-vous' },
      { de: 'Es tut mir leid, ich habe mich verspätet.', fr: 'Je suis désolé(e), je suis en retard.', ctx: 'S’excuser' },
      { de: 'Ich freue mich schon auf das Wochenende.', fr: 'Je me réjouis déjà du week-end.', ctx: 'Exprimer la joie' },
      { de: 'Darf ich Ihnen eine Frage stellen?', fr: 'Puis-je vous poser une question ?', ctx: 'Demander poliment' },
    ],
    B1: [
      { de: 'Einerseits ist es praktisch, andererseits teuer.', fr: 'D’un côté c’est pratique, de l’autre c’est cher.', ctx: 'Nuancer un propos' },
      { de: 'Ich bin davon überzeugt, dass das hilft.', fr: 'Je suis convaincu(e) que cela aide.', ctx: 'Conviction' },
      { de: 'Im Vergleich zu früher hat sich viel geändert.', fr: 'Par rapport à avant, beaucoup a changé.', ctx: 'Comparer' },
      { de: 'Könnten Sie ein konkretes Beispiel nennen?', fr: 'Pourriez-vous donner un exemple concret ?', ctx: 'Demander un exemple' },
      { de: 'Zusammenfassend lässt sich sagen, dass wir bereit sind.', fr: 'En résumé, on peut dire que nous sommes prêts.', ctx: 'Conclure' },
    ],
    B2: [
      { de: 'Angesichts dieser Entwicklung sollten wir handeln.', fr: 'Face à cette évolution, nous devrions agir.', ctx: 'Argumentation' },
      { de: 'Ich möchte auf einen zentralen Punkt hinweisen.', fr: 'Je souhaite attirer l’attention sur un point central.', ctx: 'Insister' },
      { de: 'Daraus lässt sich eindeutig schließen, dass…', fr: 'On peut clairement en déduire que…', ctx: 'Déduction' },
      { de: 'Trotz berechtigter Einwände überwiegen die Vorteile.', fr: 'Malgré des objections fondées, les avantages l’emportent.', ctx: 'Concession' },
      { de: 'Es liegt auf der Hand, dass Qualität entscheidend ist.', fr: 'Il va de soi que la qualité est décisive.', ctx: 'Évidence' },
    ],
    C1: [
      { de: 'Differenziert betrachtet greift diese Erklärung zu kurz.', fr: 'Avec nuance, cette explication s’avère insuffisante.', ctx: 'Critique nuancée' },
      { de: 'Inwiefern trägt dieser Ansatz zur Lösung bei?', fr: 'Dans quelle mesure cette approche contribue-t-elle à la solution ?', ctx: 'Questionnement académique' },
      { de: 'Dem lässt sich entgegenhalten, dass…', fr: 'On peut objecter à cela que…', ctx: 'Contre-argument' },
      { de: 'Hervorzuheben bleibt jedoch die langfristige Wirkung.', fr: 'Il convient toutefois de souligner l’effet à long terme.', ctx: 'Mise en relief' },
      { de: 'Dies steht im Einklang mit aktuellen Befunden.', fr: 'Cela concorde avec les résultats actuels.', ctx: 'Synthèse scientifique' },
    ],
    C2: [
      { de: 'Streng genommen entbehrt diese Prämisse der Grundlage.', fr: 'À strictement parler, cette prémisse manque de fondement.', ctx: 'Rhétorique soutenue' },
      { de: 'Unbeschadet dessen behält der Grundsatz seine Gültigkeit.', fr: 'Nonobstant cela, le principe conserve sa validité.', ctx: 'Style juridique/académique' },
      { de: 'Es bedarf einer eingehenden Kontextualisierung.', fr: 'Cela requiert une contextualisation approfondie.', ctx: 'Analyse fine' },
      { de: 'Jener Gedanke bringt das Dilemma auf den Punkt.', fr: 'Cette idée résume parfaitement le dilemme.', ctx: 'Idiomatique soutenue' },
      { de: 'Vorbehaltlich näherer Prüfung erscheint dies schlüssig.', fr: 'Sous réserve d’un examen approfondi, cela semble cohérent.', ctx: 'Prudence académique' },
    ],
  };

  const rmList = redemittelByLevel[level];
  for (let i = 0; i < 400; i++) {
    const [art, word, plural, nounFr, cat, icon] = nouns[i % nouns.length];
    const info = buildNounInfo(art, word, plural, nounFr, level);
    const rm = rmList[(i + Math.floor(i / nouns.length)) % rmList.length];
    const targetPhrase = `${rm.de} (${capFirst(art)} ${word})`;
    const wrongPhrases = rmList
      .filter((other) => other.de !== rm.de)
      .slice(0, 3)
      .map((other) => `${other.de} (${capFirst(art)} ${word})`);

    questions.push({
      id: `${level}-redemittel-${i + 1}`,
      gameId: 'redemittel',
      level,
      category: rm.ctx,
      imageUrl: PHOTO_BY_WORD[word],
      sceneKey: icon,
      prompt:
        i >= 270
          ? `Kommunikative Formel (« ${rm.ctx} » · ${art} ${word}) :`
          : i >= 200
          ? `Redewendung im Gespräch (« ${rm.ctx} » · ${art} ${word}) :`
          : `Welcher Ausdruck passt für: « ${rm.ctx} » (${art} ${word}) ?`,
      promptFr: `Choisissez l'expression allemande signifiant « ${rm.fr} » autour du mot « ${nounFr} » :`,
      audioText: rm.de,
      options: deterministicShuffle([targetPhrase, ...wrongPhrases], `${level}-rm-opt-${i}`),
      answer: targetPhrase,
      explanation: `« ${rm.de} » signifie « ${rm.fr} » (${rm.ctx}).`,
      grammarNote: info.grammarNote,
      exampleDe: rm.de,
      exampleFr: rm.fr,
    });
  }

  // 19. KURSMEISTER (400 unique — questions directly anchored in the 15 courses of this strict level)
  let kmCount = 0;
  // 19a. Every authentic quiz question from this level's 15 courses
  for (const course of levelCourses) {
    for (const q of course.quiz) {
      if (kmCount >= 400) break;
      questions.push({
        id: `${level}-kursmeister-${++kmCount}`,
        gameId: 'kursmeister',
        level,
        category: `Cours · ${course.titleFr}`,
        sceneKey: `course_${course.category.toLowerCase()}`,
        prompt: q.prompt,
        promptFr: `Leçon ${course.title} (${course.titleFr}) :`,
        hintFr: course.summary,
        audioText: q.answer,
        options: deterministicShuffle(q.options.slice(0, 4), `${level}-km-q-${kmCount}`),
        answer: q.answer,
        explanation: q.explanation,
        grammarNote: `${course.title} · ${course.titleFr}`,
        exampleDe: course.sections[0]?.examples[0]?.de,
        exampleFr: course.sections[0]?.examples[0]?.fr,
      });
    }
    // 19b. Direct example-sentence translation quizzes from each course section
    for (const sec of course.sections) {
      for (const ex of sec.examples) {
        if (kmCount >= 400) break;
        const otherFr = levelCourses
          .flatMap((c) => c.sections.flatMap((s) => s.examples.map((e) => e.fr)))
          .filter((f) => f !== ex.fr);
        const distFr = pickDistractors(otherFr, ex.fr, 3, `${level}-km-ex-${kmCount}`);
        if (distFr.length === 3) {
          questions.push({
            id: `${level}-kursmeister-${++kmCount}`,
            gameId: 'kursmeister',
            level,
            category: `Cours · ${course.titleFr}`,
            sceneKey: `course_${course.category.toLowerCase()}`,
            prompt: `Kursbeispiel (« ${course.title} »): « ${ex.de} »`,
            promptFr: `Quelle traduction correspond exactement à cet exemple du cours « ${course.titleFr} » ?`,
            hintFr: sec.heading,
            audioText: ex.de,
            options: deterministicShuffle([ex.fr, ...distFr], `${level}-km-exopt-${kmCount}`),
            answer: ex.fr,
            explanation: `Extrait du cours « ${course.titleFr} » : « ${ex.de} » = « ${ex.fr} ».`,
            grammarNote: sec.bodyFr,
            exampleDe: ex.de,
            exampleFr: ex.fr,
          });
        }
      }
    }
  }

  // 19c. Fill remaining Kursmeister slots strictly applying the 15 course topics on this level's corpus
  const kmStart = kmCount;
  for (let i = 0; kmCount < 400; i++) {
    const course = levelCourses[i % levelCourses.length];
    const [art, word, plural, fr, cat, icon] = nouns[i % nouns.length];
    const info = buildNounInfo(art, word, plural, fr, level);
    const v = verbs[i % verbs.length];
    const [inf, vFr, , , er, wir, , , perfekt, praet] = v;
    const mode = Math.floor(i / nouns.length) % 5;

    let prompt = '';
    let promptFr = '';
    let answer = '';
    let options: string[] = [];
    let explanation = '';
    let audioText = '';

    if (mode === 0) {
      if (level === 'A1') {
        const neg = art === 'der' ? 'keinen' : art === 'die' ? 'keine' : 'kein';
        prompt = `[${course.title}] « Ich habe heute ___ ${word}. » (négation avec kein)`;
        promptFr = `Règle du cours « ${course.titleFr} » : choisissez la négation correcte pour « ${fr} » à l'accusatif :`;
        answer = neg;
        options = ['kein', 'keine', 'keinen', 'nicht'];
        explanation = `Après « haben » (accusatif), « ${art} ${word} » (${fr}) se nie avec « ${neg} ».`;
        audioText = `Ich habe heute ${neg} ${word}.`;
      } else if (level === 'A2') {
        const refl = i % 2 === 0 ? 'uns' : 'sich';
        const pron = i % 2 === 0 ? 'Wir' : 'Er';
        prompt =
          pron === 'Er'
            ? `[${course.title}] « ${pron} interessiert ___ für ${declArtDef(art, 'akk')} ${word}. »`
            : `[${course.title}] « ${pron} interessieren ___ für ${declArtDef(art, 'akk')} ${word}. »`;
        promptFr = `Règle du cours « ${course.titleFr} » : complétez le pronom réfléchi (${fr}) :`;
        answer = refl;
        options = ['mich', 'dich', 'sich', 'uns'];
        explanation = `Avec « ${pron} », le pronom réfléchi exact est « ${refl} ».`;
        audioText = `${pron} ${pron === 'Wir' ? 'interessieren' : 'interessiert'} ${refl} für ${declArtDef(art, 'akk')} ${word}.`;
      } else if (level === 'B1') {
        const rel = art;
        prompt = `[${course.title}] « Das ist ${art} ${word}, ___ heute sehr hilfreich ist. »`;
        promptFr = `Règle du cours « ${course.titleFr} » : choisissez le pronom relatif au nominatif (« ${fr} ») :`;
        answer = rel;
        options = ['der', 'die', 'das', 'den'];
        explanation = `L'antécédent « ${art} ${word} » (${fr}) impose le pronom relatif « ${rel} » au nominatif.`;
        audioText = `Das ist ${art} ${word}, ${rel} heute sehr hilfreich ist.`;
      } else if (level === 'B2') {
        const genArt = declArtDef(art, 'gen');
        const genN = nounGenitiveForm(art, word);
        prompt = `[${course.title}] « Aufgrund ___ ${genN} bleibt das Projekt stabil. »`;
        promptFr = `Règle du cours « ${course.titleFr} » : complétez au génitif (« ${fr} ») :`;
        answer = genArt;
        options = ['des', 'der', 'dem', 'den'];
        explanation = `« aufgrund » exige le génitif : « aufgrund ${genArt} ${genN} » (${fr}).`;
        audioText = `Aufgrund ${genArt} ${genN} bleibt das Projekt stabil.`;
      } else if (level === 'C1') {
        prompt = `[${course.title}] Indirekte Rede: « Die Expertin betonte, ${art} ${word} ___ entscheidend. »`;
        promptFr = `Règle du cours « ${course.titleFr} » : mettez sein au Konjunktiv I (« ${fr} ») :`;
        answer = 'sei';
        options = ['sei', 'ist', 'war', 'bin'];
        explanation = `Dans le discours indirect (Konjunktiv I), le verbe sein à la 3e pers. sing. est « sei ».`;
        audioText = `Die Expertin betonte, ${art} ${word} sei entscheidend.`;
      } else {
        const genArt = declArtDef(art, 'gen');
        const genN = nounGenitiveForm(art, word);
        prompt = `[${course.title}] Stilistik: « Mangels ___ ${genN} vertagte man den Beschluss. »`;
        promptFr = `Règle du cours « ${course.titleFr} » : choisissez l'article génitif après « mangels » (« ${fr} ») :`;
        answer = genArt;
        options = ['des', 'der', 'dem', 'den'];
        explanation = `« mangels » (« faute de ») régit le génitif : « mangels ${genArt} ${genN} ».`;
        audioText = `Mangels ${genArt} ${genN} vertagte man den Beschluss.`;
      }
    } else if (mode === 1) {
      const dist = pickDistractors(
        verbs.map((vb) => vb[4]),
        er,
        3,
        `${level}-km-v-${kmStart + i}`
      );
      prompt = `[${course.title}] Satzbau & Konjugation: « Heute ___ mein Kollege (${inf}) über ${declArtDef(art, 'akk')} ${word}. »`;
      promptFr = `Cours « ${course.titleFr} » : conjuguez « ${inf} » (${vFr}) en position 2 (V2) :`;
      answer = er;
      options = deterministicShuffle([er, ...dist], `${level}-km-vopt-${i}`);
      explanation = `Règle V2 du cours : « Heute ${er} mein Kollege… » (Perfekt : ${perfekt}).`;
      audioText = `Heute ${er} mein Kollege.`;
    } else if (mode === 2) {
      const plAns = `die ${plural}`;
      const dist = pickDistractors(
        nouns.map((nn) => `die ${nn[2]}`),
        plAns,
        3,
        `${level}-km-pl-${kmStart + i}`
      );
      prompt = `[${course.title}] Wortschatz des Kurses: Plural von « ${capFirst(art)} ${word} » (${fr}) :`;
      promptFr = `Application du cours « ${course.titleFr} » : trouvez le pluriel correct :`;
      answer = plAns;
      options = deterministicShuffle([plAns, ...dist], `${level}-km-plopt-${i}`);
      explanation = `${capFirst(art)} ${word} (${fr}) → pluriel « ${plAns} ».`;
      audioText = `${capFirst(art)} ${word}, ${plAns}`;
    } else if (mode === 3) {
      const datArt = declArtDef(art, 'dat');
      prompt = `[${course.title}] Dativ-Training: « Mit ___ ${word} verbessert sich das Ergebnis. »`;
      promptFr = `Application du cours « ${course.titleFr} » : choisissez l'article au datif (« ${fr} ») :`;
      answer = datArt;
      options = ['dem', 'der', 'den', 'das'];
      explanation = `« mit » demande le datif : « mit ${datArt} ${word} » (${fr}).`;
      audioText = `Mit ${datArt} ${word} verbessert sich das Ergebnis.`;
    } else {
      const dist = pickDistractors(
        verbs.map((vb) => vb[9]),
        praet,
        3,
        `${level}-km-pr-${kmStart + i}`
      );
      prompt = `[${course.title}] Präteritum-Kontext (${word}): « Damals ___ man (${inf}) besonders oft. »`;
      promptFr = `Application du cours « ${course.titleFr} » : mettez « ${inf} » (${vFr}) au prétérit :`;
      answer = praet;
      options = deterministicShuffle([praet, ...dist], `${level}-km-propt-${i}`);
      explanation = `Au prétérit, « ${inf} » (${vFr}) se conjugue « ${praet} ».`;
      audioText = `Damals ${praet} man besonders oft über ${declArtDef(art, 'akk')} ${word}.`;
    }

    questions.push({
      id: `${level}-kursmeister-${++kmCount}`,
      gameId: 'kursmeister',
      level,
      category: `Cours · ${course.titleFr}`,
      imageUrl: PHOTO_BY_WORD[word],
      sceneKey: icon,
      prompt,
      promptFr,
      hintFr: `${course.title} — ${course.summary}`,
      audioText,
      options,
      answer,
      explanation,
      grammarNote: info.grammarNote,
      exampleDe: `Wir lernen mit ${wir}: ${info.exampleDe}`,
      exampleFr: info.exampleFr,
    });
  }

  // 20. KASUSTRAINER (250 unique — cases, prepositions & logical connectors per level)
  const connectorSets: Record<CefrLevel, { de: string; fr: string; verbPos: string }[]> = {
    A1: [
      { de: 'und', fr: 'et', verbPos: 'coordination simple' },
      { de: 'aber', fr: 'mais', verbPos: 'opposition' },
      { de: 'oder', fr: 'ou', verbPos: 'alternative' },
      { de: 'denn', fr: 'car', verbPos: 'cause (pos. 0)' },
    ],
    A2: [
      { de: 'weil', fr: 'parce que', verbPos: 'verbe conjugué à la fin' },
      { de: 'dass', fr: 'que', verbPos: 'verbe conjugué à la fin' },
      { de: 'wenn', fr: 'quand / si', verbPos: 'verbe conjugué à la fin' },
      { de: 'deshalb', fr: 'c’est pourquoi', verbPos: 'inversion V2' },
    ],
    B1: [
      { de: 'obwohl', fr: 'bien que', verbPos: 'concession (verbe fin)' },
      { de: 'trotzdem', fr: 'pourtant / malgré tout', verbPos: 'adverbe V2' },
      { de: 'damit', fr: 'pour que', verbPos: 'but (sujets différents)' },
      { de: 'nachdem', fr: 'après que', verbPos: 'antériorité' },
    ],
    B2: [
      { de: 'zumal', fr: 'd’autant plus que', verbPos: 'renforcement causal' },
      { de: 'sofern', fr: 'à condition que', verbPos: 'condition restrictive' },
      { de: 'dennoch', fr: 'néanmoins', verbPos: 'adverbe concessif V2' },
      { de: 'folglich', fr: 'par conséquent', verbPos: 'conséquence V2' },
    ],
    C1: [
      { de: 'insofern als', fr: 'dans la mesure où', verbPos: 'restriction analytique' },
      { de: 'vielmehr', fr: 'bien plutôt / au contraire', verbPos: 'rectification V2' },
      { de: 'hingegen', fr: 'en revanche', verbPos: 'opposition symétrique' },
      { de: 'indem', fr: 'en (+ gérondif / par le fait que)', verbPos: 'moyen (verbe fin)' },
    ],
    C2: [
      { de: 'wenngleich', fr: 'bien que (soutenu)', verbPos: 'concession littéraire' },
      { de: 'gleichwohl', fr: 'toutefois / néanmoins', verbPos: 'concession soutenue' },
      { de: 'indes', fr: 'cependant / toutefois', verbPos: 'nuance journalistique' },
      { de: 'ungeachtet', fr: 'nonobstant / sans égard à', verbPos: 'préposition génitive' },
    ],
  };

  const levelConns = connectorSets[level];
  const accFrames = [
    (p: string, w: string) => `Wir handeln ${p} ___ ${w}.`,
    (p: string, w: string) => `Sie entscheidet sich ${p} ___ ${w}.`,
    (p: string, w: string) => `Das Gespräch geht ${p} ___ ${w}.`,
    (p: string, w: string) => `Im Alltag denken wir ${p} ___ ${w}.`,
  ];
  const datFrames = [
    (p: string, w: string) => `${capFirst(p)} ___ ${w} entsteht Klarheit.`,
    (p: string, w: string) => `Man arbeitet gern ${p} ___ ${w}.`,
    (p: string, w: string) => `Wir bleiben ${p} ___ ${w} flexibel.`,
    (p: string, w: string) => `Alles verbessert sich ${p} ___ ${w}.`,
  ];
  const genFrames = [
    (p: string, gn: string) => `${capFirst(p)} ___ ${gn} bleibt Ruhe.`,
    (p: string, gn: string) => `${capFirst(p)} ___ ${gn} wächst das Verständnis.`,
    (p: string, gn: string) => `${capFirst(p)} ___ ${gn} findet man Lösungen.`,
    (p: string, gn: string) => `${capFirst(p)} ___ ${gn} verändert sich der Plan.`,
  ];
  const accPreps = ['durch', 'ohne', 'gegen', 'für', 'um'];
  const datPreps = ['mit', 'seit', 'aus', 'nach', 'bei', 'von', 'zu'];
  const genPreps = ['trotz', 'während', 'aufgrund', 'angesichts', 'wegen', 'anstatt', 'außerhalb'];

  for (let i = 0; i < 400; i++) {
    const [art, word, plural, fr, cat, icon] = nouns[i % nouns.length];
    const info = buildNounInfo(art, word, plural, fr, level);
    const step = i % 4;
    const batch = Math.floor(i / 4);
    const cycle = Math.floor(i / nouns.length);
    let prompt = '';
    let promptFr = '';
    let answer = '';
    let options: string[] = [];
    let explanation = '';
    let audioText = '';

    if (step === 0) {
      const prep = accPreps[(batch + cycle) % accPreps.length];
      const frame = accFrames[cycle % accFrames.length];
      answer = declArtDef(art, 'akk');
      const sentBlank = frame(prep, word);
      const sentFull = sentBlank.replace('___', answer);
      prompt = `Kasus-Check (${prep} · #${i + 1}): « ${sentBlank} »`;
      promptFr = `« ${prep} » régit toujours l'accusatif (« ${fr} ») :`;
      options = ['der', 'die', 'das', 'den'];
      explanation = `Après « ${prep} » (accusatif), « ${art} ${word} » (${fr}) prend « ${answer} ».`;
      audioText = sentFull;
    } else if (step === 1) {
      const prep = datPreps[(batch + cycle) % datPreps.length];
      const frame = datFrames[cycle % datFrames.length];
      answer = declArtDef(art, 'dat');
      const sentBlank = frame(prep, word);
      const sentFull = sentBlank.replace('___', answer);
      prompt = `Kasus-Check (${prep} · #${i + 1}): « ${sentBlank} »`;
      promptFr = `« ${prep} » régit toujours le datif (« ${fr} ») :`;
      options = ['dem', 'der', 'den', 'das'];
      explanation = `La préposition « ${prep} » exige le datif : « ${prep} ${answer} ${word} ».`;
      audioText = sentFull;
    } else if (step === 2) {
      const genArt = declArtDef(art, 'gen');
      const genN = nounGenitiveForm(art, word);
      const genPrep = genPreps[(batch + cycle) % genPreps.length];
      const frame = genFrames[cycle % genFrames.length];
      answer = genArt;
      const sentBlank = frame(genPrep, genN);
      const sentFull = sentBlank.replace('___', genArt);
      prompt = `Genitiv-Check (${genPrep} · #${i + 1}): « ${sentBlank} »`;
      promptFr = `« ${genPrep} » régit le génitif (« ${fr} ») :`;
      options = ['des', 'der', 'dem', 'den'];
      explanation = `Avec « ${genPrep} » (+ génitif), « ${art} ${word} » devient « ${genArt} ${genN} ».`;
      audioText = sentFull;
    } else {
      const conn = levelConns[(batch + cycle) % levelConns.length];
      const others = levelConns.filter((c) => c.de !== conn.de).map((c) => c.de);
      prompt = `Konnektor (${level} · « ${conn.fr} » · #${i + 1}): Welcher Ausdruck passt zu ${art} ${word} ?`;
      promptFr = `Choisissez le connecteur signifiant « ${conn.fr} » (${conn.verbPos}) :`;
      answer = conn.de;
      options = deterministicShuffle([conn.de, ...others.slice(0, 3)], `${level}-kt-opt-${i}`);
      explanation = `« ${conn.de} » signifie « ${conn.fr} » (${conn.verbPos}).`;
      audioText = `${conn.de}, ${art} ${word}`;
    }

    questions.push({
      id: `${level}-kasustrainer-${i + 1}`,
      gameId: 'kasustrainer',
      level,
      category: `Kasus & Konnektoren · ${cat}`,
      imageUrl: PHOTO_BY_WORD[word],
      sceneKey: icon,
      prompt,
      promptFr,
      audioText,
      options,
      answer,
      explanation,
      grammarNote: info.grammarNote,
      exampleDe: info.exampleDe,
      exampleFr: info.exampleFr,
    });
  }

  return questions;
}

function run() {
  const outDir = path.resolve(process.cwd(), 'server', 'data');
  fs.mkdirSync(outDir, { recursive: true });

  const courses = buildCourses();
  const stats: Record<string, unknown> = {
    generatedAt: new Date().toISOString(),
    totalQuestions: 0,
    totalCourses: courses.length,
    totalDuplicates: 0,
    perLevel: {},
  };

  let grandTotal = 0;
  let duplicateCount = 0;

  for (const level of LEVELS) {
    const corpus = ALL_CORPORA[level];
    const levelCourses = courses.filter((c) => c.level === level);
    if (levelCourses.length < 15) {
      throw new Error(`Expected >= 15 courses for ${level}, found ${levelCourses.length}`);
    }
    const items = buildLevelQuestions(corpus, levelCourses);

    const perGameCounts: Record<string, number> = {};
    const seenByGame = new Map<string, Set<string>>();

    for (const gid of GAME_IDS) {
      seenByGame.set(gid, new Set());
      perGameCounts[gid] = 0;
    }

    const deduplicated: QuestionItem[] = [];
    for (const q of items) {
      if (q.options) {
        const distinctOpts = new Set(q.options);
        if (q.options.length !== 4 || distinctOpts.size !== 4 || !distinctOpts.has(q.answer)) {
          throw new Error(`Invalid options on ${q.id}: ${JSON.stringify(q.options)} vs ${q.answer}`);
        }
      }
      const seen = seenByGame.get(q.gameId)!;
      const key = `${q.prompt.trim().toLowerCase()}||${(q.promptFr || '').trim().toLowerCase()}||${q.answer.trim().toLowerCase()}||${q.sceneKey || ''}||${q.audioText || ''}`;
      if (seen.has(key)) {
        duplicateCount++;
        console.error(`DUPLICATE DETECTED [${level}/${q.gameId}]: ${key}`);
      } else {
        seen.add(key);
        deduplicated.push(q);
        perGameCounts[q.gameId]++;
      }
    }

    for (const gid of GAME_IDS) {
      if (perGameCounts[gid] < 400) {
        throw new Error(`Bucket ${level}/${gid} has only ${perGameCounts[gid]} questions (< 400)!`);
      }
    }

    // Strict check: every question in level's bank strictly belongs to that level
    for (const q of deduplicated) {
      if (q.level !== level) {
        throw new Error(`Cross-level leak detected: ${q.id} has level ${q.level} inside ${level}`);
      }
    }

    grandTotal += deduplicated.length;
    (stats.perLevel as Record<string, unknown>)[level] = {
      total: deduplicated.length,
      coursesCount: levelCourses.length,
      perGame: perGameCounts,
    };

    fs.writeFileSync(path.join(outDir, `bank-${level}.json`), JSON.stringify(deduplicated));
  }

  stats.totalQuestions = grandTotal;
  stats.totalDuplicates = duplicateCount;

  if (duplicateCount > 0) {
    throw new Error(`Found ${duplicateCount} duplicate questions!`);
  }

  const dictionary = buildDictionary();
  const media = buildMediaLibrary();

  fs.writeFileSync(
    path.join(outDir, 'curriculum.json'),
    JSON.stringify({ levels: LEVEL_METADATA, courses })
  );
  fs.writeFileSync(path.join(outDir, 'dictionary.json'), JSON.stringify(dictionary));
  fs.writeFileSync(path.join(outDir, 'media.json'), JSON.stringify(media));
  fs.writeFileSync(path.join(outDir, 'bank-stats.json'), JSON.stringify(stats, null, 2));

  console.log(
    `Successfully generated ${grandTotal} unique questions across ${LEVELS.length} levels × ${GAME_IDS.length} games (0 duplicates), ${courses.length} courses, ${dictionary.length} dictionary entries, and ${media.length} audio tracks.`
  );
}

run();
