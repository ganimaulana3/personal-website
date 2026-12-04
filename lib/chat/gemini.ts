import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import type { Content, Part } from "@google/genai";
import { OFF_TOPIC_MARKER } from "./prompt";

export const CHAT_MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";
export const GUARD_MODEL =
  process.env.GEMINI_GUARD_MODEL ?? "gemini-3.5-flash-lite";

let client: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!client) {
    client = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: 60_000,
        retryOptions: {
          attempts: 2,
          initialDelay: 0.5,
          maxDelay: 4,
        },
      },
    });
  }
  return client;
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export type StreamPart =
  | { type: "delta"; text: string }
  | { type: "offTopic" };

const MARKER_CHECK_LENGTH = OFF_TOPIC_MARKER.length + 4;

/**
 * Stream jawaban assistant dari Gemini.
 * Marker OFF_TOPIC di awal respons dipakai sebagai output guardrail:
 * begitu terdeteksi, stream dihentikan dan event "offTopic" dikirim.
 */
export async function* streamAssistantReply(params: {
  systemInstruction: string;
  history: ChatTurn[];
}): AsyncGenerator<StreamPart> {
  const ai = getGeminiClient();
  if (!ai) throw new Error("GEMINI_API_KEY belum dikonfigurasi");

  const contents: Content[] = params.history.map((turn) => ({
    role: turn.role === "assistant" ? "model" : "user",
    parts: [{ text: turn.content } satisfies Part],
  }));

  const stream = await ai.models.generateContentStream({
    model: CHAT_MODEL,
    contents,
    config: {
      systemInstruction: params.systemInstruction,
      temperature: 0.7,
      topP: 0.95,
      maxOutputTokens: 1024,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      // tools: [{ googleSearch: {} }],
    },
  });

  let head = "";
  let headChecked = false;
  let offTopic = false;

  for await (const chunk of stream) {
    const text = chunk.text;
    if (!text) continue;

    if (!headChecked) {
      head += text;
      if (
        head.length >= MARKER_CHECK_LENGTH ||
        head.includes("\n") ||
        head.trimStart().startsWith(OFF_TOPIC_MARKER)
      ) {
        headChecked = true;
        const trimmed = head.trimStart();
        if (trimmed.toUpperCase().startsWith(OFF_TOPIC_MARKER)) {
          offTopic = true;
          yield { type: "offTopic" };
          return;
        }
        // Marker bisa saja terpotong di tengah — cek prefix parsial
        const upper = trimmed.toUpperCase();
        const markerUpper = OFF_TOPIC_MARKER.toUpperCase();
        if (
          upper.length < markerUpper.length &&
          markerUpper.startsWith(upper)
        ) {
          // head lebih pendek dari marker tapi cocok sejauh ini — tunggu lagi
          headChecked = false;
          continue;
        }
        yield { type: "delta", text: head };
        head = "";
      }
      continue;
    }

    if (offTopic) return;
    yield { type: "delta", text };
  }

  // Stream habis sebelum head memenuhi syarat cek — flush sisa head
  if (!headChecked && head) {
    const trimmed = head.trimStart();
    if (!trimmed.toUpperCase().startsWith(OFF_TOPIC_MARKER)) {
      yield { type: "delta", text: head };
    } else {
      yield { type: "offTopic" };
    }
  }
}
