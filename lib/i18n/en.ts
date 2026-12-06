export const enDictionary = {
    meta: {
        title: "Gani Maulana | Personal Website",
        description: "I am an Associate Degree (D3) student in Informatics Engineering passionate about building modern applications, both on web and mobile.",
    },
    common: {
        viewAll: "View All",
        changeLanguage: "Change language",
        toggleTheme: "Toggle theme",
        back: "Back",
        chatAssistant: "AI Assistant",
    },
    nav: {
        home: "Home",
        about: "About",
        skills: "Skills",
        projects: "Projects",
        menu: "Other Menu",
    },
    hero: {
        available: "Available for new projects",
        greeting: "Hi, I'm",
        name: "Gani ",
        lastName: "Maulana",
        lastGreeting: "",
        tagline: "Web & Mobile Developer",
        description: "I am an Associate Degree (D3) student in Informatics Engineering passionate about building modern applications, both on web and mobile.",
        viewProjects: "View Projects",
        contactMe: "Contact Me",
        downloadCv: "Download CV",
        viewProjectsShort: "Projects",
        contactMeShort: "Contact Me",
        downloadCvShort: "CV",
        resumeEmptyTitle: "CV Not Available",
        resumeEmptyText: "The resume/CV has not been uploaded yet. Please reach out for more information.",
    },
    home: {
        stats: {
            projects: "Projects",
            projectsValue: "5+",
            experience: "Years of Experience",
            experienceShort: "Yrs Experience.",
            experienceValue: "2+",
            education: "Education",
            educationValue: "D3-TI",
        },
        journeyTitle: "Journey",
        careerTitle: "Career Journey",
        educationTitle: "Education Journey",
        career: [
            { year: "2025", title: "Internship / KKI – Access Media", subtitle: "Web-Based Taekwondo Club Application Development" },
            { year: "2022", title: "Internship / PKL - Puskodal Gedung Sate", subtitle: "Software Engineering" },
        ],
        education: [
            { year: "2023 - 2026", title: "Associate Degree in Informatics Engineering", subtitle: "Dian Nuswantoro University" },
            { year: "2020 – 2023", title: "SMK Negeri 1 Banjar", subtitle: "Software Engineering" },
        ],
        aboutTitle: "About Me",
        aboutText: "I'm Gani Maulana, an Associate Degree (D3) student in Informatics Engineering passionate about building modern web and mobile applications. My focus is on frontend development with React and Next.js, as well as mobile development.",
        learnMore: "Learn More",
        skillsTitle: "Skills",
    },
    skills: {
        mainTitle: "My Skills",
        subTitle: "Skills",
        description: "A set of skills I've developed through learning, projects, and practical experience.",
        cardTitle: "Skill Proficiency Overview",
        graphTitle: "Overall Proficiency",
        level: {
            advanced: "Advanced",
            intermediate: "Intermediate",
            basic: "Basic",
        },
        titleMotivation: {
            title: "Always Learning",
            description: "Continuously improving my skills to build better solutions.",
        }
    },
    projects: {
        subTitle: "My Projects",
        mainTitle: "Projects",
        description: "A collection of projects I've built throughout my journey as a developer.",
        filters: {
            all: "All",
            web: "Web",
            mobile: "Mobile",
            others: "Others",
        },
        featured: "Featured",
        cta: {
            title: "Have a Project in Mind?",
            description: "I'm always open to collaborating on other exciting projects.",
            button: "Contact Me",
        }
    },
    journey: {
        subtitle: "My Career Journey",
        mainTitle: "Career Journey",
        description: "My journey and achievements in building digital solutions and continuously growing in the world of software development.",
        filters: {
            career: "Career",
            education: "Education",
        },
    },
    chat: {
        title: "AI Assistant",
        placeholder: "Type a message...",
        empty: "Start a conversation with the AI Assistant.",
        notReady: "The AI assistant isn't connected to a backend yet. Your messages will be answered here.",
        error: "Sorry, the AI assistant can't respond right now. Please try again later.",
        rateLimited: "Too many messages. Please wait a moment and try again.",
        offTopic: "Sorry, I can only help with questions about my portfolio — profile, skills, projects, career, and how to reach me. Anything you'd like to ask about those?",
    },
    about: {
        cta: {
            title: "Let's Work Together!",
            description: "I'm always open to collaborating on other exciting projects.",
        }
    },
    menu: {
        subtitle: "Navigation",
        mainTitle: "Full Menu",
        description: "All portfolio pages and social media links in one place.",
        pagesTitle: "Pages",
        socialsTitle: "Social Media",
        cards: {
            home: { label: "Home", description: "Profile summary, stats, and highlights." },
            about: { label: "About", description: "My journey, education, and story." },
            skills: { label: "Skills", description: "Technologies and tools I master." },
            projects: { label: "Projects", description: "Projects I've built so far." },
            contact: { label: "Contact Me", description: "Send a message or view my contact info." },
            tiktok: { label: "TikTok", description: "My videos and content on TikTok." },
            assistant: { label: "AI Assistant", description: "Chat with the AI assistant about my portfolio." },
        },
    }
} as const;
