import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { normalizeLocale } from "@/lib/i18n";
import { getChatContext } from "@/lib/chat/context";
import { buildSystemPrompt } from "@/lib/chat/prompt";
import {
  getGeminiClient,
  streamAssistantReply,
  type ChatTurn,
} from "@/lib/chat/gemini";
import {
  chatErrorReply,
  classifyOnTopic,
  offTopicReply,
  parseChatMessages,
} from "@/lib/chat/guard";
import {
  draftQuestion,
  getActiveDraft,
  getOwnerName,
  handleDraftTurn,
  normalizeSessionId,
  parseSendCommand,
  startDraft,
} from "@/lib/chat/draft";

const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const RATE_LIMIT_MAX = 20;
const rateLimitHits = new Map<string, number[]>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (rateLimitHits.get(ip) ?? []).filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );
  if (hits.length >= RATE_LIMIT_MAX) {
    rateLimitHits.set(ip, hits);
    return true;
  }
  hits.push(now);
  rateLimitHits.set(ip, hits);
  return false;
}

const TEXT_HEADERS = {
  "content-type": "text/plain; charset=utf-8",
  "cache-control": "no-store",
} as const;

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (isRateLimited(ip)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const messages = parseChatMessages(body);
  if (!messages) {
    return NextResponse.json({ error: "Invalid messages" }, { status: 400 });
  }

  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("lang")?.value);
  const lastUserMessage = messages[messages.length - 1].content;
  const sessionId = normalizeSessionId(
    (body as { sessionId?: unknown }).sessionId
  );

  // Flow "#send" — scripted state machine, tidak butuh Gemini sama sekali
  // sehingga tetap jalan saat AI backend bermasalah.
  try {
    const sendRemainder = parseSendCommand(lastUserMessage);
    if (sendRemainder !== null && sessionId) {
      const draft = await startDraft(sessionId, locale);
      const ownerName = await getOwnerName(locale);
      const reply = sendRemainder
        ? await handleDraftTurn({
            draft,
            text: sendRemainder,
            locale,
            ownerName,
          })
        : draftQuestion("name", draft, locale, ownerName);
      return new Response(reply, { headers: TEXT_HEADERS });
    }

    if (sessionId) {
      const draft = await getActiveDraft(sessionId);
      if (draft) {
        const ownerName = await getOwnerName(locale);
        const reply = await handleDraftTurn({
          draft,
          text: lastUserMessage,
          locale,
          ownerName,
        });
        return new Response(reply, { headers: TEXT_HEADERS });
      }
    }
  } catch (error) {
    console.error("Chat draft error:", error);
    return NextResponse.json({ error: "draft_failed" }, { status: 500 });
  }

  if (!getGeminiClient()) {
    return NextResponse.json(
      { error: "Chat backend belum dikonfigurasi" },
      { status: 503 }
    );
  }

  // Guardrail lapis 1 (klasifikasi topik) dan fetch konteks portfolio
  // dijalankan paralel untuk mengurangi latency. Klasifikasi fail-open.
  const [onTopic, chatData] = await Promise.all([
    classifyOnTopic(lastUserMessage),
    getChatContext(locale),
  ]);
  if (onTopic === false) {
    return new Response(offTopicReply(locale), { headers: TEXT_HEADERS });
  }

  const { data, ownerName } = chatData;
  const systemInstruction = buildSystemPrompt({ ownerName, data });

  const history: ChatTurn[] = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  // Guardrail lapis 2: marker OFF_TOPIC di awal output model
  const encoder = new TextEncoder();
  let sentAny = false;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let clientGone = false;
      const enqueue = (text: string): boolean => {
        if (!text || clientGone) return clientGone;
        try {
          controller.enqueue(encoder.encode(text));
          sentAny = true;
          return false;
        } catch {
          // Client sudah disconnect — stream tertutup
          clientGone = true;
          return true;
        }
      };

      try {
        for await (const part of streamAssistantReply({
          systemInstruction,
          history,
        })) {
          if (part.type === "offTopic") {
            enqueue(offTopicReply(locale));
            break;
          }
          if (enqueue(part.text)) break; // client disconnect
        }
      } catch (error) {
        console.error("Chat stream error:", error);
        if (!sentAny) enqueue(chatErrorReply(locale));
      } finally {
        try {
          controller.close();
        } catch {
          // Sudah tertutup
        }
      }
    },
  });

  return new Response(stream, { headers: TEXT_HEADERS });
}
