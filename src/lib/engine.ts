import type {
  ConceptNode,
  FeynmanFeedback,
  Interest,
  JargonTerm,
  QuizItem,
  StudyModule,
  Tier
} from '../types';

/* ==========================================================================
   1. Bandwidth model
   ========================================================================== */

export const TIER_META: Record<
  Tier,
  {
    name: string;
    window: string;
    minutes: number;
    options: 2 | 4;
    blurb: string;
  }
> = {
  low: {
    name: 'Low battery',
    window: '10–39%',
    minutes: 12,
    options: 2,
    blurb: 'One idea. Short lines. A two-choice check.'
  },
  steady: {
    name: 'Steady',
    window: '40–74%',
    minutes: 25,
    options: 4,
    blurb: 'The full idea, an analogy, a normal check.'
  },
  deep: {
    name: 'Deep focus',
    window: '75–100%',
    minutes: 40,
    options: 4,
    blurb: 'Nuance, exam traps, explain-it-back.'
  }
};

export function tierOf(bandwidth: number): Tier {
  if (bandwidth < 40) return 'low';
  if (bandwidth < 75) return 'steady';
  return 'deep';
}

export function cardFor(node: ConceptNode, tier: Tier) {
  if (tier === 'low') {
    return {
      tone: 'low' as const,
      label: 'The one thing to hold',
      body: node.lowBattery,
      takeaways: node.steady.takeaways.slice(0, 1),
      analogy: '',
      trap: '',
      prompt: ''
    };
  }
  if (tier === 'steady') {
    return {
      tone: 'steady' as const,
      label: 'The idea in full',
      body: node.steady.summary,
      takeaways: node.steady.takeaways,
      analogy: node.steady.analogy,
      trap: '',
      prompt: ''
    };
  }
  return {
    tone: 'deep' as const,
    label: 'The mechanism',
    body: node.deep.nuance,
    takeaways: node.steady.takeaways.slice(0, 2),
    analogy: '',
    trap: node.deep.examTrap,
    prompt: node.deep.synthesisPrompt
  };
}

export function cardText(node: ConceptNode, tier: Tier): string {
  const card = cardFor(node, tier);
  return [node.title, card.body, card.analogy, card.trap, card.prompt]
    .filter(Boolean)
    .join('. ');
}

/* ==========================================================================
   2. Plain-English helper (used by the "Simplify" switch)
   ========================================================================== */

const PLAIN_SWAPS: [RegExp, string][] = [
  [/\bapproximately\b/gi, 'about'],
  [/\butiliz(e|es|ed|ing)\b/gi, 'use'],
  [/\bconsequently\b/gi, 'so'],
  [/\bfurthermore\b/gi, 'also'],
  [/\bsubsequently\b/gi, 'then'],
  [/\bnumerous\b/gi, 'many'],
  [/\bdemonstrates?\b/gi, 'shows'],
  [/\bfacilitates?\b/gi, 'helps'],
  [/\bprior to\b/gi, 'before'],
  [/\bin order to\b/gi, 'to'],
  [/\bdue to the fact that\b/gi, 'because'],
  [/\bis defined as\b/gi, 'means'],
  [/\bnevertheless\b/gi, 'still'],
  [/\badditionally\b/gi, 'also'],
  [/\bconsists of\b/gi, 'is made of'],
  [/\bcommences?\b/gi, 'starts'],
  [/\bterminates?\b/gi, 'ends']
];

const OPENERS = /^(However|Therefore|Thus|Moreover|Because|Although|While|Since|As a result|For example|In addition|Importantly|Notably),?\s+/;

export function simplify(text: string): string {
  let out = text.replace(/\s*\([^()]{0,90}\)/g, ' ');
  out = out.replace(OPENERS, '');
  let flat = out;
  for (const [re, rep] of PLAIN_SWAPS) flat = flat.replace(re, rep);
  flat = flat.replace(/;\s*/g, '. ');
  flat = flat.replace(/\s*—\s*/g, '. ');
  flat = flat.replace(/,\s+(and|while|which|so)\s+/gi, '. ');

  const sentences = flat
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const one = s.charAt(0).toUpperCase() + s.slice(1);
      return one.endsWith('.') || one.endsWith('!') || one.endsWith('?') ? one : `${one}.`;
    });
  return sentences.join(' ');
}

/* ==========================================================================
   3. Rescue analogy (offline, no key needed)
   ========================================================================== */

