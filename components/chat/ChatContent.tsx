"use client";

import { useState, useRef, useEffect, useCallback, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import type { DraftClientState, DraftField } from "@/lib/chat/draft";
import {
  Briefcase,
  Code2,
  GraduationCap,
  Info,
  Mail,
  RotateCcw,
  Send,
  Sparkles,
  User,
} from "lucide-react";
import BackgroundFX from "./BackgroundFX";
import { BlurFade } from "@/components/magicui/blur-fade";
import { useI18n } from "@/components/global/I18nProvider";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const SUGGESTIONS = [
  {
    id: "about",
    label: "Ceritakan tentang dirimu",
    icon: User,
  },
  {
    id: "skills",
    label: "Apa skill kamu?",
    icon: Code2,
  },
  {
    id: "projects",
    label: "Project apa saja?",
    icon: Briefcase,
  },
  {
    id: "career",
    label: "Bagaimana perjalanan karirmu?",
    icon: GraduationCap,
  },
  {
    id: "contact",
    label: "Bagaimana cara menghubungimu?",
    icon: Mail,
    fullWidthCentered: true,
  },
] as const;

const SESSION_STORAGE_KEY = "chat-draft-session";

// crypto.randomUUID hanya ada di secure context (HTTPS/localhost).
// Fallback untuk akses via HTTP/IP LAN.
function generateSessionId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `s-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 12)}`;
}

const SEND_ACTION_HREF = "#send-action";

