import type { AudioTrack, CefrLevel, CourseLesson, DictionaryEntry, LevelMeta } from '../src/types/learning.ts';
import { CORPUS_A1, CORPUS_A2 } from './lexiconDataA1A2.ts';
import { CORPUS_B1, CORPUS_B2 } from './lexiconDataB1B2.ts';
import { CORPUS_C1, CORPUS_C2 } from './lexiconDataC1C2.ts';
import type { LevelCorpus } from './lexiconTypes.ts';

export const ALL_CORPORA: Record<CefrLevel, LevelCorpus> = {
  A1: CORPUS_A1,
  A2: CORPUS_A2,
  B1: CORPUS_B1,
  B2: CORPUS_B2,
  C1: CORPUS_C1,
  C2: CORPUS_C2,
};

export const LEVEL_METADATA: LevelMeta[] = [
  {
    level: 'A1',
    title: 'Débutant — Grundlagen',
    subtitle: 'Se présenter, vie quotidienne, articles et présent simple',
    goalXp: 600,
    unlockRequirementScore: 0,
    categories: ['Alltag', 'Familie', 'Essen', 'Zahlen', 'Wohnen'],
    objectives: [
      'Maîtriser les articles définis der / die / das au nominatif et à l’accusatif',
      'Conjuguer sein, haben et les verbes réguliers au présent',
      'Construire des phrases simples avec le verbe en 2e position (V2)',
    ],
  },
  {
    level: 'A2',
    title: 'Élémentaire — Aufbau',
    subtitle: 'Voyages, santé, travail, Perfekt et propositions avec weil/dass',
    goalXp: 1200,
    unlockRequirementScore: 70,
    categories: ['Reisen', 'Gesundheit', 'Arbeit', 'Medien', 'Freizeit'],
    objectives: [
      'Raconter des événements passés au Perfekt avec haben et sein',
      'Utiliser les prépositions spatiales et temporelles avec le datif',
      'Formuler des subordonnées simples (weil, dass, wenn)',
    ],
  },
  {
    level: 'B1',
    title: 'Intermédiaire — Mittelstufe I',
    subtitle: 'Environnement, culture, carrière, passif et subordonnées relatives',
    goalXp: 2000,
    unlockRequirementScore: 70,
    categories: ['Umwelt', 'Kultur', 'Beruf', 'Beziehungen', 'Technik'],
    objectives: [
      'Exprimer son opinion et argumenter avec des connecteurs logiques',
      'Employer les propositions relatives et le prétérit narratif',
      'Comprendre les nuances des verbes à particule séparable et réfléchis',
    ],
  },
  {
    level: 'B2',
    title: 'Avancé — Mittelstufe II',
    subtitle: 'Économie, politique, sciences, Konjunktiv II et voix passive',
    goalXp: 3000,
    unlockRequirementScore: 70,
    categories: ['Wirtschaft', 'Politik', 'Wissenschaft', 'Gesellschaft', 'Recht'],
    objectives: [
      'Maîtriser le Konjunktiv II pour l’hypothèse et la politesse formelle',
      'Construire des phrases complexes avec participe et infinitif (um…zu, statt…zu)',
      'Analyser des débats sociétaux et articles de presse spécialisés',
    ],
  },
  {
    level: 'C1',
    title: 'Autonome — Oberstufe I',
    subtitle: 'Philosophie, littérature, rhétorique, style nominal et double-connecteurs',
    goalXp: 4200,
    unlockRequirementScore: 70,
    categories: ['Philosophie', 'Literatur', 'Rhetorik', 'Globalisierung', 'Psychologie'],
    objectives: [
      'Maîtriser la nominalisation et les participes étendus (erweiterte Partizipialattribute)',
      'Employer le Konjunktiv I pour le discours indirect journalistique',
      'Nuancer une argumentation académique avec des connecteurs doubles',
    ],
  },
  {
    level: 'C2',
    title: 'Maîtrise — Oberstufe II',
    subtitle: 'Stylistique, idiomatique fine, épistémologie, histoire et arts',
    goalXp: 6000,
    unlockRequirementScore: 70,
    categories: ['Stilistik', 'Idiomatik', 'Fachsprache', 'Geschichte', 'Kunst'],
    objectives: [
      'Distinguer les registres soutenu, littéraire, juridique et familier',
      'Manier les particules modales (doch, ja, eben, wohl, halt) avec précision native',
      'Interpréter et rédiger des essais complexes sans ambiguïté stylistique',
    ],
  },
];

