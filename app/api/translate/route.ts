import { NextResponse } from "next/server";
import { ThinkingLevel } from "@google/genai";
import { getCurrentUser } from "@/lib/auth/dal";
import { getGeminiClient, CHAT_MODEL } from "@/lib/chat/gemini";

const TARGET_LANGUAGES = {
  en: "English",
  jp: "Japanese",
} as const;

type TargetLocale = keyof typeof TARGET_LANGUAGES;

const MAX_TEXTS = 50;
const MAX_TEXT_LENGTH = 1000;

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ai = getGeminiClient();
  if (!ai) {
    return NextResponse.json(
      { error: "Translation backend belum dikonfigurasi" },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const target = (body as { target?: unknown }).target;
  const texts = (body as { texts?: unknown }).texts;

  if (typeof target !== "string" || !(target in TARGET_LANGUAGES)) {
    return NextResponse.json({ error: "Target locale tidak valid" }, { status: 400 });
  }
  if (
    !Array.isArray(texts) ||
    texts.length === 0 ||
    texts.length > MAX_TEXTS ||
    !texts.every(
      (t) => typeof t === "string" && t.trim().length > 0 && t.length <= MAX_TEXT_LENGTH
    )
  ) {
    return NextResponse.json({ error: "Texts tidak valid" }, { status: 400 });
  }

  const targetLocale = target as TargetLocale;
  const languageName = TARGET_LANGUAGES[targetLocale];

  try {
    const response = await ai.models.generateContent({
      model: CHAT_MODEL,
      contents: JSON.stringify(texts),
      config: {
        systemInstruction: `You are a professional translator for a personal portfolio website. Translate each string in the JSON array from Indonesian to ${languageName}.

Rules:
- Return a JSON object {"items": [...]} containing the translations as an array of strings.
- The output array MUST have exactly the same length and order as the input array.
- Keep proper nouns, brand names, product names, technical terms, code identifiers, and placeholders (e.g. {name}, %s) unchanged.
- Keep the tone concise and natural, suitable for UI bullet points.
- Do not add explanations or numbering.`,
        temperature: 0.2,
        maxOutputTokens: 8192,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        responseMimeType: "application/json",
        responseJsonSchema: {
          type: "object",
          properties: {
            items: { type: "array", items: { type: "string" } },
          },
          required: ["items"],
        },
      },
    });

    const raw = response.text?.trim();
    if (!raw) throw new Error("Empty response from model");

    const parsed = JSON.parse(raw) as { items?: unknown };
    if (
      !Array.isArray(parsed.items) ||
      parsed.items.length !== texts.length ||
      !parsed.items.every((item) => typeof item === "string")
    ) {
      throw new Error("Translation count mismatch");
    }

    return NextResponse.json({ translations: parsed.items });
  } catch (error) {
    console.error("Translate error:", error);
    return NextResponse.json(
      { error: "Gagal menerjemahkan teks" },
      { status: 500 }
    );
  }
}
