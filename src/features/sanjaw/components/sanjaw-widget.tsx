"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import {
  Check,
  Copy,
  Pause,
  Play,
  RotateCcw,
  Send,
  Share2,
  Square,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
} from "lucide-react";
import { ClubCrest } from "@/components/ui/club-crest";
import type { Locale } from "@/i18n/config";
import { cn } from "@/lib/cn";
import type {
  ChatMessage,
  Citation,
  QuickAction,
  SanjawCard,
  SanjawStreamEvent,
} from "../types";
import { MarkdownText } from "./markdown-text";
import { useSanjawMotion } from "./use-motion";

const SESSION_KEY = "sanjaw-session";
const MESSAGES_KEY = "sanjaw-messages";
const CONSENT_KEY = "sanjaw-memory";

const copy = {
  am: {
    open: "ሳንጃውን ክፈት",
    close: "ውይይቱን ዝጋ",
    name: "ሳንጃው",
    role: "የቅዱስ ጊዮርጊስ አጃቢ",
    greeting:
      "ሰላም። እኔ ሳንጃው ነኝ — የቅዱስ ጊዮርጊስ ታማኝ ደጋፊ። ስለ ክለቡ፣ ስለ ጨዋታ ወይም በጣቢያው ላይ የት እንደምትሄድ ጠይቀኝ።",
    placeholder: "በአማርኛ ወይም በእንግሊዝኛ ጻፍ…",
    send: "ላክ",
    stop: "አቁም",
    clear: "አጽዳ",
    confirmClear: "አጽዳ?",
    copy: "ቅዳ",
    copied: "ተቀድቷል",
    share: "አጋራ",
    retry: "እንደገና",
    regenerate: "እንደገና ጻፍ",
    motionOn: "እንቅስቃሴ በርቷል",
    motionOff: "እንቅስቃሴ ጠፍቷል",
    pause: "አቁም",
    resume: "ቀጥል",
    memory: "ይህን ውይይት አስታውስ",
    memoryHint: "ከዚህ መሣሪያ ውጭ አይጋራም። በፈለግህ ጊዜ ትሰርዘዋለህ።",
    you: "አንተ",
    sources: "ምንጮች",
    suggestions: "ሐሳቦች",
    error: "መልስ ማምጣት አልተሳካም።",
    stopped: "መልሱ ቆሟል።",
    thanks: "አመሰግናለሁ",
    archived: "የማህደር መረጃ",
    liveUnavailable: "ቀጥታ ውጤት የለም",
    scheduled: "ተይዟል",
    completed: "ተጠናቋል",
  },
  en: {
    open: "Open Sanjaw",
    close: "Close conversation",
    name: "Sanjaw",
    role: "Saint George companion",
    greeting:
      "Hello. I'm Sanjaw — a Saint George supporter through and through. Ask me about the club, a match, or where to go on the site.",
    placeholder: "Write in Amharic or English…",
    send: "Send",
    stop: "Stop",
    clear: "Clear",
    confirmClear: "Clear?",
    copy: "Copy",
    copied: "Copied",
    share: "Share",
    retry: "Retry",
    regenerate: "Regenerate",
    motionOn: "Motion on",
    motionOff: "Motion off",
    pause: "Pause",
    resume: "Resume",
    memory: "Remember this chat",
    memoryHint: "It stays on this server for this browser only, and you can delete it.",
    you: "You",
    sources: "Sources",
    suggestions: "Suggestions",
    error: "I couldn't fetch a reply.",
    stopped: "Reply stopped.",
    thanks: "Thanks",
    archived: "Archived",
    liveUnavailable: "Live score unavailable",
    scheduled: "Scheduled",
    completed: "Full time",
  },
} as const;

/**
 * Either locale's UI copy. The two `copy` objects are `as const`, so their
 * literal types differ; helpers accept the shared shape instead of one locale.
 */
type SanjawLabels = Record<keyof (typeof copy)["en"], string>;

