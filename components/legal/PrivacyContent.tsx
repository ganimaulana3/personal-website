"use client";

import type { Locale } from "@/lib/i18n";
import { useI18n } from "@/components/global/I18nProvider";
import { BlurFade } from "@/components/magicui/blur-fade";

interface Section {
    title: string;
    body: string[];
}

interface PrivacyCopy {
    title: string;
    updatedAt: string;
    intro: string;
    sections: Section[];
}

const CONTENT: Partial<Record<Locale, PrivacyCopy>> = {
    id: {
        title: "Kebijakan Privasi",
        updatedAt: "Terakhir diperbarui: 7 Desember 2026",
        intro:
            "Halaman ini menjelaskan bagaimana ganii.my.id (\"situs ini\") menangani informasi saat Anda mengunjungi dan berinteraksi dengannya.",
        sections: [
            {
                title: "Informasi yang Dikumpulkan",
                body: [
                    "Informasi yang Anda berikan secara langsung, misalnya saat menghubungi saya melalui formulir kontak atau fitur chat — seperti nama, alamat email, dan isi pesan.",
                    "Data teknis yang dikumpulkan secara otomatis saat Anda mengunjungi situs, seperti alamat IP, jenis browser, halaman yang dikunjungi, dan waktu kunjungan.",
                ],
            },
            {
                title: "Cookie",
                body: [
                    "Situs ini menggunakan cookie untuk menyimpan preferensi Anda, seperti pilihan bahasa (id/en/jp) dan tema tampilan (light/dark).",
                    "Cookie tersebut tidak digunakan untuk pelacakan lintas situs.",
                ],
            },
            {
                title: "Layanan Iklan (Google AdSense)",
                body: [
                    "Situs ini menampilkan iklan dari Google AdSense. Google dan mitra iklannya menggunakan cookie untuk menyajikan iklan berdasarkan kunjungan Anda ke situs ini dan situs lain.",
                    "Anda dapat menonaktifkan iklan yang dipersonalisasi melalui Pengaturan Iklan Google (https://adssettings.google.com) atau mengunjungi www.aboutads.info/choices.",
                ],
            },
            {
                title: "Layanan Analitik",
                body: [
                    "Situs ini menggunakan Vercel Analytics dan Vercel Speed Insights untuk mengukur lalu lintas dan performa halaman. Layanan ini mengumpulkan data anonim seperti jumlah kunjungan dan halaman yang paling sering dibuka.",
                ],
            },
            {
                title: "Pembagian Data",
                body: [
                    "Saya tidak menjual, menyewakan, atau membagikan data pribadi Anda kepada pihak ketiga, kecuali untuk layanan yang disebutkan di atas (Google, Vercel) yang beroperasi sesuai kebijakan privasi mereka masing-masing.",
                ],
            },
            {
                title: "Keamanan Data",
                body: [
                    "Saya berupaya melindungi data Anda dengan langkah-langkah yang wajar, namun tidak ada metode transmisi atau penyimpanan data yang sepenuhnya aman. Data yang dikirimkan melalui formulir kontak hanya digunakan untuk membalas pesan Anda.",
                ],
            },
            {
                title: "Tautan Pihak Ketiga",
                body: [
                    "Situs ini berisi tautan ke situs eksternal (media sosial, proyek, dll). Saya tidak bertanggung jawab atas kebijakan privasi situs-situs tersebut.",
                ],
            },
            {
                title: "Perubahan Kebijakan",
                body: [
                    "Kebijakan ini dapat diperbarui dari waktu ke waktu. Perubahan akan dipublikasikan di halaman ini beserta tanggal pembaruannya.",
                ],
            },
            {
                title: "Kontak",
                body: [
                    "Jika Anda memiliki pertanyaan tentang kebijakan privasi ini, silakan hubungi saya melalui halaman Kontak.",
                ],
            },
        ],
    },
    en: {
        title: "Privacy Policy",
        updatedAt: "Last updated: December 7, 2026",
        intro:
            "This page explains how ganii.my.id (\"this site\") handles information when you visit and interact with it.",
        sections: [
            {
                title: "Information We Collect",
                body: [
                    "Information you provide directly, for example when contacting me through the contact form or the chat feature — such as your name, email address, and message content.",
                    "Technical data collected automatically when you visit the site, such as IP address, browser type, pages visited, and visit timestamps.",
                ],
            },
            {
                title: "Cookies",
                body: [
                    "This site uses cookies to store your preferences, such as language selection (id/en/jp) and theme (light/dark).",
                    "These cookies are not used for cross-site tracking.",
                ],
            },
            {
                title: "Advertising Services (Google AdSense)",
                body: [
                    "This site displays ads served by Google AdSense. Google and its advertising partners use cookies to serve ads based on your visits to this site and other sites.",
                    "You can opt out of personalized ads via Google Ads Settings (https://adssettings.google.com) or by visiting www.aboutads.info/choices.",
                ],
            },
            {
                title: "Analytics Services",
                body: [
                    "This site uses Vercel Analytics and Vercel Speed Insights to measure traffic and page performance. These services collect anonymous data such as visit counts and most-visited pages.",
                ],
            },
            {
                title: "Data Sharing",
                body: [
                    "I do not sell, rent, or share your personal data with third parties, except for the services mentioned above (Google, Vercel), which operate under their own privacy policies.",
                ],
            },
            {
                title: "Data Security",
                body: [
                    "I make reasonable efforts to protect your data, but no method of transmission or storage is completely secure. Data submitted through the contact form is only used to reply to your message.",
                ],
            },
            {
                title: "Third-Party Links",
                body: [
                    "This site contains links to external sites (social media, projects, etc.). I am not responsible for the privacy practices of those sites.",
                ],
            },
            {
                title: "Policy Changes",
                body: [
                    "This policy may be updated from time to time. Changes will be published on this page along with the update date.",
                ],
            },
            {
                title: "Contact",
                body: [
                    "If you have questions about this privacy policy, please reach out via the Contact page.",
                ],
            },
        ],
    },
    jp: {
        title: "プライバシーポリシー",
        updatedAt: "最終更新日: 2026年12月7日",
        intro:
            "このページでは、ganii.my.id（以下「本サイト」）が訪問者の情報をどのように取り扱うかを説明します。",
        sections: [
            {
                title: "収集する情報",
                body: [
                    "お問い合わせフォームやチャット機能を通じて直接提供いただく情報（氏名、メールアドレス、メッセージ内容など）。",
                    "サイト訪問時に自動的に収集される技術的データ（IPアドレス、ブラウザの種類、閲覧ページ、訪問日時など）。",
                ],
            },
            {
                title: "Cookie（クッキー）",
                body: [
                    "本サイトでは、言語設定（id/en/jp）や表示テーマ（light/dark）などのご希望を保存するためにCookieを使用しています。",
                    "これらのCookieは、サイト横断のトラッキングには使用されません。",
                ],
            },
            {
                title: "広告サービス（Google AdSense）",
                body: [
                    "本サイトではGoogle AdSenseを通じて広告を表示しています。Googleおよびその広告パートナーは、本サイトや他のサイトへの訪問に基づいて広告を配信するためにCookieを使用しています。",
                    "パーソナライズされた広告は、Googleの広告設定（https://adssettings.google.com）または www.aboutads.info/choices からオプトアウトできます。",
                ],
            },
            {
                title: "分析サービス",
                body: [
                    "本サイトでは、トラフィックとページパフォーマンスの測定のためにVercel AnalyticsおよびVercel Speed Insightsを使用しています。これらのサービスは、訪問数やよく閲覧されるページなどの匿名データを収集します。",
                ],
            },
            {
                title: "データの共有",
                body: [
                    "私は個人データを第三者に販売・賃貸・共有しません。ただし、上記のサービス（Google、Vercel）については、それぞれのプライバシーポリシーに基づいて運営されます。",
                ],
            },
            {
                title: "データのセキュリティ",
                body: [
                    "データ保護のために合理的な措置を講じていますが、伝送または保存方法に完全に安全なものはありません。お問い合わせフォームから送信されたデータは、メッセージへの返信のみに使用されます。",
                ],
            },
            {
                title: "第三者サイトへのリンク",
                body: [
                    "本サイトには外部サイト（ソーシャルメディア、プロジェクトなど）へのリンクが含まれています。それらのサイトのプライバシー慣行について私は責任を負いません。",
                ],
            },
            {
                title: "ポリシーの変更",
                body: [
                    "本ポリシーは随時更新される場合があります。変更は更新日とともにこのページに掲載されます。",
                ],
            },
            {
                title: "お問い合わせ",
                body: [
                    "本プライバシーポリシーに関するご質問は、お問い合わせページからご連絡ください。",
                ],
            },
        ],
    },
};

export default function PrivacyContent() {
    const { locale } = useI18n();
    const copy = CONTENT[locale] ?? CONTENT.en!;

    return (
        <article className="mx-auto max-w-3xl space-y-8">
            <BlurFade delay={0}>
                <header className="space-y-2">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                        {copy.title}
                    </h1>
                    <p className="text-xs text-slate-500 dark:text-mist">
                        {copy.updatedAt}
                    </p>
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-mist">
                        {copy.intro}
                    </p>
                </header>
            </BlurFade>

            {copy.sections.map((section, i) => (
                <BlurFade key={section.title} delay={0.05 * (i + 1)}>
                    <section className="space-y-2">
                        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                            {i + 1}. {section.title}
                        </h2>
                        {section.body.map((paragraph) => (
                            <p
                                key={paragraph}
                                className="text-sm leading-relaxed text-slate-600 dark:text-mist"
                            >
                                {paragraph}
                            </p>
                        ))}
                    </section>
                </BlurFade>
            ))}
        </article>
    );
}
