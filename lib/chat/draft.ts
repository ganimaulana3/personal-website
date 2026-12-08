import type { ChatDraft } from "@/generated/prisma/client";
import { getDictionary, type Locale } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { getChatContext } from "./context";

export const SEND_COMMAND = "#send";
export const DRAFT_TTL_MS = 30 * 60 * 1000;
export const MAX_SESSION_ID_LENGTH = 100;
export const MAX_NAME_CHARS = 100;
export const MAX_FIELD_CHARS = 1000;

export const DRAFT_FIELDS = ["name", "contact", "message"] as const;
export type DraftField = (typeof DRAFT_FIELDS)[number];
export type DraftStep =
  | "name"
  | "contact"
  | "message"
  | "confirming"
  | "done"
  | "cancelled";
type AnswerStep = Exclude<DraftStep, "confirming" | "done" | "cancelled">;

const NEXT_STEP: Record<AnswerStep, DraftStep> = {
  name: "contact",
  contact: "message",
  message: "confirming",
};

const PREV_STEP: Partial<Record<DraftStep, AnswerStep>> = {
  contact: "name",
  message: "contact",
  confirming: "message",
};

const ACTIVE_STEPS = new Set<DraftStep>([
  "name",
  "contact",
  "message",
  "confirming",
]);

// --- Parsing ---------------------------------------------------------------

/** Return sisa teks setelah "#send", atau null jika bukan perintah #send. */
export function parseSendCommand(text: string): string | null {
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();
  if (lower === SEND_COMMAND) return "";
  if (lower.startsWith(`${SEND_COMMAND} `)) {
    return trimmed.slice(SEND_COMMAND.length).trim();
  }
  return null;
}

export function normalizeSessionId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_SESSION_ID_LENGTH) return null;
  return trimmed;
}

export type DraftCommand =
  | { kind: "repeat" }
  | { kind: "back" }
  | { kind: "edit"; field: DraftField | null }
  | { kind: "cancel" };

const REPEAT_WORDS = new Set(["#ulang", "#ulangi", "#repeat", "#retry"]);
const BACK_WORDS = new Set(["#kembali", "#back"]);
const CANCEL_WORDS = new Set(["#batal", "#cancel"]);
const EDIT_PREFIXES = new Set(["#ubah", "#edit", "#ganti", "#change"]);

const FIELD_ALIASES: Record<string, DraftField> = {
  nama: "name",
  name: "name",
  kontak: "contact",
  contact: "contact",
  email: "contact",
  "e-mail": "contact",
  wa: "contact",
  whatsapp: "contact",
  hp: "contact",
  telepon: "contact",
  phone: "contact",
  pesan: "message",
  message: "message",
  isi: "message",
};

function resolveField(text: string): DraftField | null {
  return FIELD_ALIASES[text.trim().toLowerCase()] ?? null;
}

/** Parse perintah draft (#ulang, #kembali, #ubah <field>, #batal). */
export function parseDraftCommand(text: string): DraftCommand | null {
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();

  // "batal"/"cancel" tanpa prefix juga membatalkan draft
  if (lower === "batal" || lower === "cancel") {
    return { kind: "cancel" };
  }
  if (!lower.startsWith("#")) return null;

  const [head, ...rest] = lower.split(/\s+/);
  if (REPEAT_WORDS.has(head)) return { kind: "repeat" };
  if (BACK_WORDS.has(head)) return { kind: "back" };
  if (CANCEL_WORDS.has(head)) return { kind: "cancel" };
  if (EDIT_PREFIXES.has(head)) {
    return { kind: "edit", field: resolveField(rest.join(" ")) };
  }
  return null;
}

// --- Validasi ---------------------------------------------------------------

export function isDraftField(value: unknown): value is DraftField {
  return (
    typeof value === "string" &&
    (DRAFT_FIELDS as readonly string[]).includes(value)
  );
}

export function validateDraftAnswer(step: AnswerStep, value: string): boolean {
  const v = value.trim();
  if (step === "name") {
    return v.length >= 2 && v.length <= MAX_NAME_CHARS;
  }
  if (step === "contact") {
    if (v.length > MAX_FIELD_CHARS) return false;
    const hasEmail = /[^\s@]+@[^\s@]+\.[^\s@]+/.test(v);
    const digits = v.replace(/\D/g, "");
    return hasEmail || digits.length >= 8;
  }
  return v.length >= 10 && v.length <= MAX_FIELD_CHARS;
}

// --- Helper teks ------------------------------------------------------------

function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    vars[key] !== undefined ? vars[key] : match
  );
}

export async function getOwnerName(locale: Locale): Promise<string> {
  try {
    const { ownerName } = await getChatContext(locale);
    return ownerName || getDictionary(locale).chat.draft.ownerFallback;
  } catch {
    return getDictionary(locale).chat.draft.ownerFallback;
  }
}

function draftVars(
  draft: ChatDraft,
  locale: Locale,
  ownerName: string
): Record<string, string> {
  return {
    owner: ownerName,
    name: draft.name ?? "",
    contact: draft.contact ?? "",
    message: draft.message ?? "",
  };
}