export function buildCourses(): CourseLesson[] {
  const courses: CourseLesson[] = [
    // A1 (6 lessons)
    {
      id: 'a1-c1',
      level: 'A1',
      category: 'Alltag',
      title: 'Begrüßung & Vorstellung',
      titleFr: 'Salutations et présentations',
      durationMin: 10,
      xpReward: 40,
      summary: 'Apprenez à saluer selon l’heure, tutoyer ou vouvoyer (du vs Sie) et vous présenter.',
      sections: [
        {
          heading: 'Formules de politesse et moments de la journée',
          bodyFr: 'En allemand, le salut change selon le moment : Guten Morgen le matin, Guten Tag la journée, Guten Abend le soir et Gute Nacht avant de dormir. Avec des amis, Hallo reste universel.',
          examples: [
            { de: 'Guten Tag! Ich heiße Lukas.', fr: 'Bonjour ! Je m’appelle Lukas.', note: 'Forme neutre / polie' },
            { de: 'Hallo! Wie geht es dir?', fr: 'Salut ! Comment vas-tu ?', note: 'Tutoiement (du)' },
            { de: 'Wie heißen Sie, bitte?', fr: 'Comment vous appelez-vous, s’il vous plaît ?', note: 'Vouvoiement (Sie)' },
          ],
        },
        {
          heading: 'Le verbe sein (être) au présent',
          bodyFr: 'Sein est irrégulier mais indispensable dès la première minute : ich bin, du bist, er/sie/es ist, wir sind, ihr seid, sie/Sie sind.',
          examples: [
            { de: 'Ich bin aus Frankreich und wohne in Berlin.', fr: 'Je suis de France et j’habite à Berlin.' },
            { de: 'Wir sind Studenten.', fr: 'Nous sommes étudiants.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Comment demander poliment « Comment vous appelez-vous ? »',
          options: ['Wie heißen Sie?', 'Wie heißt du?', 'Wer bist du?', 'Wo wohnen Sie?'],
          answer: 'Wie heißen Sie?',
          explanation: 'On utilise « Sie » (toujours avec une majuscule) pour le vouvoiement.',
        },
        {
          prompt: 'Complétez : « Wir ___ müde. »',
          options: ['sind', 'bin', 'seid', 'ist'],
          answer: 'sind',
          explanation: 'Avec « wir », le verbe sein se conjugue « sind ».',
        },
      ],
    },
    {
      id: 'a1-c2',
      level: 'A1',
      category: 'Wohnen',
      title: 'Der, Die, Das — Die Artikel',
      titleFr: 'Les articles définis et le genre des noms',
      durationMin: 12,
      xpReward: 45,
      summary: 'Comprenez les trois genres allemands (masculin, féminin, neutre) et les indices fiables pour ne plus les confondre.',
      sections: [
        {
          heading: 'Trois genres en allemand',
          bodyFr: 'Contrairement au français (2 genres), l’allemand distingue le masculin (der), le féminin (die) et le neutre (das). Tous les noms communs prennent une majuscule !',
          examples: [
            { de: 'der Tisch (m.) · die Lampe (f.) · das Buch (n.)', fr: 'la table · la lampe · le livre' },
            { de: 'Au pluriel, l’article défini est toujours « die ».', fr: 'die Tische, die Lampen, die Bücher' },
          ],
        },
        {
          heading: 'Terminaisons utiles',
          bodyFr: 'Les mots en -ung, -heit, -keit, -schaft sont toujours féminins (die). Les diminutifs -chen et -lein sont toujours neutres (das).',
          examples: [
            { de: 'die Wohnung, die Zeitung', fr: 'l’appartement, le journal (féminins)' },
            { de: 'das Mädchen, das Brötchen', fr: 'la jeune fille, le petit pain (neutres)' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quel est l’article correct pour « Wohnung » ?',
          options: ['die Wohnung', 'der Wohnung', 'das Wohnung', 'den Wohnung'],
          answer: 'die Wohnung',
          explanation: 'Tous les noms se terminant par -ung sont féminins (die).',
        },
        {
          prompt: 'Quel article prend n’importe quel nom au pluriel (nominatif) ?',
          options: ['die', 'der', 'das', 'ein'],
          answer: 'die',
          explanation: 'Au nominatif pluriel, tous les genres prennent l’article défini « die ».',
        },
      ],
    },
    {
      id: 'a1-c3',
      level: 'A1',
      category: 'Essen',
      title: 'Im Café und im Supermarkt',
      titleFr: 'Commander au café et acheter à l’épicerie',
      durationMin: 12,
      xpReward: 45,
      summary: 'Utilisez l’accusatif après möchten, haben, kaufen et bestellen.',
      sections: [
        {
          heading: 'L’accusatif pour l’objet direct',
          bodyFr: 'À l’accusatif, seul l’article masculin change : der devient den, ein devient einen. Féminin (die/eine) et neutre (das/ein) restent identiques !',
          examples: [
            { de: 'Ich möchte einen Kaffee und ein Wasser.', fr: 'Je voudrais un café et une eau.' },
            { de: 'Ich kaufe den Käse und die Milch.', fr: 'J’achète le fromage et le lait.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Ich trinke ___ Tee. » (der Tee)',
          options: ['einen', 'ein', 'eine', 'einem'],
          answer: 'einen',
          explanation: 'Trinken demande l’accusatif. Tee est masculin (der) → einen.',
        },
      ],
    },
    {
      id: 'a1-c4',
      level: 'A1',
      category: 'Zahlen',
      title: 'Zahlen, Uhrzeit und Wochentage',
      titleFr: 'Les nombres, l’heure et les jours de la semaine',
      durationMin: 10,
      xpReward: 40,
      summary: 'Savoir lire l’heure officielle et courante, compter jusqu’à 1000 et situer un rendez-vous.',
      sections: [
        {
          heading: 'Dire l’heure en allemand',
          bodyFr: 'Officiellement on dit « Es ist 14 Uhr 30 ». Dans la vie courante, « halb drei » signifie littéralement « à moitié vers 3h », donc 14h30 !',
          examples: [
            { de: 'Es ist halb acht (7:30).', fr: 'Il est sept heures et demie.' },
            { de: 'Am Montag um neun Uhr.', fr: 'Lundi à neuf heures.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quelle heure est « halb neun » ?',
          options: ['8h30', '9h30', '8h15', '9h00'],
          answer: '8h30',
          explanation: 'En allemand, « halb + heure suivante » désigne la demi-heure précédente : halb neun = 8h30.',
        },
      ],
    },
    {
      id: 'a1-c5',
      level: 'A1',
      category: 'Familie',
      title: 'Meine Familie & Possessivartikel',
      titleFr: 'La famille et les adjectifs possessifs',
      durationMin: 11,
      xpReward: 45,
      summary: 'Parlez de vos proches avec mein, dein, sein, ihr et unser.',
      sections: [
        {
          heading: 'Accorder mein / dein selon le nom',
          bodyFr: 'On ajoute -e devant un nom féminin ou pluriel : mein Vater, meine Mutter, mein Kind, meine Geschwister.',
          examples: [
            { de: 'Mein Bruder wohnt in Hamburg.', fr: 'Mon frère habite à Hambourg.' },
            { de: 'Meine Schwester lernt Deutsch.', fr: 'Ma sœur apprend l’allemand.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « ___ Familie ist groß. » (die Familie)',
          options: ['Meine', 'Mein', 'Meinen', 'Meiner'],
          answer: 'Meine',
          explanation: 'Familie est féminin (die) → Meine Familie.',
        },
      ],
    },
    {
      id: 'a1-c6',
      level: 'A1',
      category: 'Alltag',
      title: 'Der Satzbau — Verb auf Position 2',
      titleFr: 'La structure de la phrase : le verbe en 2e position',
      durationMin: 12,
      xpReward: 50,
      summary: 'La règle d’or de la syntaxe allemande : dans une phrase déclarative, le verbe conjugué occupe toujours la 2e place.',
      sections: [
        {
          heading: 'Inversion sujet-verbe quand un complément commence la phrase',
          bodyFr: 'Si vous placez le temps ou le lieu en position 1, le sujet passe juste après le verbe (position 3) pour laisser le verbe en position 2.',
          examples: [
            { de: 'Heute lerne ich Deutsch.', fr: 'Aujourd’hui j’apprends l’allemand.', note: 'Heute (1) lerne (2) ich (3)' },
            { de: 'Im Café trinke ich Kaffee.', fr: 'Au café, je bois du café.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quelle phrase respecte la règle V2 ?',
          options: [
            'Morgen fahre ich nach Berlin.',
            'Morgen ich fahre nach Berlin.',
            'Ich morgen fahre nach Berlin.',
            'Nach Berlin ich fahre morgen.',
          ],
          answer: 'Morgen fahre ich nach Berlin.',
          explanation: 'Morgen est en 1re position, donc le verbe conjugué « fahre » doit être en 2e position.',
        },
      ],
    },
    {
      id: 'a1-c7',
      level: 'A1',
      category: 'Alltag',
      title: 'Die Verneinung: nicht oder kein?',
      titleFr: 'La négation simple : nicht ou kein ?',
      durationMin: 11,
      xpReward: 45,
      summary: 'Sachez choisir immédiatement entre kein devant un nom et nicht pour nier un verbe ou un adjectif.',
      sections: [
        {
          heading: 'Règle d’or de la négation A1',
          bodyFr: 'On emploie kein/keine/keinen pour nier un nom avec article indéfini ou sans article. On utilise nicht pour nier un verbe, un adjectif ou un nom précédé d’un article défini.',
          examples: [
            { de: 'Ich habe keinen Hund.', fr: 'Je n’ai pas de chien.', note: 'Nom masculin accusatif → keinen' },
            { de: 'Der Kaffee ist heute nicht heiß.', fr: 'Le café n’est pas chaud aujourd’hui.', note: 'Devant un adjectif → nicht' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Wir haben heute ___ Zeit. » (die Zeit)',
          options: ['keine', 'nicht', 'kein', 'keinen'],
          answer: 'keine',
          explanation: 'Zeit est un nom féminin sans article défini → keine Zeit.',
        },
        {
          prompt: 'Complétez : « Ich verstehe diesen Satz ___ . »',
          options: ['nicht', 'kein', 'keine', 'keinen'],
          answer: 'nicht',
          explanation: 'On nie le verbe/la phrase entière avec un nom défini → nicht.',
        },
      ],
    },
    {
      id: 'a1-c8',
      level: 'A1',
      category: 'Alltag',
      title: 'Modalverben: können und möchten',
      titleFr: 'Les verbes de modalité können et möchten',
      durationMin: 12,
      xpReward: 45,
      summary: 'Exprimez ce que vous savez faire (können) et ce que vous désirez poliment (möchten) avec l’infinitif en fin de phrase.',
      sections: [
        {
          heading: 'La parenthèse verbale (Satzklammer)',
          bodyFr: 'Le verbe modal conjugué se place en position 2 et l’autre verbe reste à l’infinitif tout à la fin.',
          examples: [
            { de: 'Ich kann ein bisschen Deutsch sprechen.', fr: 'Je sais parler un peu allemand.' },
            { de: 'Möchtest du einen Tee trinken?', fr: 'Voudrais-tu boire un thé ?' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Anna ___ sehr gut schwimmen. »',
          options: ['kann', 'kannst', 'könnt', 'können'],
          answer: 'kann',
          explanation: 'Avec Anna (3e pers. sing.), können se conjugue « kann ».',
        },
        {
          prompt: 'Où se place l’infinitif après un verbe modal en phrase déclarative ?',
          options: ['Tout à la fin de la phrase', 'Juste devant le sujet', 'En 2e position', 'Avant le modal'],
          answer: 'Tout à la fin de la phrase',
          explanation: 'Le modal occupe la position 2 et l’infinitif ferme la phrase.',
        },
      ],
    },
    {
      id: 'a1-c9',
      level: 'A1',
      category: 'Wohnen',
      title: 'W-Fragen & Ja/Nein-Fragen',
      titleFr: 'Poser des questions précises ou fermées',
      durationMin: 10,
      xpReward: 40,
      summary: 'Maîtrisez Wer, Was, Wo, Wohin, Woher, Wann, Wie et les questions directes commençant par le verbe.',
      sections: [
        {
          heading: 'Distinguer Wo, Wohin et Woher',
          bodyFr: 'Wo = lieu statique (où), Wohin = destination (vers où), Woher = provenance (d’où). Dans une question fermée (oui/non), le verbe prend la position 1.',
          examples: [
            { de: 'Woher kommst du? — Ich komme aus Lyon.', fr: 'D’où viens-tu ? — Je viens de Lyon.' },
            { de: 'Wohnst du in Hamburg?', fr: 'Habites-tu à Hambourg ?' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quel mot interrogatif demande la provenance (« d’où ») ?',
          options: ['Woher', 'Wohin', 'Wo', 'Wann'],
          answer: 'Woher',
          explanation: 'Woher = d’où ; Wo = où ; Wohin = vers où.',
        },
        {
          prompt: 'Quelle question fermée est correcte ?',
          options: ['Trinkst du gern Kaffee?', 'Du trinkst gern Kaffee?', 'Kaffee trinkst gern du?', 'Gern du trinkst Kaffee?'],
          answer: 'Trinkst du gern Kaffee?',
          explanation: 'Dans une question oui/non, le verbe conjugué est en position 1.',
        },
      ],
    },
    {
      id: 'a1-c10',
      level: 'A1',
      category: 'Freizeit',
      title: 'Haben, sein & die Jahreszeiten',
      titleFr: 'Avoir, être, météo et saisons au quotidien',
      durationMin: 11,
      xpReward: 50,
      summary: 'Parlez du temps qu’il fait, des mois et des activités préférées selon les saisons.',
      sections: [
        {
          heading: 'La météo et les prépositions saisonnières',
          bodyFr: 'Les mois et les saisons sont masculins (der Frühling, der Sommer, der Herbst, der Winter) et s’introduisent par « im » (in + dem).',
          examples: [
            { de: 'Im Sommer scheint die Sonne und es ist warm.', fr: 'En été le soleil brille et il fait chaud.' },
            { de: 'Im Winter fahren wir manchmal Ski.', fr: 'En hiver nous faisons parfois du ski.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quelle préposition contractée utilise-t-on devant « Sommer » ou « Januar » ?',
          options: ['im', 'am', 'um', 'auf'],
          answer: 'im',
          explanation: 'Pour les mois et les saisons, on dit « im + mois/saison ».',
        },
        {
          prompt: 'Complétez : « Heute ___ es leider kalt und windig. »',
          options: ['ist', 'hat', 'sind', 'seid'],
          answer: 'ist',
          explanation: 'Pour la météo, on emploie « es ist + adjectif » (es ist kalt).',
        },
      ],
    },
    {
      id: 'a1-c11',
      level: 'A1',
      category: 'Essen',
      title: 'Im Restaurant: Ich hätte gern… & Plurale',
      titleFr: 'Commander au restaurant et parler des aliments',
      durationMin: 12,
      xpReward: 45,
      summary: 'Utilisez « Ich hätte gern », distinguez gern et lieber, et commandez vos plats sans hésiter.',
      sections: [
        {
          heading: 'Commander poliment au restaurant',
          bodyFr: 'La formule « Ich hätte gern… » (Je voudrais…) suivie de l’accusatif est la manière la plus naturelle et polie de commander en Allemagne.',
          examples: [
            { de: 'Ich hätte gern eine Gemüsesuppe und ein Mineralwasser.', fr: 'Je voudrais une soupe de légumes et une eau minérale.' },
            { de: 'Die Rechnung, bitte! Zahlen wir zusammen oder getrennt?', fr: 'L’addition, s’il vous plaît ! Payons-nous ensemble ou séparément ?' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Comment demander poliment « l’addition, s’il vous plaît » ?',
          options: ['Die Rechnung, bitte!', 'Das Geld, danke!', 'Der Preis, sofort!', 'Die Speisekarte, tschüss!'],
          answer: 'Die Rechnung, bitte!',
          explanation: '« Die Rechnung, bitte! » est la formule standard pour demander l’addition.',
        },
        {
          prompt: 'Que répond le serveur qui demande « ensemble ou séparément ? » ?',
          options: ['Zusammen oder getrennt?', 'Groß oder klein?', 'Warm oder kalt?', 'Heute oder morgen?'],
          answer: 'Zusammen oder getrennt?',
          explanation: 'zusammen = ensemble, getrennt = séparément.',
        },
      ],
    },
    {
      id: 'a1-c12',
      level: 'A1',
      category: 'Wohnen',
      title: 'Mein Zimmer & Es gibt + Akkusativ',
      titleFr: 'Décrire sa maison avec « es gibt » et se repérer',
      durationMin: 11,
      xpReward: 45,
      summary: 'Présentez les pièces, les meubles et votre quartier avec la tournure indispensable « es gibt ».',
      sections: [
        {
          heading: 'L’expression impersonnelle es gibt',
          bodyFr: '« Es gibt » (« il y a ») est toujours suivi de l’accusatif (donc der → den, ein → einen).',
          examples: [
            { de: 'In meinem Zimmer gibt es einen Tisch und ein Bett.', fr: 'Dans ma chambre, il y a une table et un lit.' },
            { de: 'Gibt es hier einen Supermarkt in der Nähe?', fr: 'Y a-t-il un supermarché près d’ici ?' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « In der Wohnung gibt es ___ Balkon. » (der Balkon)',
          options: ['einen', 'ein', 'eine', 'einem'],
          answer: 'einen',
          explanation: '« es gibt » demande toujours l’accusatif : der Balkon → einen Balkon.',
        },
        {
          prompt: 'Comment dit-on « à gauche » et « à droite » en allemand ?',
          options: ['links und rechts', 'oben und unten', 'vorn und hinten', 'früh und spät'],
          answer: 'links und rechts',
          explanation: 'links = à gauche, rechts = à droite.',
        },
      ],
    },
    {
      id: 'a1-c13',
      level: 'A1',
      category: 'Alltag',
      title: 'Unterwegs: Mit dem Bus, mit dem Zug',
      titleFr: 'Transports et déplacements en ville',
      durationMin: 11,
      xpReward: 45,
      summary: 'Indiquez votre moyen de transport avec « mit + datif » ou « zu Fuß ».',
      sections: [
        {
          heading: 'Mit dem / mit der pour les transports',
          bodyFr: 'On emploie « mit » + datif : mit dem Bus, mit dem Zug, mit dem Fahrrad, mais mit der U-Bahn (féminin) et « zu Fuß » (à pied).',
          examples: [
            { de: 'Ich fahre jeden Morgen mit der U-Bahn zur Arbeit.', fr: 'Je vais au travail en métro chaque matin.' },
            { de: 'Gehst du zu Fuß zum Bahnhof?', fr: 'Vas-tu à la gare à pied ?' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Wir fahren heute mit ___ Zug. » (der Zug)',
          options: ['dem', 'den', 'der', 'das'],
          answer: 'dem',
          explanation: '« mit » exige le datif : der Zug → mit dem Zug.',
        },
        {
          prompt: 'Comment dit-on « à pied » en allemand ?',
          options: ['zu Fuß', 'mit Fuß', 'auf Fuß', 'bei Fuß'],
          answer: 'zu Fuß',
          explanation: 'L’expression fixe pour « à pied » est « zu Fuß ».',
        },
      ],
    },
    {
      id: 'a1-c14',
      level: 'A1',
      category: 'Freizeit',
      title: 'Tagesablauf, Hobbys & Häufigkeit',
      titleFr: 'Routine quotidienne, loisirs et adverbes de fréquence',
      durationMin: 12,
      xpReward: 50,
      summary: 'Décrivez vos journées avec immer, oft, manchmal, selten, nie et am Morgen / am Abend.',
      sections: [
        {
          heading: 'Moments de la journée et fréquence',
          bodyFr: 'Tous les moments de la journée prennent « am » (am Morgen, am Nachmittag, am Abend), sauf la nuit : « in der Nacht ».',
          examples: [
            { de: 'Am Abend lese ich oft ein Buch oder höre Musik.', fr: 'Le soir, je lis souvent un livre ou j’écoute de la musique.' },
            { de: 'Am Wochenende schlafe ich manchmal lange.', fr: 'Le week-end, je dors parfois longtemps.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quelle préposition contractée utilise-t-on avec Morgen, Mittag et Abend ?',
          options: ['am', 'im', 'um', 'zu'],
          answer: 'am',
          explanation: 'am Morgen, am Mittag, am Abend (mais in der Nacht).',
        },
        {
          prompt: 'Classez du plus fréquent au plus rare : immer — oft — manchmal — ___ :',
          options: ['nie', 'sehr', 'schon', 'auch'],
          answer: 'nie',
          explanation: 'nie signifie « jamais ».',
        },
      ],
    },
    {
      id: 'a1-c15',
      level: 'A1',
      category: 'Zahlen',
      title: 'Preise, Datum und Ordnungszahlen',
      titleFr: 'Prix, dates et nombres ordinaux de base',
      durationMin: 11,
      xpReward: 50,
      summary: 'Comprenez les prix en magasin et dites votre date de naissance ou d’anniversaire.',
      sections: [
        {
          heading: 'Dire la date simplement',
          bodyFr: 'Pour une date précise, on utilise « am + ordinal-ten » : de 1 à 19 on ajoute -ten (am dritten Mai), à partir de 20 on ajoute -sten (am zwanzigsten Juni).',
          examples: [
            { de: 'Der Kurs beginnt am ersten Oktober.', fr: 'Le cours commence le 1er octobre.' },
            { de: 'Das Wörterbuch kostet neunzehn Euro fünfzig.', fr: 'Le dictionnaire coûte 19,50 euros.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Comment lit-on « am 1. Mai » ?',
          options: ['am ersten Mai', 'am eins Mai', 'im einste Mai', 'um erste Mai'],
          answer: 'am ersten Mai',
          explanation: '1er est irrégulier : der erste → après am (datif) : am ersten Mai.',
        },
        {
          prompt: 'Que demande-t-on avec « Wie viel kostet das? » ?',
          options: ['Le prix d’un article', 'L’heure d’ouverture', 'Le numéro de rue', 'La date du jour'],
          answer: 'Le prix d’un article',
          explanation: '« Wie viel kostet das? » = Combien cela coûte-t-il ?',
        },
      ],
    },

    // A2 (6 lessons)
    {
      id: 'a2-c1',
      level: 'A2',
      category: 'Reisen',
      title: 'Das Perfekt — Über die Vergangenheit sprechen',
      titleFr: 'Le passé composé allemand (Perfekt)',
      durationMin: 14,
      xpReward: 55,
      summary: 'Construisez le passé courant avec haben ou sein + participe passé en fin de phrase.',
      sections: [
        {
          heading: 'Haben ou Sein ?',
          bodyFr: 'On emploie « sein » pour les verbes de déplacement (gehen, fahren, fliegen, reisen, ankommen) et de changement d’état, ainsi que bleiben et sein. Presque tous les autres verbes utilisent « haben ».',
          examples: [
            { de: 'Ich bin nach München gefahren.', fr: 'Je suis allé à Munich (en véhicule).' },
            { de: 'Wir haben ein Hotel gebucht.', fr: 'Nous avons réservé un hôtel.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Gestern ___ wir nach Wien gereist. »',
          options: ['sind', 'haben', 'waren', 'werden'],
          answer: 'sind',
          explanation: 'Reisen exprime un déplacement → auxiliaire sein (wir sind gereist).',
        },
      ],
    },
    {
      id: 'a2-c2',
      level: 'A2',
      category: 'Gesundheit',
      title: 'Beim Arzt & Verben mit Dativ',
      titleFr: 'Chez le médecin et les verbes suivis du datif',
      durationMin: 13,
      xpReward: 55,
      summary: 'Maîtrisez helfen, danken, gehören, gefallen et wehtun avec le datif.',
      sections: [
        {
          heading: 'Articles au datif',
          bodyFr: 'Au datif : der → dem, die → der, das → dem, pluriel → den (+ -n au nom). Certains verbes comme helfen ou wehtun exigent toujours le datif.',
          examples: [
            { de: 'Die Ärztin hilft dem Patienten.', fr: 'La médecin aide le patient.' },
            { de: 'Mein Rücken tut mir weh.', fr: 'Mon dos me fait mal.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Ich danke ___ Lehrerin. » (die Lehrerin)',
          options: ['der', 'die', 'dem', 'den'],
          answer: 'der',
          explanation: 'Danken régit le datif. Au datif féminin, die devient der.',
        },
      ],
    },
    {
      id: 'a2-c3',
      level: 'A2',
      category: 'Arbeit',
      title: 'Nebensätze mit weil, dass und wenn',
      titleFr: 'Les subordonnées avec weil, dass et wenn',
      durationMin: 14,
      xpReward: 60,
      summary: 'Placez correctement le verbe conjugué tout à la fin après une conjonction de subordination.',
      sections: [
        {
          heading: 'Le verbe rejeté en fin de proposition',
          bodyFr: 'Après weil (parce que), dass (que) ou wenn (quand/si), le verbe conjugué se place tout à la fin, précédé d’une virgule obligatoire.',
          examples: [
            { de: 'Ich lerne Deutsch, weil ich in Berlin arbeiten möchte.', fr: 'J’apprends l’allemand parce que je veux travailler à Berlin.' },
            { de: 'Ich glaube, dass der Termin um 10 Uhr beginnt.', fr: 'Je crois que le rendez-vous commence à 10h.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Choisissez la subordonnée correcte :',
          options: [
            'Er bleibt zu Hause, weil er krank ist.',
            'Er bleibt zu Hause, weil er ist krank.',
            'Er bleibt zu Hause, weil krank er ist.',
            'Er bleibt zu Hause, weil ist er krank.',
          ],
          answer: 'Er bleibt zu Hause, weil er krank ist.',
          explanation: 'Dans une subordonnée introduite par weil, le verbe conjugué (ist) va tout à la fin.',
        },
      ],
    },
    {
      id: 'a2-c4',
      level: 'A2',
      category: 'Reisen',
      title: 'Wechselpräpositionen (Wo? vs Wohin?)',
      titleFr: 'Prépositions mixtes : position (datif) ou mouvement (accusatif)',
      durationMin: 15,
      xpReward: 60,
      summary: 'Distinguez in, auf, an, unter, über, vor, hinter, neben, zwischen avec Wo? et Wohin?',
      sections: [
        {
          heading: 'Datif statique vs Accusatif directionnel',
          bodyFr: 'Si la question est Wo? (où, sans changement de lieu) → Datif. Si la question est Wohin? (vers où, déplacement) → Accusatif.',
          examples: [
            { de: 'Das Buch liegt auf dem Tisch. (Wo? → Datif)', fr: 'Le livre est posé sur la table.' },
            { de: 'Ich lege das Buch auf den Tisch. (Wohin? → Accusatif)', fr: 'Je pose le livre sur la table.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Wir gehen ins (= in ___) Kino. »',
          options: ['das', 'dem', 'der', 'den'],
          answer: 'das',
          explanation: 'Gehen indique une direction (Wohin?) → accusatif neutre : in das Kino = ins Kino.',
        },
      ],
    },
    {
      id: 'a2-c5',
      level: 'A2',
      category: 'Freizeit',
      title: 'Trennbare Verben im Alltag',
      titleFr: 'Les verbes à particule séparable',
      durationMin: 11,
      xpReward: 50,
      summary: 'Utilisez abfahren, ankommen, einladen, mitbringen et aufräumen au présent et au Perfekt.',
      sections: [
        {
          heading: 'Séparation au présent, -ge- intercalé au Perfekt',
          bodyFr: 'Au présent, le préfixe accentué va en fin de phrase. Au participe passé, -ge- s’insère entre le préfixe et le radical : eingeladen, mitgebracht.',
          examples: [
            { de: 'Der Zug fährt um 8 Uhr ab.', fr: 'Le train part à 8h.' },
            { de: 'Ich habe meine Freunde eingeladen.', fr: 'J’ai invité mes amis.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quel est le participe passé de « einladen » ?',
          options: ['eingeladen', 'geeinladen', 'einladet', 'eingeladet'],
          answer: 'eingeladen',
          explanation: 'Verbe séparable fort : le préfixe « ein » précède « ge » → eingeladen.',
        },
      ],
    },
    {
      id: 'a2-c6',
      level: 'A2',
      category: 'Medien',
      title: 'Komparativ und Superlativ',
      titleFr: 'Comparer et exprimer le superlatif',
      durationMin: 12,
      xpReward: 50,
      summary: 'Formez les comparatifs (schneller als, genauso gut wie) et les superlatifs (am besten).',
      sections: [
        {
          heading: 'Structures de comparaison',
          bodyFr: 'Égalité : so + adjectif + wie. Supériorité : adjectif-er + als. Certains adjectifs courts prennent un Umlaut (groß → größer) ou sont irréguliers (gut → besser → am besten).',
          examples: [
            { de: 'Der Zug ist schneller als der Bus.', fr: 'Le train est plus rapide que le bus.' },
            { de: 'Dieses Buch ist am interessantesten.', fr: 'Ce livre est le plus intéressant.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Berlin ist größer ___ München. »',
          options: ['als', 'wie', 'denn', 'von'],
          answer: 'als',
          explanation: 'Après un comparatif de supériorité (-er), on utilise toujours « als ».',
        },
      ],
    },
    {
      id: 'a2-c7',
      level: 'A2',
      category: 'Freizeit',
      title: 'Reflexive Verben im Alltag',
      titleFr: 'Les verbes pronominaux (sich freuen, sich beeilen)',
      durationMin: 13,
      xpReward: 55,
      summary: 'Utilisez sich interessieren, sich freuen, sich entspannen et sich erinnern avec le bon pronom réfléchi.',
      sections: [
        {
          heading: 'Mich/dich ou sich ?',
          bodyFr: 'Seules la 1re et 2e personne changent (mich/mir, dich/dir, uns, euch). À la 3e personne et à la forme polie Sie, le pronom est toujours « sich ».',
          examples: [
            { de: 'Ich freue mich auf den Urlaub.', fr: 'Je me réjouis des vacances.' },
            { de: 'Sie interessiert sich für deutsche Geschichte.', fr: 'Elle s’intéresse à l’histoire allemande.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Wir entspannen ___ am Wochenende. »',
          options: ['uns', 'sich', 'euch', 'mich'],
          answer: 'uns',
          explanation: 'Avec « wir », le pronom réfléchi est « uns ».',
        },
        {
          prompt: 'Complétez : « Mein Bruder freut ___ über das Geschenk. »',
          options: ['sich', 'ihn', 'mich', 'ihm'],
          answer: 'sich',
          explanation: 'À la 3e personne du singulier, le réfléchi est toujours « sich ».',
        },
      ],
    },
    {
      id: 'a2-c8',
      level: 'A2',
      category: 'Arbeit',
      title: 'Modalverben im Präteritum (konnte, musste, wollte)',
      titleFr: 'Exprimer la possibilité et l’obligation au passé',
      durationMin: 13,
      xpReward: 55,
      summary: 'À l’oral comme à l’écrit, utilisez konnte, musste, durfte et wollte au lieu du Perfekt pour les modaux.',
      sections: [
        {
          heading: 'Suppression de l’Umlaut au prétérit',
          bodyFr: 'können → konnte, müssen → musste, dürfen → durfte : les modaux perdent leur Umlaut au prétérit et prennent les terminaisons faibles (-te, -test, -te, -ten).',
          examples: [
            { de: 'Gestern musste ich lange arbeiten.', fr: 'Hier j’ai dû travailler longtemps.' },
            { de: 'Wir konnten leider nicht früher kommen.', fr: 'Malheureusement nous n’avons pas pu venir plus tôt.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quel est le prétérit (ich) de « müssen » ?',
          options: ['musste', 'müsste', 'gemusst', 'muss'],
          answer: 'musste',
          explanation: 'Au prétérit, müssen perd son Umlaut → ich musste (sans tréma).',
        },
        {
          prompt: 'Complétez : « Letztes Jahr ___ er schon fließend sprechen. » (können)',
          options: ['konnte', 'könnte', 'kann', 'gekonnt'],
          answer: 'konnte',
          explanation: 'Récit passé avec können → er konnte.',
        },
      ],
    },
    {
      id: 'a2-c9',
      level: 'A2',
      category: 'Reisen',
      title: 'Temporale Präpositionen: seit, vor, für, bis',
      titleFr: 'Situer précisément une durée ou un moment dans le temps',
      durationMin: 12,
      xpReward: 50,
      summary: 'Ne confondez plus seit (+ datif, action toujours en cours) et vor (+ datif, événement achevé « il y a »).',
      sections: [
        {
          heading: 'Seit vs Vor',
          bodyFr: 'Seit s’emploie avec le présent pour une action qui continue aujourd’hui. Vor exprime « il y a » avec un verbe au passé.',
          examples: [
            { de: 'Ich lerne seit zwei Jahren Deutsch.', fr: 'J’apprends l’allemand depuis deux ans (et je continue).' },
            { de: 'Vor zwei Jahren bin ich nach Köln gezogen.', fr: 'Il y a deux ans, j’ai déménagé à Cologne.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Ich wohne ___ sechs Monaten in München. » (encore vrai aujourd’hui)',
          options: ['seit', 'vor', 'nach', 'ab'],
          answer: 'seit',
          explanation: 'Action commencée dans le passé qui dure encore → seit + datif.',
        },
        {
          prompt: 'Quel cas régissent les prépositions temporelles « seit » et « vor » ?',
          options: ['Datif', 'Accusatif', 'Nominatif', 'Génitif'],
          answer: 'Datif',
          explanation: 'Seit et vor sont suivies du datif (seit einem Monat, vor einer Woche).',
        },
      ],
    },
    {
      id: 'a2-c10',
      level: 'A2',
      category: 'Gesundheit',
      title: 'Der Imperativ (du, ihr, Sie)',
      titleFr: 'Donner un conseil ou une consigne avec l’impératif',
      durationMin: 12,
      xpReward: 55,
      summary: 'Formez l’impératif poli (Sie), pluriel (ihr) et familier (du) pour donner des instructions claires.',
      sections: [
        {
          heading: 'Les trois formes d’impératif',
          bodyFr: 'du : radical sans -st (Fahr vorsichtig! Nimm eine Pause!). ihr : comme le présent sans pronom (Kommt rein!). Sie : verbe + Sie (Bitte warten Sie!).',
          examples: [
            { de: 'Nehmen Sie täglich diese Tablette.', fr: 'Prenez ce comprimé chaque jour.' },
            { de: 'Bleib heute im Bett und trink viel Tee!', fr: 'Reste au lit aujourd’hui et bois beaucoup de thé !' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quel est l’impératif « du » correct de « nehmen » ?',
          options: ['Nimm!', 'Nehmt!', 'Nehmen Sie!', 'Nehmst!'],
          answer: 'Nimm!',
          explanation: 'Le changement e→i du présent (du nimmst) est conservé à l’impératif : Nimm!',
        },
        {
          prompt: 'Comment s’adresse-t-on poliment à un patient (Sie) avec « bleiben » ?',
          options: ['Bleiben Sie!', 'Bleib!', 'Bleibt!', 'Sie bleiben!'],
          answer: 'Bleiben Sie!',
          explanation: 'À la forme polie Sie, le pronom suit le verbe : Bleiben Sie!',
        },
      ],
    },
    {
      id: 'a2-c11',
      level: 'A2',
      category: 'Medien',
      title: 'Adjektivdeklination nach dem unbestimmten Artikel',
      titleFr: 'Accorder l’adjectif après ein / eine / mein',
      durationMin: 14,
      xpReward: 55,
      summary: 'Distinguez -er, -e, -es et -en devant les noms courants au nominatif et à l’accusatif.',
      sections: [
        {
          heading: 'Porter la marque du genre sur l’adjectif',
          bodyFr: 'Après « ein », l’article ne montre pas si le nom est masculin ou neutre. L’adjectif prend donc -er (masculin nominatif) ou -es (neutre). À l’accusatif masculin après einen, l’adjectif prend -en.',
          examples: [
            { de: 'Ein neuer Laptop ist praktisch, aber ich suche einen günstigen Drucker.', fr: 'Un nouvel ordinateur portable est pratique, mais je cherche une imprimante abordable.' },
            { de: 'Das ist eine spannende Serie.', fr: 'C’est une série passionnante.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Das ist ein ___ Buch. » (das Buch, interessant)',
          options: ['interessantes', 'interessanter', 'interessante', 'interessanten'],
          answer: 'interessantes',
          explanation: 'Neutre nominatif après « ein » → l’adjectif prend -es.',
        },
        {
          prompt: 'Complétez : « Ich kaufe einen ___ Pullover. » (der Pullover, warm)',
          options: ['warmen', 'warmer', 'warme', 'warmes'],
          answer: 'warmen',
          explanation: 'Masculin accusatif après « einen » → terminaison -en.',
        },
      ],
    },
    {
      id: 'a2-c12',
      level: 'A2',
      category: 'Gesundheit',
      title: 'Kleidung, Farben & Verben mit Dativ (stehen, passen)',
      titleFr: 'Essayer des vêtements et exprimer ce qui va bien',
      durationMin: 12,
      xpReward: 55,
      summary: 'Utilisez passen (être à la taille), stehen (aller bien esthétiquement) et gefallen (plaire) au datif.',
      sections: [
        {
          heading: 'Passen vs Stehen',
          bodyFr: 'Die Jacke passt mir = la veste est à ma taille. Die Jacke steht dir gut = cette veste te va bien (style/couleur). Le destinataire est toujours au datif (mir, dir, ihm, ihr).',
          examples: [
            { de: 'Die Schuhe sind leider zu eng, sie passen mir nicht.', fr: 'Les chaussures sont malheureusement trop serrées, elles ne me vont pas (taille).' },
            { de: 'Blau steht meiner Schwester besonders gut.', fr: 'Le bleu va particulièrement bien à ma sœur.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Dieser Mantel gefällt ___ sehr! » (à moi)',
          options: ['mir', 'mich', 'ich', 'mein'],
          answer: 'mir',
          explanation: 'gefallen régit le datif → à moi = mir.',
        },
        {
          prompt: 'Quel verbe signifie qu’un vêtement est à la bonne taille ?',
          options: ['passen', 'stehen', 'kaufen', 'tragen'],
          answer: 'passen',
          explanation: 'passen désigne la taille/pointure ; stehen désigne le style.',
        },
      ],
    },
    {
      id: 'a2-c13',
      level: 'A2',
      category: 'Arbeit',
      title: 'Höfliche Bitten mit könnten und würden',
      titleFr: 'Formules de politesse au bureau et au quotidien',
      durationMin: 12,
      xpReward: 55,
      summary: 'Adoucissez vos demandes professionnelles grâce au conditionnel simple avec könnten et würden.',
      sections: [
        {
          heading: 'Remplacer l’impératif par une question polie',
          bodyFr: '« Könnten Sie mir bitte helfen? » et « Würden Sie das kurz wiederholen? » rendent immédiatement votre allemand courtois et naturel.',
          examples: [
            { de: 'Könnten Sie mir die Datei bis Freitag schicken?', fr: 'Pourriez-vous m’envoyer le fichier d’ici vendredi ?' },
            { de: 'Würdest du bitte das Fenster öffnen?', fr: 'Ouvrirais-tu la fenêtre, s’il te plaît ?' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quelle formule est la plus polie envers un collègue inconnu ?',
          options: ['Könnten Sie mir bitte helfen?', 'Hilf mir sofort!', 'Du musst helfen!', 'Kannst du jetzt?'],
          answer: 'Könnten Sie mir bitte helfen?',
          explanation: 'Könnten Sie + bitte exprime une demande courtoise.',
        },
      ],
    },
    {
      id: 'a2-c14',
      level: 'A2',
      category: 'Reisen',
      title: 'Präteritum von sein und haben im Bericht',
      titleFr: 'Raconter ses vacances avec war et hatte',
      durationMin: 11,
      xpReward: 50,
      summary: 'Au passé, les Allemands préfèrent toujours war et hatte à bin gewesen et habe gehabt.',
      sections: [
        {
          heading: 'Sein et haben au prétérit',
          bodyFr: 'ich war, du warst, er/sie war, wir waren — ich hatte, du hattest, er/sie hatte, wir hatten.',
          examples: [
            { de: 'Letzten Sommer waren wir in Österreich und hatten tolles Wetter.', fr: 'L’été dernier, nous étions en Autriche et nous avions un temps magnifique.' },
            { de: 'Der Flug hatte leider eine Stunde Verspätung.', fr: 'Le vol avait malheureusement une heure de retard.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Gestern ___ wir leider keine Zeit für den Ausflug. »',
          options: ['hatten', 'waren', 'haben', 'sind'],
          answer: 'hatten',
          explanation: 'Zeit haben au prétérit avec wir → wir hatten.',
        },
        {
          prompt: 'Complétez : « Das Hotelzimmer ___ sehr ruhig und sauber. »',
          options: ['war', 'hatte', 'ist', 'wurde'],
          answer: 'war',
          explanation: 'Description d’état au passé avec sein → es war.',
        },
      ],
    },
    {
      id: 'a2-c15',
      level: 'A2',
      category: 'Freizeit',
      title: 'Konjunktionen mit Position 2: deshalb, trotzdem, sonst',
      titleFr: 'Relier cause, opposition et alternative en A2',
      durationMin: 13,
      xpReward: 60,
      summary: 'Enchaînez vos idées avec naturel grâce aux adverbes connecteurs en position 1.',
      sections: [
        {
          heading: 'Adverbes connecteurs = inversion sujet-verbe',
          bodyFr: 'Après deshalb (c’est pourquoi), trotzdem (malgré tout) ou sonst (sinon), le verbe conjugué reste juste après le connecteur en position 2 !',
          examples: [
            { de: 'Es regnet stark; deshalb bleiben wir im Museum.', fr: 'Il pleut fort ; c’est pourquoi nous restons au musée.' },
            { de: 'Beeil dich, sonst verpassen wir den Bus!', fr: 'Dépêche-toi, sinon nous ratons le bus !' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Ich muss früh aufstehen, ___ gehe ich heute zeitig schlafen. »',
          options: ['deshalb', 'weil', 'obwohl', 'dass'],
          answer: 'deshalb',
          explanation: 'Le verbe « gehe » suit immédiatement en position 2 → adverbe connecteur deshalb.',
        },
        {
          prompt: 'Que signifie « sonst » dans « Nimm einen Schirm mit, sonst wirst du nass » ?',
          options: ['sinon / autrement', 'parce que', 'cependant', 'pendant que'],
          answer: 'sinon / autrement',
          explanation: 'sonst exprime la conséquence négative alternative (« sinon »).',
        },
      ],
    },

    // B1 (6 lessons)
    {
      id: 'b1-c1',
      level: 'B1',
      category: 'Beruf',
      title: 'Relativsätze im Nominativ, Akkusativ und Dativ',
      titleFr: 'Les propositions relatives',
      durationMin: 15,
      xpReward: 70,
      summary: 'Reliez vos phrases avec précision grâce aux pronoms relatifs der, die, das, denen.',
      sections: [
        {
          heading: 'Accorder le pronom relatif',
          bodyFr: 'Le genre et le nombre viennent de l’antécédent ; le cas dépend de la fonction du pronom dans la relative !',
          examples: [
            { de: 'Das ist der Kollege, der mir geholfen hat.', fr: 'C’est le collègue qui m’a aidé.' },
            { de: 'Die Firma, bei der ich arbeite, ist nachhaltig.', fr: 'L’entreprise chez laquelle je travaille est durable.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Der Vorschlag, ___ wir diskutieren, ist klug. » (über + Akk.)',
          options: ['über den', 'über dem', 'über der', 'über das'],
          answer: 'über den',
          explanation: 'Vorschlag est masculin (der) et « diskutieren über » demande l’accusatif → über den.',
        },
      ],
    },
    {
      id: 'b1-c2',
      level: 'B1',
      category: 'Umwelt',
      title: 'Passiv Präsens und Präteritum',
      titleFr: 'La voix passive avec werden',
      durationMin: 15,
      xpReward: 70,
      summary: 'Décrivez des processus et des actions objectives avec werden + Partizip II.',
      sections: [
        {
          heading: 'Construction du passif d’action (Vorgangspassiv)',
          bodyFr: 'Présent : wird/werden + Partizip II. Prétérit : wurde/wurden + Partizip II. L’agent s’introduit par « von » (personne) ou « durch » (moyen).',
          examples: [
            { de: 'Der Müll wird heute recycelt.', fr: 'Les déchets sont recyclés aujourd’hui.' },
            { de: 'Das Projekt wurde erfolgreich umgesetzt.', fr: 'Le projet a été mis en œuvre avec succès.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Mettez au passif présent : « Man schützt die Natur. »',
          options: [
            'Die Natur wird geschützt.',
            'Die Natur hat geschützt.',
            'Die Natur ist schützen.',
            'Die Natur wurde schützen.',
          ],
          answer: 'Die Natur wird geschützt.',
          explanation: 'Passif présent : wird + participe passé (geschützt).',
        },
      ],
    },
    {
      id: 'b1-c3',
      level: 'B1',
      category: 'Beziehungen',
      title: 'Konjunktiv II für Wünsche und Ratschläge',
      titleFr: 'Le conditionnel pour les souhaits et les conseils',
      durationMin: 14,
      xpReward: 70,
      summary: 'Exprimez des hypothèses polies et des conseils avec würde, hätte, wäre et sollte.',
      sections: [
        {
          heading: 'Donner un conseil nuancé',
          bodyFr: 'Au lieu d’un impératif sec, utilisez « Du solltest… » ou « An deiner Stelle würde ich… ».',
          examples: [
            { de: 'An deiner Stelle würde ich einen Kompromiss suchen.', fr: 'À ta place, je chercherais un compromis.' },
            { de: 'Ich hätte gern mehr Zeit für Kultur.', fr: 'J’aimerais avoir plus de temps pour la culture.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Wenn ich Zeit ___, würde ich öfter reisen. »',
          options: ['hätte', 'habe', 'hatte', 'würde haben'],
          answer: 'hätte',
          explanation: 'Avec haben, on emploie directement la forme simple du Konjunktiv II : hätte.',
        },
      ],
    },
    {
      id: 'b1-c4',
      level: 'B1',
      category: 'Technik',
      title: 'Infinitivsätze mit zu, um…zu, ohne…zu',
      titleFr: 'Les propositions infinitives (zu, um…zu, ohne…zu)',
      durationMin: 13,
      xpReward: 65,
      summary: 'Exprimez le but, l’intention et la manière avec l’infinitif précédé de zu.',
      sections: [
        {
          heading: 'Place de zu avec les verbes séparables',
          bodyFr: 'Pour un verbe simple : zu + infinitif (zu lernen). Pour un verbe séparable, zu s’insère après le préfixe (einzukaufen, vorzubereiten).',
          examples: [
            { de: 'Wir sparen Energie, um die Umwelt zu schützen.', fr: 'Nous économisons l’énergie pour protéger l’environnement.' },
            { de: 'Es ist wichtig, sich gut vorzubereiten.', fr: 'Il est important de bien se préparer.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Sie geht weg, ___ ein Wort zu sagen. »',
          options: ['ohne', 'um', 'damit', 'weil'],
          answer: 'ohne',
          explanation: '« ohne … zu + infinitif » signifie « sans + infinitif ».',
        },
      ],
    },
    {
      id: 'b1-c5',
      level: 'B1',
      category: 'Kultur',
      title: 'Präteritum in Erzählungen',
      titleFr: 'Le prétérit narratif',
      durationMin: 13,
      xpReward: 65,
      summary: 'Lisez et rédigez des récits littéraires et articles avec le prétérit.',
      sections: [
        {
          heading: 'Temps du récit écrit',
          bodyFr: 'À l’écrit (romans, presse, contes), on préfère le prétérit au Perfekt : er schrieb, sie ging, es gelang.',
          examples: [
            { de: 'Der Autor schrieb einen berühmten Roman.', fr: 'L’auteur écrivit / a écrit un roman célèbre.' },
            { de: 'Das Experiment gelang beim ersten Versuch.', fr: 'L’expérience réussit dès le premier essai.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quel est le prétérit (3e pers. sing.) de « sprechen » ?',
          options: ['sprach', 'sprechte', 'gesprochen', 'spricht'],
          answer: 'sprach',
          explanation: 'Sprechen est un verbe fort : sprechen – sprach – gesprochen.',
        },
      ],
    },
    {
      id: 'b1-c6',
      level: 'B1',
      category: 'Beziehungen',
      title: 'Konnektoren: obwohl, trotzdem, deshalb',
      titleFr: 'Connecteurs de concession et de conséquence',
      durationMin: 14,
      xpReward: 70,
      summary: 'Ne confondez plus obwohl (subordonnant) et trotzdem (adverbe coordonnant).',
      sections: [
        {
          heading: 'Syntaxe des connecteurs',
          bodyFr: 'Obwohl (bien que) rejette le verbe à la fin. Trotzdem (pourtant) et deshalb (c’est pourquoi) occupent la 1re position et entraînent le verbe en position 2 !',
          examples: [
            { de: 'Obwohl es regnet, gehen wir spazieren.', fr: 'Bien qu’il pleuve, nous allons nous promener.' },
            { de: 'Es regnet; trotzdem gehen wir spazieren.', fr: 'Il pleut ; pourtant nous allons nous promener.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Er hatte wenig Erfahrung, ___ bekam er die Stelle. »',
          options: ['trotzdem', 'obwohl', 'weil', 'damit'],
          answer: 'trotzdem',
          explanation: 'Le verbe « bekam » suit directement le connecteur → adverbe position 1 : trotzdem.',
        },
      ],
    },
    {
      id: 'b1-c7',
      level: 'B1',
      category: 'Beruf',
      title: 'Plusquamperfekt & zeitliche Abfolge (nachdem)',
      titleFr: 'L’antériorité dans le passé : nachdem + Plusquamperfekt',
      durationMin: 15,
      xpReward: 70,
      summary: 'Exprimez avec exactitude qu’une action s’est produite avant une autre dans le passé.',
      sections: [
        {
          heading: 'Concordance des temps avec nachdem',
          bodyFr: 'Si la proposition principale est au passé (Perfekt ou Präteritum), la subordonnée introduite par nachdem emploie le Plusquamperfekt (hatte / war + Partizip II).',
          examples: [
            { de: 'Nachdem ich den Vertrag gelesen hatte, unterschrieb ich ihn.', fr: 'Après avoir lu le contrat, je l’ai signé.' },
            { de: 'Nachdem der Zug angekommen war, gingen wir ins Büro.', fr: 'Après que le train fut arrivé, nous sommes allés au bureau.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Nachdem sie das Praktikum beendet ___, fand sie sofort eine Stelle. »',
          options: ['hatte', 'hat', 'war', 'ist'],
          answer: 'hatte',
          explanation: 'Beenden prend haben → Plusquamperfekt antérieur au prétérit fand : beendet hatte.',
        },
        {
          prompt: 'Quel temps suit « nachdem » lorsque la principale est au prétérit ?',
          options: ['Plusquamperfekt', 'Futur I', 'Präsens', 'Imperativ'],
          answer: 'Plusquamperfekt',
          explanation: 'L’antériorité dans le passé exige le Plusquamperfekt (hatte/war + Partizip II).',
        },
      ],
    },
    {
      id: 'b1-c8',
      level: 'B1',
      category: 'Technik',
      title: 'Verben mit Präpositionen & Pronominaladverbien',
      titleFr: 'Verbes prépositionnels et pronoms da-/wo- (darüber, worauf)',
      durationMin: 15,
      xpReward: 75,
      summary: 'Maîtrisez warten auf, sich interessieren für, sprechen über et formez daran, worüber.',
      sections: [
        {
          heading: 'Chose vs Personne avec les prépositions',
          bodyFr: 'Pour une personne : préposition + pronom (auf ihn, über sie). Pour une chose ou une idée : da(r)- + préposition (darauf, darüber, damit). En question : wo(r)- + préposition (worüber?).',
          examples: [
            { de: 'Worüber diskutiert das Team heute?', fr: 'De quoi l’équipe discute-t-elle aujourd’hui ?' },
            { de: 'Ich freue mich sehr darauf!', fr: 'Je m’en réjouis beaucoup !' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez pour une chose : « Ich warte auf die Antwort. → Ich warte ___ . »',
          options: ['darauf', 'auf sie', 'worauf', 'dafür'],
          answer: 'darauf',
          explanation: 'Pour reprendre une chose après « warten auf », on forme da + r + auf = darauf.',
        },
        {
          prompt: 'Quelle question porte sur un sujet non animé (« À quoi penses-tu ? ») ?',
          options: ['Woran denkst du?', 'An wen denkst du?', 'Daran denkst du?', 'Worauf denkst du?'],
          answer: 'Woran denkst du?',
          explanation: 'denken an + chose → wo + r + an = Woran denkst du?',
        },
      ],
    },
    {
      id: 'b1-c9',
      level: 'B1',
      category: 'Umwelt',
      title: 'Adjektivdeklination im Nominativ, Akkusativ und Dativ',
      titleFr: 'La déclinaison complète de l’adjectif épithète',
      durationMin: 16,
      xpReward: 75,
      summary: 'Choisissez sans hésitation entre -e, -en, -er et -es selon l’article qui précède.',
      sections: [
        {
          heading: 'Signal fort de l’article ou de l’adjectif',
          bodyFr: 'Après article défini au datif ou au pluriel, ainsi qu’au masculin accusatif, l’adjectif prend presque toujours -en. Au nominatif singulier après der/die/das, il prend -e.',
          examples: [
            { de: 'Das neue Projekt überzeugt viele Bürger.', fr: 'Le nouveau projet convainc de nombreux citoyens.' },
            { de: 'Wir fahren mit dem neuen Elektrobus.', fr: 'Nous voyageons avec le nouveau bus électrique.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Ich kaufe einen ___ Tisch. » (der Tisch, neu)',
          options: ['neuen', 'neuer', 'neue', 'neues'],
          answer: 'neuen',
          explanation: 'Masculin accusatif après einen → terminaison -en (einen neuen Tisch).',
        },
        {
          prompt: 'Complétez : « Ein ___ Fahrrad spart Energie. » (das Fahrrad, gut)',
          options: ['gutes', 'gute', 'guten', 'guter'],
          answer: 'gutes',
          explanation: 'Après « ein » (neutre nominatif sans marque sur l’article), l’adjectif porte -es (gutes).',
        },
      ],
    },
    {
      id: 'b1-c10',
      level: 'B1',
      category: 'Kultur',
      title: 'Finalsätze mit damit vs um…zu',
      titleFr: 'Exprimer le but selon les sujets (damit ou um…zu)',
      durationMin: 13,
      xpReward: 65,
      summary: 'Distinguez avec précision quand le sujet est identique (um…zu) ou différent (damit).',
      sections: [
        {
          heading: 'Même sujet vs deux sujets différents',
          bodyFr: 'Sujet identique → « um … zu + infinitif ». Sujets différents → « damit + verbe conjugué en fin de phrase ».',
          examples: [
            { de: 'Wir üben täglich, um sicherer zu sprechen.', fr: 'Nous nous entraînons chaque jour pour parler avec plus d’assurance.' },
            { de: 'Ich erkläre es langsam, damit alle es verstehen.', fr: 'Je l’explique lentement pour que tous le comprennent.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Sie schickt eine Nachricht, ___ ihr Kollege Bescheid weiß. »',
          options: ['damit', 'um', 'weil', 'obwohl'],
          answer: 'damit',
          explanation: 'Les sujets diffèrent (« Sie » vs « ihr Kollege ») → subordonnée finale avec damit.',
        },
        {
          prompt: 'Complétez : « Er lernt viel, ___ die Prüfung zu bestehen. »',
          options: ['um', 'damit', 'dass', 'ohne'],
          answer: 'um',
          explanation: 'Le sujet est identique (er) → um … zu + infinitif.',
        },
      ],
    },
    {
      id: 'b1-c11',
      level: 'B1',
      category: 'Beziehungen',
      title: 'Irreale Bedingungssätze (Wenn…würde/hätte/wäre)',
      titleFr: 'Formuler des hypothèses avec le Konjunktiv II',
      durationMin: 15,
      xpReward: 70,
      summary: 'Construisez des phrases hypothétiques naturelles en associant subordonnée conditionnelle et principale.',
      sections: [
        {
          heading: 'Deux schémas avec wenn',
          bodyFr: 'Dans la subordonnée avec wenn, le Konjunktiv II va à la fin. Sans wenn, on commence directement par le verbe (Hätte ich Zeit, würde ich…).',
          examples: [
            { de: 'Wenn die Stadt mehr Radwege bauen würde, würden mehr Menschen umsteigen.', fr: 'Si la ville construisait plus de pistes cyclables, davantage de personnes changeraient de mode de transport.' },
            { de: 'Wäre die Wohnung größer, könnten wir ein Arbeitszimmer einrichten.', fr: 'Si l’appartement était plus grand, nous pourrions aménager un bureau.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Wenn es nicht regnen würde, ___ wir wandern gehen. »',
          options: ['würden', 'werden', 'waren', 'hätten'],
          answer: 'würden',
          explanation: 'Conditionnelle irréelle avec verbe d’action → würden + infinitif.',
        },
        {
          prompt: 'Quelle forme directe remplace « würde sein » au Konjunktiv II ?',
          options: ['wäre', 'hätte', 'könnte', 'müsste'],
          answer: 'wäre',
          explanation: 'Pour sein, on utilise toujours la forme simple « wäre ».',
        },
      ],
    },
    {
      id: 'b1-c12',
      level: 'B1',
      category: 'Beruf',
      title: 'Futur I — Pläne, Versprechen und Vermutungen',
      titleFr: 'Le Futur I pour les projets, promesses et suppositions',
      durationMin: 13,
      xpReward: 65,
      summary: 'Formez werden + infinitif et comprenez la différence entre un projet daté et une intention.',
      sections: [
        {
          heading: 'Werden au présent + infinitif en fin de phrase',
          bodyFr: 'ich werde, du wirst, er/sie wird, wir werden, ihr werdet, sie werden + infinitif à la fin.',
          examples: [
            { de: 'Nächstes Jahr werde ich eine Weiterbildung im Ausland machen.', fr: 'L’année prochaine, je suivrai une formation continue à l’étranger.' },
            { de: 'Er wird wohl noch im Stau stehen.', fr: 'Il doit sans doute encore être coincé dans les embouteillages.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez au Futur I : « Du ___ diese Herausforderung sicher meistern. »',
          options: ['wirst', 'werdest', 'wird', 'werden'],
          answer: 'wirst',
          explanation: 'Avec « du », l’auxiliaire werden se conjugue « wirst » (sans d !).',
        },
        {
          prompt: 'Où se place l’infinitif dans une phrase principale au Futur I ?',
          options: ['Tout à la fin de la phrase', 'En 2e position', 'Juste avant werden', 'En 1re position'],
          answer: 'Tout à la fin de la phrase',
          explanation: 'werden occupe la position 2 et l’infinitif ferme la parenthèse verbale.',
        },
      ],
    },
    {
      id: 'b1-c13',
      level: 'B1',
      category: 'Kultur',
      title: 'Die n-Deklination (der Mensch, der Kollege)',
      titleFr: 'Les noms masculins faibles (n-Deklination)',
      durationMin: 14,
      xpReward: 70,
      summary: 'Reconnaissez les noms masculins qui prennent -(e)n à tous les cas sauf au nominatif singulier.',
      sections: [
        {
          heading: 'Quels noms suivent la n-Deklination ?',
          bodyFr: 'Sont concernés beaucoup de noms masculins animés en -e (der Kollege, der Junge, der Experte), en -ent/-ant/-ist (der Student, der Journalist) et quelques irréguliers (der Mensch, der Herr, der Name).',
          examples: [
            { de: 'Ich frage den Kollegen nach seiner Meinung.', fr: 'Je demande son avis au collègue.' },
            { de: 'Wir danken diesem Journalisten für den Bericht.', fr: 'Nous remercions ce journaliste pour le reportage.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Die Professorin spricht mit dem ___. » (der Student)',
          options: ['Studenten', 'Student', 'Students', 'Studente'],
          answer: 'Studenten',
          explanation: 'Student suit la n-Deklination → datif singulier : mit dem Studenten.',
        },
        {
          prompt: 'À quel cas les noms de la n-Deklination ne prennent-ils PAS de -(e)n ?',
          options: ['Nominatif singulier', 'Accusatif singulier', 'Datif singulier', 'Génitif singulier'],
          answer: 'Nominatif singulier',
          explanation: 'Seul le nominatif singulier reste sans -n (der Kollege).',
        },
      ],
    },
    {
      id: 'b1-c14',
      level: 'B1',
      category: 'Umwelt',
      title: 'Temporale Nebensätze: als, wenn, während, bevor',
      titleFr: 'Distinguer als et wenn, et situer deux actions dans le temps',
      durationMin: 15,
      xpReward: 75,
      summary: 'Ne confondez plus « als » (événement unique passé) et « wenn » (répétition ou présent/futur).',
      sections: [
        {
          heading: 'Als vs Wenn dans le passé',
          bodyFr: 'Événement unique au passé = als (« Als ich ein Kind war… »). Événement répété au passé (souvent avec immer/jedes Mal) = wenn (« Immer wenn wir ans Meer fuhren… »).',
          examples: [
            { de: 'Als wir 2022 nach Berlin zogen, lernten wir viele Nachbarn kennen.', fr: 'Lorsque nous avons déménagé à Berlin en 2022 (une fois), nous avons connu beaucoup de voisins.' },
            { de: 'Immer wenn ich Zeit habe, gehe ich joggen.', fr: 'Chaque fois que j’ai le temps, je vais courir.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « ___ ich gestern nach Hause kam, regnete es schon. » (fait unique passé)',
          options: ['Als', 'Wenn', 'Während', 'Seitdem'],
          answer: 'Als',
          explanation: 'Un événement unique dans le passé s’introduit toujours par « als ».',
        },
        {
          prompt: 'Complétez : « Immer ___ es im Winter schneite, gingen wir rodeln. » (répétition)',
          options: ['wenn', 'als', 'bevor', 'ob'],
          answer: 'wenn',
          explanation: 'Une action répétée (même au passé) emploie « wenn ».',
        },
      ],
    },
    {
      id: 'b1-c15',
      level: 'B1',
      category: 'Technik',
      title: 'Meinung äußern, Zustimmen und Widersprechen',
      titleFr: 'Débattre et nuancer son opinion à l’oral et à l’écrit',
      durationMin: 14,
      xpReward: 70,
      summary: 'Structurez une prise de position claire avec Meiner Ansicht nach, Einerseits…andererseits et Ich bezweifle, ob…',
      sections: [
        {
          heading: 'Connecter et peser les arguments',
          bodyFr: 'À partir du B1, on nuance toujours son propos : « Einerseits bietet Homeoffice Flexibilität, andererseits fehlt der persönliche Austausch. »',
          examples: [
            { de: 'Ich bin der Ansicht, dass digitale Werkzeuge den Unterricht bereichern.', fr: 'Je suis d’avis que les outils numériques enrichissent l’enseignement.' },
            { de: 'Dem stimme ich nur teilweise zu.', fr: 'Je ne suis que partiellement d’accord avec cela.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quelle formule sert à exprimer un désaccord poli et nuancé ?',
          options: ['Da bin ich anderer Meinung.', 'Das ist völlig dumm.', 'Niemand hört zu.', 'Ich sage gar nichts.'],
          answer: 'Da bin ich anderer Meinung.',
          explanation: '« Da bin ich anderer Meinung » = Sur ce point, je suis d’un autre avis.',
        },
        {
          prompt: 'Quel mot complète « Einerseits spart man Zeit, ___ kostet es Aufmerksamkeit » ?',
          options: ['andererseits', 'trotzdem', 'deshalb', 'während'],
          answer: 'andererseits',
          explanation: 'Le couple symétrique obligatoire est « einerseits … andererseits ».',
        },
      ],
    },

    // B2 (6 lessons)
    {
      id: 'b2-c1',
      level: 'B2',
      category: 'Politik',
      title: 'Konjunktiv II der Vergangenheit',
      titleFr: 'L’irréel du passé et le regret',
      durationMin: 16,
      xpReward: 85,
      summary: 'Exprimez ce qui aurait pu se passer autrement avec hätte/wäre + Partizip II.',
      sections: [
        {
          heading: 'Construction de l’irréel du passé',
          bodyFr: 'Formez l’irréel du passé avec hätte ou wäre + participe passé en fin de proposition : « Wenn die Regierung früher reagiert hätte… »',
          examples: [
            { de: 'Hätten wir die Daten analysiert, wäre der Fehler vermieden worden.', fr: 'Si nous avions analysé les données, l’erreur aurait été évitée.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Wenn er rechtzeitig gekommen ___, hätten wir begonnen. »',
          options: ['wäre', 'hätte', 'war', 'würde'],
          answer: 'wäre',
          explanation: 'Kommen se conjugue avec sein → Konjunktiv II du passé : wäre gekommen.',
        },
      ],
    },
    {
      id: 'b2-c2',
      level: 'B2',
      category: 'Wirtschaft',
      title: 'Passiversatzformen (sich lassen, -bar, zu + Infinitiv)',
      titleFr: 'Les alternatives stylistiques au passif',
      durationMin: 15,
      xpReward: 85,
      summary: 'Allégez votre style professionnel avec sich lassen + infinitif, sein + zu + infinitif et les adjectifs en -bar.',
      sections: [
        {
          heading: 'Trois tournures élégantes',
          bodyFr: 'Au lieu de « kann gelöst werden », dites « lässt sich lösen », « ist zu lösen » ou « ist lösbar ».',
          examples: [
            { de: 'Die Produktivität lässt sich durch Automatisierung steigern.', fr: 'La productivité peut être augmentée grâce à l’automatisation.' },
            { de: 'Diese Vorschrift ist unbedingt zu beachten.', fr: 'Ce règlement doit impérativement être observé.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quelle tournure équivaut à « Das Problem kann nicht ignoriert werden » ?',
          options: [
            'Das Problem lässt sich nicht ignorieren.',
            'Das Problem ignoriert sich nicht.',
            'Das Problem ist nicht ignorierend.',
            'Das Problem wird zu ignorieren.',
          ],
          answer: 'Das Problem lässt sich nicht ignorieren.',
          explanation: 'sich lassen + infinitif exprime la possibilité passive (« peut être… »).',
        },
      ],
    },
    {
      id: 'b2-c3',
      level: 'B2',
      category: 'Wissenschaft',
      title: 'Zweiteilige Konnektoren',
      titleFr: 'Les connecteurs en deux parties',
      durationMin: 15,
      xpReward: 80,
      summary: 'Structurez vos arguments avec sowohl…als auch, weder…noch, nicht nur…sondern auch, je…desto.',
      sections: [
        {
          heading: 'Symétrie et gradation (je…desto)',
          bodyFr: 'Je + comparatif (subordonnée, verbe à la fin), desto/umso + comparatif + verbe conjugué en position 2.',
          examples: [
            { de: 'Je präziser die Analyse ist, desto überzeugender wirkt die Studie.', fr: 'Plus l’analyse est précise, plus l’étude paraît convaincante.' },
            { de: 'Weder die Hypothese noch das Experiment war fehlerfrei.', fr: 'Ni l’hypothèse ni l’expérience n’était exempte d’erreur.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Je transparenter die Politik wird, ___ größer ist das Vertrauen. »',
          options: ['desto', 'als', 'sondern', 'noch'],
          answer: 'desto',
          explanation: 'Le corrélatif obligatoire de « je » est « desto » (ou « umso »).',
        },
      ],
    },
    {
      id: 'b2-c4',
      level: 'B2',
      category: 'Recht',
      title: 'Der Genitiv & Präpositionen mit Genitiv',
      titleFr: 'Le génitif et ses prépositions formelles',
      durationMin: 15,
      xpReward: 85,
      summary: 'Utilisez wegen, trotz, während, aufgrund, angesichts et innerhalb avec rigueur.',
      sections: [
        {
          heading: 'Marques du génitif',
          bodyFr: 'Masculin et neutre prennent des/eines + -(e)s au nom ; féminin et pluriel prennent der/einer.',
          examples: [
            { de: 'Aufgrund des neuen Gesetzes gilt eine strengere Haftung.', fr: 'En raison de la nouvelle loi, une responsabilité plus stricte s’applique.' },
            { de: 'Trotz der Krise stieg der Umsatz.', fr: 'Malgré la crise, le chiffre d’affaires a augmenté.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Während ___ Debatte blieben alle sachlich. » (die Debatte)',
          options: ['der', 'die', 'dem', 'des'],
          answer: 'der',
          explanation: 'Während régit le génitif ; au féminin singulier, l’article génitif est « der ».',
        },
      ],
    },
    {
      id: 'b2-c5',
      level: 'B2',
      category: 'Gesellschaft',
      title: 'Nomen-Verb-Verbindungen (Funktionsverbgefüge)',
      titleFr: 'Locutions verbe-nom du style soutenu',
      durationMin: 14,
      xpReward: 80,
      summary: 'Remplacez des verbes simples par des locutions idiomatiques : eine Entscheidung treffen, Kritik üben, in Frage stellen.',
      sections: [
        {
          heading: 'Alliances lexicales fixes',
          bodyFr: 'En allemand formel ou journalistique, certains noms appellent un verbe spécifique : eine Maßnahme ergreifen, einen Kompromiss schließen.',
          examples: [
            { de: 'Das Gericht hat ein gerechtes Urteil gefällt.', fr: 'Le tribunal a rendu un verdict juste.' },
            { de: 'Wir müssen diese Annahme in Frage stellen.', fr: 'Nous devons remettre cette supposition en question.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quel verbe s’associe naturellement à « eine Entscheidung » ?',
          options: ['treffen', 'machen', 'tun', 'geben'],
          answer: 'treffen',
          explanation: 'On dit toujours « eine Entscheidung treffen » (prendre une décision).',
        },
      ],
    },
    {
      id: 'b2-c6',
      level: 'B2',
      category: 'Wissenschaft',
      title: 'Subjektive Bedeutung der Modalverben',
      titleFr: 'L’emploi épistémique des verbes modaux',
      durationMin: 16,
      xpReward: 90,
      summary: 'Exprimez le degré de certitude ou une rumeur avec muss, dürfte, könnte, mag, soll, will.',
      sections: [
        {
          heading: 'Nuances de certitude',
          bodyFr: 'muss (~95% sûr), dürfte (~80% probable), könnte (~50% possible), soll (on dit que), will (il prétend que).',
          examples: [
            { de: 'Die Studie dürfte große Auswirkungen haben.', fr: 'L’étude devrait avoir d’importantes répercussions.' },
            { de: 'Der Zeuge will den Vorfall beobachtet haben.', fr: 'Le témoin prétend avoir observé l’incident.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quel modal exprime « selon des rumeurs / on dit que » ?',
          options: ['soll', 'muss', 'darf', 'will'],
          answer: 'soll',
          explanation: '« soll + infinitif » rapporte une information non vérifiée provenant d’une autre source.',
        },
      ],
    },
    {
      id: 'b2-c7',
      level: 'B2',
      category: 'Politik',
      title: 'Passiv mit Modalverben & Zustandspassiv',
      titleFr: 'Passif avec modaux et passif d’état (sein + Partizip II)',
      durationMin: 16,
      xpReward: 85,
      summary: 'Distinguez l’action en cours (wird geöffnet), l’état résultant (ist geöffnet) et l’obligation passive (muss gelöst werden).',
      sections: [
        {
          heading: 'Vorgangspassiv vs Zustandspassiv',
          bodyFr: 'werden + Partizip II décrit le processus ; sein + Partizip II décrit l’état accompli. Avec un verbe modal, werden passe à l’infinitif tout à la fin.',
          examples: [
            { de: 'Das Gesetz muss noch verabschiedet werden.', fr: 'La loi doit encore être adoptée.' },
            { de: 'Die Reform ist bereits vollständig umgesetzt.', fr: 'La réforme est déjà entièrement appliquée (état).' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Diese Daten müssen sorgfältig geprüft ___ . »',
          options: ['werden', 'worden', 'sind', 'haben'],
          answer: 'werden',
          explanation: 'Après un verbe modal au présent passif, on place « Partizip II + werden » à l’infinitif.',
        },
        {
          prompt: 'Que décrit « Das Fenster ist geschlossen » ?',
          options: ['Un état résultant (Zustandspassiv)', 'Une action progressive', 'Un futur proche', 'Un souhait hypothétique'],
          answer: 'Un état résultant (Zustandspassiv)',
          explanation: 'sein + Partizip II exprime le résultat (la fenêtre est fermée).',
        },
      ],
    },
    {
      id: 'b2-c8',
      level: 'B2',
      category: 'Wissenschaft',
      title: 'Partizip I und II als Adjektive',
      titleFr: 'Le participe présent et passé utilisés comme épithètes',
      durationMin: 15,
      xpReward: 85,
      summary: 'Distinguez une action simultanée active (-end) d’un résultat passif ou accompli.',
      sections: [
        {
          heading: 'Actif simultané vs Passif accompli',
          bodyFr: 'Le Partizip I (infinitif + -d + terminaison d’adjectif) exprime une action en cours (die steigende Nachfrage). Le Partizip II exprime un fait subi ou achevé (das gelöste Problem).',
          examples: [
            { de: 'Die wachsende Bedeutung erneuerbarer Energien.', fr: 'L’importance croissante des énergies renouvelables.' },
            { de: 'Der veröffentlichte Bericht löste Debatten aus.', fr: 'Le rapport publié a déclenché des débats.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Traduisez « une étude convaincante » (action active) :',
          options: ['eine überzeugende Studie', 'eine überzeugte Studie', 'eine zu überzeugen Studie', 'eine überzeugt Studie'],
          answer: 'eine überzeugende Studie',
          explanation: 'C’est l’étude qui convainc → Partizip I actif : überzeugend + -e.',
        },
        {
          prompt: 'Complétez : « Die gestern ___ Ergebnisse sind eindeutig. » (messen)',
          options: ['gemessenen', 'messenden', 'messend', 'zu messen'],
          answer: 'gemessenen',
          explanation: 'Les résultats ont été mesurés (action subie/achevée) → Partizip II décliné : gemessenen.',
        },
      ],
    },
    {
      id: 'b2-c9',
      level: 'B2',
      category: 'Recht',
      title: 'Indirekte Fragen & Nebensätze mit ob / falls / sofern',
      titleFr: 'Interrogatives indirectes et conditions nuancées',
      durationMin: 14,
      xpReward: 80,
      summary: 'Formulez des questions diplomatiques et précisez vos conditions avec falls, sofern et vorausgesetzt dass.',
      sections: [
        {
          heading: 'Condition et interrogation formelle',
          bodyFr: 'Les interrogatives indirectes rejettent le verbe à la fin : « Könnten Sie erklären, inwiefern das gilt? ». « sofern » signifie « pour autant que / à condition que ».',
          examples: [
            { de: 'Wir unterstützen den Plan, sofern alle Kosten transparent bleiben.', fr: 'Nous soutenons le plan à condition que tous les coûts restent transparents.' },
            { de: 'Es bleibt offen, ob die Frist verlängert wird.', fr: 'La question de savoir si le délai sera prolongé reste ouverte.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Ich frage mich, ___ diese Maßnahme rechtmäßig ist. » (si)',
          options: ['ob', 'wenn', 'falls', 'dass'],
          answer: 'ob',
          explanation: 'Pour une interrogation indirecte oui/non (« savoir si »), on emploie toujours « ob ».',
        },
        {
          prompt: 'Quel connecteur introduit une condition restrictive (« à condition que ») ?',
          options: ['sofern', 'obwohl', 'während', 'indem'],
          answer: 'sofern',
          explanation: '« sofern » introduit une condition précise (tout comme falls / vorausgesetzt, dass).',
        },
      ],
    },
    {
      id: 'b2-c10',
      level: 'B2',
      category: 'Gesellschaft',
      title: 'Kausale, konzessive und konsekutive Verknüpfungen',
      titleFr: 'Articuler un essai B2 : Ursache, Einräumung und Folge',
      durationMin: 16,
      xpReward: 90,
      summary: 'Distinguez da, zumal, obgleich, dennoch, folglich et infolgedessen dans la rédaction structurée.',
      sections: [
        {
          heading: 'Nuancer une cause avec zumal et da',
          bodyFr: '« da » place une cause connue en début de phrase. « zumal » renforce une argumentation (« d’autant plus que »). « dennoch » conserve le verbe en position 2.',
          examples: [
            { de: 'Die Reform ist dringlich, zumal die demografische Entwicklung sich beschleunigt.', fr: 'La réforme est urgente, d’autant plus que l’évolution démographique s’accélère.' },
            { de: 'Die Kritik war scharf; dennoch blieb der Dialog konstruktiv.', fr: 'La critique fut vive ; néanmoins le dialogue resta constructif.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Que signifie le connecteur « zumal » ?',
          options: ['D’autant plus que', 'Bien que', 'À moins que', 'Pendant que'],
          answer: 'D’autant plus que',
          explanation: '« zumal » ajoute une raison particulièrement convaincante (« d’autant plus que »).',
        },
        {
          prompt: 'Quelle place occupe le verbe juste après « folglich » (par conséquent) en début de proposition ?',
          options: ['Position 2 (verbe tout de suite après)', 'Tout à la fin', 'Position 3', 'Au participe passé'],
          answer: 'Position 2 (verbe tout de suite après)',
          explanation: 'folglich est un adverbe connecteur (position 1) → le verbe suit immédiatement en position 2.',
        },
      ],
    },
    {
      id: 'b2-c11',
      level: 'B2',
      category: 'Gesellschaft',
      title: 'Irreale Vergleichssätze mit als ob und als wenn',
      titleFr: 'Comparer l’irréel avec « als ob » (comme si)',
      durationMin: 15,
      xpReward: 85,
      summary: 'Exprimez des impressions et apparences avec als ob + Konjunktiv II ou la forme brève sans ob.',
      sections: [
        {
          heading: 'Als ob (verbe à la fin) vs Als + verbe (V1)',
          bodyFr: 'Avec « als ob », le verbe conjugué au Konjunktiv II va tout à la fin. Sans « ob », le verbe suit directement « als ».',
          examples: [
            { de: 'Es sieht so aus, als ob die Wirtschaft sich schneller erholen würde.', fr: 'On dirait que l’économie se rétablit plus vite.' },
            { de: 'Sie argumentiert, als hätte sie den Bericht selbst verfasst.', fr: 'Elle argumente comme si elle avait rédigé le rapport elle-même.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Er tut so, als ___ er alle Details genau. » (kennen, Konjunktiv II)',
          options: ['kennte', 'kennt', 'kannte', 'gekannt'],
          answer: 'kennte',
          explanation: 'Dans la forme brève « als + verbe », le verbe conjugué au Konjunktiv II suit immédiatement « als ».',
        },
        {
          prompt: 'Quel mode utilise-t-on de préférence après « als ob » en allemand soutenu ?',
          options: ['Konjunktiv II (ou I)', 'Impératif', 'Indicatif futur', 'Participe seul'],
          answer: 'Konjunktiv II (ou I)',
          explanation: '« als ob » exprime une apparence hypothétique et appelle le Konjunktiv.',
        },
      ],
    },
    {
      id: 'b2-c12',
      level: 'B2',
      category: 'Wirtschaft',
      title: 'Konjunktiv II der Vergangenheit mit Modalverben',
      titleFr: 'Regrets et critiques au passé avec modaux (hätte…müssen)',
      durationMin: 16,
      xpReward: 90,
      summary: 'Maîtrisez le double infinitif en fin de phrase : hätte prüfen müssen, hätte vermeiden können.',
      sections: [
        {
          heading: 'Règle de l’Ersatzinfinitiv',
          bodyFr: 'Avec un modal au Konjunktiv II du passé, on emploie toujours « hätte » (même pour fahren/gehen !) et les deux infinitifs vont à la fin : « Man hätte das Risiko früher erkennen müssen. »',
          examples: [
            { de: 'Die Bank hätte die Risiken sorgfältiger bewerten sollen.', fr: 'La banque aurait dû évaluer les risques plus soigneusement.' },
            { de: 'Das Team hätte die Frist durchaus einhalten können.', fr: 'L’équipe aurait tout à fait pu respecter le délai.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Wir ___ das Dokument vorher gründlich prüfen müssen. »',
          options: ['hätten', 'wären', 'hätte', 'wurden'],
          answer: 'hätten',
          explanation: 'Au passé composé / Konjunktiv II avec modal, l’auxiliaire est toujours haben → wir hätten.',
        },
        {
          prompt: 'Comment se termine une proposition avec modal au Konjunktiv II passé ?',
          options: ['Infinitif du verbe + infinitif du modal', 'Partizip II + modal', 'Modal + Partizip II', 'Infinitif + worden'],
          answer: 'Infinitif du verbe + infinitif du modal',
          explanation: 'Double infinitif (Ersatzinfinitiv) : …prüfen müssen.',
        },
      ],
    },
    {
      id: 'b2-c13',
      level: 'B2',
      category: 'Wissenschaft',
      title: 'Rektion der Adjektive & Nomen mit Präpositionen',
      titleFr: 'Prépositions fixes des adjectifs et des noms',
      durationMin: 14,
      xpReward: 85,
      summary: 'Associez sans erreur angewiesen auf, überzeugt von, das Interesse an et der Beitrag zu.',
      sections: [
        {
          heading: 'Conserver la préposition lors de la nominalisation',
          bodyFr: 'Souvent, le nom garde exactement la préposition et le cas du verbe ou de l’adjectif : sich interessieren für → das Interesse an (+Dat) ; beitragen zu → der Beitrag zu (+Dat).',
          examples: [
            { de: 'Die Forschung ist auf verlässliche Daten angewiesen.', fr: 'La recherche dépend de données fiables.' },
            { de: 'Der Artikel leistet einen wertvollen Beitrag zur Debatte.', fr: 'L’article apporte une contribution précieuse au débat.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Wir sind auf Ihre Unterstützung ___. » (dépendre de)',
          options: ['angewiesen', 'überzeugt', 'bekannt', 'zufrieden'],
          answer: 'angewiesen',
          explanation: 'auf jemanden/etwas angewiesen sein = dépendre de quelqu’un/quelque chose.',
        },
        {
          prompt: 'Quelle préposition suit « überzeugt » (« convaincu de ») ?',
          options: ['von', 'auf', 'über', 'gegen'],
          answer: 'von',
          explanation: 'überzeugt von (+ datif) = convaincu de.',
        },
      ],
    },
    {
      id: 'b2-c14',
      level: 'B2',
      category: 'Politik',
      title: 'Textkohäsion mit gehobenen Verweiswörtern',
      titleFr: 'Articuler un article B2 avec infolgedessen, demzufolge, darüber hinaus',
      durationMin: 15,
      xpReward: 85,
      summary: 'Élevez la fluidité de vos essais grâce aux adverbes logiques de conséquence, d’addition et de concession.',
      sections: [
        {
          heading: 'Varier ses transitions argumentatives',
          bodyFr: 'Remplacez « und / deshalb / aber » par « darüber hinaus » (de plus), « infolgedessen / demzufolge » (par suite / selon cela) et « nichtsdestotrotz » (néanmoins).',
          examples: [
            { de: 'Die Energiepreise stiegen rasch; infolgedessen passten viele Betriebe ihre Strategie an.', fr: 'Les prix de l’énergie ont monté vite ; en conséquence, beaucoup d’entreprises ont adapté leur stratégie.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Que signifie « darüber hinaus » dans une argumentation ?',
          options: ['De plus / en outre', 'En dépit de cela', 'À l’inverse exact', 'Avant toute chose'],
          answer: 'De plus / en outre',
          explanation: '« darüber hinaus » ajoute un argument supplémentaire.',
        },
        {
          prompt: 'Que signifie « demzufolge » ?',
          options: ['Par conséquent / d’après cela', 'Bien que cela soit vrai', 'Sans aucun lien', 'Dans un second temps'],
          answer: 'Par conséquent / d’après cela',
          explanation: '« demzufolge » exprime une conséquence logique tirée de ce qui précède.',
        },
      ],
    },
    {
      id: 'b2-c15',
      level: 'B2',
      category: 'Recht',
      title: 'Passiv im Perfekt und Plusquamperfekt (worden)',
      titleFr: 'Le passif aux temps composés : worden vs geworden',
      durationMin: 15,
      xpReward: 90,
      summary: 'Maîtrisez la formation du passif accompli avec ist…worden et war…worden sans tomber dans le piège geworden.',
      sections: [
        {
          heading: 'Pourquoi « worden » et non « geworden » ?',
          bodyFr: 'Quand werden est verbe plein (« devenir »), son participe est « geworden » (Er ist Arzt geworden). Quand werden est auxiliaire du passif, son participe perd « ge- » et devient « worden » !',
          examples: [
            { de: 'Das Gesetz ist gestern verabschiedet worden.', fr: 'La loi a été adoptée hier.' },
            { de: 'Bevor die Sitzung begann, waren alle Anträge geprüft worden.', fr: 'Avant que la séance ne commence, toutes les demandes avaient été examinées.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez ce passif au Perfekt : « Die Verträge sind gestern unterschrieben ___. »',
          options: ['worden', 'geworden', 'werden', 'wurden'],
          answer: 'worden',
          explanation: 'Au passif composé, l’auxiliaire prends toujours la forme « worden » sans ge-.',
        },
        {
          prompt: 'Dans « Sie ist Ingenieurin geworden », pourquoi garde-t-on « geworden » ?',
          options: ['Parce que werden signifie « devenir » (verbe actif)', 'Parce que le sujet est féminin', 'Parce que c’est du futur', 'Parce que c’est une phrase négative'],
          answer: 'Parce que werden signifie « devenir » (verbe actif)',
          explanation: 'werden seul (« devenir ») forme son participe passé normalement : geworden.',
        },
      ],
    },

    // C1 (6 lessons)
    {
      id: 'c1-c1',
      level: 'C1',
      category: 'Rhetorik',
      title: 'Erweiterte Partizipialattribute',
      titleFr: 'Les participes étendus (constructions participiales)',
      durationMin: 18,
      xpReward: 100,
      summary: 'Transformez des propositions relatives en groupes nominaux denses et élégants.',
      sections: [
        {
          heading: 'Lire de droite à gauche autour du participe',
          bodyFr: 'Tout le complément se place entre l’article et le participe (Partizip I pour l’action active, Partizip II pour l’action subie).',
          examples: [
            { de: 'Die von zahlreichen Experten hinterfragte These überzeugt kaum.', fr: 'La thèse remise en question par de nombreux experts convainc peu.' },
            { de: 'Ein zunehmende Spannungen auslösendes Phänomen.', fr: 'Un phénomène déclenchant des tensions croissantes.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quel participe exprime une action passive achevée devant « Erkenntnis » ?',
          options: ['gewonnene', 'gewinnende', 'zu gewinnende', 'gewinnen'],
          answer: 'gewonnene',
          explanation: 'Die empirisch gewonnene Erkenntnis = la connaissance acquise empiriquement (Partizip II).',
        },
      ],
    },
    {
      id: 'c1-c2',
      level: 'C1',
      category: 'Philosophie',
      title: 'Nominalisierung und Verbalstil',
      titleFr: 'Nominalisation académique et style verbal',
      durationMin: 16,
      xpReward: 95,
      summary: 'Passez aisément des subordonnées temporelles/causales aux groupes prépositionnels nominaux.',
      sections: [
        {
          heading: 'Correspondances prépositionnelles',
          bodyFr: 'obwohl → trotz (+ Gén.) ; weil → aufgrund / wegen (+ Gén.) ; während → während / bei (+ Dat.) ; wenn → im Falle (+ Gén.).',
          examples: [
            { de: 'Bei genauer Betrachtung der Prämissen zeigen sich Widersprüche.', fr: 'À bien considérer les prémisses, des contradictions apparaissent.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quelle préposition nominalise « indem man die Quellen überprüft » ?',
          options: ['durch Überprüfung', 'trotz Überprüfung', 'mangels Überprüfung', 'ungeachtet Überprüfung'],
          answer: 'durch Überprüfung',
          explanation: 'La préposition de moyen « durch » correspond à la subordonnée « indem ».',
        },
      ],
    },
    {
      id: 'c1-c3',
      level: 'C1',
      category: 'Globalisierung',
      title: 'Konjunktiv I — Indirekte Rede',
      titleFr: 'Le Konjunktiv I et le discours rapporté',
      durationMin: 17,
      xpReward: 100,
      summary: 'Maîtrisez le style journalistique et diplomatique pour rapporter des propos avec neutralité.',
      sections: [
        {
          heading: 'Règle de substitution par le Konjunktiv II',
          bodyFr: 'Le Konjunktiv I se forme sur le radical de l’infinitif (er sage, er habe, er sei). Lorsque la forme coïncide avec l’indicatif (sie sagen), on bascule au Konjunktiv II (sie sagten / würden sagen).',
          examples: [
            { de: 'Die Ministerin erklärte, das Abkommen sei alternativlos.', fr: 'La ministre a déclaré que l’accord était sans alternative.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez au Konjunktiv I : « Der Sprecher betonte, es ___ kein Konsens erreicht worden. »',
          options: ['sei', 'ist', 'war', 'wird'],
          answer: 'sei',
          explanation: 'Le Konjunktiv I de sein à la 3e pers. sing. est « sei ».',
        },
      ],
    },
    {
      id: 'c1-c4',
      level: 'C1',
      category: 'Literatur',
      title: 'Modale Nebensätze: indem, dadurch dass, insofern als',
      titleFr: 'Nuances modales et restrictives',
      durationMin: 15,
      xpReward: 90,
      summary: 'Précisez le moyen, la restriction et la perspective avec insofern als et anstatt dass.',
      sections: [
        {
          heading: 'Délimiter une thèse',
          bodyFr: '« insofern als » signifie « dans la mesure où » et permet d’introduire une réserve analytique précise.',
          examples: [
            { de: 'Die Theorie greift zu kurz, insofern als sie psychologische Faktoren ausblendet.', fr: 'La théorie reste insuffisante dans la mesure où elle occulte les facteurs psychologiques.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quel connecteur signifie « dans la mesure où » ?',
          options: ['insofern als', 'sofern nicht', 'zumal', 'obgleich'],
          answer: 'insofern als',
          explanation: '« insofern als » introduit une précision ou restriction argumentative.',
        },
      ],
    },
    {
      id: 'c1-c5',
      level: 'C1',
      category: 'Psychologie',
      title: 'Wortbildung: Präfixe und Suffixe',
      titleFr: 'Formation des mots et dérivation avancée',
      durationMin: 15,
      xpReward: 90,
      summary: 'Décodez instantanément le sens de verbes en ver-, ent-, be-, er-, zer-, miss-.',
      sections: [
        {
          heading: 'Sémantique des préfixes inséparables',
          bodyFr: 'ent- indique l’éloignement/la suppression (entkräften, entmystifizieren), zer- la destruction, miss- l’échec, ver- la transformation ou l’erreur.',
          examples: [
            { de: 'Eine These entkräften = ihr die Kraft nehmen.', fr: 'Invalider / réfuter une thèse.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quel préfixe indique ici une privation ou annulation (ex. « mystifier → démystifier ») ?',
          options: ['ent-', 'be-', 'er-', 'ver-'],
          answer: 'ent-',
          explanation: 'ent- marque le retrait ou l’annulation (entmystifizieren, entkräften).',
        },
      ],
    },
    {
      id: 'c1-c6',
      level: 'C1',
      category: 'Rhetorik',
      title: 'Konzessive Strukturen ohne Konjunktion',
      titleFr: 'Concession sans conjonction (V1 / so…auch)',
      durationMin: 16,
      xpReward: 95,
      summary: 'Variez votre prose avec des inversions concessives et so + adjectif + auch.',
      sections: [
        {
          heading: 'Tournures concessives soutenues',
          bodyFr: '« So plausibel die Argumentation auch klingen mag, sie bleibt lückenhaft. »',
          examples: [
            { de: 'Mag der Einwand auch berechtigt sein, ändert er nichts am Grundprinzip.', fr: 'Bien que l’objection puisse être fondée, elle ne change rien au principe.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « ___ stringent diese Studie auch sein mag, fehlt ein Vergleich. »',
          options: ['So', 'Wie', 'Ob', 'Als'],
          answer: 'So',
          explanation: 'La structure concessive soutenue est « So + adjectif + ... auch ... ».',
        },
      ],
    },
    {
      id: 'c1-c7',
      level: 'C1',
      category: 'Literatur',
      title: 'Futur II für Vermutungen über die Vergangenheit',
      titleFr: 'Le Futur II épistémique (probabilité passée)',
      durationMin: 15,
      xpReward: 95,
      summary: 'Formulez des hypothèses sur ce qui a dû se passer avec werden + Partizip II + haben/sein.',
      sections: [
        {
          heading: 'Supposition sur le passé',
          bodyFr: 'Au C1, « Er wird es wohl vergessen haben » ne parle pas du futur : il exprime « Il l’aura sans doute oublié ».',
          examples: [
            { de: 'Die Kommission dürfte ihre Bedenken bereits geäußert haben.', fr: 'La commission aura vraisemblablement déjà exprimé ses réserves.' },
            { de: 'Dieses Motiv wird den Autor tief geprägt haben.', fr: 'Ce motif aura profondément marqué l’auteur.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Que exprime « Sie wird den Bericht wohl sorgfältig geprüft haben » ?',
          options: [
            'Une forte probabilité concernant une action passée',
            'Un projet prévu pour l’année prochaine',
            'Un ordre formel adressé à la commission',
            'Une condition irréelle',
          ],
          answer: 'Une forte probabilité concernant une action passée',
          explanation: 'Futur II + wohl exprime une supposition rétrospective (« Elle l’aura sans doute vérifié »).',
        },
        {
          prompt: 'Complétez le Futur II : « Er wird bereits nach Berlin abgereist ___ . »',
          options: ['sein', 'haben', 'werden', 'gewesen'],
          answer: 'sein',
          explanation: 'abreisen se conjugue avec sein → Partizip II + sein à l’infinitif en fin de phrase.',
        },
      ],
    },
    {
      id: 'c1-c8',
      level: 'C1',
      category: 'Rhetorik',
      title: 'Relativsätze mit was, wo und präpositionalen Anschlüssen',
      titleFr: 'Relatives abstraites (was, worauf, weshalb)',
      durationMin: 16,
      xpReward: 95,
      summary: 'Reprenez toute une proposition ou un concept abstrait grâce à was, worüber, womit et weshalb.',
      sections: [
        {
          heading: 'Relatifs sur une proposition entière',
          bodyFr: 'Pour commenter l’ensemble de la proposition précédente, on emploie « was » (sujet/COD) ou « wo(r)- + préposition » (worauf, wodurch, weswegen).',
          examples: [
            { de: 'Die Studie wurde repliziert, was ihre Glaubwürdigkeit erheblich stärkt.', fr: 'L’étude a été répliquée, ce qui renforce considérablement sa crédibilité.' },
            { de: 'Er vernachlässigte die Quellen, woraufhin die Kritik berechtigt war.', fr: 'Il a négligé les sources, suite à quoi la critique fut légitime.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez : « Die Methode wurde vereinfacht, ___ Zeit gespart wird. » (moyen : durch)',
          options: ['wodurch', 'dadurch', 'damit', 'welches'],
          answer: 'wodurch',
          explanation: 'Pour relier une conséquence/moyen portant sur toute la phrase précédente : wodurch.',
        },
        {
          prompt: 'Quel relatif reprend une idée neutre globale (« alles, ___ zählt ») ?',
          options: ['was', 'das', 'welches', 'wer'],
          answer: 'was',
          explanation: 'Après alles, nichts, etwas, viel ou un superlatif neutre, le relatif est « was ».',
        },
      ],
    },
    {
      id: 'c1-c9',
      level: 'C1',
      category: 'Psychologie',
      title: 'Subjekt- und Objektsätze (dass, ob, wie, wer)',
      titleFr: 'Propositions complétives et anticipation par es',
      durationMin: 15,
      xpReward: 90,
      summary: 'Maniez le corrélat « es » avec élégance selon que la subordonnée précède ou suit le verbe.',
      sections: [
        {
          heading: 'Quand garder ou supprimer « es » ?',
          bodyFr: 'Si la subordonnée sujet suit la principale : « Es fällt auf, dass… ». Si la subordonnée ouvre la phrase en position 1, le « es » disparaît : « Dass er schwieg, fiel sofort auf. »',
          examples: [
            { de: 'Dass diese Prämisse umstritten ist, liegt auf der Hand.', fr: 'Que cette prémisse soit contestée tombe sous le sens.' },
            { de: 'Es bedarf großer Geduld, komplexe Muster zu durchdringen.', fr: 'Il faut une grande patience pour pénétrer des schémas complexes.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quelle phrase supprime correctement le corrélat « es » ?',
          options: [
            'Dass die Reform wirkt, zeigt sich erst später.',
            'Dass die Reform wirkt, es zeigt sich erst später.',
            'Es zeigt sich, dass es die Reform wirkt später.',
            'Zeigt sich es, dass die Reform wirkt.',
          ],
          answer: 'Dass die Reform wirkt, zeigt sich erst später.',
          explanation: 'Quand la subordonnée sujet occupe le Vorfeld (pos. 1), le pronom « es » disparaît et le verbe conjugué suit.',
        },
        {
          prompt: 'Quel cas régit le verbe soutenu « bedürfen » (nécessiter) ?',
          options: ['Génitif', 'Accusatif', 'Nominatif', 'Datif'],
          answer: 'Génitif',
          explanation: 'bedürfen se construit avec le génitif (es bedarf einer Erklärung).',
        },
      ],
    },
    {
      id: 'c1-c10',
      level: 'C1',
      category: 'Globalisierung',
      title: 'Restriktive & adversative Konnektoren (hingegen, vielmehr, inwieweit)',
      titleFr: 'Contre-balancer et rectifier un argument (vielmehr, hingegen)',
      durationMin: 16,
      xpReward: 95,
      summary: 'Affinez vos essais académiques en rectifiant une idée reçue grâce à vielmehr et hingegen.',
      sections: [
        {
          heading: 'Rectifier avec vielmehr',
          bodyFr: '« vielmehr » (« bien plutôt / au contraire ») corrige une affirmation précédente jugée insuffisante ou erronée ; « hingegen » oppose deux aspects symétriques.',
          examples: [
            { de: 'Das Problem ist kein Randphänomen; vielmehr betrifft es die gesamte Infrastruktur.', fr: 'Le problème n’est pas marginal ; bien au contraire, il touche toute l’infrastructure.' },
            { de: 'Inwieweit diese These trägt, bleibt empirisch zu klären.', fr: 'Dans quelle mesure cette thèse tient reste à clarifier empiriquement.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quel connecteur sert à rectifier positivement une négation précédente (« bien au contraire ») ?',
          options: ['vielmehr', 'trotzdem', 'indem', 'sofern'],
          answer: 'vielmehr',
          explanation: '« nicht A, vielmehr B » permet de corriger et préciser la pensée au niveau C1.',
        },
        {
          prompt: 'Que signifie l’adverbe interrogatif « inwieweit » ?',
          options: ['Dans quelle mesure', 'Depuis quand', 'Pour quelle raison unique', 'Contre qui'],
          answer: 'Dans quelle mesure',
          explanation: '« inwieweit » (comme « inwiefern ») introduit une nuance sur le degré ou la portée.',
        },
      ],
    },
    {
      id: 'c1-c11',
      level: 'C1',
      category: 'Literatur',
      title: 'Partizipialkonstruktionen zur Textverdichtung',
      titleFr: 'Propositions participiales détachées en début ou milieu de phrase',
      durationMin: 17,
      xpReward: 95,
      summary: 'Remplacez des subordonnées causales, temporelles ou conditionnelles par des participes apposés élégants.',
      sections: [
        {
          heading: 'Compression syntaxique sans article',
          bodyFr: 'Un groupe participial placé en tête de phrase reprend nécessairement le sujet de la proposition principale : « Von Zweifeln geplagt, verwarf er den Entwurf. »',
          examples: [
            { de: 'Auf empirische Befunde gestützt, gewinnt die Hypothese an Plausibilität.', fr: 'Appuyée sur des résultats empiriques, l’hypothèse gagne en plausibilité.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'À quelle condition syntaxique une proposition participiale antéposée est-elle correcte ?',
          options: [
            'Son sujet implicite doit être identique au sujet de la principale',
            'Elle doit contenir un verbe conjugué au prétérit',
            'Elle exige toujours l’article défini « der »',
            'Elle ne s’emploie qu’à l’oral familier',
          ],
          answer: 'Son sujet implicite doit être identique au sujet de la principale',
          explanation: 'La cohérence référentielle exige que le participe se rapporte au sujet de la principale.',
        },
      ],
    },
    {
      id: 'c1-c12',
      level: 'C1',
      category: 'Rhetorik',
      title: 'Fokus- und Gradpartikeln (lediglich, ausgerechnet, geradezu)',
      titleFr: 'Nuancer l’emphase et la restriction avec précision',
      durationMin: 15,
      xpReward: 90,
      summary: 'Distinguez lediglich (uniquement), ausgerechnet (justement/pour comble), geradezu (pour ainsi dire) et schlechthin.',
      sections: [
        {
          heading: 'Micro-opérateurs de portée argumentative',
          bodyFr: '« lediglich » restreint avec sobriété académique (mieux que nur) ; « geradezu » souligne une intensification frappante ; « ausgerechnet » marque une ironie du sort.',
          examples: [
            { de: 'Es handelt sich lediglich um eine vorläufige Arbeitshypothese.', fr: 'Il s’agit uniquement d’une hypothèse de travail provisoire.' },
            { de: 'Diese Schlussfolgerung erscheint geradezu paradox.', fr: 'Cette conclusion paraît pour ainsi dire paradoxale.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quel terme académique remplace sobrement « bloß / nur » dans un essai ?',
          options: ['lediglich', 'ausgerechnet', 'geradezu', 'allenfalls nicht'],
          answer: 'lediglich',
          explanation: '« lediglich » signifie « uniquement / tout au plus » dans le registre soutenu.',
        },
        {
          prompt: 'Que traduit « ausgerechnet heute » dans une critique ?',
          options: ['Précisément aujourd’hui (ironie / mauvais moment)', 'Tous les jours sans exception', 'Depuis le siècle dernier', 'À peu près aujourd’hui'],
          answer: 'Précisément aujourd’hui (ironie / mauvais moment)',
          explanation: '« ausgerechnet » exprime une coïncidence fâcheuse ou frappante.',
        },
      ],
    },
    {
      id: 'c1-c13',
      level: 'C1',
      category: 'Philosophie',
      title: 'Akademische Argumentation: Thesen abwägen',
      titleFr: 'Peser le pour et le contre dans le discours universitaire',
      durationMin: 17,
      xpReward: 100,
      summary: 'Mobilisez Es liegt nahe, Dem steht entgegen, Zum einen…zum anderen et Es greift zu kurz.',
      sections: [
        {
          heading: 'Structure critique en trois temps',
          bodyFr: 'Introduire la thèse (Es wird vielfach postuliert), montrer ses limites (Indes greift dieser Ansatz zu kurz), puis synthétiser (Zusammenfassend bleibt festzuhalten).',
          examples: [
            { de: 'Dieser Deutung lässt sich entgegenhalten, dass kulturelle Faktoren ausgeblendet werden.', fr: 'On peut objecter à cette interprétation que les facteurs culturels sont occultés.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Que signifie l’expression critique « Diese Erklärung greift zu kurz » ?',
          options: [
            'Cette explication est insuffisante / trop réductrice',
            'Cette explication est parfaitement concise',
            'Cette phrase est mal orthographiée',
            'L’auteur manque de temps pour conclure',
          ],
          answer: 'Cette explication est insuffisante / trop réductrice',
          explanation: '« zu kurz greifen » signifie « ne pas aller assez loin / manquer de portée analytique ».',
        },
      ],
    },
    {
      id: 'c1-c14',
      level: 'C1',
      category: 'Globalisierung',
      title: 'Komplexe Nominalgruppen & Präpositionalattribute',
      titleFr: 'Décoder les chaînes nominales imbriquées',
      durationMin: 16,
      xpReward: 95,
      summary: 'Identifiez rapidement le noyau nominal, ses compléments du nom au génitif et ses prépositions droites.',
      sections: [
        {
          heading: 'Repérer la tête du groupe nominal',
          bodyFr: 'Dans « Die Debatte über die Folgen der zunehmenden Urbanisierung », le verbe s’accorde uniquement avec le premier nom au nominatif (« Die Debatte »), jamais avec les compléments au génitif ou prépositionnels.',
          examples: [
            { de: 'Die Berücksichtigung lokaler Besonderheiten seitens der Verwaltung nimmt zu.', fr: 'La prise en compte des spécificités locales de la part de l’administration s’accroît.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Avec quel nom le verbe s’accorde-t-il dans « Die Analyse zahlreicher Faktoren zeigt… » ?',
          options: ['Die Analyse (singulier)', 'zahlreicher Faktoren (pluriel)', 'les deux indifféremment', 'aucun des deux'],
          answer: 'Die Analyse (singulier)',
          explanation: '« zahlreicher Faktoren » est au génitif ; le sujet est le noyau au nominatif « Die Analyse » (singulier).',
        },
      ],
    },
    {
      id: 'c1-c15',
      level: 'C1',
      category: 'Psychologie',
      title: 'Nominalisierte Kausal-, Konzessiv- und Konditionalangaben',
      titleFr: 'Prépositions avancées : infolge, dank, mangels, ungeachtet',
      durationMin: 16,
      xpReward: 95,
      summary: 'Exprimez cause positive, manque, conséquence et concession avec le bon registre prépositionnel.',
      sections: [
        {
          heading: 'Nuancer la cause entre dank et infolge',
          bodyFr: '« dank » (+ Gén. ou Dat.) s’emploie uniquement pour une cause positive (« grâce à »). « infolge » (+ Gén.) reste neutre ou analytique (« par suite de »). « mangels » (+ Gén.) signifie « faute de ».',
          examples: [
            { de: 'Dank gezielter Förderung verbesserte sich die Chancengleichheit.', fr: 'Grâce à un soutien ciblé, l’égalité des chances s’est améliorée.' },
            { de: 'Infolge des Strukturwandels verlagerten sich ganze Branchen.', fr: 'À la suite de la mutation structurelle, des secteurs entiers se sont déplacés.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quelle préposition convient pour une cause exclusivement positive (« grâce à ») ?',
          options: ['dank', 'mangels', 'trotz', 'wegen des Schadens'],
          answer: 'dank',
          explanation: '« dank » exprime une cause favorable (« grâce à »).',
        },
        {
          prompt: 'Que signifie « ungeachtet aller Warnungen » ?',
          options: ['En dépit de / sans tenir compte de tous les avertissements', 'À la suite de tous les avertissements', 'Grâce aux avertissements', 'Faute d’avertissements'],
          answer: 'En dépit de / sans tenir compte de tous les avertissements',
          explanation: '« ungeachtet » (+ génitif) marque une concession forte (« nonobstant / sans égard à »).',
        },
      ],
    },

    // C2 (6 lessons)
    {
      id: 'c2-c1',
      level: 'C2',
      category: 'Stilistik',
      title: 'Modalpartikeln in Nuancen',
      titleFr: 'Les particules modales (doch, ja, eben, wohl, halt)',
      durationMin: 18,
      xpReward: 120,
      summary: 'Saisissez les sous-entendus émotionnels, l’évidence partagée et la résignation.',
      sections: [
        {
          heading: 'Cartographie des particules',
          bodyFr: '« ja » rappelle un fait supposé connu ou exprime la surprise ; « doch » atténue un reproche ou appelle l’accord ; « wohl » nuance une conjecture ; « eben / halt » marque l’inévitable.',
          examples: [
            { de: 'Das ist ja gerade der Kern des Paradoxons!', fr: 'Mais c’est précisément là le cœur du paradoxe !' },
            { de: 'Man wird wohl konstatieren müssen, dass…', fr: 'On devra sans doute constater que…' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quelle particule marque la conjecture mesurée (« vraisemblablement ») ?',
          options: ['wohl', 'halt', 'ja', 'bloß'],
          answer: 'wohl',
          explanation: '« wohl » exprime une supposition réfléchie ou une probabilité.',
        },
      ],
    },
    {
      id: 'c2-c2',
      level: 'C2',
      category: 'Idiomatik',
      title: 'Gehobene Redewendungen & Metaphorik',
      titleFr: 'Expressions idiomatiques et registre littéraire',
      durationMin: 17,
      xpReward: 115,
      summary: 'Maîtrisez les locutions figurées de la presse de qualité et des essais contemporains.',
      sections: [
        {
          heading: 'Idiomes de précision',
          bodyFr: 'Des expressions comme « etwas ad absurdum führen », « auf den Punkt bringen » ou « mit zweierlei Maß messen » enrichissent l’expression écrite et orale.',
          examples: [
            { de: 'Die Autorin führt diese Pauschalisierung gekonnt ad absurdum.', fr: 'L’autrice pousse habilement cette généralisation jusqu’à l’absurde.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Que signifie « mit zweierlei Maß messen » ?',
          options: [
            'Appliquer deux poids, deux mesures (manquer d’équité)',
            'Mesurer avec une précision scientifique',
            'Comparer deux œuvres littéraires',
            'Répéter une argumentation',
          ],
          answer: 'Appliquer deux poids, deux mesures (manquer d’équité)',
          explanation: 'Locution idiomatique désignant un traitement inéquitable selon les personnes.',
        },
      ],
    },
    {
      id: 'c2-c3',
      level: 'C2',
      category: 'Fachsprache',
      title: 'Rechts- und Wissenschaftssprache',
      titleFr: 'Langue juridique, académique et épistémologique',
      durationMin: 18,
      xpReward: 120,
      summary: 'Distinguez les constructions impersonnelles, les adjectifs relationnels et le passif d’état.',
      sections: [
        {
          heading: 'Rigueur terminologique',
          bodyFr: 'Le discours juridique et philosophique privilégie les tournures comme « unbeschadet dessen », « vorbehaltlich einer Prüfung » ou « im Lichte der Evidenz ».',
          examples: [
            { de: 'Vorbehaltlich einer eingehenden Prüfung bleibt der Präzedenzfall maßgeblich.', fr: 'Sous réserve d’un examen approfondi, le précédent demeure déterminant.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Que signifie la préposition juridique « vorbehaltlich » (+ génitif) ?',
          options: ['Sous réserve de', 'À l’exclusion de', 'En dépit de', 'Au moyen de'],
          answer: 'Sous réserve de',
          explanation: '« vorbehaltlich » signifie « sous réserve de » (ex. vorbehaltlich Änderungen).',
        },
      ],
    },
    {
      id: 'c2-c4',
      level: 'C2',
      category: 'Stilistik',
      title: 'Topologische Felder und Hervorhebung',
      titleFr: 'Champs topologiques (Vorfeld, Mittelfeld, Nachfeld)',
      durationMin: 18,
      xpReward: 120,
      summary: 'Exploitez le Nachfeld et l’ordre des constituants pour créer des effets rythmiques et rhétoriques.',
      sections: [
        {
          heading: 'L’extraposition dans le Nachfeld',
          bodyFr: 'Alléger le Mittelfeld en plaçant les longues comparaisons ou relatives après la parenthèse verbale droite donne une prose fluide et incisive.',
          examples: [
            { de: 'Es lässt sich kaum eine Epoche denken, die tiefgreifender gewirkt hätte als die Aufklärung.', fr: 'On peine à concevoir une époque qui ait agi plus profondément que les Lumières.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quel élément est typiquement rejeté dans le « Nachfeld » pour alléger la phrase ?',
          options: [
            'Une longue comparaison avec als/wie ou une relative complexe',
            'Le verbe conjugué',
            'L’article défini du sujet',
            'La particule séparable',
          ],
          answer: 'Une longue comparaison avec als/wie ou une relative complexe',
          explanation: 'Le Nachfeld accueille les comparaisons et subordonnées longues après la parenthèse verbale.',
        },
      ],
    },
    {
      id: 'c2-c5',
      level: 'C2',
      category: 'Geschichte',
      title: 'Historische Prosa & Konjunktiv-Varianten',
      titleFr: 'Prose historique et variantes archaïques du subjonctif',
      durationMin: 16,
      xpReward: 110,
      summary: 'Reconnaissez et maîtrisez des formes telles que hülfe, stünde, schwände, böte.',
      sections: [
        {
          heading: 'Formes littéraires du Konjunktiv II',
          bodyFr: 'Dans l’essai et la littérature, stünde (stehen), böte (bieten), hülfe (helfen) ou gölte (gelten) évitent la lourdeur de würde.',
          examples: [
            { de: 'Stünde uns heute dieselbe Weitsicht zu Gebote, wäre die Zäsur vermeidbar.', fr: 'Si nous disposions aujourd’hui de la même clairvoyance, la césure serait évitable.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'De quel verbe « böte » est-il le Konjunktiv II littéraire ?',
          options: ['bieten', 'bitten', 'beten', 'binden'],
          answer: 'bieten',
          explanation: 'bieten → bot → böte (offrir / présenter).',
        },
      ],
    },
    {
      id: 'c2-c6',
      level: 'C2',
      category: 'Kunst',
      title: 'Rhetorische Figuren in Kunst & Kritik',
      titleFr: 'Figures de style dans la critique d’art et la littérature',
      durationMin: 17,
      xpReward: 115,
      summary: 'Identifiez et formulez chiasmes, litotes, oxymores et gradations en allemand.',
      sections: [
        {
          heading: 'Analyse stylistique fine',
          bodyFr: 'La critique culturelle allemande affectionne le contraste conceptuel, la litote (« nicht unbedeutend ») et l’oxymore (« beredtes Schweigen »).',
          examples: [
            { de: 'In der Inszenierung herrscht ein beredtes Schweigen voller Subtext.', fr: 'Dans la mise en scène règne un silence éloquent chargé de sous-texte.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quelle figure illustre « ein beredtes Schweigen » (un silence éloquent) ?',
          options: ['Oxymoron', 'Tautologie', 'Alliteration', 'Hyperbel'],
          answer: 'Oxymoron',
          explanation: 'Deux termes sémantiquement opposés réunis forment un oxymore.',
        },
      ],
    },
    {
      id: 'c2-c7',
      level: 'C2',
      category: 'Idiomatik',
      title: 'Feine Bedeutungsnuancen bei Synonymen',
      titleFr: 'Nuances fines entre quasi-synonymes (schweigen, verschweigen, verheimlichen)',
      durationMin: 18,
      xpReward: 120,
      summary: 'Distinguez les registres, préfixes et collocations qui séparent deux mots apparemment proches.',
      sections: [
        {
          heading: 'Préfixes décisifs et intention',
          bodyFr: '« schweigen » = se taire (intransitif). « verschweigen » = passer délibérément sous silence. « verheimlichen » = cacher activement un secret.',
          examples: [
            { de: 'Die Chronik verschweigt keineswegs die Schattenseiten jener Epoche.', fr: 'La chronique ne passe nullement sous silence les zones d’ombre de cette époque.' },
            { de: 'Er verharmlost die Tragweite dieses Befundes.', fr: 'Il minimise / banalise la portée de ce constat.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quel verbe signifie « passer délibérément un fait sous silence » ?',
          options: ['verschweigen', 'schweigen', 'beschweigen', 'erschweigen'],
          answer: 'verschweigen',
          explanation: 'verschweigen + Akkusativ = taire volontairement une information.',
        },
        {
          prompt: 'Que signifie « verharmlosen » dans un article critique ?',
          options: ['Minimiser / banaliser un problème grave', 'Harmoniser deux théories', 'Complimenter avec ironie', 'Amplifier un risque'],
          answer: 'Minimiser / banaliser un problème grave',
          explanation: 'ver- + harmlos = présenter à tort quelque chose de grave comme inoffensif.',
        },
      ],
    },
    {
      id: 'c2-c8',
      level: 'C2',
      category: 'Fachsprache',
      title: 'Gehobener Nominalstil & Genitivketten',
      titleFr: 'Compression nominale et précision des groupes prépositionnels',
      durationMin: 18,
      xpReward: 120,
      summary: 'Maîtrisez les prépositions rarissimes du style académique : kraft, ungeachtet, unbeschadet, mangels, anhand.',
      sections: [
        {
          heading: 'Prépositions juridiques et scientifiques au génitif',
          bodyFr: 'kraft (+ Gén.) = en vertu de ; mangels (+ Gén.) = faute de ; ungeachtet (+ Gén.) = nonobstant / sans tenir compte de ; anhand (+ Gén.) = à l’aide de.',
          examples: [
            { de: 'Kraft seines Amtes ordnete der Vorsitzende eine Vertagung an.', fr: 'En vertu de sa fonction, le président ordonna un ajournement.' },
            { de: 'Mangels belastbarer Belege wurde das Verfahren eingestellt.', fr: 'Faute de preuves solides, la procédure fut classée.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Que signifie « mangels eindeutiger Indizien » ?',
          options: ['Faute d’indices univoques', 'Grâce à des indices évidents', 'Au milieu de nombreux indices', 'Contre tout indice'],
          answer: 'Faute d’indices univoques',
          explanation: '« mangels + génitif » signifie « faute de / par manque de ».',
        },
        {
          prompt: 'Complétez : « ___ ihres hohen Amtes übernahm sie Verantwortung. » (en vertu de)',
          options: ['Kraft', 'Gegen', 'Ohne', 'Neben'],
          answer: 'Kraft',
          explanation: '« kraft + génitif » exprime « en vertu de / par l’autorité de ».',
        },
      ],
    },
    {
      id: 'c2-c9',
      level: 'C2',
      category: 'Stilistik',
      title: 'Konzessive und irreale Satzgefüge ohne wenn',
      titleFr: 'Conditionnelles et concessives littéraires sans conjonction',
      durationMin: 18,
      xpReward: 125,
      summary: 'Élevez votre style argumentatif grâce à l’inversion verbale en tête de phrase (V1) suivie de so.',
      sections: [
        {
          heading: 'La phrase conditionnelle sans wenn (V1 + so)',
          bodyFr: 'En plaçant le verbe conjugué (souvent au Konjunktiv II) en 1re position, on obtient un rythme incisif : « Hätte man früher gehandelt, so wäre… »',
          examples: [
            { de: 'Ginge man allein vom Wortlaut aus, so übersähe man den historischen Kontext.', fr: 'Si l’on partait uniquement de la lettre, on négligerait le contexte historique.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Complétez sans « wenn » : « ___ uns diese Erkenntnis früher vorgelegen, hätten wir anders geurteilt. »',
          options: ['Hätte', 'Wenn hätte', 'Wäre', 'Würde'],
          answer: 'Hätte',
          explanation: 'vorliegen prend haben → inversion V1 sans wenn : Hätte uns diese Erkenntnis vorgelegen…',
        },
        {
          prompt: 'Quel corrélat introduit élégamment la principale après une conditionnelle V1 ?',
          options: ['so', 'als', 'ob', 'weil'],
          answer: 'so',
          explanation: 'En style soutenu, « so » ouvre fréquemment la proposition principale après une subordonnée antéposée.',
        },
      ],
    },
    {
      id: 'c2-c10',
      level: 'C2',
      category: 'Kunst',
      title: 'Textkohärenz, Ironie und implizite Wertung',
      titleFr: 'Cohérence textuelle, ironie et évaluation implicite',
      durationMin: 19,
      xpReward: 130,
      summary: 'Décryptez le ton d’un essai grâce au Konjunktiv I distancié, aux adverbes évaluatifs (vermeintlich, angeblich) et aux litotes.',
      sections: [
        {
          heading: 'Marqueurs subtils de distance critique',
          bodyFr: 'Des adjectifs comme « vermeintlich » (prétendu), « vorgeblich » (soi-disant) ou « schlechterdings » (purement et simplement) indiquent immédiatement la posture critique de l’auteur sans lourdeur.',
          examples: [
            { de: 'Jene vermeintlich objektive Darstellung erweist sich bei Lichte besehen als parteiisch.', fr: 'Cette présentation prétendument objective s’avère, à y regarder de près, partiale.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Que signale l’adverbe « vermeintlich » devant un adjectif ?',
          options: [
            'Une remise en cause (« prétendument / à tort supposé »)',
            'Une approbation enthousiaste',
            'Une chronologie ancienne',
            'Une certitude mathématique',
          ],
          answer: 'Une remise en cause (« prétendument / à tort supposé »)',
          explanation: '« vermeintlich » marque une distance sceptique face à une qualité prétendue.',
        },
        {
          prompt: 'Que signifie l’expression soutenue « bei Lichte besehen » ?',
          options: [
            'À y regarder de plus près / tout bien considéré',
            'À la tombée de la nuit',
            'Sous réserve d’un vote',
            'Sans aucune preuve',
          ],
          answer: 'À y regarder de plus près / tout bien considéré',
          explanation: 'Locution idiomatique signifiant « à l’examen attentif / en pleine lumière ».',
        },
      ],
    },
    {
      id: 'c2-c11',
      level: 'C2',
      category: 'Stilistik',
      title: 'Registerwechsel: Alltagssprache vs. Feuilleton',
      titleFr: 'Maîtriser les écarts de registre (familier, standard, soutenu)',
      durationMin: 18,
      xpReward: 120,
      summary: 'Adaptez instantanément vocabulaire et syntaxe entre conversation spontanée, essai critique et allocution formelle.',
      sections: [
        {
          heading: 'Équivalences lexicales de registre',
          bodyFr: 'Là où le standard dit « beginnen » ou « scheitern », le feuilleton emploie volontiers « anheben », « zum Erliegen kommen » ou « ins Wanken geraten ».',
          examples: [
            { de: 'Diese Annahme gerät bei näherer Betrachtung erheblich ins Wanken.', fr: 'Cette hypothèse vacille sérieusement à un examen plus attentif.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quel verbe appartient clairement au registre soutenu (« s’effondrer / être mis à mal ») ?',
          options: ['ins Wanken geraten', 'kaputtgehen', 'wegfallen', 'schiefgehen'],
          answer: 'ins Wanken geraten',
          explanation: '« ins Wanken geraten » exprime avec élégance le vacillement d’une certitude ou d’un édifice théorique.',
        },
      ],
    },
    {
      id: 'c2-c12',
      level: 'C2',
      category: 'Fachsprache',
      title: 'Konjunktiv I im mehrstufigen Zitat & Ersatzformen',
      titleFr: 'Discours indirect en cascade et choix des formes non ambiguës',
      durationMin: 19,
      xpReward: 125,
      summary: 'Maintenez la rigueur du discours rapporté même au pluriel, au passé et au passif.',
      sections: [
        {
          heading: 'Règle d’or : éviter l’ambiguïté avec l’indicatif',
          bodyFr: 'Dès que la forme du Konjunktiv I coïncide avec l’indicatif présent (ex. « sie haben »), on bascule systématiquement au Konjunktiv II (« sie hätten »). Au passé du Konjunktiv I, on écrit « er habe gesagt / sie seien gereist ».',
          examples: [
            { de: 'Die Gutachter führten aus, man habe die Risiken unterschätzt und hätte früher reagieren müssen.', fr: 'Les experts ont exposé qu’on avait sous-estimé les risques et qu’il aurait fallu réagir plus tôt.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Pourquoi écrit-on « Die Zeugen sagten aus, sie hätten nichts bemerkt » plutôt que « sie haben » ?',
          options: [
            'Parce que « sie haben » se confond avec l’indicatif présent',
            'Parce que le témoin parle au futur',
            'Parce que le sujet est au singulier',
            'Parce que « haben » n’a pas de Konjunktiv I',
          ],
          answer: 'Parce que « sie haben » se confond avec l’indicatif présent',
          explanation: 'Lorsque le Konjunktiv I (haben) est identique à l’indicatif, on lui substitue le Konjunktiv II (hätten).',
        },
      ],
    },
    {
      id: 'c2-c13',
      level: 'C2',
      category: 'Geschichte',
      title: 'Gehobene Konnektoren: indes, gleichwohl, wenngleich, zumal da',
      titleFr: 'Connecteurs littéraires et nuances historiques',
      durationMin: 18,
      xpReward: 120,
      summary: 'Saisissez la précision logique de indes, gleichwohl, allzumal et obzwar dans les textes de référence.',
      sections: [
        {
          heading: 'Distinguer indes et gleichwohl',
          bodyFr: '« indes » marque tantôt la simultanéité littéraire (« pendant ce temps »), tantôt une réserve mesurée (« cependant »). « gleichwohl » affirme malgré tout la validité d’un constat (« néanmoins / toutefois »).',
          examples: [
            { de: 'Wenngleich die Quellenlage lückenhaft bleibt, lässt sich gleichwohl eine Tendenz erkennen.', fr: 'Bien que les sources demeurent lacunaires, on peut néanmoins discerner une tendance.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Quel couple forme une structure concessive cohérente de niveau C2 ?',
          options: ['Wenngleich … gleichwohl', 'Weil … trotzdem', 'Ob … desto', 'Während … als'],
          answer: 'Wenngleich … gleichwohl',
          explanation: '« Wenngleich » (bien que) en subordonnée se répond élégamment avec « gleichwohl » (néanmoins).',
        },
      ],
    },
    {
      id: 'c2-c14',
      level: 'C2',
      category: 'Idiomatik',
      title: 'Präzision durch Funktionsverbgefüge (C2)',
      titleFr: 'Maîtriser les alliances verbe-nom à haute densité sémantique',
      durationMin: 17,
      xpReward: 120,
      summary: 'Exprimez la nuance aspectuelle (début, durée, cause) grâce à zur Geltung bringen, außer Acht lassen, in Abrede stellen.',
      sections: [
        {
          heading: 'Valeur sémantique propre',
          bodyFr: '« in Abrede stellen » = nier / contester ; « außer Acht lassen » = négliger / omettre de considérer ; « zur Geltung kommen » = être mis en valeur.',
          examples: [
            { de: 'Niemand stellt die Tragweite dieser Erkenntnis ernsthaft in Abrede.', fr: 'Personne ne conteste sérieusement la portée de ce constat.' },
            { de: 'Ein wesentlicher Aspekt darf hierbei nicht außer Acht gelassen werden.', fr: 'Un aspect essentiel ne doit pas être négligé ici.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Que signifie « etwas in Abrede stellen » ?',
          options: ['Nier / contester quelque chose', 'Approuver officiellement', 'Mettre par écrit', 'Reporter à une date ultérieure'],
          answer: 'Nier / contester quelque chose',
          explanation: '« in Abrede stellen » est l’équivalent soutenu de « bestreiten / verneinen ».',
        },
        {
          prompt: 'Complétez : « Dieser Gesichtspunkt darf nicht außer ___ gelassen werden. »',
          options: ['Acht', 'Blick', 'Maß', 'Sicht'],
          answer: 'Acht',
          explanation: 'L’expression figée est « etwas außer Acht lassen » (négliger / perdre de vue).',
        },
      ],
    },
    {
      id: 'c2-c15',
      level: 'C2',
      category: 'Kunst',
      title: 'Textarchitektur, Kadenz & epistemische Distanz',
      titleFr: 'Rythme de la phrase, parallélisme et subtilité critique',
      durationMin: 20,
      xpReward: 135,
      summary: 'Orchestrez vos essais C2 en combinant mise en relief rhétorique, parallélismes et réserves épistémiques.',
      sections: [
        {
          heading: 'Équilibre rhétorique et réserve critique',
          bodyFr: 'Associer une concession contrôlée (« Es wäre vermessen zu behaupten… ») à une synthèse tranchante (« Gleichwohl bleibt unabweisbar… ») confère autorité et nuance au propos.',
          examples: [
            { de: 'Es wäre vermessen, jene Epoche pauschal zu verklären; ebenso verfehlt wäre es indes, ihr jedes Innovationspotenzial abzusprechen.', fr: 'Il serait téméraire d’idéaliser cette époque en bloc ; il serait tout aussi erroné cependant de lui dénier tout potentiel d’innovation.' },
          ],
        },
      ],
      quiz: [
        {
          prompt: 'Que signifie l’adjectif soutenu « vermessen » dans « Es wäre vermessen zu behaupten… » ?',
          options: ['Téméraire / présomptueux', 'Parfaitement mesuré', 'Scientifiquement prouvé', 'Prudent et modeste'],
          answer: 'Téméraire / présomptueux',
          explanation: '« vermessen » qualifie une prétention excessive ou présomptueuse.',
        },
        {
          prompt: 'Que signifie « jemanden/etwas verklären » ?',
          options: ['Idéaliser / embellir rétrospectivement', 'Éclaircir une erreur juridique', 'Condamner sans appel', 'Traduire mot à mot'],
          answer: 'Idéaliser / embellir rétrospectivement',
          explanation: '« verklären » signifie transfigurer ou idéaliser le passé au-delà de la réalité.',
        },
      ],
    },
  ];
  return courses;
}

export function buildDictionary(): DictionaryEntry[] {
  const entries: DictionaryEntry[] = [];
  for (const lvl of Object.keys(ALL_CORPORA) as CefrLevel[]) {
    const c = ALL_CORPORA[lvl];
    c.nouns.forEach(([art, de, plural, fr, cat], idx) => {
      entries.push({
        id: `${lvl.toLowerCase()}-n-${idx + 1}`,
        level: lvl,
        article: art,
        de,
        plural,
        fr,
        partOfSpeech: 'noun',
        category: cat,
        exampleDe: `${art === 'der' ? 'Der' : art === 'die' ? 'Die' : 'Das'} ${de} ist hier wichtig.`,
        exampleFr: `${fr.charAt(0).toUpperCase() + fr.slice(1)} est important(e) ici.`,
      });
    });
    c.verbs.forEach(([inf, fr, ich, du, er, wir, ihr, sie, perfekt, praet], idx) => {
      entries.push({
        id: `${lvl.toLowerCase()}-v-${idx + 1}`,
        level: lvl,
        article: '',
        de: inf,
        fr,
        partOfSpeech: 'verb',
        category: 'Verben',
        exampleDe: `Wir ${wir} jeden Tag.`,
        exampleFr: `Nous (${fr}) chaque jour.`,
        conjugation: {
          ich,
          du,
          erSieEs: er,
          wir,
          ihr,
          sie,
          perfekt,
          praeteritum: praet,
        },
      });
    });
    c.adjs.forEach(([de, fr, antDe, antFr, cat], idx) => {
      entries.push({
        id: `${lvl.toLowerCase()}-a-${idx + 1}`,
        level: lvl,
        article: '',
        de,
        fr,
        partOfSpeech: 'adj',
        category: cat,
        exampleDe: `Das ist sehr ${de} (Gegenteil: ${antDe}).`,
        exampleFr: `C’est très ${fr} (contraire : ${antFr}).`,
      });
    });
  }
  return entries;
}

export function buildMediaLibrary(): AudioTrack[] {
  return [
    // A1
    {
      "id": "media-a1-real-1",
      "level": "A1",
      "kind": "podcast",
      "title": "Mein Tagesablauf (Trennbare Verben)",
      "artistOrHost": "Easy German — Lukas & Anna (Audio MP3)",
      "durationLabel": "07:05",
      "coverType": "podcast",
      "audioUrl": "/assets/aistudio/A1_de03fb27.mp3",
      "transcriptDe": "Guten Morgen! Willkommen zum Learn German Podcast. Ich bin Lukas und ich bin hellwach. Hallo zusammen, ich bin Anna und ich bin noch müde. Oh je, Anna, du brauchst Kaffee! Aber zuerst unser Thema heute: der Tagesablauf. Das ist wichtig – aufstehen, arbeiten, essen, schlafen. Das ist das Leben. Ja, und heute lernen wir eine Superkraft: trennbare Verben, also Verben, die kaputtgehen.\n\nSchritt 1: aufstehen. Aber Achtung, ich sage nicht „Ich aufstehen“, sondern „Ich stehe auf“. Das „auf“ wandert ans Ende. Ich stehe um 7 Uhr auf. Lukas steht um 6 Uhr auf. Schritt 2: frühstücken. Das ist nicht trennbar. Ich frühstücke, trinke Kaffee und esse ein Brötchen mit Marmelade. Schritt 3: duschen. Manche duschen kalt, manche warm. Und dann anziehen – das ist wieder trennbar. Ich ziehe mich an.\n\nWie kommst du zur Arbeit, Anna? Ich habe kein Auto, ich fahre mit dem Bus. Verb: fahren. Vorsicht, unregelmäßiges Verb: Ich fahre, aber du fährst. Wir sind im Büro und arbeiten. Ich arbeite von 9 bis 17 Uhr. Das ist lang! Und wie lange arbeitest du?\n\nAh, Mittagspause! Es ist 17 Uhr. Anna, weißt du, welches Wort jetzt kommt? Mein Lieblingswort: Feierabend! Das heißt, die Arbeit ist vorbei. Wir gehen nach Hause, aber der Kühlschrank ist leer. Wir müssen einkaufen. Achtung: einkaufen ist ein trennbares Verb. Ich kaufe im Supermarkt ein.\n\nZu Hause kochen wir. Und danach haben wir Freizeit. Was machst du auf dem Sofa, Anna? Ich möchte fernsehen. Wieder ein trennbares Verb: Ich sehe fern. Lukas, ich bin so müde, ich gehe schlafen. Gute Idee! Wir sagen gute Nacht und fassen den Tag zusammen: Ich stehe auf, ich dusche, ich frühstücke, ich arbeite, ich habe Feierabend, ich kaufe ein, ich sehe fern und ich gehe schlafen.\n\nDas war dein Tagesablauf auf Deutsch mit trennbaren Verben und Uhrzeiten. Hör dir die Episode noch mal an und schreib uns: Wann stehst du auf? Danke fürs Zuhören beim Learn German Podcast. Tschüss, bis zum nächsten Mal!",
      "translationFr": "Bonjour ! Bienvenue au podcast Learn German. Je suis Lukas et je suis bien réveillé. Bonjour tout le monde, je suis Anna et je suis encore fatiguée. Oh la la, Anna, tu as besoin de café ! Mais d'abord, notre sujet du jour : la routine quotidienne. C'est important : se lever, travailler, manger, dormir. C'est la vie. Oui, et aujourd'hui nous apprenons un superpouvoir : les verbes séparables, c'est-à-dire des verbes qui se séparent.\n\nÉtape 1 : se lever. Mais attention, je ne dis pas « Je me lever », mais « Je me lève ». Le préfixe va à la fin. Je me lève à 7 heures. Lukas se lève à 6 heures. Étape 2 : prendre le petit-déjeuner. Celui-ci n'est pas séparable. Je prends le petit-déjeuner, je bois du café et je mange un petit pain à la confiture. Étape 3 : prendre une douche. Certains prennent une douche froide, d'autres chaude. Et ensuite s'habiller – c'est à nouveau séparable. Je m'habille.\n\nComment vas-tu au travail, Anna ? Je n'ai pas de voiture, je prends le bus. Verbe : conduire ou aller. Attention, verbe irrégulier : je vais, mais tu vas. Nous sommes au bureau et nous travaillons. Je travaille de 9h à 17h. C'est long ! Et toi, combien de temps travailles-tu ?\n\nAh, la pause de midi ! Il est 17 heures. Anna, sais-tu quel mot arrive maintenant ? Mon mot préféré : la fin de la journée de travail ! Cela signifie que le travail est terminé. Nous rentrons à la maison, mais le réfrigérateur est vide. Nous devons faire les courses. Attention : faire les courses est un verbe séparable. Je fais mes courses au supermarché.\n\nÀ la maison, nous cuisinons. Et après, nous avons du temps libre. Que fais-tu sur le canapé, Anna ? Je veux regarder la télévision. Encore un verbe séparable : je regarde la télévision. Lukas, je suis tellement fatiguée, je vais dormir. Bonne idée ! Nous disons bonne nuit et résumons la journée : je me lève, je prends ma douche, je prends mon petit-déjeuner, je travaille, j'ai fini le travail, je fais les courses, je regarde la télévision et je vais dormir.\n\nC'était ta journée en allemand avec des verbes séparables et des heures. Réécoute l'épisode et écris-nous : À quelle heure te lèves-tu ? Merci d'avoir écouté le podcast Learn German. Au revoir et à la prochaine !",
      "vocabulary": [
        {
          "de": "der Tagesablauf",
          "fr": "la routine quotidienne"
        },
        {
          "de": "aufstehen",
          "fr": "se lever"
        },
        {
          "de": "der Feierabend",
          "fr": "la fin de la journée de travail"
        },
        {
          "de": "einkaufen",
          "fr": "faire les courses"
        },
        {
          "de": "fernsehen",
          "fr": "regarder la télévision"
        }
      ],
      "comprehensionQuestion": {
        "prompt": "À quelle heure Lukas se lève-t-il, selon ce qu'affirme Anna dans l'épisode ?",
        "options": [
          "Il se lève à 5 heures.",
          "Il se lève à 6 heures.",
          "Il se lève à 7 heures.",
          "Il se lève à 8 heures."
        ],
        "answer": "Il se lève à 6 heures.",
        "explanation": "Anna mentionne spécifiquement l'horaire de Lukas dans le dialogue : \"Lukas steht um 6 Uhr auf.\""
      }
    },
    {
      id: 'media-a1-pod-1',
      level: 'A1',
      kind: 'podcast',
      title: 'Ein Morgen in Berlin-Mitte',
      artistOrHost: 'Anna & Lukas',
      durationLabel: '01:45',
      coverType: 'podcast',
      transcriptDe: 'Guten Morgen! Ich bin Anna und trinke gern Kaffee in der Bäckerei. Der Kaffee kostet drei Euro. Lukas nimmt einen Tee und ein frisches Brot. Danach gehen wir zur Schule.',
      translationFr: 'Bonjour ! Je suis Anna et j’aime boire du café à la boulangerie. Le café coûte trois euros. Lukas prend un thé et un pain frais. Ensuite nous allons à l’école.',
      vocabulary: [
        { de: 'die Bäckerei', fr: 'la boulangerie' },
        { de: 'kosten', fr: 'coûter' },
        { de: 'das Brot', fr: 'le pain' },
      ],
      comprehensionQuestion: {
        prompt: 'Que prend Lukas à la boulangerie ?',
        options: ['Un thé et un pain frais', 'Un café et un gâteau', 'Un jus et une pomme', 'Seulement de l’eau'],
        answer: 'Un thé et un pain frais',
        explanation: 'Le texte dit : « Lukas nimmt einen Tee und ein frisches Brot. »',
      },
    },
    {
      id: 'media-a1-conv-1',
      level: 'A1',
      kind: 'conversation',
      title: 'Am Fahrkartenschalter',
      artistOrHost: 'Dialog im Bahnhof',
      durationLabel: '01:20',
      coverType: 'conversation',
      transcriptDe: 'Guten Tag! Ich möchte ein Ticket nach Hamburg, bitte. — Gern! Möchten Sie heute fahren? — Ja, um zehn Uhr. Was kostet das Ticket? — Zwanzig Euro, bitte.',
      translationFr: 'Bonjour ! Je voudrais un billet pour Hambourg, s’il vous plaît. — Volontiers ! Voulez-vous partir aujourd’hui ? — Oui, à dix heures. Combien coûte le billet ? — Vingt euros, s’il vous plaît.',
      vocabulary: [
        { de: 'das Ticket', fr: 'le billet' },
        { de: 'der Bahnhof', fr: 'la gare' },
        { de: 'fahren', fr: 'partir / rouler' },
      ],
      comprehensionQuestion: {
        prompt: 'À quelle heure le voyageur part-il pour Hambourg ?',
        options: ['À 10h00', 'À 20h00', 'À 8h00', 'Demain matin'],
        answer: 'À 10h00',
        explanation: 'Il répond : « Ja, um zehn Uhr. »',
      },
    },
    {
      id: 'media-a1-song-1',
      level: 'A1',
      kind: 'song',
      title: 'Sonne über der Spree',
      artistOrHost: 'Berliner Klangwerk',
      durationLabel: '02:15',
      coverType: 'song',
      transcriptDe: 'Die Sonne lacht am blauen Himmel, wir fahren Fahrrad durch die Stadt. Ein kleiner Hund läuft durch den Park, der Tag ist schön, die Welt ist wach!',
      translationFr: 'Le soleil rit dans le ciel bleu, nous faisons du vélo à travers la ville. Un petit chien court dans le parc, la journée est belle, le monde est éveillé !',
      vocabulary: [
        { de: 'die Sonne', fr: 'le soleil' },
        { de: 'das Fahrrad', fr: 'le vélo' },
        { de: 'die Stadt', fr: 'la ville' },
      ],
      comprehensionQuestion: {
        prompt: 'Quel moyen de transport utilisent les chanteurs ?',
        options: ['Le vélo', 'Le train', 'Le bus', 'La voiture'],
        answer: 'Le vélo',
        explanation: '« wir fahren Fahrrad durch die Stadt » = nous faisons du vélo à travers la ville.',
      },
    },
    {
      id: 'media-a1-story-1',
      level: 'A1',
      kind: 'story',
      title: 'Der verlorene Schlüssel',
      artistOrHost: 'Erzählstunde A1',
      durationLabel: '02:05',
      coverType: 'story',
      transcriptDe: 'Max sucht seinen Schlüssel. Er schaut auf den Tisch und unter das Bett. Der Schlüssel ist nicht da! Dann schaut Max in seine Jacke. Ah, hier ist der Schlüssel!',
      translationFr: 'Max cherche sa clé. Il regarde sur la table et sous le lit. La clé n’est pas là ! Puis Max regarde dans sa veste. Ah, voici la clé !',
      vocabulary: [
        { de: 'der Schlüssel', fr: 'la clé' },
        { de: 'suchen', fr: 'chercher' },
        { de: 'die Jacke', fr: 'la veste' },
      ],
      comprehensionQuestion: {
        prompt: 'Où Max retrouve-t-il finalement sa clé ?',
        options: ['Dans sa veste', 'Sous le lit', 'Sur la table', 'Dans le jardin'],
        answer: 'Dans sa veste',
        explanation: 'Il regarde dans sa veste (« in seine Jacke ») et la trouve.',
      },
    },
    {
      id: 'media-a1-list-1',
      level: 'A1',
      kind: 'listening',
      title: 'Meine Woche in Zahlen',
      artistOrHost: 'Hörtraining A1',
      durationLabel: '01:30',
      coverType: 'podcast',
      transcriptDe: 'Am Montag arbeite ich im Büro. Am Mittwoch spiele ich Musik mit meinem Freund. Am Samstag kaufe ich Obst und Gemüse auf dem Markt.',
      translationFr: 'Le lundi je travaille au bureau. Le mercredi je joue de la musique avec mon ami. Le samedi j’achète des fruits et légumes au marché.',
      vocabulary: [
        { de: 'die Woche', fr: 'la semaine' },
        { de: 'arbeiten', fr: 'travailler' },
        { de: 'kaufen', fr: 'acheter' },
      ],
      comprehensionQuestion: {
        prompt: 'Que fait le narrateur le mercredi ?',
        options: ['Il joue de la musique avec son ami', 'Il travaille au bureau', 'Il va au marché', 'Il dort'],
        answer: 'Il joue de la musique avec son ami',
        explanation: '« Am Mittwoch spiele ich Musik mit meinem Freund. »',
      },
    },

    // A2
    {
      "id": "media-a2-real-1",
      "level": "A2",
      "kind": "podcast",
      "title": "Meine tägliche Routine und das Perfekt",
      "artistOrHost": "Easy German — Lukas & Anna (Audio MP3)",
      "durationLabel": "12:24",
      "coverType": "podcast",
      "audioUrl": "/assets/aistudio/My-Daily-Routine-in-German-_A2_-_-Learn-German-Easily-with-Podcast-_-episode-1-_-Easy-German_a63aee28.mp3",
      "transcriptDe": "Hallo Anna, du bist heute sehr gut gelaunt. Hallo und herzlich willkommen zu unserem Podcast. Ich bin Lukas. Hallo Lukas, hallo an alle. Ich bin Anna. Ja, ich bin gut gelaunt. Ich mag Routinen.\n\nPerfekt, denn das ist unser Thema heute: der Tagesablauf, die tägliche Routine. Diese Lektion ist für die Niveaus A1 und A2. Wir fangen mit den Grundlagen von A1 an und lernen dann neue, genaue Verben sowie die Vergangenheit für das Niveau A2.\n\nFangen wir mit dem Morgen an. Um 7 Uhr morgens wache ich auf. Nach dem Aufwachen kommt das Frühstück. Ich esse Brot mit Marmelade und trinke einen Kaffee. Was isst du zum Frühstück, Anna? Ich esse Müsli und trinke einen Tee.\n\nNach dem Frühstück arbeite ich am Vormittag. Ich bin Lehrer, also arbeite ich. Und ich bin Studentin, also lerne ich. Um 13 Uhr essen wir zu Mittag. Ich esse einen Salat oder ein Sandwich.\n\nAm Abend komme ich nach Hause und koche das Abendessen. Ich esse um 19 Uhr zu Abend. Danach lese ich ein Buch oder sehe einen Film. Am Ende des Tages gehe ich um 23 Uhr schlafen.\n\nDas war die A1-Basis mit einfachen Verben wie aufwachen, frühstücken, arbeiten, kochen, lesen und schlafen gehen. Jetzt gehen wir zum Niveau A2 über und lernen neue, genauere Verben.\n\nZuerst lernen wir trennbare Verben. Das Präfix geht ans Ende des Satzes. Zum Beispiel aufstehen: Ich stehe um 7 Uhr auf. Oder fernsehen: Ich sehe am Abend fern.\n\nDie zweite Gruppe sind reflexive Verben, die man für sich selbst macht. Man braucht ein Reflexivpronomen wie mich, dich oder sich. Zum Beispiel sich waschen: Ich wasche mich. Oder sich anziehen: Ich ziehe mich an.\n\nJetzt beschreiben wir unsere Morgenroutine noch einmal mit den A2-Verben. Am Morgen wache ich um 7 Uhr auf, stehe sofort auf und gehe ins Badezimmer. Dort wasche ich mich, ziehe mich an und frühstücke.\n\nAber jetzt sprechen wir über einen speziellen Tag: gestern. Dafür brauchen wir das Perfekt mit haben oder sein und dem Partizip II. Anna, was hast du gestern gemacht? Gestern war ein langer Tag. Ich bin um 9 Uhr aufgestanden, habe lange gefrühstückt, für die Universität gelernt und am Abend bin ich mit meinen Freunden ins Kino gegangen.\n\nMein Tag gestern war sehr normal. Ich bin um 7 Uhr aufgestanden, habe den ganzen Tag gearbeitet, ein gesundes Abendessen gekocht und ein Buch gelesen. Ich bin um 23 Uhr schlafen gegangen.\n\nDas war eine sehr nützliche Lektion über Routinen im Präsens und im Perfekt. Ihre letzte Mission für heute ist eine Schreibübung: Schreiben Sie zwei Sätze in die Kommentare. Satz Nummer 1: Eine Sache, die Sie jeden Tag im Präsens machen. Satz Nummer 2: Eine Sache, die Sie gestern im Perfekt gemacht haben. Vielen Dank fürs Zuhören und bis zum nächsten Mal!",
      "translationFr": "Bonjour Anna, tu es de très bonne humeur aujourd'hui. Bonjour et bienvenue dans notre podcast. Je suis Lukas. Bonjour Lukas, bonjour à tous. Je suis Anna. Oui, j'ai bonne humeur. J'aime les routines.\n\nParfait, car c'est notre sujet aujourd'hui : le déroulement de la journée, la routine quotidienne. Cette leçon est pour les niveaux A1 et A2. Nous commençons par les bases de l'A1, puis nous apprenons de nouveaux verbes plus précis ainsi que le passé pour le niveau A2.\n\nCommençons par le matin. À 7 heures du matin, je me réveille. Après le réveil, c'est le petit-déjeuner. Je mange du pain avec de la confiture et je bois un café. Que manges-tu au petit-déjeuner, Anna ? Je mange des muesli et je bois un thé.\n\nAprès le petit-déjeuner, je travaille dans la matinée. Je suis professeur, donc je travaille. Et moi, je suis étudiante, donc j'étudie. À 13 heures, nous déjeunons. Je mange une salade ou un sandwich.\n\nLe soir, je rentre à la maison et je cuisine le dîner. Je dîne à 19 heures. Ensuite, je lis un livre ou je regarde un film. À la fin de la journée, je vais me coucher à 23 heures.\n\nC'était la base A1 avec des verbes simples comme se réveiller, prendre le petit-déjeuner, travailler, cuisiner, lire et aller se coucher. Passons maintenant au niveau A2 et apprenons de nouveaux verbes plus précis.\n\nTout d'abord, les verbes séparables. Le préfixe va à la fin de la phrase. Par exemple, se lever : je me lève à 7 heures. Ou regarder la télévision : je regarde la télévision le soir.\n\nLe deuxième groupe est constitué des verbes pronominaux, des actions que l'on fait pour soi-même. On a besoin d'un pronom réfléchi comme me, te, se. Par exemple, se laver : je me lave. Ou s'habiller : je m'habille.\n\nDécrivons maintenant notre routine matinale à nouveau avec les verbes A2. Le matin, je me réveille à 7 heures, je me lève immédiatement et je vais dans la salle de bain. Là, je me lave, je m'habille et je prends mon petit-déjeuner.\n\nMais parlons maintenant d'un jour particulier : hier. Pour cela, nous avons besoin du parfait avec haben ou sein et du participe II. Anna, qu'as-tu fait hier ? Hier a été une longue journée. Je me suis levée à 9 heures, j'ai pris un long petit-déjeuner, j'ai étudié pour l'université et le soir, je suis allée au cinéma avec mes amis.\n\nMa journée d'hier a été très normale. Je me suis levé à 7 heures, j'ai travaillé toute la journée, j'ai cuisiné un dîner sain et j'ai lu un livre. Je suis allée me coucher à 23 heures.\n\nC'était une leçon très utile sur les routines au présent et au parfait. Votre dernière mission pour aujourd'hui est un exercice d'écriture : écrivez deux phrases dans les commentaires. Phrase numéro 1 : Une chose que vous faites chaque jour au présent. Phrase numéro 2 : Une chose que vous avez faite hier au parfait. Merci beaucoup de votre écoute et à la prochaine fois !",
      "vocabulary": [
        {
          "de": "die Routine",
          "fr": "la routine"
        },
        {
          "de": "aufstehen",
          "fr": "se lever"
        },
        {
          "de": "fernsehen",
          "fr": "regarder la télévision"
        },
        {
          "de": "sich waschen",
          "fr": "se laver"
        },
        {
          "de": "das Abendessen",
          "fr": "le dîner"
        }
      ],
      "comprehensionQuestion": {
        "prompt": "Qu'a fait Anna hier soir selon la discussion ?",
        "options": [
          "Elle a cuisiné à la maison",
          "Elle est allée au cinéma avec des amis",
          "Elle a regardé la télévision toute la soirée",
          "Elle a étudié pour l'université"
        ],
        "answer": "Elle est allée au cinéma avec des amis",
        "explanation": "Anna l'explique clairement en disant : 'ich bin mit meinen Freunden ins Kino gegangen'."
      }
    },
    {
      id: 'media-a2-pod-1',
      level: 'A2',
      kind: 'podcast',
      title: 'Wochenendausflug in die Alpen',
      artistOrHost: 'Reisefunk',
      durationLabel: '02:30',
      coverType: 'podcast',
      transcriptDe: 'Letztes Wochenende sind wir mit dem Zug nach Garmisch gefahren. Leider hatte der Zug zwanzig Minuten Verspätung. Trotzdem sind wir am Nachmittag auf den Berg gewandert und haben im Hotel übernachtet.',
      translationFr: 'Le week-end dernier, nous sommes allés à Garmisch en train. Malheureusement, le train avait vingt minutes de retard. Malgré tout, nous avons randonné sur la montagne l’après-midi et passé la nuit à l’hôtel.',
      vocabulary: [
        { de: 'die Verspätung', fr: 'le retard' },
        { de: 'wandern', fr: 'randonner' },
        { de: 'übernachten', fr: 'passer la nuit' },
      ],
      comprehensionQuestion: {
        prompt: 'Quel problème ont-ils rencontré pendant le trajet ?',
        options: ['Le train avait 20 minutes de retard', 'L’hôtel était complet', 'Il pleuvait fort', 'Ils ont perdu leurs bagages'],
        answer: 'Le train avait 20 minutes de retard',
        explanation: '« Leider hatte der Zug zwanzig Minuten Verspätung. »',
      },
    },
    {
      id: 'media-a2-conv-1',
      level: 'A2',
      kind: 'conversation',
      title: 'Termin beim Zahnarzt',
      artistOrHost: 'Alltagspraxis',
      durationLabel: '01:55',
      coverType: 'conversation',
      transcriptDe: 'Praxis Dr. Weber, guten Tag! — Guten Tag, ich habe starke Zahnschmerzen und brauche dringend einen Termin. — Können Sie heute um fünfzehn Uhr kommen? — Ja, danke sehr!',
      translationFr: 'Cabinet du Dr Weber, bonjour ! — Bonjour, j’ai très mal aux dents et j’ai besoin d’un rendez-vous d’urgence. — Pouvez-vous venir aujourd’hui à quinze heures ? — Oui, merci beaucoup !',
      vocabulary: [
        { de: 'der Termin', fr: 'le rendez-vous' },
        { de: 'der Schmerz', fr: 'la douleur' },
        { de: 'dringend', fr: 'urgent' },
      ],
      comprehensionQuestion: {
        prompt: 'À quelle heure le patient peut-il venir ?',
        options: ['Aujourd’hui à 15h00', 'Demain à 10h00', 'Aujourd’hui à 18h00', 'Lundi matin'],
        answer: 'Aujourd’hui à 15h00',
        explanation: 'La secrétaire propose : « heute um fünfzehn Uhr ».',
      },
    },
    {
      id: 'media-a2-song-1',
      level: 'A2',
      kind: 'song',
      title: 'Koffer packen, weitergehen',
      artistOrHost: 'Jonas & die Nordlichter',
      durationLabel: '02:45',
      coverType: 'song',
      transcriptDe: 'Ich packe meinen Koffer ein, der Zug fährt gleich vom Bahnsteig vier. Ein neues Abenteuer ruft, ich schaue nach vorn und nicht zurück.',
      translationFr: 'Je fais ma valise, le train part tout de suite du quai quatre. Une nouvelle aventure m’appelle, je regarde devant et non en arrière.',
      vocabulary: [
        { de: 'der Koffer', fr: 'la valise' },
        { de: 'der Bahnsteig', fr: 'le quai' },
        { de: 'abfahren', fr: 'partir' },
      ],
      comprehensionQuestion: {
        prompt: 'De quel quai le train part-il ?',
        options: ['Quai 4', 'Quai 2', 'Quai 7', 'Quai 1'],
        answer: 'Quai 4',
        explanation: '« vom Bahnsteig vier » = du quai quatre.',
      },
    },
    {
      id: 'media-a2-story-1',
      level: 'A2',
      kind: 'story',
      title: 'Das Geburtstagsgeschenk',
      artistOrHost: 'Kleine Geschichten A2',
      durationLabel: '02:15',
      coverType: 'story',
      transcriptDe: 'Am Samstag hat meine Nachbarin Geburtstag gefeiert. Ich habe ihr ein interessantes Kochbuch geschenkt, weil sie sehr gern kocht. Die Gäste haben zusammen gegessen und lange gelacht.',
      translationFr: 'Samedi, ma voisine a fêté son anniversaire. Je lui ai offert un livre de cuisine intéressant parce qu’elle aime beaucoup cuisiner. Les invités ont mangé ensemble et ri longtemps.',
      vocabulary: [
        { de: 'der Nachbar / die Nachbarin', fr: 'le voisin / la voisine' },
        { de: 'feiern', fr: 'fêter' },
        { de: 'kochen', fr: 'cuisiner' },
      ],
      comprehensionQuestion: {
        prompt: 'Pourquoi la narratrice offre-t-elle un livre de cuisine ?',
        options: ['Parce que sa voisine aime cuisiner', 'Parce qu’elle travaille dans un hôtel', 'Parce que le livre était en solde', 'Parce qu’elle aime lire le soir'],
        answer: 'Parce que sa voisine aime cuisiner',
        explanation: '« weil sie sehr gern kocht ».',
      },
    },
    {
      id: 'media-a2-list-1',
      level: 'A2',
      kind: 'listening',
      title: 'Neuer Job im Büro',
      artistOrHost: 'Hörtraining A2',
      durationLabel: '02:00',
      coverType: 'podcast',
      transcriptDe: 'Seit einem Monat arbeite ich in einer neuen Firma. Meine Kollegen sind sehr freundlich und erklären mir alles geduldig. Um zwölf Uhr machen wir gemeinsam Pause.',
      translationFr: 'Depuis un mois, je travaille dans une nouvelle entreprise. Mes collègues sont très aimables et m’expliquent tout patiemment. À midi, nous faisons une pause ensemble.',
      vocabulary: [
        { de: 'die Firma', fr: 'l’entreprise' },
        { de: 'der Kollege', fr: 'le collègue' },
        { de: 'erklären', fr: 'expliquer' },
      ],
      comprehensionQuestion: {
        prompt: 'Depuis combien de temps travaille-t-il dans cette entreprise ?',
        options: ['Depuis un mois', 'Depuis un an', 'Depuis une semaine', 'Depuis deux jours'],
        answer: 'Depuis un mois',
        explanation: '« Seit einem Monat arbeite ich in einer neuen Firma. »',
      },
    },

    // B1
    {
      "id": "media-b1-real-1",
      "level": "B1",
      "kind": "podcast",
      "title": "Tagesablauf ohne Stress (Konjunktiv II)",
      "artistOrHost": "Easy German — Lukas & Anna (Audio MP3)",
      "durationLabel": "12:13",
      "coverType": "podcast",
      "audioUrl": "/assets/aistudio/Talking-about-my-Daily-Routine-_B1_-_-Learn-German-with-Podcast-_-episode-1-_-Easy-German_5c506e43.mp3",
      "transcriptDe": "Hallo Anna. Dieser Seufzer klang sehr tief. Ein anstrengender Tag? Hallo und herzlich willkommen zu unserem Podcast. Ich bin Lukas.\n\nHallo Lukas. Hallo an alle. Ich bin Anna. Ja, der Tag war anstrengend, aber das ist nicht das Problem. Jeder Tag ist anstrengend und ich verstehe nicht, warum. Ich habe eine Routine, aber ich fühle mich immer gestresst.\n\nAh, das ist ein sehr interessantes Thema. Die Routine, die uns helfen soll, uns aber manchmal stresst. Das ist unser Thema heute, der Tagesablauf auf dem Niveau B1. Wir werden nicht nur beschreiben, was wir tun, wir werden analysieren, warum wir es tun und wie wir es besser machen können. Es wird eine Lektion voller nützlicher Vokabeln und komplexer Sätze.\n\nPerfekt. Ich brauche deine Hilfe, Lukas. Ich brauche eine bessere Routine.\n\nSehr gerne. Fangen wir am Anfang an, mit deiner Morgenroutine. Beschreibe mir, was du heute Morgen gemacht hast. Erzähl es uns im Perfekt.\n\nOkay, also, heute Morgen ist mein Wecker um 7 Uhr losgegangen. Ich habe die Augen aufgemacht und das erste, was ich getan habe, ich habe nach meinem Handy gegriffen.\n\nDer erste Fehler, aber erzähl weiter.\n\nIch habe E-Mails gelesen, ich habe durch Instagram gescrollt und plötzlich war es schon 8:30 Uhr. Ich hatte nur 30 Minuten Zeit, also bin ich schnell aus dem Bett gesprungen. Ich habe schnell geduscht, ich habe mich schnell angezogen. Ich hatte keine Zeit für ein richtiges Frühstück, ich habe nur schnell einen Kaffee getrunken, während ich meine Tasche gepackt habe. Ich bin aus dem Haus gerannt, weil ich Angst hatte, dass ich den Bus verpasse.\n\nDanke für die ehrliche Beschreibung. Also, wenn ich das zusammenfasse, dein Morgen beginnt mit dem Handy, was sofort Stress erzeugt. Danach ist alles sehr hektisch. Du hast keine Zeit für dich, keine Zeit für ein ruhiges Frühstück.\n\nJa, genauso ist es. Und wie ist dein Morgen? Ich stelle mir vor, er ist ganz anders.\n\nEr ist anders, ja. Ich versuche meinen Morgen absichtlich zu gestalten, damit der Tag gut wird. Mein Wecker klingelt auch um 7 Uhr, aber ich stehe sofort auf. Die erste Regel, das Handy bleibt für eine Stunde aus. Ich trinke ein großes Glas Wasser, danach meditiere ich für 10 Minuten oder ich schreibe in mein Tagebuch.\n\nDu meditierst jeden Morgen?\n\nFast jeden Morgen. Das hilft mir, ruhig und konzentriert zu sein. Danach mache ich mir in Ruhe ein gesundes Frühstück. Ich nehme mir Zeit dafür. Ich mache das alles, weil ich den Tag positiv und ohne Hektik beginnen möchte.\n\nWeil ich den Tag positiv beginnen möchte, das ist ein guter Grund. Mein Grund, auf das Handy zu schauen, ist Gewohnheit. Und das ist ein perfektes Beispiel für unsere erste Grammatiklektion heute: Nebensätze mit weil. Weil erklärt einen Grund, und das konjugierte Verb geht an das Ende des Satzes.\n\nNach dem Morgen kommt der Arbeitstag. Wie sieht ein typischer Arbeitstag bei dir aus, Anna?\n\nMein Arbeitstag ist chaotisch. Ich bin Grafikerin und ich habe viele verschiedene Projekte. Ich versuche alles gleichzeitig zu machen. Man nennt das Multitasking. Ich schreibe eine E-Mail, während mein Telefon klingelt. Ich designe ein Logo, obwohl ich eigentlich einen Text lesen sollte. Am Ende des Tages bin ich erschöpft und habe das Gefühl, nichts richtig fertig gemacht zu haben.\n\nIch verstehe, das ist ein sehr modernes Problem, die Illusion von Produktivität. Ich versuche das anders zu machen. Ich arbeite in konzentrierten Blöcken, man nennt das Deep Work. Ich stelle einen Wecker für 45 Minuten, in denen ich alle Benachrichtigungen ausschalte, damit ich mich besser konzentrieren kann.\n\nDamit ich mich besser konzentrieren kann. Damit bedeutet so that, richtig? Und damit, während und obwohl sind auch Konjunktionen, die einen Nebensatz einleiten. Das Verb geht also auch hier ans Ende.\n\nNach der Arbeit kommt der Feierabend. Nach der Arbeit bin ich total ohne Energie. Gestern Abend habe ich zum Beispiel eine Pizza bestellt und vier Stunden lang eine Serie geschaut.\n\nUnd hast du dich danach entspannt und erholt gefühlt? Nein, eigentlich nicht. Als ich ins Bett gegangen bin, war mein Kopf voll und ich war immer noch müde. Es war eher Ablenkung, nicht Entspannung.\n\nDas ist ein wichtiger Unterschied. Ich habe ein Abendritual, mein Abschaltritual. Ich plane kurz den nächsten Tag, damit ich nicht mehr darüber nachdenken muss. Und dann keine Bildschirme mehr. Kein Handy, kein Fernseher, kein Computer. Ich lese ein echtes Buch aus Papier oder höre ruhige Musik.\n\nKeine Bildschirme eine ganze Stunde vor dem Schlafen, das ist schwer. An deiner Stelle würde ich es mal versuchen. Du könntest das Handy einfach in einem anderen Raum lassen.\n\nDu könntest, du solltest. Das ist der Konjunktiv II für Ratschläge. Lassen Sie uns jetzt einen konkreten, einfachen Plan für dich machen. Nur für morgen.\n\nOkay, ein Plan für morgen. Ich bin bereit. Morgen früh, wenn der Wecker klingelt, werde ich nicht auf mein Handy schauen. Stattdessen werde ich aufstehen und ein Glas Wasser trinken.\n\nDas ist ein perfekter erster Schritt. Und am Abend?\n\nAm Abend werde ich keine Serie mit sechs Episoden schauen. Ich werde nur eine Episode schauen und danach mein Handy ausschalten. Ich sollte dann noch 15 Minuten ein Buch lesen.\n\nDas ist ein fantastischer Plan. Er ist realistisch und einfach. Kleine Änderungen machen einen großen Unterschied.",
      "translationFr": "Bonjour Anna. Ce soupir a semblé très profond. Une journée fatigante ? Bonjour et bienvenue dans notre podcast. Je suis Lukas.\n\nBonjour Lukas. Bonjour à tous. Je suis Anna. Oui, la journée a été fatigante, mais ce n'est pas le problème. Chaque journée est fatigante et je ne comprends pas pourquoi. J'ai une routine, mais je me sens toujours stressée.\n\nAh, c'est un sujet très intéressant. La routine qui est censée nous aider, mais qui nous stresse parfois. C'est notre sujet aujourd'hui, le quotidien, mais pour le niveau B1. Nous n'allons pas seulement décrire ce que nous faisons, nous allons analyser pourquoi nous le faisons et comment nous pouvons l'améliorer.\n\nParfait. J'ai besoin de ton aide, Lukas. J'ai besoin d'une meilleure routine.\n\nAvec grand plaisir. Commençons par le début, avec ta routine matinale. Décris-moi ce que tu as fait ce matin. Raconte-le-nous au passé composé.\n\nEh bien, ce matin, mon réveil a sonné à 7 heures. J'ai ouvert les yeux et la première chose que j'ai faite, c'est d'attraper mon téléphone.\n\nLa première erreur, mais continue.\n\nJ'ai lu mes e-mails, j'ai fait défiler Instagram et soudain, il était déjà 8h30. Je n'avais que 30 minutes, alors j'ai sauté rapidement du lit. J'ai pris une douche rapide, je me suis habillée rapidement. Je n'ai pas eu le temps de prendre un vrai petit-déjeuner, j'ai juste bu un café rapidement tout en préparant mon sac. Je suis sortie en courant parce que j'avais peur de rater mon bus.\n\nMerci pour cette description honnête. Donc, si je résume, ta journée commence par le téléphone, ce qui engendre immédiatement du stress. Ensuite, tout est très frénétique. Tu n'as pas de temps pour toi, pas le temps pour un petit-déjeuner calme.\n\nOui, c'est exactement ça. Et comment se passe ton matin ? J'imagine qu'il est tout à fait différent.\n\nIl est différent, oui. J'essaie d'organiser mon matin intentionnellement pour que la journée se passe bien. Mon réveil sonne aussi à 7 heures, mais je me lève immédiatement. La première règle : le téléphone reste éteint pendant une heure. Je bois un grand grand verre d'eau, puis je médite pendant 10 minutes ou j'écris dans mon journal intime.\n\nTu médites tous les matins ? Presque tous les matins. Cela m'aide à être calme et concentré. Ensuite, je me prépare tranquillement un petit-déjeuner sain. Je prends le temps de le faire. Je fais tout cela parce que je veux commencer la journée de manière positive et sans précipitation.\n\nParce que je veux commencer la journée de manière positive, c'est une bonne raison. Mon motif pour regarder le téléphone est l'habitude. C'est un exemple parfait pour notre première leçon de grammaire aujourd'hui : les subordonnées avec weil (parce que). Quand on utilise weil, le verbe conjugué se place à la fin de la phrase.\n\nAprès le matin vient la journée de travail. À quoi ressemble une journée de travail typique pour toi, Anna ?\n\nMa journée de travail est chaotique. Je suis graphiste et j'ai beaucoup de projets différents. J'essaie de tout faire en même temps, ce qu'on appelle le multitasking. J'écris un e-mail pendant que mon téléphone sonne. Je conçois un logo alors que je devrais en réalité lire un texte. À la fin de la journée, je suis épuisée et j'ai l'impression de n'avoir rien fait correctement.\n\nJe comprends, c'est un problème très moderne, l'illusion de la productivité. J'essaie de faire les choses différemment. Je travaille par blocs de concentration, ce qu'on appelle le deep work. Je mets un réveil de 45 minutes pendant lesquelles je désactive toutes les notifications, afin de pouvoir mieux me concentrer.\n\nAfin de pouvoir mieux me concentrer. Damit signifie so that (afin que), c'est bien ça ? Damit, während (pendant que) et obwohl (bien que) sont également des conjonctions qui introduisent une subordonnée. Le verbe va donc aussi ici à la fin.\n\nVient ensuite la fin de journée. Après le travail, je n'ai plus du tout d'énergie. Hier soir, par exemple, j'ai commandé une pizza et j'ai regardé une série pendant quatre heures.\n\nEt tu t'es sentie détendue et reposée après cela ? Non, pas vraiment. Quand je suis allée au lit, ma tête était pleine et j'étais toujours fatiguée. C'était plutôt de la distraction, pas de la relaxation.\n\nC'est une différence importante. J'ai un rituel du soir, mon rituel de déconnexion. Je planifie brièvement le lendemain afin de ne plus avoir à y penser. Et ensuite, plus d'écrans. Pas de téléphone, pas de télévision, pas d'ordinateur. Je lis un vrai livre en papier ou j'écoute de la musique calme.\n\nPlus d'écrans une heure entière avant de dormir, c'est difficile. À ta place, j'essaye de le faire. Tu pourrais simplement laisser le téléphone dans une autre pièce.\n\nTu pourrais, tu devrais. C'est le subjonctif II pour les conseils. Faisons maintenant un plan concret et simple pour toi, juste pour demain.\n\nD'accord, un plan pour demain. Je suis prête. Demain matin, quand le réveil sonnera, je ne regarderai pas mon téléphone. À la place, je me lèverai et je boirai un verre d'eau.\n\nC'est un premier pas parfait. Et le soir ?\n\nDemain soir, je ne regarderai pas une série de six épisodes. Je regarderai un seul épisode et ensuite j'éteindrai mon téléphone. Je devrais alors lire un livre pendant encore 15 minutes.\n\nC'est un plan fantastique. Il est réaliste et simple. Les petits changements font une grande différence.",
      "vocabulary": [
        {
          "de": "der Tagesablauf",
          "fr": "le déroulement de la journée"
        },
        {
          "de": "die Routine",
          "fr": "la routine"
        },
        {
          "de": "erschöpft",
          "fr": "épuisé"
        },
        {
          "de": "das Abschaltritual",
          "fr": "le rituel de déconnexion"
        },
        {
          "de": "sich konzentrieren",
          "fr": "se concentrer"
        }
      ],
      "comprehensionQuestion": {
        "prompt": "Quelles sont les premières actions qu'Anna prévoit de faire le matin d'après son nouveau plan ?",
        "options": [
          "Elle va regarder ses e-mails sur son téléphone.",
          "Elle ne regardera pas son téléphone, se lèvera et boira un verre d'eau.",
          "Elle préparera un café rapidement.",
          "Elle méditera pendant 10 minutes."
        ],
        "answer": "Elle ne regardera pas son téléphone, se lèvera et boira un verre d'eau.",
        "explanation": "Anna décrit son nouveau plan en disant : \"Ich werde nicht auf mein Handy schauen. Stattdessen werde ich aufstehen und ein Glas Wasser trinken.\""
      }
    },
    {
      id: 'media-b1-pod-1',
      level: 'B1',
      kind: 'podcast',
      title: 'Nachhaltig leben in der Großstadt',
      artistOrHost: 'Klima & Alltag',
      durationLabel: '03:10',
      coverType: 'podcast',
      transcriptDe: 'Immer mehr Menschen versuchen, Müll zu vermeiden und Energie zu sparen. Statt mit dem Auto im Stau zu stehen, fahren viele mit dem Fahrrad zur Arbeit. Nachhaltigkeit beginnt oft mit kleinen Gewohnheiten.',
      translationFr: 'De plus en plus de gens essaient d’éviter les déchets et d’économiser l’énergie. Au lieu de rester coincés en voiture dans les embouteillages, beaucoup vont au travail à vélo. La durabilité commence souvent par de petites habitudes.',
      vocabulary: [
        { de: 'die Nachhaltigkeit', fr: 'la durabilité' },
        { de: 'vermeiden', fr: 'éviter' },
        { de: 'der Stau', fr: 'l’embouteillage' },
      ],
      comprehensionQuestion: {
        prompt: 'Que font de nombreux citadins au lieu d’utiliser la voiture ?',
        options: ['Ils vont au travail à vélo', 'Ils déménagent à la campagne', 'Ils travaillent la nuit', 'Ils achètent une moto'],
        answer: 'Ils vont au travail à vélo',
        explanation: '« fahren viele mit dem Fahrrad zur Arbeit ».',
      },
    },
    {
      id: 'media-b1-conv-1',
      level: 'B1',
      kind: 'conversation',
      title: 'Das Vorstellungsgespräch',
      artistOrHost: 'Karriere-Studio',
      durationLabel: '02:40',
      coverType: 'conversation',
      transcriptDe: 'Warum möchten Sie sich bei uns bewerben? — Ich habe bereits ein Praktikum in der Technikbranche absolviert und möchte meine Fähigkeiten in einem innovativen Team weiterentwickeln.',
      translationFr: 'Pourquoi souhaitez-vous postuler chez nous ? — J’ai déjà effectué un stage dans le secteur technologique et je souhaite développer mes compétences au sein d’une équipe innovante.',
      vocabulary: [
        { de: 'sich bewerben', fr: 'postuler' },
        { de: 'die Fähigkeit', fr: 'la compétence' },
        { de: 'das Praktikum', fr: 'le stage' },
      ],
      comprehensionQuestion: {
        prompt: 'Quelle expérience le candidat met-il en avant ?',
        options: ['Un stage dans la technologie', 'Cinq ans de direction', 'Des études de médecine', 'Un projet artistique'],
        answer: 'Un stage dans la technologie',
        explanation: 'Il mentionne « ein Praktikum in der Technikbranche ».',
      },
    },
    {
      id: 'media-b1-song-1',
      level: 'B1',
      kind: 'song',
      title: 'Zwischen Erinnerung und Zukunft',
      artistOrHost: 'Elbe Akustik',
      durationLabel: '03:05',
      coverType: 'song',
      transcriptDe: 'Manchmal blicken wir zurück auf alte Fotos und Gespräche. Doch jede Entscheidung öffnet eine neue Tür, wenn wir Vertrauen in unseren Weg haben.',
      translationFr: 'Parfois nous regardons en arrière vers d’anciennes photos et conversations. Mais chaque décision ouvre une nouvelle porte lorsque nous avons confiance en notre chemin.',
      vocabulary: [
        { de: 'die Erinnerung', fr: 'le souvenir' },
        { de: 'die Entscheidung', fr: 'la décision' },
        { de: 'das Vertrauen', fr: 'la confiance' },
      ],
      comprehensionQuestion: {
        prompt: 'Quel message porte le refrain de la chanson ?',
        options: ['Chaque décision ouvre une nouvelle voie grâce à la confiance', 'Il faut rester dans le passé', 'La technologie remplace les amis', 'Les photos sont inutiles'],
        answer: 'Chaque décision ouvre une nouvelle voie grâce à la confiance',
        explanation: '« jede Entscheidung öffnet eine neue Tür, wenn wir Vertrauen… haben ».',
      },
    },
    {
      id: 'media-b1-story-1',
      level: 'B1',
      kind: 'story',
      title: 'Der Kompromiss im Haus',
      artistOrHost: 'Erzählungen B1',
      durationLabel: '02:50',
      coverType: 'story',
      transcriptDe: 'In unserer Nachbarschaft gab es einen Streit über laute Musik am Abend. Nach einem ruhigen Gespräch haben wir einen fairen Kompromiss gefunden: Ab zweiundzwanzig Uhr bleibt es still.',
      translationFr: 'Dans notre voisinage, il y a eu une dispute au sujet de la musique forte le soir. Après une discussion calme, nous avons trouvé un compromis équitable : à partir de 22 heures, tout reste silencieux.',
      vocabulary: [
        { de: 'der Streit', fr: 'la dispute' },
        { de: 'der Kompromiss', fr: 'le compromis' },
        { de: 'die Nachbarschaft', fr: 'le voisinage' },
      ],
      comprehensionQuestion: {
        prompt: 'À partir de quelle heure le silence est-il convenu ?',
        options: ['22h00', '20h00', 'Minuit', '21h30'],
        answer: '22h00',
        explanation: '« Ab zweiundzwanzig Uhr bleibt es still. »',
      },
    },
    {
      id: 'media-b1-list-1',
      level: 'B1',
      kind: 'listening',
      title: 'Kulturfestival im Herbst',
      artistOrHost: 'Hörtraining B1',
      durationLabel: '02:20',
      coverType: 'podcast',
      transcriptDe: 'Dieses Jahr nehmen über dreißig Künstler am Stadtfest teil. Neben klassischen Konzerten werden auch moderne Gemälde und Theaterstücke auf der offenen Bühne präsentiert.',
      translationFr: 'Cette année, plus de trente artistes participent au festival de la ville. En plus des concerts classiques, des tableaux modernes et des pièces de théâtre sont aussi présentés sur la scène ouverte.',
      vocabulary: [
        { de: 'teilnehmen', fr: 'participer' },
        { de: 'das Gemälde', fr: 'le tableau' },
        { de: 'die Bühne', fr: 'la scène' },
      ],
      comprehensionQuestion: {
        prompt: 'Combien d’artistes participent au festival ?',
        options: ['Plus de trente', 'Exactement dix', 'Moins de vingt', 'Cinq'],
        answer: 'Plus de trente',
        explanation: '« über dreißig Künstler » = plus de trente artistes.',
      },
    },

    // B2
    {
      id: 'media-b2-pod-1',
      level: 'B2',
      kind: 'podcast',
      title: 'Künstliche Intelligenz auf dem Arbeitsmarkt',
      artistOrHost: 'Fokus Wirtschaft B2',
      durationLabel: '03:45',
      coverType: 'podcast',
      transcriptDe: 'Die Digitalisierung verändert zahlreiche Berufe grundlegend. Während Routineaufgaben automatisiert werden, steigt die Nachfrage nach kreativer Analyse und kritischem Denken. Entscheidend ist, dass Unternehmen frühzeitig in Weiterbildung investieren.',
      translationFr: 'La numérisation transforme profondément de nombreux métiers. Tandis que les tâches routinières sont automatisées, la demande d’analyse créative et de pensée critique augmente. L’essentiel est que les entreprises investissent tôt dans la formation continue.',
      vocabulary: [
        { de: 'die Automatisierung', fr: 'l’automatisation' },
        { de: 'investieren', fr: 'investir' },
        { de: 'entscheidend', fr: 'décisif' },
      ],
      comprehensionQuestion: {
        prompt: 'Selon le podcast, qu’est-ce qui devient crucial pour les entreprises ?',
        options: ['Investir tôt dans la formation continue', 'Supprimer toutes les analyses', 'Réduire la productivité', 'Interdire les algorithmes'],
        answer: 'Investir tôt dans la formation continue',
        explanation: '« Entscheidend ist, dass Unternehmen frühzeitig in Weiterbildung investieren. »',
      },
    },
    {
      id: 'media-b2-conv-1',
      level: 'B2',
      kind: 'conversation',
      title: 'Podiumsdiskussion über Datenschutz',
      artistOrHost: 'Debatte Aktuell',
      durationLabel: '03:15',
      coverType: 'conversation',
      transcriptDe: 'Ich vertrete den Standpunkt, dass strenge Datenschutzvorschriften Innovation nicht verhindern, sondern Vertrauen schaffen. — Dem möchte ich teilweise widersprechen: Zu komplexe Regeln können kleine Start-ups durchaus belasten.',
      translationFr: 'Je défends le point de vue selon lequel des règles strictes de protection des données n’empêchent pas l’innovation, mais créent la confiance. — Je voudrais nuancer cela : des règles trop complexes peuvent peser sur les petites start-up.',
      vocabulary: [
        { de: 'der Standpunkt', fr: 'le point de vue' },
        { de: 'widersprechen', fr: 'contredire' },
        { de: 'der Datenschutz', fr: 'la protection des données' },
      ],
      comprehensionQuestion: {
        prompt: 'Quel risque souligne le second intervenant ?',
        options: ['Des règles trop complexes peuvent peser sur les petites start-up', 'La protection des données est inutile', 'Les citoyens refusent la technologie', 'La loi supprime les droits d’auteur'],
        answer: 'Des règles trop complexes peuvent peser sur les petites start-up',
        explanation: '« Zu komplexe Regeln können kleine Start-ups durchaus belasten. »',
      },
    },
    {
      id: 'media-b2-song-1',
      level: 'B2',
      kind: 'song',
      title: 'Lichter der Großstadt',
      artistOrHost: 'Rheinwerk Ensemble',
      durationLabel: '03:20',
      coverType: 'song',
      transcriptDe: 'In den Straßen spiegelt sich der Wandel einer ganzen Generation. Zwischen alten Fassaden und gläsernen Türmen suchen wir nach Gerechtigkeit und gemeinsamem Halt.',
      translationFr: 'Dans les rues se reflète la mutation de toute une génération. Entre vieilles façades et tours de verre, nous cherchons la justice et un repère commun.',
      vocabulary: [
        { de: 'der Wandel', fr: 'la mutation / le changement' },
        { de: 'die Gerechtigkeit', fr: 'la justice' },
        { de: 'die Generation', fr: 'la génération' },
      ],
      comprehensionQuestion: {
        prompt: 'Que cherchent les protagonistes entre les anciennes façades et les tours de verre ?',
        options: ['La justice et un repère commun', 'Un emploi dans une banque', 'Le silence de la forêt', 'Une billetterie de train'],
        answer: 'La justice et un repère commun',
        explanation: '« suchen wir nach Gerechtigkeit und gemeinsamem Halt ».',
      },
    },
    {
      id: 'media-b2-story-1',
      level: 'B2',
      kind: 'story',
      title: 'Die unerwartete Bilanz',
      artistOrHost: 'Wirtschaftsgeschichten',
      durationLabel: '02:55',
      coverType: 'story',
      transcriptDe: 'Obwohl die Konjunktur im Frühjahr schwach war, konnte das mittelständische Unternehmen seine Bilanz durch nachhaltige Reformen stabilisieren. Alle Abteilungen hatten konstruktiv zusammengearbeitet.',
      translationFr: 'Bien que la conjoncture ait été faible au printemps, la PME a pu stabiliser son bilan grâce à des réformes durables. Tous les départements avaient coopéré de manière constructive.',
      vocabulary: [
        { de: 'die Konjunktur', fr: 'la conjoncture' },
        { de: 'die Bilanz', fr: 'le bilan' },
        { de: 'die Maßnahme', fr: 'la mesure' },
      ],
      comprehensionQuestion: {
        prompt: 'Comment l’entreprise a-t-elle stabilisé son bilan ?',
        options: ['Par des réformes durables et la coopération des services', 'En réduisant les salaires de moitié', 'Grâce à une subvention d’urgence', 'En fermant ses exportations'],
        answer: 'Par des réformes durables et la coopération des services',
        explanation: '« durch nachhaltige Reformen stabilisieren ».',
      },
    },
    {
      id: 'media-b2-list-1',
      level: 'B2',
      kind: 'listening',
      title: 'Forschungsergebnisse zur Stadtplanung',
      artistOrHost: 'Wissenschaft Kompakt',
      durationLabel: '02:45',
      coverType: 'podcast',
      transcriptDe: 'Eine aktuelle Studie beweist, dass begrünte Dächer die Sommertemperaturen in Innenstädten spürbar senken können. Die Methode lässt sich kosteneffizient umsetzen.',
      translationFr: 'Une étude récente prouve que les toits végétalisés peuvent baisser sensiblement les températures estivales en centre-ville. La méthode peut être mise en œuvre de manière rentable.',
      vocabulary: [
        { de: 'beweisen', fr: 'prouver' },
        { de: 'umsetzen', fr: 'mettre en œuvre' },
        { de: 'die Studie', fr: 'l’étude' },
      ],
      comprehensionQuestion: {
        prompt: 'Quel effet ont les toits végétalisés selon l’étude ?',
        options: ['Ils réduisent sensiblement la chaleur estivale en centre-ville', 'Ils augmentent la facture d’électricité', 'Ils bloquent la circulation', 'Ils coûtent trop cher à entretenir'],
        answer: 'Ils réduisent sensiblement la chaleur estivale en centre-ville',
        explanation: '« die Sommertemperaturen in Innenstädten spürbar senken können ».',
      },
    },

    // C1
    {
      id: 'media-c1-pod-1',
      level: 'C1',
      kind: 'podcast',
      title: 'Autonomie im Zeitalter der Algorithmen',
      artistOrHost: 'Denkraum C1',
      durationLabel: '04:10',
      coverType: 'podcast',
      transcriptDe: 'Wenn digitale Systeme unsere Wahrnehmung subtil vorstrukturieren, stellt sich die philosophische Frage nach individueller Autonomie neu. Es genügt nicht, Transparenz zu postulieren; vielmehr bedarf es einer kritischen Medienkompetenz, die verborgene Prämissen zu hinterfragen vermag.',
      translationFr: 'Lorsque les systèmes numériques préstructurent subtilement notre perception, la question philosophique de l’autonomie individuelle se pose à nouveaux frais. Il ne suffit pas de postuler la transparence ; il faut plutôt une maîtrise critique des médias capable de remettre en question des prémisses cachées.',
      vocabulary: [
        { de: 'die Wahrnehmung', fr: 'la perception' },
        { de: 'hinterfragen', fr: 'remettre en question' },
        { de: 'die Prämisse', fr: 'la prémisse' },
      ],
      comprehensionQuestion: {
        prompt: 'Quelle condition l’auteur juge-t-il indispensable au-delà de la simple transparence ?',
        options: ['Une maîtrise critique des médias pour questionner les prémisses cachées', 'L’interdiction complète des algorithmes', 'Un retour à l’époque romantique', 'La suppression du débat public'],
        answer: 'Une maîtrise critique des médias pour questionner les prémisses cachées',
        explanation: '« vielmehr bedarf es einer kritischen Medienkompetenz, die verborgene Prämissen zu hinterfragen vermag. »',
      },
    },
    {
      id: 'media-c1-conv-1',
      level: 'C1',
      kind: 'conversation',
      title: 'Kolloquium über Literaturrezeption',
      artistOrHost: 'Seminarraum Berlin',
      durationLabel: '03:30',
      coverType: 'conversation',
      transcriptDe: 'Inwiefern spiegelt die Ironie dieses Romans eine gesellschaftliche Ambivalenz wider? — Meines Erachtens entzieht sich der Subtext jeder eindeutigen Moral, gerade dadurch, dass er die Erzählperspektive mehrfach bricht.',
      translationFr: 'Dans quelle mesure l’ironie de ce roman reflète-t-elle une ambivalence sociale ? — À mon sens, le sous-texte se dérobe à toute morale univoque, précisément en brisant à plusieurs reprises la perspective narrative.',
      vocabulary: [
        { de: 'widerspiegeln', fr: 'refléter' },
        { de: 'der Subtext', fr: 'le sous-texte' },
        { de: 'die Erzählperspektive', fr: 'la perspective narrative' },
      ],
      comprehensionQuestion: {
        prompt: 'Comment le roman échappe-t-il à une morale univoque ?',
        options: ['En brisant plusieurs fois la perspective narrative', 'En ajoutant une préface explicative', 'En supprimant tous les dialogues', 'En adoptant un ton purement journalistique'],
        answer: 'En brisant plusieurs fois la perspective narrative',
        explanation: '« dadurch, dass er die Erzählperspektive mehrfach bricht ».',
      },
    },
    {
      id: 'media-c1-song-1',
      level: 'C1',
      kind: 'song',
      title: 'Zwischen Konsens und Dissens',
      artistOrHost: 'Kammerklang Leipzig',
      durationLabel: '03:40',
      coverType: 'song',
      transcriptDe: 'Wo Stimmen divergieren, wächst erst die Erkenntnis. Keine bloße Floskel vermag den Widerspruch zu glätten, denn im offenen Diskurs reift unsere gemeinsame Vernunft.',
      translationFr: 'Là où les voix divergent naît véritablement la connaissance. Nulle formule toute faite ne saurait lisser la contradiction, car c’est dans le discours ouvert que mûrit notre raison commune.',
      vocabulary: [
        { de: 'divergieren', fr: 'divergier' },
        { de: 'die Erkenntnis', fr: 'la connaissance' },
        { de: 'der Widerspruch', fr: 'la contradiction' },
      ],
      comprehensionQuestion: {
        prompt: 'Où mûrit la raison commune selon ce texte ?',
        options: ['Dans le discours ouvert', 'Dans l’uniformité silencieuse', 'Dans les slogans rapides', 'Loin de toute critique'],
        answer: 'Dans le discours ouvert',
        explanation: '« im offenen Diskurs reift unsere gemeinsame Vernunft ».',
      },
    },
    {
      id: 'media-c1-story-1',
      level: 'C1',
      kind: 'story',
      title: 'Das Paradoxon der Eile',
      artistOrHost: 'Essayistik C1',
      durationLabel: '03:15',
      coverType: 'story',
      transcriptDe: 'Je stärker wir jeden Augenblick zu optimieren trachten, desto flüchtiger erscheint uns die gewonnene Zeit. Erst die bewusste Distanz ermöglicht jene Reflexion, aus der tragfähige Entscheidungen hervorgehen.',
      translationFr: 'Plus nous cherchons à optimiser chaque instant, plus le temps gagné nous semble fugace. Seule la distance consciente rend possible cette réflexion d’où émergent des décisions durables.',
      vocabulary: [
        { de: 'die Reflexion', fr: 'la réflexion' },
        { de: 'die Distanz', fr: 'la distance' },
        { de: 'tragfähig', fr: 'solide / durable' },
      ],
      comprehensionQuestion: {
        prompt: 'Que permet seule la distance consciente ?',
        options: ['Une réflexion produisant des décisions solides', 'Une accélération du travail', 'La perte des souvenirs', 'L’oubli des critères'],
        answer: 'Une réflexion produisant des décisions solides',
        explanation: '« Erst die bewusste Distanz ermöglicht jene Reflexion… »',
      },
    },
    {
      id: 'media-c1-list-1',
      level: 'C1',
      kind: 'listening',
      title: 'Globalisierte Lieferketten und Resilienz',
      artistOrHost: 'Vortrag C1',
      durationLabel: '03:00',
      coverType: 'podcast',
      transcriptDe: 'Die jüngsten Krisen haben eindrücklich veranschaulicht, wie eng wirtschaftliche Interdependenz und geopolitische Spannungen verknüpft sind. Resiliente Strukturen setzen Diversifizierung voraus.',
      translationFr: 'Les crises récentes ont illustré de manière saisissante combien l’interdépendance économique et les tensions géopolitiques sont étroitement liées. Des structures résilientes présupposent une diversification.',
      vocabulary: [
        { de: 'veranschaulichen', fr: 'illustrer' },
        { de: 'verknüpfen', fr: 'relier' },
        { de: 'voraussetzen', fr: 'présupposer' },
      ],
      comprehensionQuestion: {
        prompt: 'Que présupposent des structures économiques résilientes ?',
        options: ['La diversification', 'La concentration sur un seul fournisseur', 'L’isolement complet', 'La réduction des investissements'],
        answer: 'La diversification',
        explanation: '« Resiliente Strukturen setzen Diversifizierung voraus. »',
      },
    },

    // C2
    {
      id: 'media-c2-pod-1',
      level: 'C2',
      kind: 'podcast',
      title: 'Vom Zeitgeist zur Zäsur — Historiographie heute',
      artistOrHost: 'Kulturjournal C2',
      durationLabel: '04:30',
      coverType: 'podcast',
      transcriptDe: 'Jede historiographische Epocheneinteilung bleibt ein heuristisches Konstrukt, das im Nachhinein Kohärenz stiftet, wo Zeitgenossen womöglich nur Kontingenz erlebten. Gleichwohl wäre es verfehlt, den Begriff der historischen Zäsur pauschal zu verabschieden.',
      translationFr: 'Toute périodisation historiographique demeure une construction heuristique qui confère rétrospectivement une cohérence là où les contemporains n’éprouvaient peut-être que contingence. Il serait néanmoins erroné de congédier sans nuance la notion de césure historique.',
      vocabulary: [
        { de: 'die Zäsur', fr: 'la césure historique' },
        { de: 'die Kontingenz', fr: 'la contingence' },
        { de: 'pauschal', fr: 'en bloc / sans nuance' },
      ],
      comprehensionQuestion: {
        prompt: 'Quelle mise en garde formule l’intervenant à propos de la notion de césure historique ?',
        options: ['Ne pas la rejeter en bloc bien qu’elle soit une construction rétrospective', 'La remplacer par la mythologie', 'L’appliquer uniquement à la musique', 'Nier toute cohérence historique'],
        answer: 'Ne pas la rejeter en bloc bien qu’elle soit une construction rétrospective',
        explanation: '« Gleichwohl wäre es verfehlt, den Begriff der historischen Zäsur pauschal zu verabschieden. »',
      },
    },
    {
      id: 'media-c2-conv-1',
      level: 'C2',
      kind: 'conversation',
      title: 'Feuilleton-Debatte: Stil vs. Substanz',
      artistOrHost: 'Literaturhaus München',
      durationLabel: '03:50',
      coverType: 'conversation',
      transcriptDe: 'Man könnte einwenden, diese Diktion gerate bisweilen etwas spitzfindig. — Dem hielte ich entgegen, dass gerade die präzise Differenzierung jene gedankliche Stringenz verbürgt, die in oberflächlichen Debatten verloren geht.',
      translationFr: 'On pourrait objecter que cette diction devient parfois quelque peu captieuse. — À quoi j’opposerais que c’est précisément la différenciation précise qui garantit la rigueur intellectuelle perdue dans les débats superficiels.',
      vocabulary: [
        { de: 'die Diktion', fr: 'la diction / le style' },
        { de: 'spitzfindig', fr: 'captieux / pointilleux' },
        { de: 'die Stringenz', fr: 'la rigueur logique' },
      ],
      comprehensionQuestion: {
        prompt: 'Que défend le second critique ?',
        options: ['La différenciation précise garantit la rigueur intellectuelle', 'Les débats superficiels sont préférables', 'Le style nuit toujours au fond', 'Il faut éviter toute nuance'],
        answer: 'La différenciation précise garantit la rigueur intellectuelle',
        explanation: '« gerade die präzise Differenzierung jene gedankliche Stringenz verbürgt ».',
      },
    },
    {
      id: 'media-c2-song-1',
      level: 'C2',
      kind: 'song',
      title: 'Gelassenheit im Sturm',
      artistOrHost: 'Sinfonia Moderne',
      durationLabel: '03:55',
      coverType: 'song',
      transcriptDe: 'Wenn der Zeitgeist laut an alten Mauern rüttelt, bewahrt die feinsinnige Kunst ein unantastbares Vermächtnis: Sehnsucht verwandelt sich in Klang, und aus dem Schweigen erwächst Prägnanz.',
      translationFr: 'Quand l’esprit du temps ébranle bruyamment les vieux murs, l’art raffiné préserve un héritage inviolable : la nostalgie se mue en sonorité, et du silence surgit la concision expressive.',
      vocabulary: [
        { de: 'das Vermächtnis', fr: 'l’héritage / le legs' },
        { de: 'unantastbar', fr: 'inviolable' },
        { de: 'die Prägnanz', fr: 'la concision expressive' },
      ],
      comprehensionQuestion: {
        prompt: 'Que préserve l’art raffiné selon les paroles ?',
        options: ['Un héritage inviolable', 'Une mode éphémère', 'Un manifeste politique', 'Une archive commerciale'],
        answer: 'Un héritage inviolable',
        explanation: '« bewahrt die feinsinnige Kunst ein unantastbares Vermächtnis ».',
      },
    },
    {
      id: 'media-c2-story-1',
      level: 'C2',
      kind: 'story',
      title: 'Die Aporie des Sammlers',
      artistOrHost: 'Literarische Miniaturen',
      durationLabel: '03:25',
      coverType: 'story',
      transcriptDe: 'Je akribischer der Archivar jedes Fragment zu kanonisieren gedachte, desto deutlicher trat die Diskrepanz zwischen lebendiger Kunst und starrer Nomenklatur zutage.',
      translationFr: 'Plus l’archiviste songeait à canoniser minutieusement chaque fragment, plus la divergence entre l’art vivant et la nomenclature figée apparaissait au grand jour.',
      vocabulary: [
        { de: 'kanonisieren', fr: 'canoniser' },
        { de: 'die Diskrepanz', fr: 'la divergence' },
        { de: 'die Nomenklatur', fr: 'la nomenclature' },
      ],
      comprehensionQuestion: {
        prompt: 'Quelle tension découvre l’archiviste ?',
        options: ['L’écart entre l’art vivant et une nomenclature figée', 'Un manque de papier dans la bibliothèque', 'La perte d’un manuscrit médiéval', 'Un conflit avec un éditeur'],
        answer: 'L’écart entre l’art vivant et une nomenclature figée',
        explanation: '« die Diskrepanz zwischen lebendiger Kunst und starrer Nomenklatur ».',
      },
    },
    {
      id: 'media-c2-list-1',
      level: 'C2',
      kind: 'listening',
      title: 'Verhältnismäßigkeit im Verfassungsrecht',
      artistOrHost: 'Vorlesung C2',
      durationLabel: '03:35',
      coverType: 'podcast',
      transcriptDe: 'Das Prinzip der Verhältnismäßigkeit verlangt, dass jede staatliche Restriktion geeignet, erforderlich und im engeren Sinne angemessen ist, um einen legitimen Zweck zu verfolgen.',
      translationFr: 'Le principe de proportionnalité exige que toute restriction étatique soit appropriée, nécessaire et proportionnée au sens strict pour poursuivre un objectif légitime.',
      vocabulary: [
        { de: 'die Verhältnismäßigkeit', fr: 'la proportionnalité' },
        { de: 'die Restriktion', fr: 'la restriction' },
        { de: 'angemessen', fr: 'approprié / proportionné' },
      ],
      comprehensionQuestion: {
        prompt: 'Quels trois critères doit remplir une restriction selon l’exposé ?',
        options: ['Appropriée, nécessaire et proportionnée au sens strict', 'Rapide, secrète et définitive', 'Économique, populaire et réversible', 'Symbolique, orale et facultative'],
        answer: 'Appropriée, nécessaire et proportionnée au sens strict',
        explanation: '« geeignet, erforderlich und im engeren Sinne angemessen ».',
      },
    },
  ];
}
