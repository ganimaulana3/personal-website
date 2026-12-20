import { redirect } from "next/navigation";

// Tool ini sudah dipindah ke project "tools" tersendiri. Set TOOLS_SITE_URL
// ke domain production tools (mis. https://tools.ganii.my.id) — fallback
// localhost dipakai saat development.
const TOOLS_SITE_URL = process.env.TOOLS_SITE_URL ?? "http://localhost:3001";

export default function SlowedReverbRedirect() {
  redirect(`${TOOLS_SITE_URL}/slowed-reverb`);
}