function fieldLabel(field: DraftField, locale: Locale): string {
  const d = getDictionary(locale).chat.draft;
  if (field === "name") return d.fieldName;
  if (field === "contact") return d.fieldContact;
  return d.fieldMessage;
}

export function draftQuestion(
  step: DraftStep,
  draft: ChatDraft | null,
  locale: Locale,
  ownerName: string
): string {
  const d = getDictionary(locale).chat.draft;
  const vars = draft ? draftVars(draft, locale, ownerName) : { owner: ownerName };

  switch (step) {
    case "name":
      return fill(d.askName, vars);
    case "contact":
      return fill(d.askContact, vars);
    case "message":
      return d.askMessage;
    case "confirming":
      return d.confirmAsk;
    default:
      return "";
  }
}

// --- DB helpers -------------------------------------------------------------

export async function getActiveDraft(
  sessionId: string
): Promise<ChatDraft | null> {
  const draft = await prisma.chatDraft.findUnique({ where: { sessionId } });
  if (!draft) return null;
  if (draft.expiresAt.getTime() <= Date.now()) {
    await prisma.chatDraft.delete({ where: { id: draft.id } }).catch(() => {});
    return null;
  }
  if (!ACTIVE_STEPS.has(draft.step as DraftStep)) return null;
  return draft;
}

export async function startDraft(
  sessionId: string,
  locale: Locale
): Promise<ChatDraft> {
  const expiresAt = new Date(Date.now() + DRAFT_TTL_MS);
  return prisma.chatDraft.upsert({
    where: { sessionId },
    create: { sessionId, locale, expiresAt },
    update: {
      step: "name",
      name: null,
      contact: null,
      message: null,
      locale,
      expiresAt,
    },
  });
}

// --- State machine ----------------------------------------------------------

async function finalizeDraft(
  draft: ChatDraft,
  locale: Locale,
  ownerName: string
): Promise<string> {
  const d = getDictionary(locale).chat.draft;

  if (!draft.name || !draft.contact || !draft.message) {
    // Data belum lengkap — kembalikan ke step pertama yang kosong
    const missing: AnswerStep = !draft.name
      ? "name"
      : !draft.contact
        ? "contact"
        : "message";
    await prisma.chatDraft.update({
      where: { id: draft.id },
      data: { step: missing },
    });
    return draftQuestion(missing, draft, locale, ownerName);
  }

  await prisma.chatSubmission.create({
    data: {
      draftId: draft.id,
      name: draft.name,
      contact: draft.contact,
      message: draft.message,
      locale,
    },
  });
  await prisma.chatDraft.update({
    where: { id: draft.id },
    data: { step: "done" },
  });
  return fill(d.sent, { owner: ownerName });
}

const CONFIRM_WORDS = new Set([
  "ya",
  "yes",
  "y",
  "ok",
  "oke",
  "okay",
  "kirim",
  "send",
  "confirm",
  "setuju",
  "sip",
  "siap",
  "boleh",
  "lanjut",
  "はい",
]);

const DECLINE_WORDS = new Set([
  "tidak",
  "tdk",
  "no",
  "n",
  "gak",
  "ga",
  "g",
  "nggak",
  "jangan",
  "jgn",
  "batal",
  "cancel",
  "tidak jadi",
  "gak jadi",
  "ga jadi",
  "gk jadi",
  "gk jdi",
  "いいえ",
  "やめる",
]);

function normalizeReplyWord(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[.!?,;:]+$/, "");
}

/**
 * Proses satu pesan user saat draft aktif. Mengembalikan teks balasan
 * (pertanyaan berikutnya / recap / konfirmasi) dan memutasi draft di DB.
 */
export async function handleDraftTurn(params: {
  draft: ChatDraft;
  text: string;
  locale: Locale;
  ownerName: string;
}): Promise<string> {
  const { draft, locale, ownerName } = params;
  const text = params.text.trim();
  const d = getDictionary(locale).chat.draft;
  const step = draft.step as DraftStep;

  const command = parseDraftCommand(text);
  if (command) {
    switch (command.kind) {
      case "cancel":
        await prisma.chatDraft.delete({ where: { id: draft.id } });
        return d.cancelled;
      case "repeat":
        return draftQuestion(step, draft, locale, ownerName);
      case "back": {
        const prev = PREV_STEP[step];
        if (!prev) return d.alreadyFirst;
        await prisma.chatDraft.update({
          where: { id: draft.id },
          data: { step: prev },
        });
        return `${d.back}\n\n${draftQuestion(prev, draft, locale, ownerName)}`;
      }
      case "edit": {
        if (!command.field) return d.editUnknown;
        await prisma.chatDraft.update({
          where: { id: draft.id },
          data: { step: command.field },
        });
        return fill(d.edited, {
          field: fieldLabel(command.field, locale),
          question: draftQuestion(command.field, draft, locale, ownerName),
        });
      }
    }
  }

  if (step === "confirming") {
    const word = normalizeReplyWord(text);
    if (CONFIRM_WORDS.has(word)) {
      return finalizeDraft(draft, locale, ownerName);
    }
    if (DECLINE_WORDS.has(word)) {
      await prisma.chatDraft.delete({ where: { id: draft.id } });
      return d.cancelled;
    }
    // Bukan ya/batal — anggap ingin mengubah, tanyakan field mana
    return d.editPrompt;
  }

  if (step === "done") return d.done;

  const answerStep = step as AnswerStep;
  if (!validateDraftAnswer(answerStep, text)) {
    if (answerStep === "name") return d.invalidName;
    if (answerStep === "contact") return d.invalidContact;
    return d.invalidMessage;
  }

  const value = text.slice(0, MAX_FIELD_CHARS).trim();
  const next = NEXT_STEP[answerStep];
  const updated = await prisma.chatDraft.update({
    where: { id: draft.id },
    data: {
      [answerStep]: value,
      step: next,
      expiresAt: new Date(Date.now() + DRAFT_TTL_MS),
    },
  });
  return draftQuestion(next, updated, locale, ownerName);
}

