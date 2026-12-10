"use client";

import type { Locale } from "@/lib/i18n";
import { useI18n } from "@/components/global/I18nProvider";
import { BlurFade } from "@/components/magicui/blur-fade";

interface Section {
    title: string;
    body: string[];
}

interface TermsCopy {
    title: string;
    updatedAt: string;
    intro: string;
    sections: Section[];
}

const CONTENT: Partial<Record<Locale, TermsCopy>> = {
    id: {
        title: "Syarat & Ketentuan",
        updatedAt: "Terakhir diperbarui: 10 Desember 2026",
        intro:
            "Halaman ini menjelaskan syarat dan ketentuan penggunaan ganii.my.id (\"situs ini\"). Dengan mengunjungi atau menggunakan situs ini, Anda dianggap telah membaca dan menyetujui ketentuan berikut.",
        sections: [
            {
                title: "Penerimaan Ketentuan",
                body: [
                    "Dengan mengakses situs ini, Anda setuju untuk terikat oleh syarat dan ketentuan yang berlaku. Jika Anda tidak setuju dengan bagian mana pun, harap berhenti menggunakan situs ini.",
                ],
            },
            {
                title: "Penggunaan Situs",
                body: [
                    "Situs ini ditujukan untuk tujuan portofolio dan informasi pribadi. Anda setuju untuk tidak menggunakan situs ini untuk tujuan ilegal, merusak, atau yang melanggar hukum yang berlaku.",
                    "Konten yang Anda kirimkan melalui formulir kontak atau fitur chat hanya digunakan untuk keperluan komunikasi dan tidak dipublikasikan tanpa izin Anda.",
                ],
            },
            {
                title: "Hak Kekayaan Intelektual",
                body: [
                    "Seluruh konten di situs ini — termasuk teks, desain, kode, aset, dan alat yang disediakan — adalah milik saya atau digunakan dengan izin, dan dilindungi oleh hukum hak cipta.",
                    "Anda boleh mengunduh aset gratis yang disediakan di halaman Preset & Aset sesuai lisensi yang tercantum pada masing-masing aset.",
                ],
            },
            {
                title: "Batasan Tanggung Jawab",
                body: [
                    "Situs ini disediakan \"sebagaimana adanya\" tanpa jaminan apa pun, baik tersurat maupun tersirat. Saya tidak bertanggung jawab atas kerugian langsung maupun tidak langsung yang timbul dari penggunaan situs ini.",
                    "Alat yang disediakan (misalnya Slowed + Reverb) diproses sepenuhnya di browser Anda. Saya tidak bertanggung jawab atas hasil olahan atau kehilangan data pada perangkat Anda.",
                ],
            },
            {
                title: "Tautan Pihak Ketiga",
                body: [
                    "Situs ini dapat berisi tautan ke situs eksternal. Saya tidak bertanggung jawab atas konten, kebijakan privasi, atau praktik situs pihak ketiga tersebut.",
                ],
            },
            {
                title: "Iklan",
                body: [
                    "Situs ini menampilkan iklan dari Google AdSense. Iklan tersebut disediakan oleh Google dan mitra iklannya, dan tunduk pada kebijakan masing-masing pihak.",
                ],
            },
            {
                title: "Perubahan Ketentuan",
                body: [
                    "Saya berhak mengubah syarat dan ketentuan ini kapan saja. Perubahan akan dipublikasikan di halaman ini beserta tanggal pembaruannya. Penggunaan situs setelah perubahan berlaku dianggap sebagai persetujuan atas ketentuan yang baru.",
                ],
            },
            {
                title: "Kontak",
                body: [
                    "Jika Anda memiliki pertanyaan tentang syarat dan ketentuan ini, silakan hubungi saya melalui halaman Kontak.",
                ],
            },
        ],
    },
    en: {
        title: "Terms of Service",
        updatedAt: "Last updated: December 10, 2026",
        intro:
            "This page explains the terms and conditions for using ganii.my.id (\"this site\"). By visiting or using this site, you agree to the terms below.",
        sections: [
            {
                title: "Acceptance of Terms",
                body: [
                    "By accessing this site, you agree to be bound by the applicable terms and conditions. If you do not agree with any part of them, please stop using this site.",
                ],
            },
            {
                title: "Use of the Site",
                body: [
                    "This site serves portfolio and personal information purposes. You agree not to use this site for illegal, harmful, or unlawful purposes.",
                    "Content you submit through the contact form or chat feature is used solely for communication and is not published without your consent.",
                ],
            },
            {
                title: "Intellectual Property",
                body: [
                    "All content on this site — including text, design, code, assets, and provided tools — is owned by me or used with permission, and is protected by copyright law.",
                    "You may download free assets provided on the Preset & Assets page according to the license stated for each asset.",
                ],
            },
            {
                title: "Limitation of Liability",
                body: [
                    "This site is provided \"as is\" without warranties of any kind, express or implied. I am not liable for any direct or indirect damages arising from the use of this site.",
                    "Provided tools (e.g. Slowed + Reverb) are processed entirely in your browser. I am not responsible for output results or data loss on your device.",
                ],
            },
            {
                title: "Third-Party Links",
                body: [
                    "This site may contain links to external sites. I am not responsible for the content, privacy practices, or conduct of third-party sites.",
                ],
            },
            {
                title: "Advertising",
                body: [
                    "This site displays ads served by Google AdSense. These ads are provided by Google and its advertising partners, and are subject to their respective policies.",
                ],
            },
            {
                title: "Changes to Terms",
                body: [
                    "I may update these terms at any time. Changes will be published on this page along with the update date. Continued use of the site after changes constitutes acceptance of the new terms.",
                ],
            },
            {
                title: "Contact",
                body: [
                    "If you have questions about these terms, please reach out via the Contact page.",
                ],
            },
        ],
    },
    jp: {
        title: "利用規約",
        updatedAt: "最終更新日: 2026年12月10日",
        intro:
            "このページでは、ganii.my.id（以下「本サイト」）の利用条件を説明します。本サイトにアクセスまたは利用することで、以下の条件に同意したものとみなされます。",
        sections: [
            {
                title: "規約への同意",
                body: [
                    "本サイトにアクセスすることで、適用される規約に拘束されることに同意したものとみなされます。一部でも同意できない場合は、本サイトの利用をお控えください。",
                ],
            },
            {
                title: "サイトの利用",
                body: [
                    "本サイトはポートフォリオおよび個人情報の提供を目的としています。違法、または有害な目的で本サイトを利用しないことに同意するものとします。",
                    "お問い合わせフォームやチャット機能を通じて送信されたコンテンツは、連絡目的のみに使用され、許可なく公開されることはありません。",
                ],
            },
            {
                title: "知的財産権",
                body: [
                    "本サイト上のすべてのコンテンツ（テキスト、デザイン、コード、素材、提供ツールを含む）は、私が所有するか許可を得て使用しており、著作権法によって保護されています。",
                    "Preset & Assets ページで提供される無料アセットは、各アセットに記載されたライセンスに従ってダウンロードできます。",
                ],
            },
            {
                title: "免責事項",
                body: [
                    "本サイトは「現状のまま」提供され、明示・黙示を問わずいかなる保証もありません。本サイトの利用から生じる直接・間接的な損害について、私は責任を負いません。",
                    "提供されるツール（Slowed + Reverbなど）はすべてお使いのブラウザ内で処理されます。処理結果やお使いのデバイス上のデータ損失について、私は責任を負いません。",
                ],
            },
            {
                title: "第三者サイトへのリンク",
                body: [
                    "本サイトには外部サイトへのリンクが含まれる場合があります。第三者サイトのコンテンツ、プライバシー慣行、または行為について、私は責任を負いません。",
                ],
            },
            {
                title: "広告",
                body: [
                    "本サイトではGoogle AdSenseを通じて広告を表示しています。これらの広告はGoogleおよびその広告パートナーによって提供され、それぞれのポリシーに従います。",
                ],
            },
            {
                title: "規約の変更",
                body: [
                    "私はこれらの規約をいつでも変更することができます。変更は更新日とともにこのページに掲載されます。変更後もサイトを継続して利用することは、新しい規約への同意とみなされます。",
                ],
            },
            {
                title: "お問い合わせ",
                body: [
                    "本規約に関するご質問は、お問い合わせページからご連絡ください。",
                ],
            },
        ],
    },
};

export default function TermsContent() {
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
