export type Tier = 'low' | 'steady' | 'deep';
export type PaletteId = 'daylight' | 'paper' | 'sage' | 'midnight';
export type MasteryStatus = 'not_started' | 'in_progress' | 'mastered';
export type SessionKind = 'read' | 'practice';

export interface JargonTerm {
  term: string;
  definition: string;
  analogy?: string;
}

export interface SteadyCard {
  summary: string;
  takeaways: string[];
  analogy: string;
}

export interface DeepCard {
  nuance: string;
  examTrap: string;
  synthesisPrompt: string;
}

export interface ConceptNode {
  id: string;
  title: string;
  x: number;
  y: number;
  prerequisites: string[];
  lowBattery: string;
  steady: SteadyCard;
  deep: DeepCard;
}

export interface QuizItem {
  id: string;
  nodeId?: string;
  question: string;
  options4: string[];
  correct4: number;
  options2: string[];
  correct2: number;
  explanation: string;
}

export interface StudyModule {
  id: string;
  title: string;
  subject: string;
  estimatedMinutes: number;
  jargon: JargonTerm[];
  nodes: ConceptNode[];
  quiz: QuizItem[];
  source?: 'preset' | 'notes' | 'ai';
}

export interface FeynmanFeedback {
  nailed: string;
  gap: string;
  question: string;
  score: number;
  covered: string[];
  missed: string[];
}

export interface QuizAttempt {
  quizId: string;
  moduleId: string;
  nodeId?: string;
  correct: boolean;
  seconds: number;
  at: number;
}

export type Interest = 'Gaming' | 'Sports' | 'Music' | 'Cooking' | 'Everyday life';

export interface Settings {
  palette: PaletteId;
  dyslexia: boolean;
  bionic: boolean;
  reducedMotion: boolean;
  textSize: 'sm' | 'md' | 'lg';
  language: string;
  voiceRate: number;
  apiKey: string;
  audioCues: boolean;
}

/** What the student told us about themselves during setup. */
export interface Profile {
  name: string;
  /** Local date in YYYY-MM-DD form. Empty means no exam date set. */
  examDate: string;
  /** Short label such as "Final exams" or "AP Biology". */
  target: string;
  /** Daily study goal in minutes. */
  dailyMinutes: number;
  createdAt: number;
}

/** One concept on the spaced review schedule. */
export interface ConceptReview {
  /** Timestamp when the concept is due again. */
  due: number;
  /** Current gap in days. */
  interval: number;
  /** Number of correct recalls in a row. */
  reps: number;
  /** Times this concept was missed after it was scheduled. */
  lapses: number;
  last: number;
  ease: number;
}

/** A block of time spent with a card open. */
export interface StudySession {
  id: string;
  at: number;
  minutes: number;
  kind: SessionKind;
  moduleId?: string;
}