const INTEREST_SCENES: Record<Interest, { lead: string; beats: [string, string, string] }> = {
  Gaming: {
    lead: 'Think of a game you already know how to play.',
    beats: ['First checkpoint', 'Save point', 'Where it pays off']
  },
  Sports: {
    lead: 'Think of a session on the field or court.',
    beats: ['Warm-up', 'The play', 'Scoreboard']
  },
  Music: {
    lead: 'Think of a track you have heard a hundred times.',
    beats: ['Tuning up', 'The build', 'The drop']
  },
  Cooking: {
    lead: 'Think of a meal you can make without a recipe.',
    beats: ['Prep', 'On the heat', 'Plating']
  },
  'Everyday life': {
    lead: 'Think of a small routine that gets you through the day.',
    beats: ['Before you leave', 'On the way', 'When you get home']
  }
};

export const INTERESTS: Interest[] = ['Gaming', 'Sports', 'Music', 'Cooking', 'Everyday life'];

export function analogyKit(node: ConceptNode, interest: Interest) {
  const scene = INTEREST_SCENES[interest];
  const lines = node.steady.takeaways.length
    ? node.steady.takeaways
    : node.steady.summary.split(/(?<=[.])\s+/).slice(0, 3);
  return {
    lead: `${scene.lead} ${shortTitle(node.title)} follows the same shape: ${firstSentence(node.lowBattery)}`,
    beats: lines.slice(0, 3).map((line, i) => ({
      label: scene.beats[i] ?? `Step ${i + 1}`,
      text: line.replace(/\.$/, '')
    })),
    close: `If you can retell ${shortTitle(node.title)} in this scene, you know it.`
  };
}

function firstSentence(text: string): string {
  const match = text.match(/^(.+?[.!?])\s/);
  return (match ? match[1] : text).trim();
}

function shortTitle(title: string): string {
  return title.replace(/^\d+[.)]\s*/, '').split(':')[0].trim();
}

/* ==========================================================================
   4. Feynman check (offline scoring)
   ========================================================================== */

const STOP = new Set(
  `the a an and or but if then than that this these those of to in on at for with without from by as is are was were be been being it its their they them we you your our i he she his her not no yes can could should would may might will must do does did has have had more most less least about into over under between within after before during while which who whom whose what when where why how also very such only just even still so too because through each every one two three first next last other another same own new use used using make makes made get gets got say says said go goes going know knows known think thinks see sees look looks need needs want wants way ways thing things part parts kind sort lot much many few some any all both either neither there here when where who why how`.split(
    /\s+/
  )
);

