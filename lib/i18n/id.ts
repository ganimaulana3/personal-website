export const idDictionary = {
    meta: {
        title: "Gani Maulana | Personal Website",
        description: "Saya seorang D3 Teknik Informatika yang bersemangat dalam membangun aplikasi modern, baik di web maupun mobile.",
    },
    common: {
        viewAll: "Lihat Semua",
        changeLanguage: "Ganti bahasa",
        toggleTheme: "Ganti tema",
        back: "Kembali",
        chatAssistant: "Asisten AI",
    },
    nav: {
        home: "Beranda",
        about: "Tentang",
        skills: "Keahlian",
        projects: "Proyek",
        menu: "Menu Lainnya",
    },
    hero: {
        available: "Tersedia untuk proyek baru",
        greeting: "Halo, Saya",
        name: "Gani ",
        lastName: "Maulana",
        lastGreeting: "",
        tagline: "Web & Mobile Developer",
        description: "Saya seorang D3 Teknik Informatika yang bersemangat dalam membangun aplikasi modern, baik di web maupun mobile.",
        viewProjects: "Lihat Proyek",
        contactMe: "Hubungi Saya",
        downloadCv: "Unduh CV",
        viewProjectsShort: "Proyek",
        contactMeShort: "Kontak",
        downloadCvShort: "CV",
        resumeEmptyTitle: "CV Belum Tersedia",
        resumeEmptyText: "Resume/CV belum diunggah. Silakan hubungi saya untuk informasi lebih lanjut.",
    },
    home: {
        stats: {
            projects: "Proyek",
            projectsValue: "5+",
            experience: "Tahun Pengalaman",
            experienceShort: "Thn Pengalaman",
            experienceValue: "2+",
            education: "Pendidikan",
            educationValue: "D3-TI",
        },
        journeyTitle: "Perjalanan",
        careerTitle: "Perjalanan Karir",
        educationTitle: "Perjalanan Pendidikan",
        career: [
            { year: "2025", title: "Magang / KKI – Access Media", subtitle: "Pengembangan Aplikasi Club Taekwondo Berbasis Web" },
            { year: "2022", title: "Magang / PKL - Puskodal Gedung Sate", subtitle: "Rekayasa Perangkat Lunak" },
        ],
        education: [
            { year: "2023 - 2026", title: "D3 Teknik Informatika", subtitle: "Universitas Dian Nuswantoro" },
            { year: "2020 – 2023", title: "SMK Negeri 1 Banjar", subtitle: "Rekayasa Perangkat Lunak" },
        ],
        aboutTitle: "Tentang Saya",
        aboutText: "Saya Gani Maulana, mahasiswa D3 Teknik Informatika yang passionate membangun aplikasi web dan mobile modern. Fokus saya di frontend development dengan React dan Next.js, serta mobile development.",
        learnMore: "Pelajari Lebih Lanjut",
        skillsTitle: "Keahlian",
    },
    skills: {
        mainTitle: "Keahlian Saya",
        subTitle: "Keahlian",
        description: "Sebuah set keahlian yang telah saya kembangkan melalui belajar, proyek, dan pengalaman praktis.",
        cardTitle: "Ringkasan Tingkat Keahlian",
        graphTitle: "Tingkat Penguasaan Keseluruhan",
        level: {
            advanced: "Mahir",
            intermediate: "Menengah",
            basic: "Dasar",
        },
        titleMotivation: {
            title: "Terus Belajar",
            description: "Terus meningkatkan keahlian saya untuk membangun solusi yang lebih baik.",
        }
    },
    projects: {
        subTitle: "Proyek Saya",
        mainTitle: "Proyek",
        description: "Kumpulan proyek yang pernah saya bangun selama perjalanan sebagai developer.",
        filters: {
            all: "Semua",
            web: "Web",
            mobile: "Mobile",
            others: "Lainnya",
        },
        featured: "Unggulan",
        cta: {
            title: "Punya Proyek dalam Pikiran?",
            description: "Saya selalu terbuka untuk berkolaborasi dalam proyek menarik lainnya.",
            button: "Hubungi Saya",
        }
    },
    journey: {
        subtitle: "Perjalanan Karir Saya",
        mainTitle: "Perjalanan Karir",
        description: "Perjalanan dan pencapaian saya dalam membangun solusi digital serta terus berkembang di dunia pengembangan perangkat lunak.",
        filters: {
            career: "Karir",
            education: "Pendidikan",
        },
    },
    chat: {
        title: "Asisten AI",
        placeholder: "Ketik pesan...",
        empty: "Mulai percakapan dengan Asisten AI.",
        notReady: "Asisten AI belum tersambung ke backend. Nantinya pesanmu akan dijawab di sini.",
        error: "Maaf, asisten AI sedang tidak bisa menjawab. Coba lagi nanti ya.",
        rateLimited: "Terlalu banyak pesan. Tunggu sebentar lalu coba lagi.",
        offTopic: "Maaf, saya hanya bisa membantu pertanyaan seputar portfolio saya — profil, skill, project, karir, dan cara menghubungi. Ada yang ingin kamu tanyakan tentang itu?",
    },
    about: {
        cta: {
            title: "Mari Bekerja Sama!",
            description: "Saya selalu terbuka untuk berkolaborasi dalam proyek menarik lainnya.",
        }
    },
    menu: {
        subtitle: "Navigasi",
        mainTitle: "Menu Lengkap",
        description: "Semua halaman portofolio dan tautan media sosial dalam satu tempat.",
        pagesTitle: "Halaman",
        socialsTitle: "Media Sosial",
        cards: {
            home: { label: "Beranda", description: "Ringkasan profil, statistik, dan sorotan." },
            about: { label: "Tentang", description: "Perjalanan, pendidikan, dan cerita saya." },
            skills: { label: "Keahlian", description: "Teknologi dan tools yang saya kuasai." },
            projects: { label: "Proyek", description: "Kumpulan proyek yang pernah saya bangun." },
            contact: { label: "Hubungi Saya", description: "Kirim pesan atau lihat info kontak saya." },
            tiktok: { label: "TikTok", description: "Video dan konten saya di TikTok." },
            assistant: { label: "AI Assistant", description: "Ngobrol dengan asisten AI tentang portfolio saya." },
        },
    }
} as const;
