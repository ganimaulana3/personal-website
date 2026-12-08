import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { normalizeLocale } from "@/lib/i18n";
import {
  cancelDraft,
  getDraftForClient,
  isDraftField,
  normalizeSessionId,
  submitDraft,
  updateDraftField,
} from "@/lib/chat/draft";

const JSON_HEADERS = { "cache-control": "no-store" } as const;

function badRequest(error: string) {
  return NextResponse.json({ error }, { status: 400, headers: JSON_HEADERS });
}

export async function GET(request: Request) {
  const sessionId = normalizeSessionId(
    new URL(request.url).searchParams.get("sessionId")
  );
  if (!sessionId) return badRequest("invalid_session");

  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("lang")?.value);

  try {
    const draft = await getDraftForClient(sessionId, locale);
    return NextResponse.json({ draft }, { headers: JSON_HEADERS });
  } catch (error) {
    console.error("Chat draft GET error:", error);
    return NextResponse.json(
      { error: "draft_failed" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}

export async function PATCH(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("Invalid JSON");
  }

  const { sessionId: rawSessionId, field, value } = (body ?? {}) as {
    sessionId?: unknown;
    field?: unknown;
    value?: unknown;
  };
  const sessionId = normalizeSessionId(rawSessionId);
  if (!sessionId) return badRequest("invalid_session");
  if (!isDraftField(field)) return badRequest("invalid_field");
  if (typeof value !== "string") return badRequest("invalid_value");

  try {
    const draft = await updateDraftField(sessionId, field, value);
    if (!draft) return badRequest("invalid_value");
    return NextResponse.json({ draft }, { headers: JSON_HEADERS });
  } catch (error) {
    console.error("Chat draft PATCH error:", error);
    return NextResponse.json(
      { error: "draft_failed" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("Invalid JSON");
  }

  const sessionId = normalizeSessionId(
    (body as { sessionId?: unknown } | null)?.sessionId
  );
  if (!sessionId) return badRequest("invalid_session");

  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("lang")?.value);

  try {
    const result = await submitDraft(sessionId, locale);
    if (!result.ok) {
      const status =
        result.reason === "no_draft"
          ? 404
          : result.reason === "expired"
            ? 410
            : 409;
      return NextResponse.json(
        { error: result.reason },
        { status, headers: JSON_HEADERS }
      );
    }
    return NextResponse.json(
      { ok: true, reply: result.reply, draft: result.draft },
      { headers: JSON_HEADERS }
    );
  } catch (error) {
    console.error("Chat draft submit error:", error);
    return NextResponse.json(
      { error: "draft_failed" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}

export async function DELETE(request: Request) {
  const sessionId = normalizeSessionId(
    new URL(request.url).searchParams.get("sessionId")
  );
  if (!sessionId) return badRequest("invalid_session");

  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get("lang")?.value);

  try {
    const result = await cancelDraft(sessionId, locale);
    return NextResponse.json(result, { headers: JSON_HEADERS });
  } catch (error) {
    console.error("Chat draft cancel error:", error);
    return NextResponse.json(
      { error: "draft_failed" },
      { status: 500, headers: JSON_HEADERS }
    );
  }
}