// Ubah sebutan `#send` / #send di jawaban assistant menjadi link internal
// yang dirender sebagai chip clickable — menekan chip langsung mengirim "#send".
function sendifyMarkdown(text: string): string {
  return text.replace(
    /`#send`|(?<![\w/#])#send(?![\w-])/g,
    `[#send](${SEND_ACTION_HREF})`
  );
}

export default function ChatContent() {
  const { dict } = useI18n();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    let id = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!id) {
      id = generateSessionId();
      window.localStorage.setItem(SESSION_STORAGE_KEY, id);
    }
    return id;
  });
  const [draft, setDraft] = useState<DraftClientState | null>(null);
  const [editingMessage, setEditingMessage] = useState<{
    id: string;
    value: string;
  } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextIdRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  // Peta bubble user → field draft (name/contact/message) untuk edit via double-click
  const [fieldByMessageId, setFieldByMessageId] = useState<
    Record<string, DraftField>
  >({});

  const refreshDraft = useCallback(async () => {
    if (!sessionId) return;
    try {
      const res = await fetch(
        `/api/chat/draft?sessionId=${encodeURIComponent(sessionId)}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        setDraft(null);
        return;
      }
      const data = (await res.json()) as { draft?: DraftClientState | null };
      setDraft(data.draft ?? null);
    } catch {
      // biarkan state draft apa adanya
    }
  }, [sessionId]);

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    fetch(
      `/api/chat/draft?sessionId=${encodeURIComponent(sessionId)}`,
      { cache: "no-store" }
    )
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as { draft?: DraftClientState | null };
      })
      .then((data) => {
        if (cancelled) return;
        const d = data?.draft ?? null;
        setDraft(d);
        // Restore konteks kalau draft masih aktif tapi riwayat chat kosong
        // (misal setelah refresh) — tampilkan pertanyaan step saat ini.
        if (d?.prompt) {
          const id = ++nextIdRef.current;
          setMessages((prev) =>
            prev.length === 0
              ? [
                  ...prev,
                  {
                    id: `assistant-${id}`,
                    role: "assistant" as const,
                    content: d.prompt ?? "",
                  },
                ]
              : prev
          );
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    const userId = ++nextIdRef.current;
    const userMessage: ChatMessage = {
      id: `user-${userId}`,
      role: "user",
      content: trimmed,
    };

    // Petakan bubble ini ke field draft jika sedang dalam mode collecting,
    // supaya bubble-nya bisa diedit via double-click.
    const step = draft?.step;
    if (
      draft &&
      (step === "name" || step === "contact" || step === "message") &&
      !trimmed.startsWith("#")
    ) {
      setFieldByMessageId((prev) => ({
        ...prev,
        [userMessage.id]: step,
      }));
    }
    const assistantId = ++nextIdRef.current;
    const assistantMessage: ChatMessage = {
      id: `assistant-${assistantId}`,
      role: "assistant",
      content: "",
    };

    const history = [...messages, userMessage].map(({ role, content }) => ({
      role,
      content,
    }));

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setInput("");
    setIsTyping(true);

    const controller = new AbortController();
    abortRef.current = controller;

    const updateAssistant = (content: string) => {
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantMessage.id ? { ...m, content } : m))
      );
    };

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history,
          sessionId: sessionId ?? undefined,
        }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        updateAssistant(
          res.status === 429 ? dict.chat.rateLimited : dict.chat.error
        );
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        updateAssistant(accumulated);
      }
      accumulated += decoder.decode();
      updateAssistant(accumulated);

      if (!accumulated.trim()) {
        updateAssistant(dict.chat.error);
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        updateAssistant(dict.chat.error);
      }
    } finally {
      setIsTyping(false);
      abortRef.current = null;
      void refreshDraft();
    }
  };

  const saveMessageEdit = async () => {
    if (!editingMessage || !sessionId) return;
    const { id, value } = editingMessage;
    setEditingMessage(null);
    const trimmed = value.trim();
    const field = fieldByMessageId[id];
    const original = messages.find((m) => m.id === id)?.content ?? "";
    if (!field || !trimmed || trimmed === original) return;

    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, content: trimmed } : m))
    );
    try {
      await fetch("/api/chat/draft", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, field, value: trimmed }),
      });
      void refreshDraft();
    } catch {
      // biarkan edit lokal tetap tampil
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleReset = () => {
    abortRef.current?.abort();
    setMessages([]);
    setIsTyping(false);
    setInput("");
    setDraft(null);
    if (sessionId) {
      fetch(
        `/api/chat/draft?sessionId=${encodeURIComponent(sessionId)}`,
        { method: "DELETE" }
      ).catch(() => {});
    }
    inputRef.current?.focus();
  };

  const isWelcome = messages.length === 0;

  return (
    <BackgroundFX>
      <BlurFade delay={0}>
      <div className="relative z-10 mx-auto flex min-h-[calc(100dvh-10.5rem)] max-w-xl flex-col justify-between pb-2 md:min-h-[calc(100dvh-8.5rem)] md:pb-10">
        <AnimatePresence mode="wait">
          {isWelcome ? (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="flex flex-1 flex-col items-center justify-center pt-6 dark:pt-6 sm:dark:pt-6 md:dark:pt-6"
            >


              {/* AI Assistant Pill Badge */}
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/10 px-4 py-1.5 text-xs font-medium text-brand backdrop-blur-md dark:border-brand/35 dark:bg-[#162838]/80 dark:text-slate-200 dark:shadow-[0_0_20px_rgba(6,182,212,0.22)]">
                <span className="h-2 w-2 rounded-full bg-brand shadow-[0_0_8px_#06B6D4] dark:bg-brand-soft dark:shadow-[0_0_8px_#22D3EE]" />
                <span>AI Assistant</span>
              </div>

              {/* Hero Title */}
              <h1 className="text-center text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                <span className="block">
                  Hello!{" "}
                  <span
                    role="img"
                    aria-label="wave"
                    className="inline-block origin-[70%_70%]"
                  >
                    👋
                  </span>
                </span>
                <span className="mt-1 block">
                  Ask{" "}
                  <span className="bg-gradient-to-r from-brand via-brand-soft to-[#A5F3FC] bg-clip-text text-transparent">
                    Me Anything
                  </span>
                </span>
              </h1>

              {/* Subtitle */}
              <p className="mt-3 max-w-sm text-center text-sm leading-relaxed text-slate-600 dark:text-slate-300/80">
                Tanyakan apa pun tentang saya, mulai dari proyek, skill, hingga
                perjalanan karir.
              </p>

              {/* Glowing Accent Divider */}
              <div className="mx-auto mt-5 h-[3px] w-14 rounded-full bg-gradient-to-r from-brand/20 via-brand-soft to-brand/20 shadow-[0_0_12px_rgba(34,211,238,0.75)]" />

              {/* Suggested Prompts Card */}
              <div className="mt-6 w-full rounded-3xl border border-slate-200/90 bg-white/85 p-4 shadow-sm backdrop-blur-xl dark:border-brand/20 dark:bg-[#0F1D29]/75 dark:shadow-[0_12px_40px_rgba(0,0,0,0.4)] sm:p-5">
                <div className="mb-3.5 flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-white">
                  <Sparkles className="h-4 w-4 text-brand dark:text-brand-soft" />
                  <span>
                    Contoh{" "}
                    <span className="text-brand dark:text-brand-soft">
                      Pertanyaan
                    </span>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {SUGGESTIONS.map((item) => {
                    const Icon = item.icon;
                    const isCentered =
                      "fullWidthCentered" in item && item.fullWidthCentered;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => sendMessage(item.label)}
                        className={`group flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50/80 px-3 py-2.5 text-left text-xs font-medium text-slate-700 transition-all duration-200 hover:border-brand/40 hover:bg-brand/5 hover:text-slate-900 active:scale-[0.98] dark:border-brand/20 dark:bg-[#162838]/80 dark:text-slate-200 dark:hover:border-brand-soft/60 dark:hover:bg-[#1F364B] dark:hover:text-white sm:px-4 sm:py-2.5 sm:text-[13px] ${isCentered ? "col-span-2 mx-auto w-fit px-4" : "w-full"
                          }`}
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand transition-colors group-hover:bg-brand/20 dark:bg-brand/15 dark:text-brand-soft">
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="leading-snug">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="conversation"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex flex-1 flex-col pt-2"
            >
              {/* Active Chat Header */}
              <div className="mb-4 flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-2.5 backdrop-blur-xl dark:border-brand/20 dark:bg-[#0F1D29]/75">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
                  <span className="h-2 w-2 rounded-full bg-brand shadow-[0_0_8px_#06B6D4] dark:bg-brand-soft dark:shadow-[0_0_8px_#22D3EE]" />
                  <span>AI Assistant</span>
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-brand/25 dark:bg-[#162838] dark:text-slate-300 dark:hover:bg-[#1F364B] dark:hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Message List */}
              <div className="flex-1 space-y-4 overflow-y-auto pr-1">
                {messages.map((msg) => {
                  if (msg.role === "assistant" && !msg.content) return null;
                  return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className={`flex items-start gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"
                      }`}
                  >
                    {msg.role === "assistant" && (
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand/30 bg-brand/15 text-brand dark:text-brand-soft">
                        <Sparkles className="h-4 w-4" />
                      </div>
                    )}
                    <div
                      className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${msg.role === "user"
                        ? "rounded-br-sm bg-brand text-white shadow-md shadow-brand/25"
                        : "rounded-bl-sm border border-slate-200/80 bg-white/90 text-slate-700 backdrop-blur-md dark:border-brand/20 dark:bg-[#162838]/85 dark:text-slate-200"
                        }`}
                    >
                      {msg.role === "assistant" ? (
                        <ReactMarkdown
                          components={{
                            p: ({ children }) => (
                              <p className="mb-2 last:mb-0">{children}</p>
                            ),
                            a: ({ href, children }) => {
                              if (href === SEND_ACTION_HREF) {
                                return (
                                  <button
                                    type="button"
                                    onClick={() => sendMessage("#send")}
                                    className="cursor-pointer rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.85em] text-brand transition-colors hover:bg-brand/15 dark:bg-white/10 dark:text-brand-soft"
                                  >
                                    {children}
                                  </button>
                                );
                              }
                              return (
                                <a
                                  href={href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-medium text-brand underline decoration-brand/40 underline-offset-2 transition-colors hover:text-brand-soft dark:text-brand-soft dark:hover:text-white"
                                >
                                  {children}
                                </a>
                              );
                            },
                            img: ({ src, alt }) => (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={typeof src === "string" ? src : ""}
                                alt={alt ?? ""}
                                className="mt-2 max-h-56 rounded-xl border border-slate-200 object-cover dark:border-brand/20"
                              />
                            ),
                            ul: ({ children }) => (
                              <ul className="mb-2 list-disc pl-5 last:mb-0">
                                {children}
                              </ul>
                            ),
                            ol: ({ children }) => (
                              <ol className="mb-2 list-decimal pl-5 last:mb-0">
                                {children}
                              </ol>
                            ),
                            li: ({ children }) => (
                              <li className="mb-1">{children}</li>
                            ),
                            strong: ({ children }) => (
                              <strong className="font-semibold">{children}</strong>
                            ),
                            code: ({ children }) => (
                              <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.85em] dark:bg-white/10">
                                {children}
                              </code>
                            ),
                          }}
                        >
                          {sendifyMarkdown(msg.content)}
                        </ReactMarkdown>
                      ) : editingMessage?.id === msg.id ? (
                        <textarea
                          autoFocus
                          value={editingMessage.value}
                          onChange={(e) =>
                            setEditingMessage({
                              id: msg.id,
                              value: e.target.value,
                            })
                          }
                          onBlur={saveMessageEdit}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              saveMessageEdit();
                            }
                            if (e.key === "Escape") setEditingMessage(null);
                          }}
                          rows={Math.min(
                            6,
                            Math.max(1, Math.ceil(msg.content.length / 60))
                          )}
                          className="w-full resize-none bg-transparent text-base text-white outline-none md:text-sm"
                        />
                      ) : fieldByMessageId[msg.id] ? (
                        <span
                          onDoubleClick={() =>
                            setEditingMessage({
                              id: msg.id,
                              value: msg.content,
                            })
                          }
                          className="cursor-text"
                        >
                          {msg.content}
                        </span>
                      ) : (
                        msg.content
                      )}
                    </div>
                  </motion.div>
                  );
                })}

                {isTyping && (
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-brand/30 bg-brand/15 text-brand dark:text-brand-soft">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md dark:border-brand/20 dark:bg-[#162838]/85">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-soft [animation-delay:-0.3s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-soft [animation-delay:-0.15s]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-soft" />
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      </BlurFade>

      {/* Bottom Input Bar — fixed di bawah viewport.
          Padding & max-w mengikuti container (main)/layout.tsx supaya
          sejajar dengan gelembung pesan. */}
      <div className="fixed inset-x-0 bottom-0 z-30 bg-gradient-to-t from-slate-50 via-slate-50/70 to-transparent pb-[env(safe-area-inset-bottom)] dark:from-ink-950 dark:via-ink-950/70 dark:to-transparent">
        <div className="mx-auto w-full max-w-md px-5 pb-3 md:max-w-6xl md:px-8 md:pb-5">
          <div className="mx-auto w-full max-w-xl">
            <form
              onSubmit={handleSubmit}
              className="relative flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1.5 pl-4 shadow-md transition-all focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20 dark:border-brand/40 dark:bg-[#162838]/90 dark:shadow-[0_0_28px_rgba(6,182,212,0.22)] dark:focus-within:border-brand-soft dark:focus-within:shadow-[0_0_32px_rgba(34,211,238,0.4)]"
            >
              <Sparkles className="h-4 w-4 shrink-0 text-brand dark:text-brand-soft" />
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ketik pertanyaan kamu..."
                aria-label="Ketik pertanyaan kamu"
                className="w-full bg-transparent py-2 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none md:text-sm dark:text-white dark:placeholder:text-slate-400/80"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                aria-label="Kirim pesan"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-white shadow-[0_0_16px_rgba(6,182,212,0.5)] transition-all hover:bg-brand-soft active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

            <p className="mt-2.5 flex items-center justify-center gap-1.5 text-[11px] text-slate-500 dark:text-mist">
              <Info className="h-3.5 w-3.5 text-brand dark:text-brand-soft" />
              <span>Chat tidak akan terlihat oleh pengguna lain</span>
            </p>
          </div>
        </div>
      </div>
    </BackgroundFX>
  );
}
