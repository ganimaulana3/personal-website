import { Briefcase, ChevronRight, Building2, Code2, Users, GraduationCap, ImageIcon, Maximize2, Trophy, Check, Rocket, ArrowRight } from 'lucide-react';
import BackgroundFX from './BackgroundFX';

export default function DetailContent() {
  return (
    <BackgroundFX>
      <div className="relative z-10">
        <section aria-label="Hero" className="flex items-center justify-between gap-4">
          {/* Sisi Kiri: Badge, Judul, Nama Instansi & Metadata */}
          <div className="flex-1">
            <div className="mb-3.5 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 backdrop-blur-sm transition-colors dark:border-line dark:bg-surface-2/80">
              <Briefcase className="h-3.5 w-3.5 text-brand dark:text-brand-soft" />
              <span className="text-xs font-medium text-slate-600 dark:text-slate-200">Career Experience</span>
            </div>

            <h1 className="text-2xl leading-tight font-bold tracking-tight text-slate-900 transition-colors dark:text-white sm:text-3xl">
              Internship / KKI
              <span className="mt-0.5 block text-brand dark:text-brand-soft">Access Media</span>
            </h1>

            <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 transition-colors dark:text-mist sm:text-sm">
              <Briefcase className="h-4 w-4 shrink-0 text-brand dark:text-brand-soft" />
              <span>
                Magang <span className="mx-1">•</span> 2024 – 2025
              </span>
            </div>
          </div>

          {/* Sisi Kanan: Kotak Logo Instansi */}
          <div className="relative shrink-0">
            <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-white p-3 shadow-xl shadow-brand/20 sm:h-28 sm:w-28">
              <img
                src="/images/access-media.png"
                alt="Access Media Logo"
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        </section>

        <section aria-label="About the Company" className="relative mt-6">
          <a
            href="#company-profile"
            className="group flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-white/90 p-4 backdrop-blur-sm transition-all duration-200 hover:border-brand/50 hover:bg-slate-50 dark:border-line dark:bg-surface/90 dark:hover:border-brand/60 dark:hover:bg-surface-2/80"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand/20 bg-brand/15 text-brand transition-colors dark:text-brand-soft">
              <Building2 className="h-5 w-5" />
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-900 transition-colors dark:text-white sm:text-base">
                  About the Company
                </h2>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-brand dark:text-mist dark:group-hover:text-white" />
              </div>

              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 transition-colors dark:text-mist sm:text-sm">
                Access Media adalah perusahaan IT yang didirikan pada tahun 2014, yang
                bergerak di bidang pengembangan, konsultasi, dukungan, pelatihan, serta
                layanan link dan data.
              </p>
            </div>
          </a>
        </section>

        <section aria-label="Role and Project Details" className="relative mt-6 space-y-6">
          {/* Item 1: My Role & Responsibilities */}
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand/20 bg-brand/15 text-brand transition-colors dark:text-brand-soft">
              <Code2 className="h-5 w-5" />
            </div>

            <div className="flex-1">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 transition-colors dark:text-white sm:text-base">
                <span aria-hidden="true" className="font-bold text-brand dark:text-brand-soft">/</span>
                <span>My Role &amp; Responsibilities</span>
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 transition-colors dark:text-mist sm:text-sm">
                Sebagai Web Developer Intern, saya berkontribusi dalam pengembangan
                aplikasi Club Taekwondo berbasis web, termasuk penambahan fitur dan
                penyempurnaan antarmuka pengguna.
              </p>
            </div>
          </div>

          {/* Item 2: About the Project */}
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-brand/20 bg-brand/15 text-brand transition-colors dark:text-brand-soft">
              <Users className="h-5 w-5" />
            </div>

            <div className="flex-1">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-900 transition-colors dark:text-white sm:text-base">
                <span aria-hidden="true" className="font-bold text-brand dark:text-brand-soft">/</span>
                <span>About the Project</span>
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 transition-colors dark:text-mist sm:text-sm">
                Aplikasi Club Taekwondo merupakan platform web untuk mengelola data
                anggota, pelatih, kehadiran, dan keuangan klub. Proyek ini dikembangkan
                dengan fokus pada pengalaman pengguna yang responsif di desktop maupun
                mobile.
              </p>
            </div>
          </div>
        </section>

        <section aria-label="Technologies Used" className="relative mt-6">
          <div className="mb-3.5 flex items-center gap-2.5">
            <GraduationCap className="h-5 w-5 text-brand dark:text-brand-soft" />
            <h2 className="text-sm font-semibold text-slate-900 transition-colors dark:text-white sm:text-base">
              Technologies Used
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Vue.js */}
            <div className="inline-flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1.5 pr-4 pl-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 dark:border-line dark:bg-surface-2/90">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#42B883]/15 text-xs font-bold text-[#42B883]">
                V
              </span>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-200 sm:text-sm">
                Vue.js
              </span>
            </div>

            {/* Laravel */}
            <div className="inline-flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1.5 pr-4 pl-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 dark:border-line dark:bg-surface-2/90">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FF2D20]/15 text-xs font-bold text-[#FF2D20]">
                L
              </span>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-200 sm:text-sm">
                Laravel
              </span>
            </div>

            {/* MySQL */}
            <div className="inline-flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1.5 pr-4 pl-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 dark:border-line dark:bg-surface-2/90">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#00758F]/15 text-xs font-bold text-[#00758F]">
                M
              </span>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-200 sm:text-sm">
                MySQL
              </span>
            </div>

            {/* Tailwind CSS */}
            <div className="inline-flex items-center gap-2.5 rounded-full border border-slate-200 bg-white py-1.5 pr-4 pl-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 dark:border-line dark:bg-surface-2/90">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#06B6D4]/15 text-xs font-bold text-[#0E7490] dark:text-[#22D3EE]">
                T
              </span>
              <span className="text-xs font-medium text-slate-600 dark:text-slate-200 sm:text-sm">
                Tailwind CSS
              </span>
            </div>
          </div>
        </section>

        <section aria-label="Project Preview" className="relative mt-6">
          <div className="mb-3.5 flex items-center gap-2.5">
            <ImageIcon className="h-5 w-5 text-brand dark:text-brand-soft" />
            <h2 className="text-sm font-semibold text-slate-900 transition-colors dark:text-white sm:text-base">
              Project Preview
            </h2>
          </div>

          <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-sm transition-colors dark:border-line dark:bg-surface sm:p-4">
            <button
              type="button"
              aria-label="Perbesar pratinjau proyek"
              className="absolute top-3 right-3 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white/80 text-slate-500 backdrop-blur-md transition-colors hover:border-brand hover:bg-brand hover:text-white dark:border-line dark:bg-ink-900/80 dark:text-slate-300"
            >
              <Maximize2 className="h-4 w-4" />
            </button>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-ink-950 dark:border-line/60">
              <img
                src="/testing/profile.jpg"
                alt="Pratinjau antarmuka aplikasi Club Taekwondo versi desktop dan mobile"
                className="h-auto w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>
          </div>
        </section>

        <section aria-label="Key Contributions" className="relative mt-6">
          <div className="mb-3.5 flex items-center gap-2.5">
            <Trophy className="h-5 w-5 text-brand dark:text-brand-soft" />
            <h2 className="text-sm font-semibold text-slate-900 transition-colors dark:text-white sm:text-base">
              Key Contributions
            </h2>
          </div>

          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-brand text-white">
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              </span>
              <span className="text-xs leading-relaxed text-slate-600 dark:text-slate-200 sm:text-sm">
                Mengembangkan fitur rekap kehadiran dan iuran anggota.
              </span>
            </li>

            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-brand text-white">
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              </span>
              <span className="text-xs leading-relaxed text-slate-600 dark:text-slate-200 sm:text-sm">
                Memperbaiki tampilan UI agar lebih responsif di mobile.
              </span>
            </li>

            <li className="flex items-start gap-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-brand text-white">
                <Check className="h-3.5 w-3.5 stroke-[3]" />
              </span>
              <span className="text-xs leading-relaxed text-slate-600 dark:text-slate-200 sm:text-sm">
                Integrasi sistem dengan database menggunakan Laravel.
              </span>
            </li>
          </ul>
        </section>

        <section aria-label="Reflection Banner" className="relative mt-6">
          <a
            href="#next-journey"
            className="group flex items-center justify-between gap-4 rounded-2xl border border-brand/30 bg-gradient-to-r from-brand/15 via-brand/10 to-white p-4 shadow-sm transition-all duration-200 hover:border-brand/60 hover:from-brand/25 dark:border-brand/40 dark:from-brand/25 dark:via-brand/15 dark:to-surface dark:shadow-brand/10"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-brand/30 bg-brand/20 text-brand transition-colors dark:text-brand-soft">
                <Rocket className="h-5 w-5" />
              </div>

              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-200 sm:text-sm">
                This experience helped me grow as a developer and strengthened my
                passion for building great products.
              </p>
            </div>

            <ArrowRight className="h-5 w-5 shrink-0 text-brand transition-transform duration-200 group-hover:translate-x-1 group-hover:text-brand-soft dark:text-brand-soft dark:group-hover:text-white" />
          </a>
        </section>
      </div>
    </BackgroundFX>
  )
};