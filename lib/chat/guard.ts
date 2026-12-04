import { ThinkingLevel } from "@google/genai";
import { getDictionary, type Locale } from "@/lib/i18n";
import { getGeminiClient, GUARD_MODEL } from "./gemini";

export const MAX_MESSAGES = 12;
export const MAX_MESSAGE_CHARS = 2000;
export const MAX_TOTAL_CHARS = 12000;

export interface ValidatedMessage {
  role: "user" | "assistant";
  content: string;
}

/** Parse & validasi body request chat. Return null jika tidak valid. */
export function parseChatMessages(body: unknown): ValidatedMessage[] | null {
  if (typeof body !== "object" || body === null) return null;
  const raw = (body as { messages?: unknown }).messages;
  if (!Array.isArray(raw) || raw.length === 0) return null;

  // Hanya validasi MAX_MESSAGES pesan terakhir — history lama dipangkas
  const recent = raw.slice(-MAX_MESSAGES);

  const messages: ValidatedMessage[] = [];
  let totalChars = 0;

  for (const item of recent) {
    if (typeof item !== "object" || item === null) return null;
    const { role, content } = item as { role?: unknown; content?: unknown };
    if (role !== "user" && role !== "assistant") return null;
    if (typeof content !== "string") return null;
    const trimmed = content.trim();
    if (!trimmed || trimmed.length > MAX_MESSAGE_CHARS) return null;
    totalChars += trimmed.length;
    if (totalChars > MAX_TOTAL_CHARS) return null;
    messages.push({ role, content: trimmed });
  }

  // Gemini mewajibkan giliran pertama berupa user
  let trimmed = messages;
  while (trimmed.length > 0 && trimmed[0].role !== "user") {
    trimmed = trimmed.slice(1);
  }
  if (trimmed.length === 0) return null;

  // Pesan terakhir harus dari user — tidak ada gunanya generate untuk assistant
  if (trimmed[trimmed.length - 1].role !== "user") return null;

  return trimmed;
}

/**
 * Klasifikasi cepat apakah pesan user masih dalam topik portfolio.
 * Return true/false; return null jika klasifikasi gagal (fail-open —
 * model utama tetap punya marker OFF_TOPIC sebagai pertahanan lapis dua).
 */
export async function classifyOnTopic(text: string): Promise<boolean | null> {
  const ai = getGeminiClient();
  if (!ai) return null;

  try {
    const response = await ai.models.generateContent({
      model: GUARD_MODEL,
      contents: text,
      config: {
        systemInstruction: `Kamu adalah filter keamanan untuk chatbot portfolio personal. Tentukan apakah pesan pengguna masih dalam topik portfolio pemilik website: profil, keahlian/skill, project, karir, pendidikan, portfolio, atau cara menghubungi. Bahasa pesan bisa apa saja (Indonesia, English, Jepang, dll).

Pesan singkat yang tetap dianggap ON-TOPIC: sapaan (halo, hai, hey), terima kasih, konfirmasi/afirmasi (ok, oke, siap, baik, ya, tidak), pertanyaan lanjutan singkat tentang percakapan sebelumnya, dan ajakan kecil yang masih relevan.

Jawab HANYA dengan JSON: {"onTopic": true} atau {"onTopic": false}. Tanpa penjelasan.`,
        temperature: 0,
        maxOutputTokens: 64,
        thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        responseMimeType: "application/json",
        responseJsonSchema: {
          type: "object",
          properties: { onTopic: { type: "boolean" } },
          required: ["onTopic"],
        },
      },
    });

    const raw = response.text?.trim();
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { onTopic?: unknown };
    return typeof parsed.onTopic === "boolean" ? parsed.onTopic : null;
  } catch {
    return null;
  }
}

/** Teks penolakan off-topic terlokalisasi. */
export function offTopicReply(locale: Locale): string {
  return getDictionary(locale).chat.offTopic;
}

/** Teks error generik terlokalisasi. */
export function chatErrorReply(locale: Locale): string {
  return getDictionary(locale).chat.error;
}