const suggestions: Record<Locale, QuickAction[]> = {
  am: [
    { id: "history", label: "የክለቡ ታሪክ", prompt: "የቅዱስ ጊዮርጊስ ታሪክ ንገረኝ" },
    { id: "fixture", label: "ቀጣይ ጨዋታ", prompt: "ቀጣይ ጨዋታ መቼ ነው?" },
    { id: "squad", label: "ተጫዋቾች", prompt: "የቡድኑን ተጫዋቾች አሳየኝ" },
    { id: "news", label: "ዜና", prompt: "የክለቡ ዜና ምን አለ?" },
  ],
  en: [
    { id: "history", label: "Club history", prompt: "Tell me the history of Saint George" },
    { id: "fixture", label: "Next match", prompt: "When is the next match?" },
    { id: "squad", label: "Squad", prompt: "Show me the squad" },
    { id: "news", label: "News", prompt: "What club news is there?" },
  ],
};

function readStorage(storage: Storage, key: string): string | null {
  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(storage: Storage, key: string, value: string): void {
  try {
    storage.setItem(key, value);
  } catch {
    // Private mode can reject storage. The chat still works for this visit.
  }
}

function removeStorage(storage: Storage, key: string): void {
  try {
    storage.removeItem(key);
  } catch {
    // Ignore storage failures.
  }
}

function createSessionId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * The conversation this browser already holds: an anonymous session id, the
 * restored turns, and whether the visitor consented to server-side memory.
 * Read as an external store so the widget never hydrates it inside an effect.
 */
type PersistedSession = {
  id: string;
  messages: ChatMessage[];
  memoryConsent: boolean;
};

const EMPTY_SESSION: PersistedSession = {
  id: "",
  messages: [],
  memoryConsent: false,
};

let persistedSession: PersistedSession | null = null;

function loadPersistedSession(): PersistedSession {
  const id = readStorage(window.sessionStorage, SESSION_KEY) ?? createSessionId();
  writeStorage(window.sessionStorage, SESSION_KEY, id);

  let messages: ChatMessage[] = [];
  const stored = readStorage(window.sessionStorage, MESSAGES_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as ChatMessage[];
      if (Array.isArray(parsed)) {
        messages = parsed.filter((message) => !message.streaming && message.content);
      }
    } catch {
      removeStorage(window.sessionStorage, MESSAGES_KEY);
    }
  }

  return {
    id,
    messages,
    memoryConsent: readStorage(window.localStorage, CONSENT_KEY) === "yes",
  };
}

/** Resolves the persisted session exactly once, on the first client subscribe. */
function subscribeSession(onChange: () => void): () => void {
  if (persistedSession === null) {
    persistedSession = loadPersistedSession();
    onChange();
  }
  return () => undefined;
}

function getSessionSnapshot(): PersistedSession {
  return persistedSession ?? EMPTY_SESSION;
}

function getServerSessionSnapshot(): PersistedSession {
  return EMPTY_SESSION;
}

function freshnessLabel(
  freshness: Extract<SanjawCard, { kind: "match" }>["freshness"],
  labels: SanjawLabels,
): string {
  if (freshness === "live-unavailable") return labels.liveUnavailable;
  if (freshness === "scheduled") return labels.scheduled;
  if (freshness === "completed") return labels.completed;
  return labels.archived;
}

/**
 * Sanjaw — the goalkeeper's-net launcher and stadium conversation panel.
 */
