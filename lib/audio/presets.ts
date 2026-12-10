// Definisi preset reverb. Setiap preset punya parameter untuk generated IR
// (decay/damping/preDelay) dan opsional path file IR di public/audio/ir/.
// Jika file IR ada, file dipakai; jika tidak, IR di-generate procedural.

export interface ReverbPreset {
  id: string;
  label: string;
  /** Path file IR opsional, mis. "/audio/ir/elve-den.wav" */
  irFile?: string;
  /** true = bypass reverb total (dry only) */
  none?: boolean;
  /** Detik — panjang tail reverb */
  decay: number;
  /** 0..1 — redaman high-frequency pada tail (0 = terang, 1 = gelap) */
  damping: number;
  /** Detik — jeda sebelum awal pantulan */
  preDelay: number;
  /** Opsional: blend IR beberapa preset lain (presetId + weight).
      Komponen tidak boleh punya mix/none sendiri (anti rekursi). */
  mix?: { presetId: string; weight: number }[];
}

export const REVERB_PRESETS: readonly ReverbPreset[] = [
  {
    id: "none",
    label: "None",
    none: true,
    decay: 0,
    damping: 0,
    preDelay: 0,
  },
  {
    id: "elve-den",
    label: "Elve Den",
    decay: 2.6,
    damping: 0.45,
    preDelay: 0.015,
  },
  {
    id: "cloakroom",
    label: "Cloakroom",
    decay: 1.4,
    damping: 0.65,
    preDelay: 0.008,
  },
  {
    id: "elve-cloakroom",
    label: "Elve Den Cloakroom",
    decay: 2.0,
    damping: 0.55,
    preDelay: 0.012,
    mix: [
      { presetId: "elve-den", weight: 0.5 },
      { presetId: "cloakroom", weight: 0.5 },
    ],
  },
  {
    id: "basement",
    label: "Basement",
    decay: 3.2,
    damping: 0.8,
    preDelay: 0.02,
  },
  {
    id: "hall",
    label: "Hall",
    decay: 4.5,
    damping: 0.5,
    preDelay: 0.03,
  },
  {
    id: "plate",
    label: "Plate",
    decay: 3.6,
    damping: 0.15,
    preDelay: 0.005,
  },
  {
    id: "church",
    label: "Church",
    decay: 5.5,
    damping: 0.7,
    preDelay: 0.04,
  },
] as const;

export function getPreset(id: string): ReverbPreset {
  return (
    REVERB_PRESETS.find((p) => p.id === id) ??
    REVERB_PRESETS.find((p) => p.id === "elve-den")!
  );
}
