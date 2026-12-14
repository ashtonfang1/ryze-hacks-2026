import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from 'react';
import { PRESET_MODULES } from '../data/presets';
import { TIER_META, tierOf, withBalancedQuiz } from './engine';
import { usePersisted, useSprint, type Sprint } from './hooks';
import { navigate, useRoute } from './router';
import {
  buildBackup,
  currentStreak,
  dailyStats,
  dayKey,
  dueToday,
  examCountdown,
  floorMet,
  reviewForecast,
  scheduleReview,
  studyDays,
  validateBackup,
  weekMinutes,
  type BackupPayload,
  type ForecastDay
} from './plan';
import type {
  ConceptNode,
  ConceptReview,
  MasteryStatus,
  Profile,
  QuizAttempt,
  SessionKind,
  Settings,
  StudyModule,
  StudySession,
  Tier
} from '../types';

const DEFAULT_SETTINGS: Settings = {
  palette: 'daylight',
  dyslexia: false,
  bionic: false,
  reducedMotion: false,
  textSize: 'md',
  language: 'en',
  voiceRate: 1,
  apiKey: '',
  audioCues: false
};

const DEFAULT_PROFILE: Profile = {
  name: '',
  examDate: '',
  target: 'Final exams',
  dailyMinutes: 15,
  createdAt: 0
};

export interface NextStep {
  title: string;
  body: string;
  label: string;
  action: () => void;
}

export interface ToastAction {
  label: string;
  run: () => void;
}

export interface Toast {
  id: number;
  text: string;
  action?: ToastAction;
}

export interface PlanTask {
  id: 'read' | 'check' | 'review';
  title: string;
  detail: string;
  label: string;
  done: boolean;
  run: () => void;
}

export interface PlanSummary {
  minutesToday: number;
  minutesWeek: number;
  checksToday: number;
  goalMinutes: number;
  streak: number;
  dueCount: number;
  examDays: number | null;
  /** One real minute or one check. The rest of the plan is optional. */
  floorDone: boolean;
  tasks: PlanTask[];
}

export interface DueConcept {
  deck: StudyModule;
  node: ConceptNode;
  index: number;
  due: number;
}

export interface DeckStats {
  mastered: number;
  total: number;
  progress: number;
  due: number;
  lastStudied: number;
}

/* Concept ids repeat across the sample decks. Prefixing every id with its deck
   keeps mastery, reviews and notes from leaking between two different cards. */
function namespaceDeck(deck: StudyModule): StudyModule {
  const ids = new Map(deck.nodes.map((node) => [node.id, `${deck.id}:${node.id}`]));
  return {
    ...deck,
    nodes: deck.nodes.map((node) => ({
      ...node,
      id: ids.get(node.id)!,
      prerequisites: node.prerequisites.map((id) => ids.get(id) ?? id)
    })),
    quiz: deck.quiz.map((item) => ({
      ...item,
      id: `${deck.id}:${item.id}`,
      nodeId: item.nodeId ? ids.get(item.nodeId) ?? item.nodeId : undefined
    }))
  };
}

export interface OnboardingInput {
  name: string;
  examDate: string;
  target: string;
  dailyMinutes: number;
  bandwidth: number;
}

interface StudyValue {
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  resetAll: () => void;

  profile: Profile;
  saveProfile: (patch: Partial<Profile>) => void;

  bandwidth: number;
  setBandwidth: (value: number) => void;
  tier: Tier;

  modules: StudyModule[];
  decks: StudyModule[];
  activeModule: StudyModule;
  activeNode: ConceptNode | null;
  nodeIndex: number;
  mastery: Record<string, MasteryStatus>;
  masteryOf: MasteryStatus;
  masteredIn: (deck: StudyModule) => number;
  masteredCount: number;
  missedIds: string[];

  wins: number;
  attempts: QuizAttempt[];
  practiceTab: 'quiz' | 'feynman';
  setPracticeTab: (tab: 'quiz' | 'feynman') => void;
  reviewSignal: number;

  sprint: Sprint;
  sprintStart: () => void;
  sprintPause: () => void;
  sprintReset: () => void;
  sprintAdd: (minutes: number) => void;

