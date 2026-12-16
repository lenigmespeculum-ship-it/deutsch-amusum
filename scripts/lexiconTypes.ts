import type { CefrLevel } from '../src/types/learning.ts';

// [article, de, plural, fr, cat, iconKey]
export type NounTuple = ['der' | 'die' | 'das', string, string, string, string, string];

// [inf, fr, ich, du, er, wir, ihr, sie, perfekt, praet, valency]
// valency: 'akk' | 'dat' | 'mit+dat' | 'auf+akk' | 'fuer+akk' | 'in+dat' | 'ueber+akk' | 'intr'
export type VerbTuple = [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
];

// [de, fr, antonymDe, antonymFr, cat]
export type AdjTuple = [string, string, string, string, string];

export interface LevelCorpus {
  level: CefrLevel;
  nouns: NounTuple[];
  verbs: VerbTuple[];
  adjs: AdjTuple[];
}