function words(text: string): string[] {
  return (text.toLowerCase().match(/[a-z][a-z'-]{3,}/g) ?? []).filter((w) => !STOP.has(w));
}

function overlap(a: string[], b: string[]): number {
  const set = new Set(b);
  return a.filter((w) => set.has(w)).length;
}

const WEAK_VERBS = new Set(
  'contains starts shows treats happens occurs makes means helps gives takes brings becomes allows causes leads called using works needs tells keeps comes goes'.split(
    ' '
  )
);

export function evaluateExplanation(
  node: ConceptNode,
  studentText: string,
  jargon: JargonTerm[] = []
): FeynmanFeedback {
  const student = words(studentText);
  const studentSet = new Set(student);
  const reference = [
    node.steady.summary,
    ...node.steady.takeaways,
    node.deep.nuance,
    ...node.steady.takeaways
  ].join(' ');

  const jargonFirst = jargon
    .map((item) => item.term.toLowerCase())
    .filter((term) => reference.toLowerCase().includes(term));

  const keyTerms = unique([
    ...jargonFirst,
    ...words(reference).filter((word) => word.length >= 5 && !WEAK_VERBS.has(word))
  ]).slice(0, 14);

  const covered = keyTerms.filter((w) => studentSet.has(w)).slice(0, 6);
  const missed = keyTerms.filter((w) => !studentSet.has(w)).slice(0, 6);

  const takeawayHits = node.steady.takeaways.map((t) => {
    const required = words(t);
    const hit = overlap(required, student);
    return { text: t, ratio: required.length ? hit / Math.min(required.length, 6) : 0 };
  });
  const coveredTakeaways = takeawayHits.filter((t) => t.ratio >= 0.34);
  const missedTakeaway = [...takeawayHits].sort((a, b) => a.ratio - b.ratio)[0];

  const wordCount = studentText.trim().split(/\s+/).filter(Boolean).length;
  const keywordRatio = keyTerms.length ? covered.length / keyTerms.length : 0;
  const coverageRatio = node.steady.takeaways.length
    ? coveredTakeaways.length / node.steady.takeaways.length
    : keywordRatio;

  let score = Math.round(
    18 + coverageRatio * 48 + keywordRatio * 22 + Math.min(10, Math.floor(wordCount / 12))
  );
  if (wordCount < 8) score = Math.min(score, 45);
  score = Math.max(20, Math.min(100, score));

  const nailed = coveredTakeaways.length
    ? `You put this in your own words: “${trim(coveredTakeaways[0].text, 110)}”`
    : wordCount >= 8
      ? 'You started from memory instead of rereading. That is the hard part, and you did it.'
      : 'You have the beginning of an explanation. Add one more sentence.';

  const gap = missedTakeaway && missedTakeaway.ratio < 0.7
    ? `One piece is still missing: ${lowerFirst(trim(missedTakeaway.text, 130))}`
    : missed.length
      ? `Your explanation never uses “${missed[0]}”. See if you can add it in one short sentence.`
      : 'Nothing important is missing. Tighten the wording and try it again with no notes.';

  return {
    nailed,
    gap,
    question: node.deep.synthesisPrompt,
    score,
    covered,
    missed
  };
}

/* ==========================================================================
   5. Notes → study deck (offline, deterministic)
   ========================================================================== */

function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .trim()
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"“'‘])/)
    .map((s) => s.trim())
    .filter((s) => s.split(/\s+/).length >= 4);
}

export function clampWords(text: string, max: number): string {
  const parts = text.trim().split(/\s+/);
  if (parts.length <= max) return text.trim();
  return `${parts.slice(0, max).join(' ').replace(/[,;:]$/, '')}…`;
}

function trim(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max).replace(/\s+\S*$/, '')}…`;
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function unique<T>(items: T[]): T[] {
  return [...new Set(items)];
}

function rng(seed: string) {
  let s = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    s ^= seed.charCodeAt(i);
    s = Math.imul(s, 16777619);
  }
  return () => {
    s = Math.imul(s ^ (s >>> 15), 1 | s);
    s ^= s + Math.imul(s ^ (s >>> 7), 61 | s);
    return ((s ^ (s >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], rand: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function topTerms(text: string, count: number): string[] {
  const counts = new Map<string, { display: string; hits: number; score: number }>();
  const re = /\b([A-Za-z][A-Za-z'-]{3,})\b/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(text))) {
    const raw = match[1];
    const lower = raw.toLowerCase();
    if (STOP.has(lower)) continue;
    const prev = counts.get(lower);
    const base = raw.length >= 9 ? 1.7 : raw.length >= 7 ? 1.3 : 1;
    const shape = /^[A-Z]/.test(raw) ? 1.15 : 1;
    const keepCaps = /^[A-Z]{2,}$/.test(raw) || /^[A-Z][a-z]+[A-Z]/.test(raw);
    counts.set(lower, {
      display: prev?.display ?? (keepCaps ? raw : raw.toLowerCase()),
      hits: (prev?.hits ?? 0) + 1,
      score: (prev?.score ?? 0) + base * shape
    });
  }
  const ranked = [...counts.values()].sort(
    (a, b) => b.hits * 2 + b.score - (a.hits * 2 + a.score)
  );
  const repeated = ranked.filter((v) => v.hits >= 2).slice(0, count);
  if (repeated.length >= Math.min(4, count)) return repeated.map((v) => v.display);
  return ranked.slice(0, count).map((v) => v.display);
}

interface Block {
  title: string;
  body: string;
}

function parseBlocks(notes: string): Block[] {
  const lines = notes.split(/\r?\n/);
  const blocks: Block[] = [];
  let title = '';
  let body = '';
  const push = () => {
    if (body.trim().length > 0) blocks.push({ title: title.trim(), body: body.trim() });
    title = '';
    body = '';
  };
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      body += '\n';
      continue;
    }
    const heading = line.match(/^#{1,6}\s+(.*)$/);
    if (heading) {
      push();
      title = heading[1];
      continue;
    }
    const bulletHeading = line.match(/^(?:\d+[.)]|[-*•])\s+(.{3,90})$/);
    if (bulletHeading && bulletHeading[1].split(/\s+/).length <= 10) {
      push();
      title = bulletHeading[1];
      continue;
    }
    body += `${body && !body.endsWith('\n') ? ' ' : ''}${line}`;
  }
  push();

  const useful = blocks.filter((b) => splitSentences(b.body).length > 0);
  if (useful.length >= 3) return useful.slice(0, 12);

  const paragraphs = notes
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.split(/\s+/).length >= 12);
  if (paragraphs.length >= 3) {
    return paragraphs.slice(0, 12).map((body, i) => ({ title: '', body: `${i + 1}.` }));
  }

  const sentences = splitSentences(notes);
  const chunks = 4;
  const per = Math.max(2, Math.ceil(sentences.length / chunks));
  return Array.from({ length: chunks }, (_, i) => ({
    title: '',
    body: sentences.slice(i * per, (i + 1) * per).join(' ')
  })).filter((b) => splitSentences(b.body).length > 0);
}

function titleFor(block: Block, index: number, terms: string[]): string {
  if (block.title) return block.title.replace(/^\d+[.)]\s*/, '');
  const sentence = splitSentences(block.body)[0] ?? block.body;
  const term = terms[index % Math.max(1, terms.length)];
  const head = sentence
    .replace(/[.!?].*$/, '')
    .split(/\s+/)
    .slice(0, 6)
    .join(' ')
    .replace(/[,:;]$/, '');
  return term ? `${head} (${term})` : head || `Section ${index + 1}`;
}

export function notesToModule(input: {
  title: string;
  subject?: string;
  notes: string;
  source?: 'notes' | 'ai';
}): StudyModule {
  const notes = input.notes.replace(/\u0000/g, '').trim();
  const plainNotes = notes.replace(/^#{1,6}\s+.*$/gm, ' ').replace(/\s+/g, ' ').trim();
  const blocks = parseBlocks(notes);
  const allText = `${input.title} ${notes}`;
  const terms = topTerms(allText, 8);
  const fallbackTerms = ['process', 'structure', 'result', 'function'];
  const termPool = unique([...terms, ...fallbackTerms]).slice(0, 10);

  const chosen = blocks.slice(0, 4);
  const stamp = Date.now();
  const moduleId = `notes-${stamp}`;

  const nodes: ConceptNode[] = chosen.map((block, index) => {
    const sents = splitSentences(block.body);
    const title = titleFor(block, index, terms);
    const first = sents[0] ?? block.body;
    const low = clampWords(simplify(first), 30);
    const summary = clampWords(sents.slice(0, 2).join(' ') || first, 70);
    const middle = sents.slice(1).filter((s) => {
      const n = s.split(/\s+/).length;
      return n >= 6 && n <= 28;
    });
    const takeaways = (middle.length ? middle : sents.slice(1)).slice(0, 3).map((s) => clampWords(s, 32));
    const deeper = sents.slice(2, 4).join(' ');
    const ownTerm = terms.find((t) => block.body.toLowerCase().includes(t.toLowerCase())) ?? terms[index];
    const nextTitle = blocks[index + 1] ? titleFor(blocks[index + 1], index + 1, terms) : '';
    return {
      id: `${moduleId}-n${index + 1}`,
      title: `${index + 1}. ${title}`,
      x: 100 + index * 200,
      y: 80,
      prerequisites: index > 0 ? [`${moduleId}-n${index}`] : [],
      lowBattery: low,
      steady: {
        summary,
        takeaways: takeaways.length ? takeaways : [clampWords(first, 32)],
        analogy: ''
      },
      deep: {
        nuance: clampWords(deeper || summary, 80),
        examTrap: ownTerm
          ? `Cover the word “${ownTerm}” and explain the idea without saying it. If you cannot, you know the term but not the concept yet.`
          : 'Cover the heading and explain the idea from memory before you reread.',
        synthesisPrompt: nextTitle
          ? `How does “${title}” set up “${nextTitle}”?`
          : `Where does “${title}” show up outside this page?`
      }
    };
  });

  const quiz: QuizItem[] = nodes.map((node, index) => {
    const block = chosen[index];
    const nodeTerms = termPool.filter((t) => block.body.toLowerCase().includes(t.toLowerCase()));
    const answer = nodeTerms[0] ?? terms[index % Math.max(1, terms.length)] ?? 'process';
    const sents = splitSentences(block.body);
    const target =
      sents.find(
        (s) =>
          s.toLowerCase().includes(answer.toLowerCase()) &&
          s.split(/\s+/).length >= 9 &&
          s.split(/\s+/).length <= 32
      ) ??
      sents.find((s) => s.toLowerCase().includes(answer.toLowerCase())) ??
      sents[0] ??
      block.body;

    const question = target.toLowerCase().includes(answer.toLowerCase())
      ? `Fill the gap: “${target.replace(new RegExp(escapeRegExp(answer), 'i'), '_____')}”`
      : `Which idea belongs to “${node.title}”?`;

    const distractors = termPool.filter((t) => t.toLowerCase() !== answer.toLowerCase());
    const four = unique([answer, ...makeDistractors(distractors, 3, index)]);
    const two = unique([answer, ...makeDistractors(distractors, 1, index + 7)]);

    const rand = rng(`${moduleId}-${index}`);
    const options4 = shuffle(four, rand);
    const correct4 = options4.findIndex((o) => o.toLowerCase() === answer.toLowerCase());
    const options2 = shuffle(two, rand);
    const correct2 = options2.findIndex((o) => o.toLowerCase() === answer.toLowerCase());

    return {
      id: `${moduleId}-q${index + 1}`,
      nodeId: node.id,
      question,
      options4,
      correct4: correct4 < 0 ? 0 : correct4,
      options2,
      correct2: correct2 < 0 ? 0 : correct2,
      explanation: `From your notes: ${clampWords(target, 34)}`
    };
  });

  const jargon: JargonTerm[] = terms.slice(0, 5).map((term) => {
    const source =
      splitSentences(plainNotes).find((s) => s.toLowerCase().includes(term.toLowerCase())) ??
      `You used “${term}” in your notes.`;
    return {
      term,
      definition: `Your notes: ${clampWords(source, 30)}`,
      analogy: 'Write your own ten-word definition of this word, then compare it with your notes.'
    };
  });

  const minuteEstimate = Math.max(6, Math.min(45, Math.round(notes.split(/\s+/).length / 130)));

  return {
    id: moduleId,
    title: input.title.trim() || 'My notes',
    subject: input.subject?.trim() || 'Your own notes',
    estimatedMinutes: minuteEstimate,
    jargon,
    nodes,
    quiz,
    source: input.source ?? 'notes'
  };
}

function makeDistractors(pool: string[], count: number, offset: number): string[] {
  const extras = ['process', 'structure', 'example', 'result', 'function', 'change'];
  const base = pool.slice(offset % Math.max(1, pool.length)).concat(pool);
  const out: string[] = [];
  for (const item of [...base, ...extras]) {
    if (out.length >= count) break;
    if (!out.some((o) => o.toLowerCase() === item.toLowerCase())) out.push(item);
  }
  return out;
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/* ==========================================================================
   5b. Deterministic answer shuffling

   Authored quizzes tend to put the correct answer in the same slot. Students
   notice that fast. Shuffle per quiz item with a stable seed, and remap both
   the four-choice and two-choice indexes.
   ========================================================================== */

const balancedCache = new WeakMap<StudyModule, StudyModule>();

export function withBalancedQuiz(module: StudyModule): StudyModule {
  const cached = balancedCache.get(module);
  if (cached) return cached;

  const quiz = module.quiz.map((item) => {
    const rand = rng(`${module.id}:${item.id}`);
    const four = shuffle(
      item.options4.map((text, index) => ({ text, index })),
      rand
    );
    const two = shuffle(
      item.options2.map((text, index) => ({ text, index })),
      rand
    );
    const correct4 = four.findIndex((entry) => entry.index === item.correct4);
    const correct2 = two.findIndex((entry) => entry.index === item.correct2);
    return {
      ...item,
      options4: four.map((entry) => entry.text),
      correct4: correct4 < 0 ? 0 : correct4,
      options2: two.map((entry) => entry.text),
      correct2: correct2 < 0 ? 0 : correct2
    };
  });

  const next = { ...module, quiz };
  balancedCache.set(module, next);
  balancedCache.set(next, next);
  return next;
}

/* ==========================================================================
   6. Language bridge (offline glossary)
   ========================================================================== */

export interface Language {
  code: string;
  label: string;
  native: string;
}

export const LANGUAGES: Language[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'es', label: 'Spanish', native: 'Español' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
  { code: 'zh', label: 'Mandarin', native: '中文' },
  { code: 'fr', label: 'French', native: 'Français' },
  { code: 'ar', label: 'Arabic', native: 'العربية' }
];

export const BRIDGE_INTRO: Record<string, string> = {
  en: 'Key words on this card, in your language:',
  es: 'Palabras clave de esta tarjeta, en tu idioma:',
  hi: 'इस कार्ड के मुख्य शब्द, आपकी भाषा में:',
  zh: '本卡片关键词，用你的语言：',
  fr: 'Mots clés de cette fiche, dans votre langue :',
  ar: 'الكلمات الأساسية في هذه البطاقة بلغتك:'
};

type Glossary = Record<string, Partial<Record<string, string>>>;

export const GLOSSARY: Glossary = {
  atp: {
    es: 'ATP (adenosín trifosfato)',
    hi: 'एटीपी (एडेनोसिन ट्राइफॉस्फेट)',
    zh: '三磷酸腺苷（ATP）',
    fr: 'ATP (adénosine triphosphate)',
    ar: 'ثلاثي فوسفات الأدينوسين (ATP)'
  },
  glycolysis: {
    es: 'glucólisis',
    hi: 'ग्लाइकोलिसिस (ग्लूकोज़ का विघटन)',
    zh: '糖酵解',
    fr: 'glycolyse',
    ar: 'تحلل السكر (الجلوكوز)'
  },
  nadh: {
    es: 'NADH (transportador de electrones)',
    hi: 'एनएडीएच (इलेक्ट्रॉन वाहक)',
    zh: '还原型辅酶Ⅰ（NADH）',
    fr: 'NADH (transporteur d’électrons)',
    ar: 'NADH (ناقل الإلكترونات)'
  },
  chemiosmosis: {
    es: 'quimiosmosis',
    hi: 'केमिओस्मोसिस',
    zh: '化学渗透',
    fr: 'chimiosmose',
    ar: 'التناضح الكيميائي'
  },
  'oxidative phosphorylation': {
    es: 'fosforilación oxidativa',
    hi: 'ऑक्सीडेटिव फॉस्फोरिलेशन',
    zh: '氧化磷酸化',
    fr: 'phosphorylation oxydative',
    ar: 'الفسفرة التأكسدية'
  },
  'base case': {
    es: 'caso base',
    hi: 'आधार शर्त (बेस केस)',
    zh: '基线条件',
    fr: 'cas de base',
    ar: 'الحالة الأساسية'
  },
  'recursive step': {
    es: 'paso recursivo',
    hi: 'पुनरावर्ती चरण',
    zh: '递归步骤',
    fr: 'étape récursive',
    ar: 'الخطوة التعاودية'
  },
  'call stack': {
    es: 'pila de llamadas',
    hi: 'कॉल स्टैक',
    zh: '调用栈',
    fr: 'pile d’appels',
    ar: 'مكدس الاستدعاءات'
  },
  'stack overflow': {
    es: 'desbordamiento de pila',
    hi: 'स्टैक ओवरफ्लो',
    zh: '栈溢出',
    fr: 'débordement de pile',
    ar: 'تجاوز سعة المكدس'
  },
  'ancien régime': {
    es: 'Antiguo Régimen',
    hi: 'एंसियन रेजिम (पुरानी शासन व्यवस्था)',
    zh: '旧制度',
    fr: 'Ancien Régime',
    ar: 'النظام القديم'
  },
  'three estates': {
    es: 'los tres estados',
    hi: 'तीन वर्ग',
    zh: '三个等级',
    fr: 'les trois ordres',
    ar: 'الطبقات الثلاث'
  },
  bourgeoisie: {
    es: 'burguesía',
    hi: 'बुर्जुआ वर्ग',
    zh: '资产阶级',
    fr: 'bourgeoisie',
    ar: 'البرجوازية'
  },
  'estates-general': {
    es: 'Estados Generales',
    hi: 'एस्टेट्स-जनरल (तीनों वर्गों की सभा)',
    zh: '三级会议',
    fr: 'États généraux',
    ar: 'مجلس الطبقات العام'
  },
  antigen: {
    es: 'antígeno',
    hi: 'एंटीजन',
    zh: '抗原',
    fr: 'antigène',
    ar: 'المستضد'
  },
  vaccine: {
    es: 'vacuna',
    hi: 'टीका',
    zh: '疫苗',
    fr: 'vaccin',
    ar: 'لقاح'
  },
  immune: {
    es: 'inmunitario',
    hi: 'प्रतिरक्षा',
    zh: '免疫',
    fr: 'immunitaire',
    ar: 'مناعي'
  },
  antibody: {
    es: 'anticuerpo',
    hi: 'प्रतिघातक (एंटीबॉडी)',
    zh: '抗体',
    fr: 'anticorps',
    ar: 'الجسم المضاد'
  },
  pathogen: {
    es: 'patógeno',
    hi: 'रोगजनक',
    zh: '病原体',
    fr: 'pathogène',
    ar: 'مسبب المرض'
  },
  memory: {
    es: 'memoria',
    hi: 'स्मृति',
    zh: '记忆',
    fr: 'mémoire',
    ar: 'الذاكرة'
  },
  response: {
    es: 'respuesta',
    hi: 'प्रतिक्रिया',
    zh: '应答',
    fr: 'réponse',
    ar: 'الاستجابة'
  },
  adaptive: {
    es: 'adaptativa',
    hi: 'अनुकूली',
    zh: '适应性',
    fr: 'adaptative',
    ar: 'تكيفي'
  },
  cells: {
    es: 'células',
    hi: 'कोशिकाएँ',
    zh: '细胞',
    fr: 'cellules',
    ar: 'الخلايا'
  },
  protein: {
    es: 'proteína',
    hi: 'प्रोटीन',
    zh: '蛋白质',
    fr: 'protéine',
    ar: 'البروتين'
  },
  energy: {
    es: 'energía',
    hi: 'ऊर्जा',
    zh: '能量',
    fr: 'énergie',
    ar: 'الطاقة'
  },
  enzyme: {
    es: 'enzima',
    hi: 'एंजाइम',
    zh: '酶',
    fr: 'enzyme',
    ar: 'الإنزيم'
  },
  reaction: {
    es: 'reacción',
    hi: 'प्रतिक्रिया',
    zh: '反应',
    fr: 'réaction',
    ar: 'التفاعل'
  },
  system: {
    es: 'sistema',
    hi: 'तंत्र',
    zh: '系统',
    fr: 'système',
    ar: 'النظام'
  },
  process: {
    es: 'proceso',
    hi: 'प्रक्रिया',
    zh: '过程',
    fr: 'processus',
    ar: 'العملية'
  },
  structure: {
    es: 'estructura',
    hi: 'संरचना',
    zh: '结构',
    fr: 'structure',
    ar: 'البنية'
  },
  result: {
    es: 'resultado',
    hi: 'परिणाम',
    zh: '结果',
    fr: 'résultat',
    ar: 'النتيجة'
  },
  function: {
    es: 'función',
    hi: 'कार्य',
    zh: '功能',
    fr: 'fonction',
    ar: 'الوظيفة'
  },
  change: {
    es: 'cambio',
    hi: 'परिवर्तन',
    zh: '变化',
    fr: 'changement',
    ar: 'التغيير'
  }
};

export function glossaryFor(
  jargon: JargonTerm[],
  languageCode: string
): { term: string; native: string }[] {
  if (languageCode === 'en') return [];
  return jargon
    .map((item) => {
      const key = item.term.toLowerCase();
      const native = GLOSSARY[key]?.[languageCode] ?? GLOSSARY[key.replace(/s$/, '')]?.[languageCode];
      return native ? { term: item.term, native } : null;
    })
    .filter((item): item is { term: string; native: string } => Boolean(item));
}

/* ==========================================================================
   7. Optional Gemini upgrade
   ========================================================================== */

export class AiError extends Error {}

const MODEL = 'gemini-2.5-flash';

async function geminiRequest(args: {
  apiKey: string;
  system: string;
  user: string;
  schema?: object;
}): Promise<string> {
  const { apiKey, system, user, schema } = args;
  if (!apiKey.trim()) throw new AiError('No Gemini key saved. Add one in Settings, or keep the offline version.');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ parts: [{ text: user }] }],
          generationConfig: schema
            ? { responseMimeType: 'application/json', responseSchema: schema }
            : { temperature: 0.7 }
        })
      }
    );
    if (!response.ok) {
      throw new AiError(
        response.status === 400 || response.status === 403
          ? 'Gemini rejected the key. Check it in Settings.'
          : `Gemini returned ${response.status}. Try again in a moment.`
      );
    }
    const data = await response.json();
    const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new AiError('Gemini sent an empty reply.');
    return text;
  } catch (error) {
    if (error instanceof AiError) throw error;
    if ((error as Error).name === 'AbortError') throw new AiError('Gemini took too long. Try again.');
    throw new AiError('Could not reach Gemini. Check your connection.');
  } finally {
    clearTimeout(timeout);
  }
}

export async function aiAnalogy(args: {
  apiKey: string;
  concept: string;
  summary: string;
  interest: Interest;
}): Promise<string> {
  return geminiRequest({
    apiKey: args.apiKey,
    system:
      'You are a warm tutor for a student with low mental energy. Write one vivid, concrete analogy in 2 short sentences. Use only the student’s chosen interest. No preamble, no lists, no clichés.',
    user: `Concept: “${args.concept}”. What it does: “${args.summary}”. Interest: ${args.interest}.`
  });
}

export async function aiTranslate(args: {
  apiKey: string;
  languageLabel: string;
  title: string;
  text: string;
}): Promise<{ nativeExplanation: string; glossary: { term: string; native: string }[] }> {
  const raw = await geminiRequest({
    apiKey: args.apiKey,
    system:
      'You are a bilingual study coach. Explain a concept in the student’s language, keep English exam terms in parentheses, and stay under 90 words. Be accurate and plain.',
    user: `Language: ${args.languageLabel}. Concept: “${args.title}”. Card text: “${args.text}”`,
    schema: {
      type: 'OBJECT',
      properties: {
        nativeExplanation: { type: 'STRING' },
        glossary: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              term: { type: 'STRING' },
              native: { type: 'STRING' }
            },
            propertyOrdering: ['term', 'native']
          }
        }
      },
      propertyOrdering: ['nativeExplanation', 'glossary']
    }
  });
  try {
    const parsed = JSON.parse(raw);
    return {
      nativeExplanation: String(parsed.nativeExplanation ?? ''),
      glossary: Array.isArray(parsed.glossary)
        ? parsed.glossary.slice(0, 6).map((g: any) => ({
            term: String(g.term ?? ''),
            native: String(g.native ?? '')
          }))
        : []
    };
  } catch {
    throw new AiError('Gemini sent a reply I could not read. Showing the offline glossary.');
  }
}

export async function aiLesson(args: {
  apiKey: string;
  title: string;
  notes: string;
}): Promise<StudyModule> {
  const raw = await geminiRequest({
    apiKey: args.apiKey,
    system:
      'You design short adaptive lessons. From the notes, make exactly 4 concepts in order. Write lowBattery as one sentence under 30 words. Write 3 takeaways per concept, one analogy, plus nuance, one exam trap and one synthesis question. Make 4 quiz questions with 4-option and 2-option versions.',
    user: `Title: “${args.title}”. Notes:\n${args.notes.slice(0, 12000)}`,
    schema: {
      type: 'OBJECT',
      properties: {
        subject: { type: 'STRING' },
        estimatedMinutes: { type: 'INTEGER' },
        concepts: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              title: { type: 'STRING' },
              lowBattery: { type: 'STRING' },
              summary: { type: 'STRING' },
              takeaways: { type: 'ARRAY', items: { type: 'STRING' } },
              analogy: { type: 'STRING' },
              nuance: { type: 'STRING' },
              examTrap: { type: 'STRING' },
              synthesisPrompt: { type: 'STRING' }
            },
            propertyOrdering: [
              'title',
              'lowBattery',
              'summary',
              'takeaways',
              'analogy',
              'nuance',
              'examTrap',
              'synthesisPrompt'
            ]
          }
        },
        terminology: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: { term: { type: 'STRING' }, definition: { type: 'STRING' } },
            propertyOrdering: ['term', 'definition']
          }
        }
      },
      propertyOrdering: ['subject', 'estimatedMinutes', 'concepts', 'terminology']
    }
  });

  const parsed = JSON.parse(raw);
  const stamp = Date.now();
  const moduleId = `ai-${stamp}`;
  const concepts = Array.isArray(parsed.concepts) ? parsed.concepts.slice(0, 4) : [];
  if (concepts.length < 2) throw new AiError('Gemini returned too little. The offline deck is ready instead.');

  const nodes: ConceptNode[] = concepts.map((c: any, index: number) => ({
    id: `${moduleId}-n${index + 1}`,
    title: `${index + 1}. ${String(c.title ?? `Concept ${index + 1}`).replace(/^\d+[.)]\s*/, '')}`,
    x: 100 + index * 200,
    y: 80,
    prerequisites: index > 0 ? [`${moduleId}-n${index}`] : [],
    lowBattery: clampWords(String(c.lowBattery ?? ''), 34),
    steady: {
      summary: String(c.summary ?? ''),
      takeaways: (Array.isArray(c.takeaways) ? c.takeaways : []).slice(0, 3).map(String),
      analogy: String(c.analogy ?? '')
    },
    deep: {
      nuance: String(c.nuance ?? ''),
      examTrap: String(c.examTrap ?? ''),
      synthesisPrompt: String(c.synthesisPrompt ?? '')
    }
  }));

  const quiz: QuizItem[] = nodes.map((node, index) => {
    const rand = rng(`${moduleId}-${index}`);
    const answer = nodes[(index + 1) % nodes.length].title.replace(/^\d+[.)]\s*/, '');
    const pool = shuffle(
      nodes.map((n) => n.title.replace(/^\d+[.)]\s*/, '')).filter((t) => t !== answer),
      rand
    );
    return {
      id: `${moduleId}-q${index + 1}`,
      nodeId: node.id,
      question: `Which concept comes next after “${node.title.replace(/^\d+[.)]\s*/, '')}”?`,
      options4: [answer, ...pool.slice(0, 3)],
      correct4: 0,
      options2: [answer, pool[0] ?? 'None of these'],
      correct2: 0,
      explanation: 'From the generated lesson sequence.'
    };
  });

  return {
    id: moduleId,
    title: args.title || 'AI lesson',
    subject: String(parsed.subject ?? 'Custom'),
    estimatedMinutes: Number(parsed.estimatedMinutes) || 15,
    jargon: (Array.isArray(parsed.terminology) ? parsed.terminology : [])
      .slice(0, 6)
      .map((t: any) => ({ term: String(t.term ?? ''), definition: String(t.definition ?? '') })),
    nodes,
    quiz,
    source: 'ai'
  };
}
