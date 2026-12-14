import type { Metadata } from "next";
import { idDictionary } from "@/lib/i18n/id";

// Satu-satunya sumber data SEO — judul, deskripsi, OpenGraph, dan Twitter Card.
// Root layout memakai `siteMetadata`; tiap page tinggal export
// `pageMetadata.<key>` atau memanggil `createPageMetadata()` untuk data dinamis.

const SITE_NAME = "Gani Maulana";
const OG_LOCALE = "id_ID";

// URL kanonik situs — dipakai untuk metadata, JSON-LD, dan link share
// supaya tautan yang dibagikan selalu mengarah ke domain produksi
// (bukan localhost/IP LAN saat testing di dev).
export const SITE_URL = "https://www.ganii.my.id";

export const SITE_TITLE = idDictionary.meta.title;
export const SITE_DESCRIPTION = idDictionary.meta.description;

export const siteMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    type: "website",
    locale: OG_LOCALE,
    siteName: SITE_NAME,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

// Schema.org WebSite — dipakai Google untuk menampilkan "site name"
// (mis. "Gani Maulana") alih-alih domain di hasil pencarian.
export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
};

// Helper untuk halaman dinamis (mis. detail proyek) — menghasilkan
// title/description + openGraph/twitter yang konsisten dengan halaman statis.
export function createPageMetadata(title: string, description: string): Metadata {
  const ogTitle = `${title} | ${SITE_NAME}`;
  return {
    title,
    description,
    openGraph: {
      title: ogTitle,
      description,
      type: "website",
      locale: OG_LOCALE,
      siteName: SITE_NAME,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description,
    },
  };
}

// Metadata statis per halaman — key mengikuti nama route di app/(main).
export const pageMetadata = {
  about: createPageMetadata("Tentang Saya", idDictionary.home.aboutText),
  journey: createPageMetadata(
    "Perjalanan",
    "Perjalanan karir dan pendidikan Gani Maulana."
  ),
  journeyDetail: createPageMetadata(
    "Detail Perjalanan",
    "Detail pengalaman karir dan pendidikan Gani Maulana."
  ),
  menu: createPageMetadata(
    "Menu",
    "Navigasi halaman portofolio Gani Maulana."
  ),
  links: createPageMetadata(
    "Tautan",
    "Semua tautan penting Gani Maulana — portofolio, proyek, dan media sosial."
  ),
  privacy: createPageMetadata(
    "Kebijakan Privasi",
    "Kebijakan privasi ganii.my.id — data yang dikumpulkan, cookie, iklan, dan hak Anda."
  ),
  terms: createPageMetadata(
    "Syarat & Ketentuan",
    "Syarat dan ketentuan penggunaan ganii.my.id — penggunaan situs, kekayaan intelektual, dan batasan tanggung jawab."
  ),
  chat: createPageMetadata(
    "Asisten AI",
    "Tanya asisten AI untuk mengenal profil, keahlian, dan proyek Gani Maulana."
  ),
  contact: createPageMetadata(
    "Kontak",
    "Hubungi Gani Maulana untuk kolaborasi proyek web, mobile, atau pertanyaan lainnya."
  ),
  projects: createPageMetadata(
    "Proyek",
    "Kumpulan proyek aplikasi web dan mobile yang telah dibangun oleh Gani Maulana."
  ),
  skills: createPageMetadata(
    "Keahlian",
    "Daftar keahlian teknis, bahasa pemrograman, framework, dan tools yang dikuasai oleh Gani Maulana."
  ),
  assets: createPageMetadata(
    "Preset & Aset",
    "Kumpulan preset, footage, dan audio yang dapat diunduh gratis oleh Gani Maulana."
  ),
  insights: createPageMetadata(
    "Insights",
    "Statistik kreator, performa konten, dan metrik audiens @avlxedits."
  ),
  tools: createPageMetadata(
    "Alat Slowed + Reverb",
    "Generator slowed + reverb gratis — upload lagu, atur speed, pitch, reverb, dan EQ langsung di browser. Tanpa upload ke server."
  ),
  tools8d: createPageMetadata(
    "Alat 8D Audio",
    "Konverter 8D audio gratis di browser — buat efek suara berputar mengelilingi kepala (HRTF binaural & speaker pan), reverb, dan EQ tanpa upload ke server."
  ),
  toolsPdfMerge: createPageMetadata(
    "Alat PDF Merger",
    "Penggabung PDF gratis di browser — gabungkan banyak file PDF menjadi satu, atur urutannya, dan unduh hasilnya tanpa upload ke server."
  ),
  toolsPdfCompress: createPageMetadata(
    "Alat Kompres PDF",
    "Kompresor PDF gratis di browser — perkecil ukuran file PDF dengan memilih level kompresi tanpa upload ke server."
  ),
  articles: createPageMetadata(
    "Artikel & Catatan",
    "Artikel, tutorial pengembangan web, studi kasus proyek, dan panduan teknis oleh Gani Maulana."
  ),
  roadmap: createPageMetadata(
    "Roadmap Belajar",
    "Panduan belajar membangun personal website dari fondasi web hingga deployment produksi, tersusun per level dan topik."
  ),
  admin: {
    title: "Admin",
    description: "Panel admin portofolio Gani Maulana.",
    robots: {
      index: false,
      follow: false,
    },
  } satisfies Metadata,
} satisfies Record<string, Metadata>;