// --- Endpoint /api/chat/draft ----------------------------------------------

export interface DraftClientState {
  step: DraftStep;
  name: string | null;
  contact: string | null;
  message: string | null;
  /** Pertanyaan untuk step saat ini — dipakai client untuk restore setelah refresh. */
  prompt?: string;
}

export function toClientDraft(draft: ChatDraft): DraftClientState {
  return {
    step: draft.step as DraftStep,
    name: draft.name,
    contact: draft.contact,
    message: draft.message,
  };
}

/** Draft untuk GET — null jika tidak ada / expired / sudah selesai. */
export async function getDraftForClient(
  sessionId: string,
  locale: Locale
): Promise<DraftClientState | null> {
  const draft = await prisma.chatDraft.findUnique({ where: { sessionId } });
  if (!draft) return null;
  if (draft.expiresAt.getTime() <= Date.now()) {
    await prisma.chatDraft.delete({ where: { id: draft.id } }).catch(() => {});
    return null;
  }
  if (!ACTIVE_STEPS.has(draft.step as DraftStep)) return null;
  const ownerName = await getOwnerName(locale);
  return {
    ...toClientDraft(draft),
    prompt: draftQuestion(draft.step as DraftStep, draft, locale, ownerName),
  };
}

/** PATCH — edit satu field dari draft card. Tidak mengubah step. */
export async function updateDraftField(
  sessionId: string,
  field: DraftField,
  value: string
): Promise<DraftClientState | null> {
  const draft = await getActiveDraft(sessionId);
  if (!draft) return null;

  const trimmed = value.trim().slice(0, MAX_FIELD_CHARS);
  if (!trimmed || !validateDraftAnswer(field, trimmed)) return null;

  const updated = await prisma.chatDraft.update({
    where: { id: draft.id },
    data: {
      [field]: trimmed,
      expiresAt: new Date(Date.now() + DRAFT_TTL_MS),
    },
  });
  return toClientDraft(updated);
}

export type SubmitResult =
  | { ok: true; reply: string; draft: DraftClientState }
  | { ok: false; reason: "no_draft" | "incomplete" | "expired" };

/** POST submit — finalisasi draft menjadi ChatSubmission. */
export async function submitDraft(
  sessionId: string,
  locale: Locale
): Promise<SubmitResult> {
  const draft = await prisma.chatDraft.findUnique({ where: { sessionId } });
  if (!draft || draft.step === "cancelled") {
    return { ok: false, reason: "no_draft" };
  }
  if (draft.expiresAt.getTime() <= Date.now()) {
    await prisma.chatDraft.delete({ where: { id: draft.id } }).catch(() => {});
    return { ok: false, reason: "expired" };
  }
  if (draft.step === "done") {
    const ownerName = await getOwnerName(locale);
    return {
      ok: true,
      reply: fill(getDictionary(locale).chat.draft.sent, { owner: ownerName }),
      draft: toClientDraft(draft),
    };
  }
  if (!draft.name || !draft.contact || !draft.message) {
    return { ok: false, reason: "incomplete" };
  }

  await prisma.chatSubmission.create({
    data: {
      draftId: draft.id,
      name: draft.name,
      contact: draft.contact,
      message: draft.message,
      locale,
    },
  });
  const updated = await prisma.chatDraft.update({
    where: { id: draft.id },
    data: { step: "done" },
  });
  const ownerName = await getOwnerName(locale);
  return {
    ok: true,
    reply: fill(getDictionary(locale).chat.draft.sent, { owner: ownerName }),
    draft: toClientDraft(updated),
  };
}

/** DELETE — batalkan draft. */
export async function cancelDraft(
  sessionId: string,
  locale: Locale
): Promise<{ ok: boolean; reply: string }> {
  const draft = await prisma.chatDraft.findUnique({ where: { sessionId } });
  if (draft) {
    await prisma.chatDraft.delete({ where: { id: draft.id } }).catch(() => {});
  }
  return {
    ok: true,
    reply: getDictionary(locale).chat.draft.cancelled,
  };
}
