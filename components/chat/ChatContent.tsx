"use client";

import { useState } from "react";
import { Bot, SendHorizonal, User } from "lucide-react";
import { useI18n } from "@/components/global/I18nProvider";

type Message = {
  id: number;
  role: "user" | "assistant";
  text: string;
};

export default function ChatContent() {
  const { dict } = useI18n();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;

    setMessages((prev) => [
      ...prev,
      { id: Date.now(), role: "user", text },
      { id: Date.now() + 1, role: "assistant", text: dict.chat.notReady },
    ]);
    setInput("");
  }

  return (
    <section className="mx-auto flex h-[75vh] max-w-2xl flex-col">
      {/* Header chat */}
      <div className="mb-4 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-white shadow-md shadow-brand/30">
          <Bot className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {dict.chat.title}
          </h1>
          <p className="text-xs text-slate-500 dark:text-mist">
            {dict.hero.tagline}
          </p>
        </div>
      </div>

      {/* Area pesan */}
      <div className="flex-1 space-y-3 overflow-y-auto rounded-3xl border border-slate-200 bg-white p-4 dark:border-line dark:bg-surface-2">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-sm text-slate-400 dark:text-mist/60">
              {dict.chat.empty}
            </p>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-end gap-2 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "rounded-br-md bg-brand text-white"
                    : "rounded-bl-md bg-slate-100 text-slate-700 dark:bg-[#27253B] dark:text-mist"
                }`}
              >
                {msg.text}
              </div>
              {msg.role === "user" && (
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-500 dark:bg-surface dark:text-mist">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Input pesan */}
      <form
        onSubmit={handleSubmit}
        className="mt-3 flex items-center gap-2 rounded-full border border-slate-200 bg-white p-2 pl-5 shadow-sm dark:border-line dark:bg-surface-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={dict.chat.placeholder}
          aria-label={dict.chat.placeholder}
          className="flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-100 dark:placeholder:text-mist/50"
        />
        <button
          type="submit"
          aria-label={dict.chat.placeholder}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white shadow-md shadow-brand/30 transition-transform hover:scale-105 active:scale-95"
        >
          <SendHorizonal className="h-4 w-4" />
        </button>
      </form>
    </section>
  );
}