  sessions: StudySession[];
  reviews: Record<string, ConceptReview>;
  notes: Record<string, string>;
  reviewFor: (nodeId: string) => ConceptReview | undefined;
  noteFor: (nodeId: string) => string;
  saveNote: (nodeId: string, text: string) => void;
  dueConcepts: DueConcept[];
  forecast: ForecastDay[];
  plan: PlanSummary;
  deckStats: (deck: StudyModule) => DeckStats;
  deckMissing: boolean;
  lastStudiedFor: (deckId: string) => number;
  trackStudySeconds: (seconds: number, kind: SessionKind, moduleId?: string) => void;

  selectDeck: (id: string) => void;
  openDeck: (id: string) => void;
  selectNode: (index: number) => void;
  openNode: (index: number) => void;
  shortenTo: (nodeId?: string) => void;
  markMastered: (nodeId: string) => void;
  recordAttempt: (attempt: QuizAttempt) => void;
  openPractice: (tab: 'quiz' | 'feynman') => void;
  reviewMissed: () => void;
  reviewDue: () => void;
  addDeck: (deck: StudyModule) => void;
  removeDeck: (id: string) => void;

  nextStep: NextStep;
  deckProgress: (deck: StudyModule) => number;

  onboarded: boolean;
  completeOnboarding: (input: OnboardingInput) => void;
  skipOnboarding: () => void;

  exportPayload: () => BackupPayload;
  importPayload: (value: unknown) => string | null;

  toast: Toast | null;
  notify: (text: string, action?: ToastAction) => void;
}

const StudyContext = createContext<StudyValue | null>(null);

