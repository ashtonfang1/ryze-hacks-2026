import { useCallback, useEffect, useRef, useState } from 'react';

/* One shared scroll lock for every dialog. Opening search from the More sheet
   used to restore the wrong overflow value and leave the page frozen. */
let scrollLocks = 0;
let overflowBeforeLock = '';

function lockBodyScroll() {
  if (typeof document === 'undefined') return;
  if (scrollLocks === 0) overflowBeforeLock = document.body.style.overflow;
  scrollLocks += 1;
  document.body.style.overflow = 'hidden';
}

function unlockBodyScroll() {
  if (typeof document === 'undefined') return;
  scrollLocks = Math.max(0, scrollLocks - 1);
  if (scrollLocks === 0) document.body.style.overflow = overflowBeforeLock;
}

/**
 * Focus trap for dialogs: focuses the first control (or [data-autofocus]),
 * keeps Tab inside, closes on Escape, locks body scroll and restores focus.
 */
export function useFocusTrap<T extends HTMLElement>(active: boolean, onClose: () => void) {
  const ref = useRef<T>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    if (!active) return;
    const node = ref.current;
    if (!node) return;
    const previous = document.activeElement as HTMLElement | null;

    const focusable = () =>
      Array.from(
        node.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);

    const preferred = node.querySelector<HTMLElement>('[data-autofocus]');
    (preferred ?? focusable()[0])?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        closeRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const items = focusable();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKey, true);
    lockBodyScroll();

    return () => {
      document.removeEventListener('keydown', onKey, true);
      unlockBodyScroll();
      previous?.focus?.();
    };
  }, [active]);

  return ref;
}

export function usePersisted<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return initial;
      const parsed = JSON.parse(raw) as T;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed) && initial && typeof initial === 'object' && !Array.isArray(initial)) {
        return { ...(initial as object), ...(parsed as object) } as T;
      }
      return parsed;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage can be full or blocked; the session still works */
    }
  }, [key, value]);

  return [value, setValue] as const;
}

export function useSpeech(rate: number) {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [state, setState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const utterance = useRef<SpeechSynthesisUtterance | null>(null);
  const rateRef = useRef(rate);
  rateRef.current = rate;

  const stop = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setState('idle');
  }, [supported]);

  const speak = useCallback(
    (text: string) => {
      if (!supported || !text.trim()) return;
      window.speechSynthesis.cancel();
      const next = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => /en-(US|GB)/i.test(v.lang) && /Samantha|Google|Daniel|Serena|Natural/i.test(v.name)) ??
        voices.find((v) => /^en/i.test(v.lang));
      if (preferred) next.voice = preferred;
      next.rate = Math.min(1.6, Math.max(0.6, rateRef.current));
      next.pitch = 1;
      next.onend = () => setState('idle');
      next.onerror = () => setState('idle');
      utterance.current = next;
      window.speechSynthesis.speak(next);
      setState('playing');
    },
    [supported]
  );

  const toggle = useCallback(
    (text: string) => {
      if (!supported) return;
      if (state === 'playing') {
        window.speechSynthesis.pause();
        setState('paused');
        return;
      }
      if (state === 'paused') {
        window.speechSynthesis.resume();
        setState('playing');
        return;
      }
      speak(text);
    },
    [speak, state, supported]
  );

  useEffect(() => {
    return () => {
      if (supported) window.speechSynthesis.cancel();
    };
  }, [supported]);

  return { supported, state, speak, stop, toggle };
}

export interface Sprint {
  length: number;
  remaining: number;
  running: boolean;
}

export function useSprint(lengthSeconds: number, onComplete: () => void) {
  const [sprint, setSprint] = useState<Sprint>({
    length: lengthSeconds,
    remaining: lengthSeconds,
    running: false
  });
  const completed = useRef(false);
  const startRef = useRef(onComplete);
  startRef.current = onComplete;

  useEffect(() => {
    setSprint((prev) => {
      if (prev.running) return prev;
      const untouched = prev.remaining === prev.length;
      const finished = prev.remaining === 0;
      if (!untouched && !finished) return prev;
      return { length: lengthSeconds, remaining: lengthSeconds, running: false };
    });
    completed.current = false;
  }, [lengthSeconds]);

  useEffect(() => {
    if (!sprint.running) return;
    const id = window.setInterval(() => {
      setSprint((prev) => {
        if (!prev.running) return prev;
        if (prev.remaining <= 1) return { ...prev, remaining: 0, running: false };
        return { ...prev, remaining: prev.remaining - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [sprint.running]);

  useEffect(() => {
    if (sprint.remaining === 0 && !sprint.running && !completed.current) {
      completed.current = true;
      startRef.current();
    }
  }, [sprint.remaining, sprint.running]);

  const start = useCallback(() => {
    setSprint((prev) => {
      const remaining = prev.remaining <= 0 ? prev.length : prev.remaining;
      completed.current = false;
      return { ...prev, remaining, running: true };
    });
  }, []);

  const pause = useCallback(() => {
    setSprint((prev) => ({ ...prev, running: false }));
  }, []);

  const reset = useCallback(
    (nextLength?: number) => {
      const length = nextLength ?? lengthSeconds;
      completed.current = false;
      setSprint({ length, remaining: length, running: false });
    },
    [lengthSeconds]
  );

  const addMinutes = useCallback((minutes: number) => {
    setSprint((prev) => ({
      ...prev,
      length: Math.max(60, prev.length + minutes * 60),
      remaining: Math.max(60, prev.remaining + minutes * 60)
    }));
  }, []);

  return { sprint, start, pause, reset, addMinutes };
}

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** The browser fires this once, often before the Settings page exists. */
let deferredInstall: InstallPromptEvent | null = null;
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstall = event as InstallPromptEvent;
    window.dispatchEvent(new Event('cp:installable'));
  });
  window.addEventListener('appinstalled', () => {
    deferredInstall = null;
    window.dispatchEvent(new Event('cp:installed'));
  });
}

/** Reads the install prompt captured at app start. */
export function useInstallPrompt() {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(deferredInstall);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setInstalled(window.matchMedia('(display-mode: standalone)').matches);
    const onAvailable = () => setPromptEvent(deferredInstall);
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
    };
    window.addEventListener('cp:installable', onAvailable);
    window.addEventListener('cp:installed', onInstalled);
    return () => {
      window.removeEventListener('cp:installable', onAvailable);
      window.removeEventListener('cp:installed', onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    if (!promptEvent) return false;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === 'accepted') {
      deferredInstall = null;
      setPromptEvent(null);
    }
    return choice.outcome === 'accepted';
  }, [promptEvent]);

  return { available: Boolean(promptEvent), installed, install };
}

export function useSpeechRecognition(onText: (text: string) => void) {
  const supported =
    typeof window !== 'undefined' &&
    Boolean((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  const [listening, setListening] = useState(false);
  const recognition = useRef<any>(null);

  const toggle = useCallback(() => {
    if (!supported) return;
    if (listening && recognition.current) {
      recognition.current.stop();
      setListening(false);
      return;
    }
    const Ctor = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.continuous = false;
    rec.onstart = () => setListening(true);
    rec.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? '';
      if (transcript) onText(transcript);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognition.current = rec;
    rec.start();
  }, [listening, onText, supported]);

  return { supported, listening, toggle };
}