export function SanjawWidget({ locale }: { locale: Locale }) {
  const labels = copy[locale];
  const titleId = useId();
  const motionState = useSanjawMotion();
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<string | null>(null);
  const [memoryConsent, setMemoryConsent] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, "up" | "down">>({});
  const [keyboardInset, setKeyboardInset] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const streaming = messages.some((message) => message.streaming);

  const session = useSyncExternalStore(
    subscribeSession,
    getSessionSnapshot,
    getServerSessionSnapshot,
  );
  const sessionId = session.id;

  // The persisted session resolves after mount, so the first render shows the
  // server snapshot. Deriving the conversation from the store during render is
  // React's supported pattern; seeding it in an effect would cascade a render.
  if (!hydrated && session.id) {
    setHydrated(true);
    setMessages(session.messages);
    setMemoryConsent(session.memoryConsent);
  }

  useEffect(() => {
    if (!hydrated) return;
    const settled = messages.filter((message) => !message.streaming);
    writeStorage(window.sessionStorage, MESSAGES_KEY, JSON.stringify(settled));
  }, [messages, hydrated]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      window.removeEventListener("keydown", onKey);
      window.cancelAnimationFrame(frame);
    };
  }, [open]);

  useEffect(() => {
    if (open) return;
    launcherRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const viewport = window.visualViewport;
    if (!viewport) return;
    const sync = () => {
      const inset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      setKeyboardInset(inset);
    };
    sync();
    viewport.addEventListener("resize", sync);
    viewport.addEventListener("scroll", sync);
    return () => {
      viewport.removeEventListener("resize", sync);
      viewport.removeEventListener("scroll", sync);
    };
  }, [open]);

  function patchAssistant(id: string, update: (message: ChatMessage) => ChatMessage) {
    setMessages((current) =>
      current.map((message) => (message.id === id ? update(message) : message)),
    );
  }

  async function send(text: string, prior: ChatMessage[]) {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;
    const user: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    const assistantId = crypto.randomUUID();
    const assistant: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      createdAt: new Date().toISOString(),
      streaming: true,
    };
    setMessages([...prior, user, assistant]);
    setDraft("");
    setStatus(null);
    setConfirmClear(false);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch("/api/sanjaw/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: [...prior, user]
            .filter((message) => message.content.trim().length > 0)
            .map((message) => ({ role: message.role, content: message.content })),
          locale,
          sessionId: sessionId || undefined,
          memoryConsent,
        }),
      });

      const contentType = response.headers.get("content-type") ?? "";
      if (!response.ok || !contentType.includes("ndjson") || !response.body) {
        patchAssistant(assistantId, (message) => ({
          ...message,
          streaming: false,
          error: {
            code: String(response.status),
            message: labels.error,
            retryable: response.status !== 400,
          },
        }));
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as SanjawStreamEvent;
          applyEvent(assistantId, event);
        }
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        patchAssistant(assistantId, (message) => ({
          ...message,
          streaming: false,
          content: message.content || labels.stopped,
        }));
      } else {
        patchAssistant(assistantId, (message) => ({
          ...message,
          streaming: false,
          error: { code: "network", message: labels.error, retryable: true },
        }));
      }
    } finally {
      setStatus(null);
      abortRef.current = null;
      patchAssistant(assistantId, (message) => ({ ...message, streaming: false }));
    }
  }

  function applyEvent(assistantId: string, event: SanjawStreamEvent) {
    if (event.type === "status") {
      setStatus(event.label);
      return;
    }
    if (event.type === "delta") {
      patchAssistant(assistantId, (message) => ({
        ...message,
        content: message.content + event.text,
      }));
      return;
    }
    if (event.type === "citations") {
      patchAssistant(assistantId, (message) => ({
        ...message,
        citations: event.citations,
      }));
      return;
    }
    if (event.type === "cards") {
      patchAssistant(assistantId, (message) => ({ ...message, cards: event.cards }));
      return;
    }
    if (event.type === "tool") {
      patchAssistant(assistantId, (message) => ({
        ...message,
        tools: [...(message.tools ?? []), event.tool],
      }));
      return;
    }
    if (event.type === "error") {
      patchAssistant(assistantId, (message) => ({
        ...message,
        streaming: false,
        error: {
          code: event.code,
          message: event.message,
          retryable: event.retryable,
        },
      }));
    }
  }

  function stop() {
    abortRef.current?.abort();
  }

  function regenerate() {
    const lastAssistant = [...messages].reverse().find((message) => message.role === "assistant");
    const lastUserIndex = messages.findLastIndex((message) => message.role === "user");
    if (!lastAssistant || lastUserIndex < 0) return;
    const prompt = messages[lastUserIndex]?.content ?? "";
    const prior = messages.slice(0, lastUserIndex);
    void send(prompt, prior);
  }

  async function clearConversation() {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    abortRef.current?.abort();
    setMessages([]);
    setStatus(null);
    setConfirmClear(false);
    removeStorage(window.sessionStorage, MESSAGES_KEY);
    if (sessionId) {
      await fetch(`/api/sanjaw/chat?sessionId=${encodeURIComponent(sessionId)}`, {
        method: "DELETE",
      }).catch(() => undefined);
    }
  }

  async function onShare(message: ChatMessage) {
    const text = message.content;
    if (navigator.share) {
      try {
        await navigator.share({ title: labels.name, text });
        return;
      } catch {
        // Fall through to the clipboard when share is dismissed or unsupported.
      }
    }
    await onCopy(message);
  }

  async function onCopy(message: ChatMessage) {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedId(message.id);
      window.setTimeout(() => setCopiedId((current) => (current === message.id ? null : current)), 1600);
    } catch {
      setCopiedId(null);
    }
  }

  async function onFeedback(message: ChatMessage, rating: "up" | "down") {
    setFeedback((current) => ({ ...current, [message.id]: rating }));
    await fetch("/api/sanjaw/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sessionId: sessionId || undefined,
        messageId: message.id,
        rating,
      }),
    }).catch(() => undefined);
  }

  function onMemory(next: boolean) {
    setMemoryConsent(next);
    writeStorage(window.localStorage, CONSENT_KEY, next ? "yes" : "no");
    if (!next && sessionId) {
      void fetch(`/api/sanjaw/chat?sessionId=${encodeURIComponent(sessionId)}`, {
        method: "DELETE",
      }).catch(() => undefined);
    }
  }

  const prompts = suggestions[locale].filter((item) => {
    const lastUser = [...messages].reverse().find((message) => message.role === "user");
    return lastUser?.content !== item.prompt;
  });

  return (
    <div data-sanjaw-motion={motionState.motion ? "on" : "off"}>
      {open ? (
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className={cn(
            "sanjaw-anim sanjaw-panel pointer-events-auto fixed z-50 flex flex-col overflow-hidden bg-[#101010] text-ivory-100 shadow-raised",
            "inset-0 lg:inset-auto lg:bottom-6 lg:right-6 lg:h-[min(40rem,calc(100dvh-3rem))] lg:w-[26rem] lg:rounded-2xl lg:border lg:border-white/10",
          )}
          style={{ paddingBottom: keyboardInset > 0 ? keyboardInset : undefined }}
        >
          <header className="relative shrink-0 overflow-hidden border-b border-white/10 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
            <div
              aria-hidden
              className="sanjaw-anim sanjaw-flood pointer-events-none absolute -left-6 -top-10 h-28 w-40 bg-[radial-gradient(circle,rgba(255,212,59,0.55),transparent_68%)]"
            />
            <div
              aria-hidden
              className="sanjaw-anim sanjaw-flood pointer-events-none absolute -right-8 -top-12 h-32 w-44 bg-[radial-gradient(circle,rgba(181,31,43,0.5),transparent_70%)]"
            />
            <div className="relative flex items-center gap-3">
              <ClubCrest className="h-10 w-9" title={labels.name} />
              <div className="min-w-0 flex-1">
                <h2 id={titleId} className="font-display text-title-sm leading-none text-ivory-50">
                  {labels.name}
                </h2>
                <p className="mt-1 text-caption text-club-300">{labels.role}</p>
              </div>
              <button
                type="button"
                onClick={motionState.toggleEnabled}
                aria-pressed={motionState.enabled}
                className="rounded-pill border border-white/15 px-2.5 py-1 text-micro font-semibold tracking-wide text-ivory-100/80 hover:border-club-400/60 hover:text-club-300"
              >
                {motionState.enabled ? labels.motionOn : labels.motionOff}
              </button>
              {motionState.enabled ? (
                <button
                  type="button"
                  onClick={motionState.togglePaused}
                  aria-pressed={motionState.paused}
                  aria-label={motionState.paused ? labels.resume : labels.pause}
                  className="flex h-8 w-8 items-center justify-center rounded-pill border border-white/15 text-ivory-100/80 hover:text-club-300"
                >
                  {motionState.paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={labels.close}
                className="flex h-8 w-8 items-center justify-center rounded-pill bg-white/10 text-ivory-50 hover:bg-heritage-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 py-4">
            {messages.length === 0 ? (
              <div className="sanjaw-anim sanjaw-message rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                <p className="text-body-sm leading-relaxed text-ivory-50">{labels.greeting}</p>
              </div>
            ) : null}

            {messages.map((message) => (
              <article
                key={message.id}
                className={cn(
                  "sanjaw-anim sanjaw-message max-w-[95%] rounded-xl px-3.5 py-2.5",
                  message.role === "user"
                    ? "ms-auto bg-heritage-500 text-ivory-50"
                    : "border border-white/10 bg-[#171717] text-ivory-100",
                )}
                aria-busy={message.streaming || undefined}
              >
                <p className="mb-1 text-micro font-semibold tracking-[0.12em] text-club-300">
                  {message.role === "user" ? labels.you : labels.name}
                </p>
                {message.content ? (
                  message.role === "assistant" ? (
                    <MarkdownText text={message.content} />
                  ) : (
                    <p className="text-body-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                  )
                ) : message.streaming ? (
                  <span className="flex h-5 items-center gap-1" aria-hidden>
                    <i className="sanjaw-anim sanjaw-typing h-1.5 w-1.5 rounded-pill bg-club-400" />
                    <i className="sanjaw-anim sanjaw-typing h-1.5 w-1.5 rounded-pill bg-club-400 [animation-delay:160ms]" />
                    <i className="sanjaw-anim sanjaw-typing h-1.5 w-1.5 rounded-pill bg-club-400 [animation-delay:320ms]" />
                  </span>
                ) : null}

                {message.cards && message.cards.length > 0 ? (
                  <div className="mt-3 space-y-2">
                    {message.cards.map((card, index) => (
                      <SanjawCardView key={`${card.kind}-${index}`} card={card} labels={labels} />
                    ))}
                  </div>
                ) : null}

                {message.citations && message.citations.length > 0 ? (
                  <div className="mt-3">
                    <p className="text-micro font-semibold tracking-[0.12em] text-ivory-100/50">
                      {labels.sources}
                    </p>
                    <ul className="mt-1 space-y-1">
                      {message.citations.map((citation) => (
                        <li key={citation.id}>
                          <CitationView citation={citation} />
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {message.error ? (
                  <p className="mt-2 text-caption text-club-300">{message.error.message}</p>
                ) : null}

                {message.role === "assistant" && !message.streaming ? (
                  <div className="mt-2 flex flex-wrap items-center gap-1">
                    <IconButton label={copiedId === message.id ? labels.copied : labels.copy} onClick={() => onCopy(message)}>
                      {copiedId === message.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    </IconButton>
                    <IconButton label={labels.share} onClick={() => onShare(message)}>
                      <Share2 className="h-3.5 w-3.5" />
                    </IconButton>
                    <IconButton label={labels.regenerate} onClick={regenerate}>
                      <RotateCcw className="h-3.5 w-3.5" />
                    </IconButton>
                    <IconButton
                      label={feedback[message.id] === "up" ? labels.thanks : "👍"}
                      pressed={feedback[message.id] === "up"}
                      onClick={() => onFeedback(message, "up")}
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                    </IconButton>
                    <IconButton
                      label={feedback[message.id] === "down" ? labels.thanks : "👎"}
                      pressed={feedback[message.id] === "down"}
                      onClick={() => onFeedback(message, "down")}
                    >
                      <ThumbsDown className="h-3.5 w-3.5" />
                    </IconButton>
                    {message.error?.retryable ? (
                      <button
                        type="button"
                        onClick={regenerate}
                        className="ms-1 text-caption font-semibold text-club-300 underline-offset-2 hover:underline"
                      >
                        {labels.retry}
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </article>
            ))}

            {status ? (
              <p className="text-caption text-ivory-100/60" role="status">
                {status}
              </p>
            ) : null}

            {!streaming && prompts.length > 0 ? (
              <div>
                <p className="mb-2 text-micro font-semibold tracking-[0.12em] text-ivory-100/45">
                  {labels.suggestions}
                </p>
                <div className="flex flex-wrap gap-2">
                  {prompts.slice(0, 3).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => void send(item.prompt, messages.filter((message) => !message.streaming))}
                      className="rounded-pill border border-club-400/40 px-3 py-1 text-caption text-club-300 hover:bg-club-400/10"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <form
            className="shrink-0 border-t border-white/10 bg-[#101010] px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
            onSubmit={(event) => {
              event.preventDefault();
              void send(draft, messages.filter((message) => !message.streaming && message.content));
            }}
          >
            <label className="mb-2 flex items-start gap-2 text-caption text-ivory-100/70">
              <input
                type="checkbox"
                checked={memoryConsent}
                onChange={(event) => onMemory(event.target.checked)}
                className="mt-0.5 accent-heritage-500"
              />
              <span>
                {labels.memory}
                <span className="mt-0.5 block text-micro text-ivory-100/45">{labels.memoryHint}</span>
              </span>
            </label>
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={draft}
                rows={2}
                lang={locale}
                enterKeyHint="send"
                placeholder={labels.placeholder}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void send(
                      draft,
                      messages.filter((message) => !message.streaming && message.content),
                    );
                  }
                }}
                className="max-h-28 min-h-11 flex-1 resize-none rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-body-sm text-ivory-50 outline-none placeholder:text-ivory-100/35 focus:border-club-400"
              />
              {streaming ? (
                <button
                  type="button"
                  onClick={stop}
                  aria-label={labels.stop}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ivory-50 text-charcoal-900"
                >
                  <Square className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={draft.trim().length === 0}
                  aria-label={labels.send}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-heritage-500 text-ivory-50 disabled:opacity-40"
                >
                  <Send className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={() => void clearConversation()}
                className="inline-flex items-center gap-1 text-caption text-ivory-100/50 hover:text-club-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {confirmClear ? labels.confirmClear : labels.clear}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={false}
          aria-haspopup="dialog"
          aria-label={labels.open}
          className="sg-sanjaw-launcher pointer-events-auto fixed right-4 bottom-[var(--bottom-chrome-launcher)] z-50 flex items-end gap-2 rounded-2xl border border-white/10 bg-[#101010] px-3 py-2 text-ivory-50 shadow-brand lg:right-6 lg:bottom-6"
        >
          <GoalMark motion={motionState.motion} />
          <span className="pb-1 font-display text-body font-semibold text-club-300">{labels.name}</span>
        </button>
      )}
    </div>
  );
}

function GoalMark({ motion }: { motion: boolean }) {
  return (
    <svg viewBox="0 0 88 72" className="h-14 w-16" aria-hidden>
      <path d="M8 10h72v50H8" fill="none" stroke="#FFD43B" strokeWidth="3" strokeLinejoin="round" />
      <path d="M8 60h72" stroke="#B51F2B" strokeWidth="3" />
      {Array.from({ length: 6 }, (_, index) => (
        <line
          key={`v-${index}`}
          x1={16 + index * 11}
          y1={12}
          x2={16 + index * 11}
          y2={58}
          stroke="rgba(247,244,237,0.35)"
          strokeWidth="0.7"
        />
      ))}
      {Array.from({ length: 4 }, (_, index) => (
        <line
          key={`h-${index}`}
          x1={10}
          y1={20 + index * 10}
          x2={78}
          y2={20 + index * 10}
          stroke="rgba(247,244,237,0.35)"
          strokeWidth="0.7"
        />
      ))}
      <g className={cn(motion && "sanjaw-anim sanjaw-ball")}>
        <circle cx="22" cy="50" r="7" fill="#F7F4ED" />
        <path
          d="M22 43.5 24.2 47h3.2l-2.6 2.2.9 3.3L22 50.6l-3.7 1.9.9-3.3-2.6-2.2h3.2Z"
          fill="#171717"
        />
      </g>
    </svg>
  );
}

function IconButton({
  label,
  onClick,
  pressed,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "flex h-7 w-7 items-center justify-center rounded-pill text-ivory-100/55 hover:bg-white/10 hover:text-club-300",
        pressed && "text-club-300",
      )}
    >
      {children}
    </button>
  );
}

function CitationView({ citation }: { citation: Citation }) {
  const content = (
    <>
      <span className="text-ivory-50">{citation.title}</span>
      <span className="text-ivory-100/45"> · {citation.sourceType}</span>
    </>
  );
  if (citation.href) {
    return (
      <a href={citation.href} className="text-caption hover:text-club-300">
        {content}
      </a>
    );
  }
  if (citation.externalUrl) {
    return (
      <a
        href={citation.externalUrl}
        target="_blank"
        rel="noreferrer noopener"
        className="text-caption hover:text-club-300"
      >
        {content}
      </a>
    );
  }
  return <span className="text-caption">{content}</span>;
}

function SanjawCardView({
  card,
  labels,
}: {
  card: SanjawCard;
  labels: SanjawLabels;
}) {
  if (card.kind === "link") {
    return (
      <a
        href={card.href}
        className="block rounded-lg border border-club-400/30 bg-club-400/10 px-3 py-2 hover:border-club-400/70"
      >
        <span className="block text-body-sm font-semibold text-club-300">{card.title}</span>
        {card.description ? (
          <span className="mt-0.5 block text-caption text-ivory-100/70">{card.description}</span>
        ) : null}
      </a>
    );
  }

  if (card.kind === "player") {
    const body = (
      <>
        <span className="block text-body-sm font-semibold">{card.title}</span>
        <span className="text-caption text-ivory-100/65">
          {[card.shirtNumber != null ? `#${card.shirtNumber}` : null, card.position, card.team]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </>
    );
    return card.href ? (
      <a href={card.href} className="block rounded-lg border border-white/10 px-3 py-2 hover:border-white/30">
        {body}
      </a>
    ) : (
      <div className="rounded-lg border border-white/10 px-3 py-2">{body}</div>
    );
  }

  if (card.kind === "standing") {
    return (
      <div className="rounded-lg border border-white/10 px-3 py-2">
        <p className="text-body-sm font-semibold">{card.title}</p>
        {card.competition ? (
          <p className="text-caption text-ivory-100/50">{card.competition}</p>
        ) : null}
        <ol className="mt-2 space-y-1">
          {card.rows.slice(0, 6).map((row) => (
            <li
              key={`${row.position}-${row.club}`}
              className={cn(
                "flex items-center justify-between text-caption",
                row.isOwnClub && "font-semibold text-club-300",
              )}
            >
              <span>
                {row.position}. {row.club}
              </span>
              <span>{row.points ?? "—"}</span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  const score =
    card.homeScore != null && card.awayScore != null
      ? `${card.homeScore} – ${card.awayScore}`
      : card.status;
  const inner = (
    <>
      <span className="block text-micro tracking-[0.12em] text-ivory-100/45">
        {freshnessLabel(card.freshness, labels)}
        {card.competition ? ` · ${card.competition}` : ""}
      </span>
      <span className="mt-1 block text-body-sm font-semibold">
        {card.homeTeam} {score} {card.awayTeam}
      </span>
    </>
  );
  return card.href ? (
    <a href={card.href} className="block rounded-lg border border-white/10 px-3 py-2 hover:border-white/30">
      {inner}
    </a>
  ) : (
    <div className="rounded-lg border border-white/10 px-3 py-2">{inner}</div>
  );
}