export function StudyProvider({ children }: { children: ReactNode }) {
  const route = useRoute();
  const [settings, setSettings] = usePersisted<Settings>('cp:settings', DEFAULT_SETTINGS);
  const [profile, setProfile] = usePersisted<Profile>('cp:profile', DEFAULT_PROFILE);
  const [bandwidth, setBandwidth] = usePersisted<number>('cp:energy', 58);
  const [decks, setDecks] = usePersisted<StudyModule[]>('cp:decks', []);
  const [deckId, setDeckId] = usePersisted<string>('cp:deck', PRESET_MODULES[0].id);
  const [nodeIndex, setNodeIndex] = usePersisted<number>('cp:node', 0);
  const [mastery, setMastery] = usePersisted<Record<string, MasteryStatus>>('cp:mastery', {});
  const [attempts, setAttempts] = usePersisted<QuizAttempt[]>('cp:attempts', []);
  const [wins, setWins] = usePersisted<number>('cp:wins', 0);
  const [onboarded, setOnboarded] = usePersisted<boolean>('cp:onboarded', false);
  const [sessions, setSessions] = usePersisted<StudySession[]>('cp:sessions', []);
  const [reviews, setReviews] = usePersisted<Record<string, ConceptReview>>('cp:reviews', {});
  const [notes, setNotes] = usePersisted<Record<string, string>>('cp:notes', {});

  const [practiceTab, setPracticeTabState] = useState<'quiz' | 'feynman'>('quiz');
  const [reviewSignal, setReviewSignal] = useState(0);
  const [toast, setToast] = useState<Toast | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const removedDeck = useRef<{ deck: StudyModule; index: number } | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  const notify = useCallback((text: string, action?: ToastAction) => {
    setToast({ id: Date.now(), text, action });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), toast.action ? 7000 : 4200);
    return () => window.clearTimeout(id);
  }, [toast]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.palette = settings.palette;
    root.dataset.textsize = settings.textSize;
    root.dataset.dyslexia = settings.dyslexia ? 'true' : 'false';
    if (settings.reducedMotion) root.dataset.reduced = 'true';
    else delete root.dataset.reduced;
  }, [settings.palette, settings.textSize, settings.reducedMotion, settings.dyslexia]);

  const modules = useMemo(
    () => [...PRESET_MODULES, ...decks].map(withBalancedQuiz).map(namespaceDeck),
    [decks]
  );
  const activeModule = modules.find((item) => item.id === deckId) ?? modules[0] ?? PRESET_MODULES[0];
  const safeIndex = Math.min(Math.max(0, nodeIndex), Math.max(0, activeModule.nodes.length - 1));
  const activeNode = activeModule.nodes[safeIndex] ?? activeModule.nodes[0] ?? null;
  const deckMissing =
    (route.name === 'learn' || route.name === 'path' || route.name === 'practice') &&
    Boolean(route.deckId) &&
    !modules.some((item) => item.id === route.deckId);
  const tier = tierOf(bandwidth);
  const masteryOf: MasteryStatus = activeNode ? mastery[activeNode.id] ?? 'not_started' : 'not_started';

  const sprintStarted = useSprint(TIER_META[tier].minutes * 60, () => {
    setWins((value) => value + 1);
    notify('Sprint complete. Stand up, look out a window, come back when you are ready.');
  });
  const sprint = sprintStarted.sprint;

  const tierRef = useRef<Tier>(tier);
  useEffect(() => {
    if (tierRef.current !== tier) {
      tierRef.current = tier;
      notify(`Cards switched to ${TIER_META[tier].name}. ${TIER_META[tier].blurb}`);
    }
  }, [tier, notify]);

  /* Keep the URL and the study state in step. A link can open a deck or a single
     concept, and the back button walks through concepts you visited. */
  useEffect(() => {
    if (route.name !== 'learn' && route.name !== 'practice' && route.name !== 'path') return;
    const targetDeck = route.deckId ? modules.find((item) => item.id === route.deckId) : undefined;
    if (route.deckId && !targetDeck) return; // App shows a clear not-found page.
    if (targetDeck && targetDeck.id !== deckId) setDeckId(targetDeck.id);
    if (route.name === 'learn' && typeof route.conceptIndex === 'number') {
      const module = targetDeck ?? modules.find((item) => item.id === deckId);
      if (module) {
        const bounded = Math.min(Math.max(0, route.conceptIndex), Math.max(0, module.nodes.length - 1));
        if (bounded !== nodeIndex) setNodeIndex(bounded);
        if (bounded !== route.conceptIndex) {
          navigate('learn', { deckId: module.id, conceptIndex: bounded, view: route.view });
        }
      }
    }
    if (route.name === 'practice' && route.tab && route.tab !== practiceTab) setPracticeTabState(route.tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.href]);

  const masteredIn = useCallback(
    (deck: StudyModule) => deck.nodes.filter((node) => mastery[node.id] === 'mastered').length,
    [mastery]
  );

  const masteredCount = masteredIn(activeModule);

  const missedIds = useMemo(() => {
    const latest = new Map<string, boolean>();
    attempts
      .filter((attempt) => attempt.moduleId === activeModule.id)
      .forEach((attempt) => latest.set(attempt.quizId, attempt.correct));
    return [...latest.entries()].filter(([, correct]) => !correct).map(([id]) => id);
  }, [attempts, activeModule.id]);

  const deckProgress = useCallback(
    (deck: StudyModule) => (deck.nodes.length ? masteredIn(deck) / deck.nodes.length : 0),
    [masteredIn]
  );

  const deckStats = useCallback(
    (deck: StudyModule): DeckStats => {
      const mastered = masteredIn(deck);
      const due = deck.nodes.filter((node) => dueToday(reviews[node.id], now)).length;
      const last = [...attempts]
        .filter((attempt) => attempt.moduleId === deck.id)
        .reduce((latest, attempt) => Math.max(latest, attempt.at), 0);
      return {
        mastered,
        total: deck.nodes.length,
        progress: deck.nodes.length ? mastered / deck.nodes.length : 0,
        due,
        lastStudied: last
      };
    },
    [masteredIn, reviews, attempts, now]
  );

  const lastStudiedFor = useCallback(
    (id: string) => {
      let last = 0;
      sessions.forEach((session) => {
        if (session.moduleId === id && session.at > last) last = session.at;
      });
      attempts.forEach((attempt) => {
        if (attempt.moduleId === id && attempt.at > last) last = attempt.at;
      });
      return last;
    },
    [sessions, attempts]
  );

  const dueConcepts = useMemo<DueConcept[]>(
    () =>
      modules
        .flatMap((deck) =>
          deck.nodes
            .map((node, index) => ({ deck, node, index, review: reviews[node.id] }))
            .filter((entry) => dueToday(entry.review, now))
            .map(({ deck, node, index, review }) => ({ deck, node, index, due: review!.due }))
        )
        .sort((a, b) => a.due - b.due),
    [modules, reviews, now]
  );

  const forecast = useMemo(() => reviewForecast(reviews, now, 7), [reviews, now]);

  const selectDeck = useCallback(
    (id: string) => {
      setDeckId(id);
      setNodeIndex(0);
      if (route.name === 'learn') navigate('learn', { deckId: id, conceptIndex: 0 });
      else if (route.name === 'path') navigate('path', { deckId: id });
      else if (route.name === 'practice') navigate('practice', { deckId: id, tab: practiceTab });
    },
    [route.name, practiceTab, setDeckId, setNodeIndex]
  );

  const openDeck = useCallback(
    (id: string) => {
      setDeckId(id);
      setNodeIndex(0);
      navigate('learn', { deckId: id, conceptIndex: 0 });
    },
    [setDeckId, setNodeIndex]
  );

  const selectNode = useCallback(
    (index: number) => {
      const bounded = Math.min(Math.max(0, index), Math.max(0, activeModule.nodes.length - 1));
      setNodeIndex(bounded);
      if (route.name === 'learn') {
        navigate('learn', { deckId: activeModule.id, conceptIndex: bounded });
      }
    },
    [activeModule.id, activeModule.nodes.length, route.name, setNodeIndex]
  );

  const openNode = useCallback(
    (index: number) => {
      selectNode(index);
      navigate('learn', { deckId: activeModule.id, conceptIndex: Math.max(0, index) });
    },
    [activeModule.id, selectNode]
  );

  const setPracticeTab = useCallback(
    (tab: 'quiz' | 'feynman') => {
      setPracticeTabState(tab);
      if (route.name === 'practice') navigate('practice', { deckId: activeModule.id, tab });
    },
    [route.name, activeModule.id]
  );

  const markMastered = useCallback(
    (nodeId: string) => {
      setMastery((prev) => (prev[nodeId] === 'mastered' ? prev : { ...prev, [nodeId]: 'mastered' }));
      setReviews((prev) => ({
        ...prev,
        [nodeId]: scheduleReview(
          prev[nodeId],
          true,
          Date.now(),
          examCountdown(profile.examDate, Date.now()) ?? undefined
        )
      }));
      if (mastery[nodeId] !== 'mastered') {
        setWins((value) => value + 1);
        notify('Saved as mastered. It will come back for a quick review.');
      }
    },
    [mastery, notify, profile.examDate, setMastery, setReviews, setWins]
  );

  const recordAttempt = useCallback(
    (attempt: QuizAttempt) => {
      setAttempts((prev) => [...prev.slice(-199), attempt]);
      if (attempt.correct) setWins((value) => value + 1);
      const quiz = activeModule.quiz.find((item) => item.id === attempt.quizId);
      const nodeId = attempt.nodeId ?? quiz?.nodeId;
      if (!nodeId) return;
      setReviews((prev) => ({
        ...prev,
        [nodeId]: scheduleReview(
          prev[nodeId],
          attempt.correct,
          Date.now(),
          examCountdown(profile.examDate, Date.now()) ?? undefined
        )
      }));
      if (attempt.correct) {
        setMastery((prev) => (prev[nodeId] === 'mastered' ? prev : { ...prev, [nodeId]: 'in_progress' }));
      }
    },
    [activeModule.quiz, profile.examDate, setAttempts, setMastery, setReviews, setWins]
  );

  const openPractice = useCallback(
    (tab: 'quiz' | 'feynman') => {
      setPracticeTabState(tab);
      navigate('practice', { deckId: activeModule.id, tab });
    },
    [activeModule.id]
  );

  const reviewMissed = useCallback(() => {
    setPracticeTabState('quiz');
    setReviewSignal((value) => value + 1);
    navigate('practice', { deckId: activeModule.id, tab: 'quiz' });
  }, [activeModule.id]);

  const reviewDue = useCallback(() => {
    const first = dueConcepts[0];
    if (!first) {
      notify('Nothing is due right now. Open a new card instead.');
      return;
    }
    setDeckId(first.deck.id);
    setNodeIndex(first.index);
    navigate('learn', { deckId: first.deck.id, conceptIndex: first.index });
  }, [dueConcepts, notify, setDeckId, setNodeIndex]);

  const shortenTo = useCallback(
    (nodeId?: string) => {
      setBandwidth(25);
      const index = nodeId ? activeModule.nodes.findIndex((node) => node.id === nodeId) : -1;
      if (index >= 0) setNodeIndex(index);
      navigate('learn', {
        deckId: activeModule.id,
        conceptIndex: index >= 0 ? index : safeIndex
      });
    },
    [activeModule.id, activeModule.nodes, safeIndex, setBandwidth, setNodeIndex]
  );

  const trackStudySeconds = useCallback(
    (seconds: number, kind: SessionKind, moduleId?: string) => {
      const minutes = Math.floor(seconds / 60);
      if (minutes < 1) return;
      setSessions((prev) => [
        ...prev.slice(-799),
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          at: Date.now(),
          minutes,
          kind,
          moduleId
        }
      ]);
    },
    [setSessions]
  );

  const saveNote = useCallback(
    (nodeId: string, text: string) => {
      const clean = text.slice(0, 600);
      setNotes((prev) => {
        if (!clean.trim()) {
          if (!(nodeId in prev)) return prev;
          const next = { ...prev };
          delete next[nodeId];
          return next;
        }
        if (prev[nodeId] === clean) return prev;
        return { ...prev, [nodeId]: clean };
      });
    },
    [setNotes]
  );

  const noteFor = useCallback((nodeId: string) => notes[nodeId] ?? '', [notes]);
  const reviewFor = useCallback((nodeId: string) => reviews[nodeId], [reviews]);

  const addDeck = useCallback(
    (deck: StudyModule) => {
      setDecks((prev) => [deck, ...prev]);
      setDeckId(deck.id);
      setNodeIndex(0);
      navigate('learn', { deckId: deck.id, conceptIndex: 0 });
    },
    [setDeckId, setDecks, setNodeIndex]
  );

  const removeDeck = useCallback(
    (id: string) => {
      // The visible module has namespaced ids. Keep the original deck for Undo,
      // so restoring it does not namespace the same ids a second time.
      const target = modules.find((deck) => deck.id === id);
      const raw = decks.find((deck) => deck.id === id);
      const rawIndex = decks.findIndex((deck) => deck.id === id);
      setDecks((prev) => prev.filter((deck) => deck.id !== id));
      if (id === activeModule.id) {
        setDeckId(PRESET_MODULES[0].id);
        setNodeIndex(0);
        if (route.name === 'learn') {
          navigate('learn', { deckId: PRESET_MODULES[0].id, conceptIndex: 0 });
        } else if (route.name === 'practice') {
          navigate('practice', { deckId: PRESET_MODULES[0].id, tab: practiceTab });
        }
      }
      if (target && raw && target.source !== 'preset') {
        removedDeck.current = { deck: raw, index: Math.max(0, rawIndex) };
        notify(`“${target.title}” removed.`, {
          label: 'Undo',
          run: () => {
            const restored = removedDeck.current;
            if (!restored) return;
            setDecks((prev) => {
              const next = [...prev];
              next.splice(Math.min(restored.index, next.length), 0, restored.deck);
              return next;
            });
            removedDeck.current = null;
            notify('Deck restored.');
          }
        });
      }
    },
    [activeModule.id, decks, modules, notify, practiceTab, route.name, setDeckId, setDecks, setNodeIndex]
  );

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => setSettings((prev) => ({ ...prev, ...patch })),
    [setSettings]
  );

  const saveProfile = useCallback(
    (patch: Partial<Profile>) => setProfile((prev) => ({ ...prev, ...patch })),
    [setProfile]
  );

  const resetAll = useCallback(() => {
    try {
      localStorage.clear();
    } catch {
      /* nothing to clear */
    }
    setSettings(DEFAULT_SETTINGS);
    setProfile(DEFAULT_PROFILE);
    setBandwidth(58);
    setDecks([]);
    setDeckId(PRESET_MODULES[0].id);
    setNodeIndex(0);
    setMastery({});
    setAttempts([]);
    setWins(0);
    setSessions([]);
    setReviews({});
    setNotes({});
    setPracticeTabState('quiz');
    setReviewSignal(0);
    setOnboarded(false);
    setNow(Date.now());
    navigate('today');
    notify('Back to a clean start.');
  }, [
    notify,
    setAttempts,
    setBandwidth,
    setDeckId,
    setDecks,
    setMastery,
    setNodeIndex,
    setNotes,
    setOnboarded,
    setProfile,
    setReviews,
    setSessions,
    setSettings,
    setWins
  ]);

  const completeOnboarding = useCallback(
    (input: OnboardingInput) => {
      setProfile({
        name: input.name.trim().slice(0, 40),
        examDate: input.examDate,
        target: input.target,
        dailyMinutes: input.dailyMinutes,
        createdAt: Date.now()
      });
      setBandwidth(input.bandwidth);
      setOnboarded(true);
      setNow(Date.now());
      navigate('today');
      notify('Your plan is ready. Start with one card.');
    },
    [notify, setBandwidth, setOnboarded, setProfile]
  );

  const skipOnboarding = useCallback(() => setOnboarded(true), [setOnboarded]);

  const exportPayload = useCallback(
    () =>
      buildBackup({
        settings: { ...settings, apiKey: '' },
        profile,
        energy: bandwidth,
        decks,
        deck: activeModule.id,
        node: safeIndex,
        mastery,
        attempts,
        wins,
        sessions,
        reviews,
        notes,
        onboarded
      }),
    [
      activeModule.id,
      attempts,
      bandwidth,
      decks,
      mastery,
      notes,
      onboarded,
      profile,
      reviews,
      safeIndex,
      sessions,
      settings,
      wins
    ]
  );

  const importPayload = useCallback(
    (value: unknown): string | null => {
      const error = validateBackup(value);
      if (error) return error;
      const data = (value as BackupPayload).data;
      try {
        setSettings({ ...DEFAULT_SETTINGS, ...(data.settings as Partial<Settings>), apiKey: settings.apiKey });
        setProfile({ ...DEFAULT_PROFILE, ...(data.profile as Partial<Profile>) });
        if (Array.isArray(data.decks)) setDecks(data.decks as StudyModule[]);
        if (Array.isArray(data.attempts)) setAttempts(data.attempts as QuizAttempt[]);
        if (Array.isArray(data.sessions)) setSessions(data.sessions as StudySession[]);
        if (data.reviews && typeof data.reviews === 'object')
          setReviews(data.reviews as Record<string, ConceptReview>);
        if (data.mastery && typeof data.mastery === 'object')
          setMastery(data.mastery as Record<string, MasteryStatus>);
        if (data.notes && typeof data.notes === 'object') setNotes(data.notes as Record<string, string>);
        if (typeof data.wins === 'number') setWins(data.wins);
        if (typeof data.energy === 'number') setBandwidth(Math.min(100, Math.max(0, data.energy)));
        if (typeof data.onboarded === 'boolean') setOnboarded(data.onboarded);
        if (typeof data.deck === 'string') setDeckId(data.deck);
        if (typeof data.node === 'number') setNodeIndex(Math.max(0, data.node));
        setNow(Date.now());
        navigate('today');
        notify('Backup restored on this device.');
        return null;
      } catch {
        return 'The backup opened, but its data could not be applied.';
      }
    },
    [
      notify,
      setAttempts,
      setBandwidth,
      setDeckId,
      setDecks,
      setMastery,
      setNodeIndex,
      setNotes,
      setOnboarded,
      setProfile,
      setReviews,
      setSessions,
      setSettings,
      setWins,
      settings.apiKey
    ]
  );

  const plan = useMemo<PlanSummary>(() => {
    const stats = dailyStats(sessions, attempts, now);
    const readToday = sessions.some(
      (session) => session.kind === 'read' && dayKey(session.at) === dayKey(now)
    );
    const streak = currentStreak(studyDays(sessions, attempts), now);
    const examDays = examCountdown(profile.examDate, now);
    const floorDone = floorMet(sessions, attempts, now);
    const nextUnmastered = activeModule.nodes.findIndex((node) => mastery[node.id] !== 'mastered');
    const readIndex = nextUnmastered >= 0 ? nextUnmastered : safeIndex;
    const readTask: PlanTask = {
      id: 'read',
      title: 'Read one card',
      detail: readToday ? 'One concept. Done for today.' : 'One concept.',
      label: 'Open card',
      done: readToday,
      run: () => openNode(readIndex)
    };
    const checkTask: PlanTask = {

      id: 'check',
      title: 'Answer one recall check',
      detail: stats.checks ? 'Four questions. Done for today.' : 'Four questions.',
      label: 'Start check',
      done: stats.checks > 0,
      run: () => openPractice('quiz')
    };
    const reviewTask: PlanTask = {
      id: 'review',
      title: `Review ${dueConcepts.length} card${dueConcepts.length > 1 ? 's' : ''} due today`,
      detail: `About ${Math.max(1, dueConcepts.length)} min.`,
      label: 'Review',
      done: false,
      run: reviewDue
    };
    const tasks: PlanTask[] = dueConcepts.length
      ? [reviewTask, readTask, checkTask]
      : [readTask, checkTask];
    return {
      minutesToday: stats.minutes,
      minutesWeek: weekMinutes(sessions, now),
      checksToday: stats.checks,
      goalMinutes: profile.dailyMinutes,
      streak,
      dueCount: dueConcepts.length,
      examDays,
      floorDone,
      tasks
    };
  }, [
    activeModule.nodes,
    attempts,
    dueConcepts.length,
    mastery,
    now,
    openNode,
    openPractice,
    profile.dailyMinutes,
    profile.examDate,
    reviewDue,
    safeIndex,
    sessions
  ]);

  const nextStep = useMemo<NextStep>(() => {
    if (dueConcepts.length) {
      const first = dueConcepts[0];
      const label = first.node.title.replace(/^\d+[.)]\s*/, '');
      return {
        title: `Review “${label}”`,
        body: 'This card is due for review today. A quick recall now is worth more than rereading a new chapter.',
        label: 'Review now',
        action: reviewDue
      };
    }
    if (missedIds.length) {
      return {
        title: `Review ${missedIds.length} missed question${missedIds.length > 1 ? 's' : ''}`,
        body: 'A second pass on the ones you missed is worth more than a new concept right now.',
        label: 'Review now',
        action: reviewMissed
      };
    }
    if (!activeNode) {
      return {
        title: 'Build a deck from your notes',
        body: 'Paste a page of notes and CogniPace makes cards, key terms and a check.',
        label: 'Build a deck',
        action: () => navigate('build')
      };
    }
    if (activeModule.nodes.length && masteredCount === activeModule.nodes.length) {
      return {
        title: 'Deck cleared',
        body: 'Explain one concept with no notes. If it holds, you own it.',
        label: 'Explain it back',
        action: () => openPractice('feynman')
      };
    }
    const nextIndex = activeModule.nodes.findIndex((node) => mastery[node.id] !== 'mastered');
    const label = activeModule.nodes[Math.max(0, nextIndex)]?.title.replace(/^\d+[.)]\s*/, '') ?? '';
    return {
      title: `Read “${label}”`,
      body:
        tier === 'low'
          ? 'One short card. Then stop, even if you feel fine.'
          : 'The next concept that has not stuck yet.',
      label: 'Open the card',
      action: () => openNode(Math.max(0, nextIndex))
    };
  }, [
    activeModule.nodes,
    activeNode,
    dueConcepts,
    masteredCount,
    mastery,
    missedIds.length,
    openPractice,
    openNode,
    reviewDue,
    reviewMissed,
    tier
  ]);

  const value: StudyValue = {
    settings,
    updateSettings,
    resetAll,
    profile,
    saveProfile,
    bandwidth,
    setBandwidth,
    tier,
    modules,
    decks,
    activeModule,
    activeNode,
    nodeIndex: safeIndex,
    mastery,
    masteryOf,
    masteredIn,
    masteredCount,
    missedIds,
    wins,
    attempts,
    practiceTab,
    setPracticeTab,
    reviewSignal,
    sprint,
    sprintStart: sprintStarted.start,
    sprintPause: sprintStarted.pause,
    sprintReset: () => sprintStarted.reset(),
    sprintAdd: sprintStarted.addMinutes,
    sessions,
    reviews,
    notes,
    reviewFor,
    noteFor,
    saveNote,
    dueConcepts,
    forecast,
    plan,
    deckStats,
    deckMissing,
    lastStudiedFor,
    trackStudySeconds,
    selectDeck,
    openDeck,
    selectNode,
    openNode,
    shortenTo,
    markMastered,
    recordAttempt,
    openPractice,
    reviewMissed,
    reviewDue,
    addDeck,
    removeDeck,
    nextStep,
    deckProgress,
    onboarded,
    completeOnboarding,
    skipOnboarding,
    exportPayload,
    importPayload,
    toast,
    notify
  };

  return <StudyContext.Provider value={value}>{children}</StudyContext.Provider>;
}

export function useStudy() {
  const value = useContext(StudyContext);
  if (!value) throw new Error('useStudy must be used inside StudyProvider');
  return value;
}

/**
 * Adds real minutes to the study log while a page is open and visible.
 * A partial minute is not counted, so the numbers stay honest.
 */
export function useStudyClock(kind: SessionKind, moduleId?: string) {
  const { trackStudySeconds } = useStudy();
  useEffect(() => {
    let seconds = 0;
    const id = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      seconds += 15;
      if (seconds >= 60) {
        trackStudySeconds(seconds, kind, moduleId);
        seconds = 0;
      }
    }, 15_000);
    return () => window.clearInterval(id);
  }, [kind, moduleId, trackStudySeconds]);
}
