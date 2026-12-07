import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const INK = "#0C0B16";
const BRAND = "#7C5DFA";
const TEXT = "#F8FAFC";
const MIST = "#9CA3AF";
const LINE = "#27253B";

// Font Geist yang dibundle bersama `next/og` — dipakai agar kartu OG
// konsisten dengan font situs tanpa fetch eksternal saat build.
const FONT_PATH = join(
  process.cwd(),
  "node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf"
);

let fontPromise: Promise<ArrayBuffer> | null = null;

export function loadOgFont(): Promise<ArrayBuffer> {
  fontPromise ??= readFile(FONT_PATH).then((buffer) =>
    buffer.buffer.slice(
      buffer.byteOffset,
      buffer.byteOffset + buffer.byteLength
    )
  );
  return fontPromise;
}

function truncate(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export function OgCard({
  title,
  description,
  tags = [],
}: {
  title: string;
  description?: string;
  tags?: string[];
}) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: INK,
        padding: "72px 80px",
        fontFamily: "Geist",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -260,
          right: -160,
          width: 620,
          height: 620,
          borderRadius: "50%",
          background: `linear-gradient(135deg, ${BRAND}55 0%, ${BRAND}00 70%)`,
        }}
      />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div
          style={{
            width: 18,
            height: 18,
            borderRadius: 6,
            backgroundColor: BRAND,
          }}
        />
        <div
          style={{
            fontSize: 26,
            letterSpacing: 6,
            color: MIST,
            textTransform: "uppercase",
          }}
        >
          Gani Maulana
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
        <div
          style={{
            fontSize: 76,
            lineHeight: 1.08,
            color: TEXT,
            maxWidth: 1000,
          }}
        >
          {truncate(title, 60)}
        </div>
        {description ? (
          <div
            style={{
              fontSize: 30,
              lineHeight: 1.4,
              color: MIST,
              maxWidth: 920,
            }}
          >
            {truncate(description, 130)}
          </div>
        ) : null}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: `2px solid ${LINE}`,
          paddingTop: 32,
        }}
      >
        <div style={{ display: "flex", gap: 14 }}>
          {tags.slice(0, 4).map((tag) => (
            <div
              key={tag}
              style={{
                fontSize: 24,
                color: TEXT,
                border: `2px solid ${LINE}`,
                borderRadius: 999,
                padding: "10px 22px",
              }}
            >
              {tag}
            </div>
          ))}
        </div>
        <div style={{ fontSize: 24, color: MIST }}>Portofolio</div>
      </div>
    </div>
  );
}
