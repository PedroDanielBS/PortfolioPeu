import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
    getAuth,
    signInAnonymously,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
    getFirestore,
    collection,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import {
    getStorage,
    ref as storageRef,
    uploadBytes,
    getDownloadURL
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-storage.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-analytics.js";

// ============================================================================
// PORTFOLIO CONFIG — Discord e fallback inicial de avaliações
// ============================================================================
const PORTFOLIO_CONFIG = {
    discord: "peuzadaxx",
    bestResults: [
        {
            id: "nI99M2mNKZk",
            url: "https://youtu.be/nI99M2mNKZk",
            title: "A rotina de jejum que me fez perder 20 kg: passo a passo!",
            channel: "Dr. Bruno Monteze",
            metric: ""
        },
        {
            id: "-hKLvH1UEPE",
            url: "https://youtu.be/-hKLvH1UEPE",
            title: "FAZER JEJUM NUNCA FOI TÃO FÁCIL!",
            channel: "Dr. Bruno Monteze",
            metric: ""
        },
        {
            id: "6paKpTodTr4",
            url: "https://youtu.be/6paKpTodTr4",
            title: "I Dominated Lane on Billy - Deadlock Billy Gameplay Ranked",
            channel: "ScarTalon",
            metric: ""
        }
    ],
    defaultTestimonials: {
        pt: [
            {
                name: "Lucas Mendes",
                channel: "Canal de Gaming · 340k inscritos",
                metric: "+3.8% CTR",
                quote: "Depois que começamos a fechar as capas com o PEU, nossos vídeos passaram a performar muito melhor nas primeiras 24 horas."
            },
            {
                name: "Rafael Costa",
                channel: "Tecnologia e Reviews · 180k inscritos",
                metric: "290k views",
                quote: "Entrega sempre antes do prazo e entende muito rápido o gancho do vídeo. Quase nunca precisamos pedir revisão."
            },
            {
                name: "Breno Silva",
                channel: "Minecraft & Séries · 520k inscritos",
                metric: "11.6% CTR",
                quote: "A mistura de Blender 3D com iluminação no Photoshop deu outra cara para a nossa série principal."
            }
        ],
        en: [
            {
                name: "Lucas Mendes",
                channel: "Gaming Channel · 340k subs",
                metric: "+3.8% CTR",
                quote: "Since we started working with PEU, our videos consistently perform better in the first 24 hours."
            },
            {
                name: "Rafael Costa",
                channel: "Tech & Reviews · 180k subs",
                metric: "290k views",
                quote: "Always delivers ahead of schedule and grasps the video hook quickly. We barely ever need revisions."
            },
            {
                name: "Breno Silva",
                channel: "Minecraft & Series · 520k subs",
                metric: "11.6% CTR",
                quote: "Combining Blender 3D with Photoshop lighting completely elevated the look of our main series."
            }
        ]
    },
    faq: {
        pt: [
            {
                q: "Qual é o prazo médio de entrega de uma thumbnail?",
                a: "Normalmente entre 24h e 48h após o envio do briefing. Para canais com recorrência mensal, alinhamos um calendário fixo de entregas."
            },
            {
                q: "Quantas revisões estão inclusas?",
                a: "Até 2 rodadas de ajustes finos (cores, expressão, texto ou enquadramento) estão inclusas sem custo adicional para garantir que a arte saia exatamente como você precisa."
            },
            {
                q: "O que preciso enviar no briefing?",
                a: "Apenas o título ou ideia do vídeo, fotos/prints do rosto ou cena (se houver) e, se quiser, 1 ou 2 referências de estilo que você goste."
            },
            {
                q: "Você trabalha com pacotes mensais para canais?",
                a: "Sim. Ofereço pacotes para 4, 8 ou mais thumbnails por mês com valor reduzido por unidade e prioridade na fila de produção."
            },
            {
                q: "Quais são as formas de pagamento?",
                a: "Pix para clientes no Brasil e PayPal / Wise para projetos internacionais. O pagamento pode ser feito por unidade ou quinzenal/mensal em pacotes."
            }
        ],
        en: [
            {
                q: "What is the average turnaround time?",
                a: "Usually 24 to 48 hours after receiving the brief. For monthly retainers, we set up a fixed delivery schedule aligned with your upload calendar."
            },
            {
                q: "How many revisions are included?",
                a: "Up to 2 rounds of fine adjustments (colors, expression, text, or framing) are included at no extra cost."
            },
            {
                q: "What should I send in the brief?",
                a: "Just your video title or concept, any raw photos or screenshots you want featured, and optionally 1 or 2 style references."
            },
            {
                q: "Do you offer monthly packages for channels?",
                a: "Yes. Monthly bundles for 4, 8, or more thumbnails come with discounted per-unit pricing and priority turnaround."
            },
            {
                q: "What payment methods do you accept?",
                a: "Pix for Brazil and PayPal or Wise for international clients. Billing can be per thumbnail or monthly for retainers."
            }
        ]
    }
};

// ============================================================================
// FIREBASE INITIALIZATION
// ============================================================================
const firebaseConfig = {
    apiKey: "AIzaSyDCLrDpsrbj_cFfBk3mZ_cvTlrc0XBVt34",
    authDomain: "portfolio-peu.firebaseapp.com",
    projectId: "portfolio-peu",
    storageBucket: "portfolio-peu.firebasestorage.app",
    messagingSenderId: "1074335993893",
    appId: "1:1074335993893:web:b95c50ca6fd1fe706defcc",
    measurementId: "G-N44MVCBDFQ"
};

const app = initializeApp(firebaseConfig);
try {
    getAnalytics(app);
} catch (_) {
    // Analytics may not run in restricted environments
}
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const appId = "portfolio-peu";

// ============================================================================
// TRANSLATIONS
// ============================================================================
const dict = {
    pt: {
        navWork: "Trabalhos",
        navResults: "Resultados",
        navProcess: "Processo",
        navTestimonials: "Avaliações",
        navFaq: "FAQ",
        navAbout: "Contato",
        resultsEyebrow: "Performance real no YouTube",
        resultsTitle: "Melhores resultados",
        resultsSub: "Vídeos publicados no YouTube com thumbnails produzidas por mim — clique para assistir ou testar no simulador.",
        watchOnYoutube: "Assistir no YouTube",
        freelance: "Disponível para novos projetos",
        heroTitle: "Thumbnails desenhadas para gerar cliques",
        heroSub: "Composição em Photoshop, vetores no Illustrator e cenários no Blender 3D pensados para destacar seus vídeos no feed do YouTube e elevar o CTR.",
        viewWork: "Ver trabalhos",
        contactBtn: "Solicitar orçamento",
        stat1: "Thumbnails entregues",
        stat2: "Canais atendidos",
        stat3: "Anos de experiência",
        heroPreviewLabel: "Prévia no feed",
        openYtSim: "Simular no YouTube",
        heroPreviewMeta: "Clique para testar no feed",
        galleryTitle: "Trabalhos selecionados",
        gallerySub: "Clique em qualquer arte para abrir em tela cheia ou simular no feed do YouTube.",
        seeMore: "Ver todas as thumbnails",
        loadingGallery: "Carregando thumbnails...",
        emptyGallery: "Nenhuma thumbnail adicionada ainda.",
        allFilter: "Todos",
        featuredBadge: "Destaque",
        simulateShort: "Simular",
        projectsCount: (n) => `${n} ${n === 1 ? "projeto" : "projetos"}`,
        processTitle: "Como funciona o processo",
        processSub: "Fluxo direto para entregar sua thumbnail no prazo do seu calendário de publicação.",
        step1Title: "Briefing e gancho",
        step1Desc: "Você envia o tema do vídeo, o título planejado e referências. Definimos juntos o conceito visual que gera mais curiosidade.",
        step2Title: "Composição e 3D",
        step2Desc: "Monto a cena combinando manipulação fotográfica, elementos vetoriais e iluminação 3D focada em legibilidade no feed.",
        step3Title: "Entrega e ajustes",
        step3Desc: "Você recebe a arte em alta resolução (1280×720) pronta para subir no YouTube, com revisões inclusas até ficar ideal.",
        toolsTitle: "Ferramentas principais",
        toolsPsDesc: "Manipulação, recortes, color grading e composição final.",
        toolsAiDesc: "Vetores, tipografia customizada e elementos gráficos limpos.",
        toolsBlenderDesc: "Modelagem, cenários, iluminação realista e renderização de assets.",
        testimonialsTitle: "O que criadores dizem",
        testimonialsSub: "Feedback de canais que confiam suas thumbnails ao meu trabalho.",
        linkedThumbTag: "Thumb do projeto",
        faqTitle: "Perguntas frequentes",
        faqSub: "Dúvidas comuns sobre prazos, revisões e como pedir sua primeira thumbnail.",
        aboutBadge: "Sobre e contato",
        aboutTitle: "Vamos elevar o CTR do seu canal",
        aboutText: "Sou o PEU, designer especializado em thumbnails para criadores de conteúdo. Combino Photoshop, Illustrator e Blender 3D para transformar ideias de vídeo em capas claras, memoráveis e competitivas no feed.",
        contactChannelsLabel: "Chame diretamente no Discord para solicitar orçamento",
        copied: "Copiado",
        footerTagline: "Thumbnails 16:9 · Photoshop · Illustrator · Blender 3D",
        lbViewTab: "Visualização",
        lbYtTab: "Simular no YouTube",
        watchVideo: "Ver vídeo no YouTube",
        ytAll: "Tudo",
        ytTestTitlePlaceholder: "Teste o título do vídeo no feed...",
        adminLogin: "Acesso administrativo",
        adminLoginSub: "Entre com sua conta Firebase Auth",
        emailLabel: "E-mail",
        passwordLabel: "Senha",
        loginBtn: "Entrar",
        loggingIn: "Entrando...",
        wrongCredentials: "E-mail ou senha inválidos. Verifique no Firebase Auth.",
        adminPanel: "Painel de controle",
        logout: "Sair",
        tabThumbs: "Thumbnails",
        tabFilters: "Categorias",
        tabReviews: "Avaliações",
        addThumb: "Nova thumbnail",
        editThumb: "Editando thumbnail",
        cancelEdit: "Cancelar edição",
        thumbTitle: "Título",
        selectCategory: "Categoria",
        selectCategoryPlaceholder: "Selecione uma categoria...",
        metricLabel: "Resultado (opcional)",
        videoUrlLabel: "Link do vídeo no YouTube (opcional)",
        featuredLabel: "Destacar no topo da galeria",
        selectImage: "Imagem (16:9)",
        clickToUpload: "Clique para selecionar imagem",
        save: "Salvar",
        update: "Atualizar",
        saving: "Salvando...",
        existingThumbs: "Thumbnails cadastradas",
        noCategories: "Nenhuma categoria cadastrada.",
        confirmDelete: "Confirmar?",
        deleteLabel: "Excluir",
        editLabel: "Editar",
        addReview: "Nova avaliação",
        editReview: "Editando avaliação",
        reviewNameLabel: "Nome do cliente",
        reviewChannelLabel: "Canal / nicho",
        reviewThumbLabel: "Thumbnail marcada na avaliação",
        noThumbLinked: "Nenhuma thumbnail marcada",
        reviewQuoteLabel: "Depoimento",
        saveReview: "Salvar avaliação",
        updateReview: "Atualizar avaliação",
        existingReviews: "Avaliações cadastradas",
        noReviewsYet: "Nenhuma avaliação cadastrada no banco ainda."
    },
    en: {
        navWork: "Work",
        navResults: "Results",
        navProcess: "Process",
        navTestimonials: "Reviews",
        navFaq: "FAQ",
        navAbout: "Contact",
        resultsEyebrow: "Real YouTube performance",
        resultsTitle: "Best results",
        resultsSub: "Published YouTube videos featuring my thumbnails — click to watch or test inside the feed simulator.",
        watchOnYoutube: "Watch on YouTube",
        freelance: "Available for new projects",
        heroTitle: "Thumbnails designed to earn clicks",
        heroSub: "Photoshop compositing, Illustrator vectors, and Blender 3D scenes built to make your videos stand out in the YouTube feed and lift CTR.",
        viewWork: "View work",
        contactBtn: "Request a quote",
        stat1: "Thumbnails delivered",
        stat2: "Channels served",
        stat3: "Years of experience",
        heroPreviewLabel: "Feed preview",
        openYtSim: "Simulate on YouTube",
        heroPreviewMeta: "Click to test in feed",
        galleryTitle: "Selected work",
        gallerySub: "Click any thumbnail to inspect in full size or simulate it inside a YouTube feed.",
        seeMore: "View all thumbnails",
        loadingGallery: "Loading thumbnails...",
        emptyGallery: "No thumbnails added yet.",
        allFilter: "All",
        featuredBadge: "Featured",
        simulateShort: "Simulate",
        projectsCount: (n) => `${n} ${n === 1 ? "project" : "projects"}`,
        processTitle: "How the process works",
        processSub: "A straightforward workflow designed to hit your upload schedule every time.",
        step1Title: "Brief & hook",
        step1Desc: "Send your video topic, working title, and references. Together we lock the visual hook that sparks the most curiosity.",
        step2Title: "Compositing & 3D",
        step2Desc: "I build the scene combining photo manipulation, vector elements, and 3D lighting focused on feed legibility.",
        step3Title: "Delivery & polish",
        step3Desc: "You get a crisp 1280×720 file ready for YouTube, with revision rounds included until it hits the mark.",
        toolsTitle: "Core tools",
        toolsPsDesc: "Photo manipulation, masking, color grading, and final compositing.",
        toolsAiDesc: "Clean vectors, custom typography, and graphic accents.",
        toolsBlenderDesc: "3D modeling, environments, realistic lighting, and asset renders.",
        testimonialsTitle: "What creators say",
        testimonialsSub: "Feedback from channels trusting their thumbnails to my workflow.",
        linkedThumbTag: "Project thumb",
        faqTitle: "Frequently asked questions",
        faqSub: "Common questions about turnaround, revisions, and ordering your first thumbnail.",
        aboutBadge: "About & contact",
        aboutTitle: "Let's lift your channel's CTR",
        aboutText: "I'm PEU, a designer specialized in YouTube thumbnails for digital creators. I combine Photoshop, Illustrator, and Blender 3D to turn video ideas into clear, competitive thumbnails.",
        contactChannelsLabel: "Reach out directly on Discord to request a quote",
        copied: "Copied",
        footerTagline: "16:9 Thumbnails · Photoshop · Illustrator · Blender 3D",
        lbViewTab: "Preview",
        lbYtTab: "YouTube Simulator",
        watchVideo: "Watch video on YouTube",
        ytAll: "All",
        ytTestTitlePlaceholder: "Test your video title in the feed...",
        adminLogin: "Admin access",
        adminLoginSub: "Sign in with your Firebase Auth account",
        emailLabel: "Email",
        passwordLabel: "Password",
        loginBtn: "Sign in",
        loggingIn: "Signing in...",
        wrongCredentials: "Invalid email or password. Check Firebase Auth.",
        adminPanel: "Control panel",
        logout: "Sign out",
        tabThumbs: "Thumbnails",
        tabFilters: "Categories",
        tabReviews: "Reviews",
        addThumb: "New thumbnail",
        editThumb: "Editing thumbnail",
        cancelEdit: "Cancel edit",
        thumbTitle: "Title",
        selectCategory: "Category",
        selectCategoryPlaceholder: "Select a category...",
        metricLabel: "Result (optional)",
        videoUrlLabel: "YouTube video URL (optional)",
        featuredLabel: "Pin to top of gallery",
        selectImage: "Image (16:9)",
        clickToUpload: "Click to select image",
        save: "Save",
        update: "Update",
        saving: "Saving...",
        existingThumbs: "Published thumbnails",
        noCategories: "No categories added yet.",
        confirmDelete: "Confirm?",
        deleteLabel: "Delete",
        editLabel: "Edit",
        addReview: "New review",
        editReview: "Editing review",
        reviewNameLabel: "Client name",
        reviewChannelLabel: "Channel / niche",
        reviewThumbLabel: "Tagged thumbnail",
        noThumbLinked: "No thumbnail tagged",
        reviewQuoteLabel: "Testimonial",
        saveReview: "Save review",
        updateReview: "Update review",
        existingReviews: "Published reviews",
        noReviewsYet: "No reviews saved yet."
    }
};

// ============================================================================
// UTILITIES
// ============================================================================
const escapeHtml = (str = "") =>
    String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

const safeHttpUrl = (url = "") => {
    try {
        const parsed = new URL(url);
        if (parsed.protocol === "https:" || parsed.protocol === "http:") return parsed.href;
    } catch (_) {
        return "";
    }
    return "";
};

const compressImageFile = (file, maxWidth = 1280, quality = 0.82) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = (event) => {
            const img = new Image();
            img.onerror = reject;
            img.onload = () => {
                const canvas = document.createElement("canvas");
                const scale = img.width > maxWidth ? maxWidth / img.width : 1;
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                const ctx = canvas.getContext("2d");
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL("image/webp", quality);
                canvas.toBlob(
                    (blob) => resolve({ blob, dataUrl }),
                    "image/webp",
                    quality
                );
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });

const uploadImageWithFallback = async (file, folder = "thumbnails") => {
    const { blob, dataUrl } = await compressImageFile(file, 1280, 0.84);
    try {
        if (blob) {
            const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
            const fileRef = storageRef(storage, path);
            await uploadBytes(fileRef, blob, { contentType: "image/webp" });
            return await getDownloadURL(fileRef);
        }
    } catch (err) {
        console.warn("Firebase Storage unavailable, falling back to compressed WebP:", err?.code || err);
    }
    const smaller = await compressImageFile(file, 900, 0.65);
    return smaller.dataUrl || dataUrl;
};

// ============================================================================
// STATE
// ============================================================================
let currentLang = "pt";
let currentUser = null;
let isAdmin = false;
let listenersAttached = false;
let thumbnails = [];
let categories = [];
let reviews = [];
let activeFilter = "all";
let showAllThumbs = false;
let isLoadingGallery = true;

// Lightbox state
let lbFilteredList = [];
let lbIndex = 0;
let lbActiveTab = "view"; // 'view' | 'yt'
let ytSimTheme = "dark"; // 'dark' | 'light'
let ytSimDevice = "desktop"; // 'desktop' | 'mobile'

// Admin state
let selectedImageFile = null;
let selectedImagePreview = "";
let isSavingThumb = false;
let isSavingReview = false;
let confirmDeleteId = null;
let confirmDeleteCatId = null;
let confirmDeleteReviewId = null;

// ============================================================================
// DOM REFERENCES
// ============================================================================
const dom = {
    scrollProgress: document.getElementById("scroll-progress"),
    btnTheme: document.getElementById("btn-theme"),
    iconTheme: document.getElementById("icon-theme"),
    btnLang: document.getElementById("btn-lang"),
    langDisplay: document.getElementById("lang-display"),
    btnAdminToggle: document.getElementById("btn-admin-toggle"),
    btnMobileMenu: document.getElementById("btn-mobile-menu"),
    mobileMenu: document.getElementById("mobile-menu"),

    heroHeadline: document.getElementById("hero-headline"),
    heroWall: document.getElementById("hero-wall"),
    btnHeroDiscord: document.getElementById("btn-hero-discord"),
    heroDiscordHandle: document.getElementById("hero-discord-handle"),
    heroDiscordTooltip: document.getElementById("hero-discord-tooltip"),

    filtersContainer: document.getElementById("filters-container"),
    galleryContainer: document.getElementById("gallery-container"),
    galleryCount: document.getElementById("gallery-count"),
    seeMoreContainer: document.getElementById("see-more-container"),
    btnSeeMore: document.getElementById("btn-see-more"),
    galleryLoading: document.getElementById("gallery-loading"),
    emptyGallery: document.getElementById("empty-gallery"),

    resultsGrid: document.getElementById("results-grid"),

    testimonialsGrid: document.getElementById("testimonials-grid"),
    faqList: document.getElementById("faq-list"),
    btnCopyDiscord: document.getElementById("btn-copy-discord"),
    discordHandle: document.getElementById("discord-handle"),
    discordTooltip: document.getElementById("discord-tooltip"),
    currentYear: document.getElementById("current-year"),

    // Lightbox
    lbModal: document.getElementById("lightbox-modal"),
    lbTabView: document.getElementById("lb-tab-view"),
    lbTabYt: document.getElementById("lb-tab-yt"),
    lbPanelView: document.getElementById("lb-panel-view"),
    lbPanelYt: document.getElementById("lb-panel-yt"),
    lbPrev: document.getElementById("lb-prev"),
    lbNext: document.getElementById("lb-next"),
    lbClose: document.getElementById("lb-close"),
    lbImg: document.getElementById("lb-img"),
    lbCat: document.getElementById("lb-cat"),
    lbMetric: document.getElementById("lb-metric"),
    lbTitle: document.getElementById("lb-title"),
    lbVideoLink: document.getElementById("lb-video-link"),
    ytSimTitleInput: document.getElementById("yt-sim-title-input"),
    ytToggleTheme: document.getElementById("yt-toggle-theme"),
    ytThemeLabel: document.getElementById("yt-theme-label"),
    ytToggleDevice: document.getElementById("yt-toggle-device"),
    ytDeviceLabel: document.getElementById("yt-device-label"),
    ytSimShell: document.getElementById("yt-sim-shell"),
    ytSimGrid: document.getElementById("yt-sim-grid"),

    // Admin
    adminModal: document.getElementById("admin-modal"),
    adminModalCard: document.getElementById("admin-modal-card"),
    btnCloseModal: document.getElementById("btn-close-modal"),
    viewLogin: document.getElementById("view-login"),
    viewDashboard: document.getElementById("view-dashboard"),
    formLogin: document.getElementById("form-login"),
    inputEmail: document.getElementById("input-email"),
    inputPassword: document.getElementById("input-password"),
    loginError: document.getElementById("login-error"),
    btnLoginSubmit: document.getElementById("btn-login-submit"),
    adminUserEmail: document.getElementById("admin-user-email"),
    btnLogout: document.getElementById("btn-logout"),

    tabUpload: document.getElementById("tab-upload"),
    tabFilters: document.getElementById("tab-filters"),
    tabReviews: document.getElementById("tab-reviews"),
    panelUpload: document.getElementById("panel-upload"),
    panelFilters: document.getElementById("panel-filters"),
    panelReviews: document.getElementById("panel-reviews"),

    formUpload: document.getElementById("form-upload"),
    editThumbId: document.getElementById("edit-thumb-id"),
    formUploadHeading: document.getElementById("form-upload-heading"),
    btnCancelEdit: document.getElementById("btn-cancel-edit"),
    inputTitle: document.getElementById("input-title"),
    selectCategory: document.getElementById("select-category"),
    inputMetric: document.getElementById("input-metric"),
    inputVideoUrl: document.getElementById("input-video-url"),
    inputFeatured: document.getElementById("input-featured"),
    inputFile: document.getElementById("input-file"),
    imagePreview: document.getElementById("image-preview"),
    imagePlaceholder: document.getElementById("image-placeholder"),
    noCatWarning: document.getElementById("no-cat-warning"),
    btnSaveThumb: document.getElementById("btn-save-thumb"),
    btnSaveThumbLabel: document.getElementById("btn-save-thumb-label"),
    adminThumbList: document.getElementById("admin-thumb-list"),

    formAddCategory: document.getElementById("form-add-category"),
    inputCategory: document.getElementById("input-category"),
    adminCategoryList: document.getElementById("admin-category-list"),
    emptyCategoriesMsg: document.getElementById("empty-categories-msg"),

    // Admin Reviews
    formReview: document.getElementById("form-review"),
    editReviewId: document.getElementById("edit-review-id"),
    formReviewHeading: document.getElementById("form-review-heading"),
    btnCancelReviewEdit: document.getElementById("btn-cancel-review-edit"),
    inputReviewName: document.getElementById("input-review-name"),
    inputReviewMetric: document.getElementById("input-review-metric"),
    inputReviewChannel: document.getElementById("input-review-channel"),
    selectReviewThumb: document.getElementById("select-review-thumb"),
    reviewThumbPreviewWrap: document.getElementById("review-thumb-preview-wrap"),
    reviewThumbPreview: document.getElementById("review-thumb-preview"),
    inputReviewQuote: document.getElementById("input-review-quote"),
    btnSaveReview: document.getElementById("btn-save-review"),
    btnSaveReviewLabel: document.getElementById("btn-save-review-label"),
    adminReviewList: document.getElementById("admin-review-list")
};

// ============================================================================
// UI RENDERERS
// ============================================================================
const updateThemeIcon = () => {
    const isDark = document.documentElement.classList.contains("dark");
    if (dom.iconTheme) {
        dom.iconTheme.setAttribute("data-lucide", isDark ? "sun" : "moon");
        lucide.createIcons();
    }
};

const updateTranslations = () => {
    const t = dict[currentLang];
    dom.langDisplay.textContent = currentLang.toUpperCase();
    document.documentElement.lang = currentLang === "pt" ? "pt-BR" : "en";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
        const key = el.getAttribute("data-i18n");
        if (typeof t[key] === "string") {
            el.textContent = t[key];
        }
    });

    if (dom.ytSimTitleInput) {
        dom.ytSimTitleInput.placeholder = t.ytTestTitlePlaceholder;
    }

    if (dom.heroHeadline) {
        if (currentLang === "en") {
            dom.heroHeadline.innerHTML = `
                <span class="hero-word" style="--k:0">Thumbnails</span>
                <span class="hero-word" style="--k:1">that</span>
                <span class="hero-word text-accent" style="--k:2">earn</span>
                <span class="hero-word text-accent" style="--k:3">clicks.</span>
            `;
        } else {
            dom.heroHeadline.innerHTML = `
                <span class="hero-word" style="--k:0">Thumbnails</span>
                <span class="hero-word" style="--k:1">que</span>
                <span class="hero-word text-accent" style="--k:2">geram</span>
                <span class="hero-word text-accent" style="--k:3">cliques.</span>
            `;
        }
    }

    renderHeroWall();
    renderFilters();
    renderGallery();
    renderBestResults();
    renderTestimonials();
    renderFaq();
    updateAdminCategorySelect();
    updateReviewThumbSelect();
    renderAdminThumbList();
    renderAdminCategoryList();
    renderAdminReviewList();
    lucide.createIcons();
};

const getYoutubeThumbUrl = (videoId) =>
    `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/maxresdefault.jpg`;

const getYoutubeThumbFallback = (videoId) =>
    `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;

const renderBestResults = () => {
    if (!dom.resultsGrid) return;
    const t = dict[currentLang];

    dom.resultsGrid.innerHTML = PORTFOLIO_CONFIG.bestResults
        .map((item, idx) => {
            const thumbUrl = getYoutubeThumbUrl(item.id);
            const fallbackUrl = getYoutubeThumbFallback(item.id);
            return `
            <article class="thumb-card group flex flex-col" data-result-idx="${idx}">
                <div class="result-open-trigger relative aspect-video bg-zinc-900 overflow-hidden cursor-pointer">
                    <img src="${thumbUrl}" alt="${escapeHtml(item.title)}" loading="lazy" decoding="async"
                        onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${fallbackUrl}';}"
                        class="w-full h-full object-cover">
                    <span class="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-black/80 text-white font-mono-meta text-[11px] flex items-center gap-1.5">
                        <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span>YouTube
                    </span>
                    <div class="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-end justify-end p-3">
                        <button type="button" class="result-sim-trigger opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity px-2.5 py-1.5 rounded-lg bg-black/85 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer">
                            <i data-lucide="play-square" class="w-3.5 h-3.5"></i>
                            <span>${escapeHtml(t.simulateShort)}</span>
                        </button>
                    </div>
                </div>
                <div class="p-4 flex flex-col justify-between gap-3 flex-1">
                    <div>
                        <h3 class="result-open-trigger font-head text-sm font-semibold text-primary leading-snug line-clamp-2 cursor-pointer hover:text-accent transition-colors">${escapeHtml(item.title)}</h3>
                        <div class="flex items-center gap-2 mt-1.5 text-xs text-muted">
                            <span class="truncate">${escapeHtml(item.channel)}</span>
                            ${item.metric ? `<span>·</span><span class="font-mono-meta text-accent shrink-0">${escapeHtml(item.metric)}</span>` : ""}
                        </div>
                    </div>
                    <div class="pt-3 border-t border-hairline flex items-center justify-between gap-2">
                        <a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="text-xs font-medium text-secondary hover:text-primary inline-flex items-center gap-1.5 transition-colors">
                            <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
                            <span>${escapeHtml(t.watchOnYoutube)}</span>
                        </a>
                        <button type="button" class="result-sim-trigger text-xs font-medium text-accent hover:underline inline-flex items-center gap-1 cursor-pointer">
                            <span>${escapeHtml(t.simulateShort)}</span>
                        </button>
                    </div>
                </div>
            </article>
            `;
        })
        .join("");

    lucide.createIcons();
};

const hydrateBestResultsMetadata = async () => {
    await Promise.all(
        PORTFOLIO_CONFIG.bestResults.map(async (item) => {
            try {
                const res = await fetch(
                    `https://noembed.com/embed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${item.id}`)}`
                );
                if (!res.ok) return;
                const data = await res.json();
                if (data?.title) item.title = data.title;
                if (data?.author_name) item.channel = data.author_name;
            } catch (_) {
                // Keep fallback metadata
            }
        })
    );
    renderBestResults();
};

const renderTestimonials = () => {
    if (!dom.testimonialsGrid) return;
    const t = dict[currentLang];
    const list =
        reviews.length > 0 ? reviews : PORTFOLIO_CONFIG.defaultTestimonials[currentLang] || [];

    dom.testimonialsGrid.innerHTML = list
        .map((item) => {
            const linkedThumb = item.thumbnailId
                ? thumbnails.find((th) => th.id === item.thumbnailId)
                : null;

            const thumbBlock = linkedThumb
                ? `
                <div class="review-thumb-trigger relative aspect-video rounded-xl overflow-hidden bg-zinc-900 border border-hairline cursor-pointer group" data-review-thumb-id="${escapeHtml(linkedThumb.id)}">
                    <img src="${escapeHtml(linkedThumb.image)}" alt="${escapeHtml(linkedThumb.title)}" loading="lazy" decoding="async" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]">
                    <span class="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/80 text-white font-mono-meta text-[11px]">${escapeHtml(t.linkedThumbTag)}</span>
                </div>
            `
                : "";

            return `
            <article class="surface-card rounded-2xl p-5 flex flex-col justify-between gap-4">
                <div class="flex flex-col gap-4">
                    ${thumbBlock}
                    <p class="text-sm text-secondary leading-relaxed">"${escapeHtml(item.quote)}"</p>
                </div>
                <div class="pt-4 border-t border-hairline flex items-center justify-between gap-3">
                    <div class="min-w-0">
                        <div class="text-sm font-semibold text-primary truncate">${escapeHtml(item.name)}</div>
                        <div class="text-xs text-muted truncate">${escapeHtml(item.channel)}</div>
                    </div>
                    ${
                        item.metric
                            ? `<span class="font-mono-meta text-xs px-2 py-1 rounded-md surface-subtle text-accent shrink-0">${escapeHtml(item.metric)}</span>`
                            : ""
                    }
                </div>
            </article>
            `;
        })
        .join("");
};

const renderFaq = () => {
    if (!dom.faqList) return;
    const items = PORTFOLIO_CONFIG.faq[currentLang] || [];
    dom.faqList.innerHTML = items
        .map(
            (item, idx) => `
        <div class="faq-item" data-open="${idx === 0 ? "true" : "false"}">
            <button type="button" class="faq-trigger w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer">
                <span class="font-head text-base font-medium text-primary">${escapeHtml(item.q)}</span>
                <i data-lucide="chevron-down" class="faq-chevron w-4 h-4 text-muted shrink-0"></i>
            </button>
            <div class="faq-content">
                <div>
                    <p class="pb-5 text-sm text-secondary leading-relaxed">${escapeHtml(item.a)}</p>
                </div>
            </div>
        </div>
    `
        )
        .join("");
    lucide.createIcons();
};

const getHeroWallPool = () => {
    const sorted = getSortedThumbnails().map((item) => ({
        id: item.id,
        title: item.title || "Thumbnail",
        category: item.category || "PEU",
        metric: item.metric || "",
        videoUrl: item.videoUrl || "",
        image: item.image
    }));
    const ytItems = PORTFOLIO_CONFIG.bestResults.map((item) => ({
        id: `yt-${item.id}`,
        title: item.title,
        category: item.channel,
        metric: item.metric || "",
        videoUrl: item.url,
        image: getYoutubeThumbUrl(item.id),
        fallback: getYoutubeThumbFallback(item.id)
    }));
    return [...sorted, ...ytItems];
};

const renderHeroWall = () => {
    if (!dom.heroWall) return;
    const pool = getHeroWallPool();
    const offsets = [-3, -2, -1, 0, 1, 2, 3];
    const scales = [0.76, 0.84, 0.92, 1.0, 0.92, 0.84, 0.76];
    const lifts = [54, 24, 6, 0, 6, 24, 54];

    const rowsHtml = [0, 1, 2]
        .map((r) => {
            const framesHtml = offsets
                .map((o, idx) => {
                    const poolIdx = pool.length > 0 ? (r * 7 + idx) % pool.length : -1;
                    const item = poolIdx >= 0 ? pool[poolIdx] : null;
                    const style = `--o:${o};--s:${scales[idx]};--y:${lifts[idx]}px;--r:${r}`;
                    if (!item) {
                        return `<div class="hero-wall-frame" style="${style}"></div>`;
                    }
                    const onErr = item.fallback
                        ? `onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${item.fallback}';}"`
                        : "";
                    return `
                        <button type="button" class="hero-wall-frame" style="${style}" data-wall-idx="${poolIdx}" aria-label="${escapeHtml(item.title)}" title="${escapeHtml(item.title)}">
                            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="eager" decoding="async" ${onErr}>
                        </button>
                    `;
                })
                .join("");
            return `<div class="hero-wall-row">${framesHtml}</div>`;
        })
        .join("");

    dom.heroWall.innerHTML = rowsHtml;
};

const renderFilters = () => {
    if (!dom.filtersContainer) return;
    dom.filtersContainer.innerHTML = "";
    const t = dict[currentLang];

    const addBtn = (label, filterVal) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `filter-chip ${activeFilter === filterVal ? "active" : ""}`;
        btn.textContent = label;
        btn.addEventListener("click", () => {
            activeFilter = filterVal;
            showAllThumbs = false;
            renderFilters();
            renderGallery();
        });
        dom.filtersContainer.appendChild(btn);
    };

    addBtn(t.allFilter, "all");
    categories.forEach((cat) => addBtn(cat.name, cat.name));
};

const getSortedThumbnails = () =>
    [...thumbnails].sort((a, b) => {
        if (Boolean(a.featured) !== Boolean(b.featured)) return a.featured ? -1 : 1;
        return (b.createdAt || 0) - (a.createdAt || 0);
    });

const renderGallery = () => {
    const t = dict[currentLang];
    const maxInitial = 12;
    const sorted = getSortedThumbnails();
    const filteredAll =
        activeFilter === "all" ? sorted : sorted.filter((item) => item.category === activeFilter);
    const visible = showAllThumbs ? filteredAll : filteredAll.slice(0, maxInitial);

    if (dom.galleryCount) {
        dom.galleryCount.textContent = t.projectsCount(filteredAll.length);
    }

    if (isLoadingGallery) {
        dom.galleryLoading.classList.remove("hidden");
        dom.galleryContainer.classList.add("hidden");
        dom.emptyGallery.classList.add("hidden");
        dom.seeMoreContainer.classList.add("hidden");
        return;
    }

    dom.galleryLoading.classList.add("hidden");

    if (filteredAll.length > maxInitial && !showAllThumbs) {
        dom.seeMoreContainer.classList.remove("hidden");
    } else {
        dom.seeMoreContainer.classList.add("hidden");
    }

    if (visible.length === 0) {
        dom.galleryContainer.classList.add("hidden");
        dom.emptyGallery.classList.remove("hidden");
        dom.emptyGallery.classList.add("flex");
        return;
    }

    dom.emptyGallery.classList.add("hidden");
    dom.emptyGallery.classList.remove("flex");
    dom.galleryContainer.classList.remove("hidden");

    dom.galleryContainer.innerHTML = visible
        .map((thumb) => {
            const safeTitle = escapeHtml(thumb.title);
            const safeCat = escapeHtml(thumb.category);
            const safeMetric = thumb.metric ? escapeHtml(thumb.metric) : "";
            return `
            <article class="thumb-card group flex flex-col" data-thumb-id="${escapeHtml(thumb.id)}">
                <div class="thumb-open-trigger relative aspect-video bg-zinc-900 overflow-hidden cursor-pointer">
                    <img src="${escapeHtml(thumb.image)}" alt="${safeTitle}" loading="lazy" decoding="async" class="w-full h-full object-cover">
                    ${
                        thumb.featured
                            ? `<span class="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-black/80 text-white font-mono-meta text-[11px] flex items-center gap-1">
                                <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span>${escapeHtml(t.featuredBadge)}
                               </span>`
                            : ""
                    }
                    <div class="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-end justify-end p-3">
                        <button type="button" class="thumb-sim-trigger opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity px-2.5 py-1.5 rounded-lg bg-black/85 text-white text-xs font-medium flex items-center gap-1.5 cursor-pointer">
                            <i data-lucide="play-square" class="w-3.5 h-3.5"></i>
                            <span>${escapeHtml(t.simulateShort)}</span>
                        </button>
                    </div>
                </div>
                <div class="p-4 flex items-start justify-between gap-3">
                    <div class="min-w-0 flex-1">
                        <h3 class="thumb-open-trigger font-head text-sm font-semibold text-primary leading-snug truncate cursor-pointer hover:text-accent transition-colors">${safeTitle}</h3>
                        <div class="flex items-center gap-2 mt-1 text-xs text-muted">
                            <span class="truncate">${safeCat}</span>
                            ${safeMetric ? `<span>·</span><span class="font-mono-meta text-accent truncate">${safeMetric}</span>` : ""}
                        </div>
                    </div>
                    <button type="button" class="thumb-sim-trigger sm:hidden icon-btn shrink-0" aria-label="${escapeHtml(t.openYtSim)}" title="${escapeHtml(t.openYtSim)}">
                        <i data-lucide="play-square" class="w-4 h-4"></i>
                    </button>
                </div>
            </article>
            `;
        })
        .join("");

    lucide.createIcons();
    renderHeroWall();
};

// ============================================================================
// LIGHTBOX & YOUTUBE FEED SIMULATOR
// ============================================================================
const openLightbox = (thumbId, initialTab = "view", useAllThumbs = false) => {
    const sorted = getSortedThumbnails();
    lbFilteredList =
        useAllThumbs || activeFilter === "all"
            ? sorted
            : sorted.filter((item) => item.category === activeFilter);
    if (lbFilteredList.length === 0) return;

    const foundIdx = lbFilteredList.findIndex((item) => item.id === thumbId);
    lbIndex = foundIdx >= 0 ? foundIdx : 0;
    lbActiveTab = initialTab;

    dom.lbModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    renderLightboxContent();
};

const closeLightbox = () => {
    dom.lbModal.classList.add("hidden");
    document.body.style.overflow = "";
};

const updateLightboxTabs = () => {
    const isView = lbActiveTab === "view";
    dom.lbTabView.className = `px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
        isView ? "bg-[#2d5bff] text-white" : "surface-subtle text-secondary hover:text-primary"
    }`;
    dom.lbTabYt.className = `px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors flex items-center gap-1.5 ${
        !isView ? "bg-[#2d5bff] text-white" : "surface-subtle text-secondary hover:text-primary"
    }`;

    dom.lbPanelView.classList.toggle("hidden", !isView);
    dom.lbPanelYt.classList.toggle("hidden", isView);
};

const renderYoutubeSimulator = (thumb) => {
    const customTitle = dom.ytSimTitleInput.value.trim() || thumb.title || "Meu novo vídeo no YouTube";
    dom.ytSimShell.classList.toggle("yt-sim-dark", ytSimTheme === "dark");
    dom.ytSimShell.classList.toggle("yt-sim-light", ytSimTheme === "light");
    dom.ytThemeLabel.textContent = ytSimTheme === "dark" ? "Dark" : "Light";
    dom.ytDeviceLabel.textContent = ytSimDevice === "desktop" ? "Desktop" : "Mobile";

    if (ytSimDevice === "mobile") {
        dom.ytSimGrid.className = "p-4 grid grid-cols-1 gap-5 max-w-[360px] mx-auto";
    } else {
        dom.ytSimGrid.className = "p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mx-auto";
    }

    const neighborCards = [
        {
            title: "Testei o setup mais silencioso que já montei",
            channel: "Tech Lab",
            meta: "148 mil visualizações · há 6 horas",
            duration: "11:42",
            bg: "linear-gradient(135deg,#1e293b,#0f172a)",
            tag: "REVIEW"
        },
        {
            title: "Como organizar sua rotina criativa em 2026",
            channel: "Estúdio Aberto",
            meta: "62 mil visualizações · há 1 dia",
            duration: "16:05",
            bg: "linear-gradient(135deg,#27272a,#18181b)",
            tag: "PRODUTIVIDADE"
        },
        {
            title: "Construí uma cidade inteira em 48 horas",
            channel: "Blocos & Co",
            meta: "412 mil visualizações · há 3 dias",
            duration: "22:18",
            bg: "linear-gradient(135deg,#14532d,#052e16)",
            tag: "DESAFIO"
        },
        {
            title: "Bastidores da edição de um documentário curto",
            channel: "Frame a Frame",
            meta: "89 mil visualizações · há 5 dias",
            duration: "18:30",
            bg: "linear-gradient(135deg,#312e81,#1e1b4b)",
            tag: "EDIÇÃO"
        },
        {
            title: "O segredo da iluminação de estúdio com 2 luzes",
            channel: "Luz & Cena",
            meta: "204 mil visualizações · há 1 semana",
            duration: "09:54",
            bg: "linear-gradient(135deg,#451a03,#1c1917)",
            tag: "ILUMINAÇÃO"
        }
    ];

    const userCardHtml = `
        <div class="flex flex-col gap-2.5">
            <div class="relative aspect-video rounded-xl overflow-hidden bg-black ring-2 ring-[#2d5bff]">
                <img src="${escapeHtml(thumb.image)}" alt="${escapeHtml(customTitle)}" class="w-full h-full object-cover">
                <span class="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/85 text-white font-mono-meta text-[11px] font-medium">14:28</span>
            </div>
            <div class="flex items-start gap-2.5">
                <img src="profile_avatar.png" alt="PEU" class="w-8 h-8 rounded-full object-cover shrink-0">
                <div class="min-w-0">
                    <div class="text-[13px] font-semibold leading-snug line-clamp-2">${escapeHtml(customTitle)}</div>
                    <div class="yt-meta text-xs mt-0.5">Seu Canal · 184 mil visualizações · há 2 horas</div>
                </div>
            </div>
        </div>
    `;

    const buildNeighborHtml = (n) => `
        <div class="flex flex-col gap-2.5 opacity-80">
            <div class="relative aspect-video rounded-xl overflow-hidden flex items-end p-3" style="background:${n.bg}">
                <span class="font-mono-meta text-[10px] text-white/60 tracking-wider">${n.tag}</span>
                <span class="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 text-white font-mono-meta text-[11px]">${n.duration}</span>
            </div>
            <div class="flex items-start gap-2.5">
                <div class="w-8 h-8 rounded-full bg-zinc-700 shrink-0"></div>
                <div class="min-w-0">
                    <div class="text-[13px] font-medium leading-snug line-clamp-2">${escapeHtml(n.title)}</div>
                    <div class="yt-meta text-xs mt-0.5">${escapeHtml(n.channel)} · ${escapeHtml(n.meta)}</div>
                </div>
            </div>
        </div>
    `;

    const cards =
        ytSimDevice === "mobile"
            ? [userCardHtml, buildNeighborHtml(neighborCards[0]), buildNeighborHtml(neighborCards[2])]
            : [
                  buildNeighborHtml(neighborCards[0]),
                  userCardHtml,
                  buildNeighborHtml(neighborCards[1]),
                  buildNeighborHtml(neighborCards[2]),
                  buildNeighborHtml(neighborCards[3]),
                  buildNeighborHtml(neighborCards[4])
              ];

    dom.ytSimGrid.innerHTML = cards.join("");
};

const renderLightboxContent = () => {
    const thumb = lbFilteredList[lbIndex];
    if (!thumb) return;

    dom.lbImg.src = thumb.image;
    dom.lbImg.alt = thumb.title || "";
    dom.lbTitle.textContent = thumb.title || "";
    dom.lbCat.textContent = thumb.category || "";

    if (thumb.metric) {
        dom.lbMetric.textContent = thumb.metric;
        dom.lbMetric.classList.remove("hidden");
    } else {
        dom.lbMetric.classList.add("hidden");
    }

    const safeLink = safeHttpUrl(thumb.videoUrl);
    if (safeLink) {
        dom.lbVideoLink.href = safeLink;
        dom.lbVideoLink.classList.remove("hidden");
    } else {
        dom.lbVideoLink.classList.add("hidden");
    }

    dom.ytSimTitleInput.value = thumb.title || "";
    updateLightboxTabs();
    renderYoutubeSimulator(thumb);
    lucide.createIcons();
};

// ============================================================================
// ADMIN PANEL
// ============================================================================
const switchAdminTab = (tab) => {
    const activeCls = "py-2 text-xs font-medium rounded-full cursor-pointer transition-colors surface-card text-primary";
    const idleCls = "py-2 text-xs font-medium rounded-full cursor-pointer transition-colors text-muted hover:text-primary";

    dom.tabUpload.className = tab === "upload" ? activeCls : idleCls;
    dom.tabFilters.className = tab === "filters" ? activeCls : idleCls;
    dom.tabReviews.className = tab === "reviews" ? activeCls : idleCls;

    dom.panelUpload.classList.toggle("hidden", tab !== "upload");
    dom.panelUpload.classList.toggle("grid", tab === "upload");

    dom.panelFilters.classList.toggle("hidden", tab !== "filters");
    dom.panelFilters.classList.toggle("flex", tab === "filters");

    dom.panelReviews.classList.toggle("hidden", tab !== "reviews");
    dom.panelReviews.classList.toggle("grid", tab === "reviews");
};

const updateAdminLockIcon = () => {
    dom.btnAdminToggle.innerHTML = isAdmin
        ? '<i data-lucide="unlock" class="w-4 h-4 text-accent"></i>'
        : '<i data-lucide="lock" class="w-4 h-4"></i>';
    lucide.createIcons();
};

const toggleAdminModal = (show) => {
    if (show) {
        dom.adminModal.classList.remove("hidden");
        document.body.style.overflow = "hidden";
        if (isAdmin) {
            dom.adminModalCard.classList.remove("max-w-md");
            dom.adminModalCard.classList.add("max-w-5xl");
            dom.viewLogin.classList.add("hidden");
            dom.viewDashboard.classList.remove("hidden");
            dom.viewDashboard.classList.add("flex");
            dom.adminUserEmail.textContent = currentUser?.email || "";
            switchAdminTab("upload");
            renderAdminThumbList();
            renderAdminCategoryList();
            updateReviewThumbSelect();
            renderAdminReviewList();
        } else {
            dom.adminModalCard.classList.remove("max-w-5xl");
            dom.adminModalCard.classList.add("max-w-md");
            dom.viewDashboard.classList.add("hidden");
            dom.viewDashboard.classList.remove("flex");
            dom.viewLogin.classList.remove("hidden");
            dom.loginError.classList.add("hidden");
        }
    } else {
        dom.adminModal.classList.add("hidden");
        document.body.style.overflow = "";
    }
};

const resetUploadForm = () => {
    const t = dict[currentLang];
    dom.editThumbId.value = "";
    dom.formUploadHeading.textContent = t.addThumb;
    dom.btnCancelEdit.classList.add("hidden");
    dom.btnSaveThumbLabel.textContent = t.save;
    dom.inputTitle.value = "";
    dom.selectCategory.value = "";
    dom.inputMetric.value = "";
    dom.inputVideoUrl.value = "";
    dom.inputFeatured.checked = false;
    dom.inputFile.value = "";
    selectedImageFile = null;
    selectedImagePreview = "";
    dom.imagePreview.src = "";
    dom.imagePreview.classList.add("hidden");
    dom.imagePlaceholder.classList.remove("hidden");
    validateUploadForm();
};

const startEditThumb = (thumb) => {
    const t = dict[currentLang];
    dom.editThumbId.value = thumb.id;
    dom.formUploadHeading.textContent = t.editThumb;
    dom.btnCancelEdit.classList.remove("hidden");
    dom.btnSaveThumbLabel.textContent = t.update;
    dom.inputTitle.value = thumb.title || "";
    dom.selectCategory.value = thumb.category || "";
    dom.inputMetric.value = thumb.metric || "";
    dom.inputVideoUrl.value = thumb.videoUrl || "";
    dom.inputFeatured.checked = Boolean(thumb.featured);
    selectedImageFile = null;
    selectedImagePreview = thumb.image || "";
    if (selectedImagePreview) {
        dom.imagePreview.src = selectedImagePreview;
        dom.imagePreview.classList.remove("hidden");
        dom.imagePlaceholder.classList.add("hidden");
    }
    validateUploadForm();
};

const validateUploadForm = () => {
    const hasTitle = dom.inputTitle.value.trim().length > 0;
    const hasCat = dom.selectCategory.value !== "";
    const hasImg = Boolean(selectedImageFile || selectedImagePreview);
    dom.btnSaveThumb.disabled = !(hasTitle && hasCat && hasImg) || isSavingThumb;
};

const updateAdminCategorySelect = () => {
    const currentVal = dom.selectCategory.value;
    const t = dict[currentLang];
    const defaultOpt = `<option value="" disabled ${!currentVal ? "selected" : ""}>${escapeHtml(t.selectCategoryPlaceholder)}</option>`;
    const options = categories
        .map(
            (cat) =>
                `<option value="${escapeHtml(cat.name)}" ${cat.name === currentVal ? "selected" : ""}>${escapeHtml(cat.name)}</option>`
        )
        .join("");
    dom.selectCategory.innerHTML = defaultOpt + options;
    dom.noCatWarning.classList.toggle("hidden", categories.length > 0);
    validateUploadForm();
};

const renderAdminThumbList = () => {
    if (!dom.adminThumbList) return;
    const t = dict[currentLang];
    const sorted = getSortedThumbnails();
    if (sorted.length === 0) {
        dom.adminThumbList.innerHTML = `<li class="text-xs text-muted py-4 text-center">${escapeHtml(t.emptyGallery)}</li>`;
        return;
    }

    dom.adminThumbList.innerHTML = sorted
        .map((thumb) => {
            const isConfirming = confirmDeleteId === thumb.id;
            return `
            <li class="flex items-center justify-between gap-2 p-2.5 rounded-lg surface-subtle">
                <div class="flex items-center gap-3 min-w-0">
                    <img src="${escapeHtml(thumb.image)}" alt="" class="w-16 aspect-video rounded object-cover shrink-0 bg-zinc-900">
                    <div class="min-w-0">
                        <div class="text-xs font-medium text-primary truncate">${escapeHtml(thumb.title)}</div>
                        <div class="text-[11px] text-muted truncate">${escapeHtml(thumb.category)}${thumb.featured ? " · ★" : ""}</div>
                    </div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                    <button type="button" data-edit-id="${escapeHtml(thumb.id)}" class="admin-edit-thumb px-2.5 py-1 rounded text-[11px] text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer">${escapeHtml(t.editLabel)}</button>
                    <button type="button" data-del-id="${escapeHtml(thumb.id)}" class="admin-del-thumb px-2.5 py-1 rounded text-[11px] cursor-pointer ${
                        isConfirming
                            ? "bg-red-600 text-white font-medium"
                            : "text-muted hover:text-red-600"
                    }">${escapeHtml(isConfirming ? t.confirmDelete : t.deleteLabel)}</button>
                </div>
            </li>
            `;
        })
        .join("");
};

const renderAdminCategoryList = () => {
    if (!dom.adminCategoryList) return;
    const t = dict[currentLang];
    if (categories.length === 0) {
        dom.adminCategoryList.innerHTML = "";
        dom.emptyCategoriesMsg.classList.remove("hidden");
        return;
    }
    dom.emptyCategoriesMsg.classList.add("hidden");
    dom.adminCategoryList.innerHTML = categories
        .map((cat) => {
            const isConfirming = confirmDeleteCatId === cat.id;
            return `
            <li class="flex items-center justify-between p-2.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/5">
                <span class="text-xs font-medium text-primary">${escapeHtml(cat.name)}</span>
                <button type="button" data-cat-id="${escapeHtml(cat.id)}" class="admin-del-cat px-2.5 py-1 rounded text-[11px] cursor-pointer ${
                    isConfirming
                        ? "bg-red-600 text-white font-medium"
                        : "text-muted hover:text-red-600"
                }">${escapeHtml(isConfirming ? t.confirmDelete : t.deleteLabel)}</button>
            </li>
            `;
        })
        .join("");
};

// ============================================================================
// ADMIN REVIEWS (AVALIAÇÕES COM THUMBNAIL MARCADA)
// ============================================================================
const updateReviewThumbPreview = () => {
    const thumbId = dom.selectReviewThumb?.value || "";
    const thumb = thumbnails.find((item) => item.id === thumbId);
    if (thumb) {
        dom.reviewThumbPreview.src = thumb.image;
        dom.reviewThumbPreviewWrap.classList.remove("hidden");
    } else {
        dom.reviewThumbPreview.src = "";
        dom.reviewThumbPreviewWrap.classList.add("hidden");
    }
};

const updateReviewThumbSelect = () => {
    if (!dom.selectReviewThumb) return;
    const currentVal = dom.selectReviewThumb.value;
    const t = dict[currentLang];
    const sorted = getSortedThumbnails();
    const defaultOpt = `<option value="">${escapeHtml(t.noThumbLinked)}</option>`;
    const options = sorted
        .map(
            (th) =>
                `<option value="${escapeHtml(th.id)}" ${th.id === currentVal ? "selected" : ""}>${escapeHtml(th.title)} (${escapeHtml(th.category)})</option>`
        )
        .join("");
    dom.selectReviewThumb.innerHTML = defaultOpt + options;
    updateReviewThumbPreview();
};

const resetReviewForm = () => {
    const t = dict[currentLang];
    dom.editReviewId.value = "";
    dom.formReviewHeading.textContent = t.addReview;
    dom.btnCancelReviewEdit.classList.add("hidden");
    dom.btnSaveReviewLabel.textContent = t.saveReview;
    dom.inputReviewName.value = "";
    dom.inputReviewMetric.value = "";
    dom.inputReviewChannel.value = "";
    dom.selectReviewThumb.value = "";
    dom.inputReviewQuote.value = "";
    updateReviewThumbPreview();
};

const startEditReview = (review) => {
    const t = dict[currentLang];
    dom.editReviewId.value = review.id;
    dom.formReviewHeading.textContent = t.editReview;
    dom.btnCancelReviewEdit.classList.remove("hidden");
    dom.btnSaveReviewLabel.textContent = t.updateReview;
    dom.inputReviewName.value = review.name || "";
    dom.inputReviewMetric.value = review.metric || "";
    dom.inputReviewChannel.value = review.channel || "";
    dom.selectReviewThumb.value = review.thumbnailId || "";
    dom.inputReviewQuote.value = review.quote || "";
    updateReviewThumbPreview();
};

const renderAdminReviewList = () => {
    if (!dom.adminReviewList) return;
    const t = dict[currentLang];
    if (reviews.length === 0) {
        dom.adminReviewList.innerHTML = `<li class="text-xs text-muted py-4 text-center">${escapeHtml(t.noReviewsYet)}</li>`;
        return;
    }

    dom.adminReviewList.innerHTML = reviews
        .map((rev) => {
            const isConfirming = confirmDeleteReviewId === rev.id;
            const linkedThumb = rev.thumbnailId
                ? thumbnails.find((th) => th.id === rev.thumbnailId)
                : null;

            return `
            <li class="flex items-start justify-between gap-3 p-3 rounded-lg surface-subtle">
                <div class="flex items-start gap-3 min-w-0">
                    ${
                        linkedThumb
                            ? `<img src="${escapeHtml(linkedThumb.image)}" alt="" class="w-16 aspect-video rounded object-cover shrink-0 bg-zinc-900 mt-0.5">`
                            : `<div class="w-16 aspect-video rounded bg-black/10 dark:bg-white/5 border border-hairline flex items-center justify-center shrink-0 mt-0.5 text-[10px] text-muted">—</div>`
                    }
                    <div class="min-w-0">
                        <div class="text-xs font-semibold text-primary truncate">${escapeHtml(rev.name)} ${
                            rev.metric ? `<span class="font-mono-meta text-accent ml-1">${escapeHtml(rev.metric)}</span>` : ""
                        }</div>
                        <div class="text-[11px] text-muted truncate">${escapeHtml(rev.channel)}</div>
                        <p class="text-[11px] text-secondary line-clamp-2 mt-1">"${escapeHtml(rev.quote)}"</p>
                    </div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                    <button type="button" data-edit-review-id="${escapeHtml(rev.id)}" class="admin-edit-review px-2.5 py-1 rounded text-[11px] text-secondary hover:text-primary hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer">${escapeHtml(t.editLabel)}</button>
                    <button type="button" data-del-review-id="${escapeHtml(rev.id)}" class="admin-del-review px-2.5 py-1 rounded text-[11px] cursor-pointer ${
                        isConfirming
                            ? "bg-red-600 text-white font-medium"
                            : "text-muted hover:text-red-600"
                    }">${escapeHtml(isConfirming ? t.confirmDelete : t.deleteLabel)}</button>
                </div>
            </li>
            `;
        })
        .join("");
};

// ============================================================================
// FIREBASE LISTENERS
// ============================================================================
const setupRealtimeListeners = () => {
    if (listenersAttached) return;
    listenersAttached = true;

    const thumbsRef = collection(db, "artifacts", appId, "public", "data", "thumbnails");
    onSnapshot(
        thumbsRef,
        (snapshot) => {
            const items = [];
            snapshot.forEach((docSnap) => items.push({ id: docSnap.id, ...docSnap.data() }));
            thumbnails = items;
            isLoadingGallery = false;
            renderGallery();
            renderTestimonials();
            renderAdminThumbList();
            updateReviewThumbSelect();
            renderAdminReviewList();
        },
        (err) => {
            console.error("Error loading thumbnails:", err);
            isLoadingGallery = false;
            renderGallery();
        }
    );

    const catRef = collection(db, "artifacts", appId, "public", "data", "categories");
    onSnapshot(
        catRef,
        (snapshot) => {
            const cats = [];
            snapshot.forEach((docSnap) => cats.push({ id: docSnap.id, ...docSnap.data() }));
            categories = cats.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
            renderFilters();
            updateAdminCategorySelect();
            renderAdminCategoryList();
        },
        console.error
    );

    const reviewsRef = collection(db, "artifacts", appId, "public", "data", "testimonials");
    onSnapshot(
        reviewsRef,
        (snapshot) => {
            const list = [];
            snapshot.forEach((docSnap) => list.push({ id: docSnap.id, ...docSnap.data() }));
            reviews = list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
            renderTestimonials();
            renderAdminReviewList();
        },
        console.error
    );
};

const initAuth = async () => {
    onAuthStateChanged(auth, async (user) => {
        if (!user) {
            try {
                await signInAnonymously(auth);
            } catch (err) {
                console.error("Anonymous auth error:", err);
                setupRealtimeListeners();
            }
            return;
        }
        currentUser = user;
        isAdmin = !user.isAnonymous;
        updateAdminLockIcon();
        setupRealtimeListeners();
    });
};

// ============================================================================
// EVENT LISTENERS
// ============================================================================
const setupEventListeners = () => {
    // Scroll progress + Active nav
    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll("section[id]");

    window.addEventListener(
        "scroll",
        () => {
            const scrollTop = document.documentElement.scrollTop;
            const docHeight =
                document.documentElement.scrollHeight - document.documentElement.clientHeight;
            if (dom.scrollProgress && docHeight > 0) {
                dom.scrollProgress.style.width = `${(scrollTop / docHeight) * 100}%`;
            }

            let current = "";
            sections.forEach((sec) => {
                if (window.scrollY >= sec.offsetTop - 140) current = sec.id;
            });
            navLinks.forEach((link) => {
                const href = link.getAttribute("href")?.replace("#", "");
                link.classList.toggle("active", href === current);
            });
        },
        { passive: true }
    );

    // Theme toggle
    dom.btnTheme?.addEventListener("click", () => {
        document.documentElement.classList.toggle("dark");
        const isDark = document.documentElement.classList.contains("dark");
        localStorage.setItem("theme", isDark ? "dark" : "light");
        updateThemeIcon();
    });

    // Language toggle
    dom.btnLang?.addEventListener("click", () => {
        currentLang = currentLang === "pt" ? "en" : "pt";
        updateTranslations();
    });

    // Mobile menu
    dom.btnMobileMenu?.addEventListener("click", () => {
        const isOpen = !dom.mobileMenu.classList.contains("hidden");
        dom.mobileMenu.classList.toggle("hidden", isOpen);
        dom.btnMobileMenu.setAttribute("aria-expanded", String(!isOpen));
    });
    document.querySelectorAll(".mobile-nav-link").forEach((link) => {
        link.addEventListener("click", () => {
            dom.mobileMenu.classList.add("hidden");
            dom.btnMobileMenu.setAttribute("aria-expanded", "false");
        });
    });

    // Hero wall click -> open thumbnail in Lightbox
    dom.heroWall?.addEventListener("click", (e) => {
        const frame = e.target.closest("[data-wall-idx]");
        if (!frame) return;
        const pool = getHeroWallPool();
        const idx = Number(frame.dataset.wallIdx);
        if (pool.length === 0 || Number.isNaN(idx)) return;
        lbFilteredList = pool;
        lbIndex = idx;
        lbActiveTab = "view";
        dom.lbModal.classList.remove("hidden");
        document.body.style.overflow = "hidden";
        renderLightboxContent();
    });

    // Hero Discord copy button
    dom.btnHeroDiscord?.addEventListener("click", () => {
        navigator.clipboard?.writeText(PORTFOLIO_CONFIG.discord).then(() => {
            dom.heroDiscordTooltip.classList.remove("opacity-0");
            dom.heroDiscordTooltip.classList.add("opacity-100");
            setTimeout(() => {
                dom.heroDiscordTooltip.classList.remove("opacity-100");
                dom.heroDiscordTooltip.classList.add("opacity-0");
            }, 1800);
        });
    });

    // Gallery clicks
    dom.galleryContainer?.addEventListener("click", (e) => {
        const card = e.target.closest("[data-thumb-id]");
        if (!card) return;
        const id = card.dataset.thumbId;
        if (e.target.closest(".thumb-sim-trigger")) {
            openLightbox(id, "yt");
        } else if (e.target.closest(".thumb-open-trigger")) {
            openLightbox(id, "view");
        }
    });

    // Testimonial linked thumbnail click -> open in Lightbox
    dom.testimonialsGrid?.addEventListener("click", (e) => {
        const trigger = e.target.closest(".review-thumb-trigger");
        if (!trigger) return;
        const thumbId = trigger.dataset.reviewThumbId;
        if (thumbId) openLightbox(thumbId, "view", true);
    });

    // Best Results click -> open in Lightbox or YouTube Simulator
    dom.resultsGrid?.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        const card = e.target.closest("[data-result-idx]");
        if (!card) return;
        const idx = Number(card.dataset.resultIdx);
        const tab = e.target.closest(".result-sim-trigger") ? "yt" : "view";
        lbFilteredList = PORTFOLIO_CONFIG.bestResults.map((item) => ({
            id: `yt-${item.id}`,
            title: item.title,
            category: item.channel,
            metric: item.metric,
            videoUrl: item.url,
            image: getYoutubeThumbUrl(item.id)
        }));
        lbIndex = Number.isNaN(idx) ? 0 : idx;
        lbActiveTab = tab;
        dom.lbModal.classList.remove("hidden");
        document.body.style.overflow = "hidden";
        renderLightboxContent();
    });

    // See more
    dom.btnSeeMore?.addEventListener("click", () => {
        showAllThumbs = true;
        renderGallery();
    });

    // Lightbox events
    dom.lbClose?.addEventListener("click", closeLightbox);
    dom.lbModal?.addEventListener("click", (e) => {
        if (e.target === dom.lbModal) closeLightbox();
    });
    dom.lbTabView?.addEventListener("click", () => {
        lbActiveTab = "view";
        updateLightboxTabs();
    });
    dom.lbTabYt?.addEventListener("click", () => {
        lbActiveTab = "yt";
        updateLightboxTabs();
        if (lbFilteredList[lbIndex]) renderYoutubeSimulator(lbFilteredList[lbIndex]);
    });
    dom.lbPrev?.addEventListener("click", () => {
        if (lbFilteredList.length < 2) return;
        lbIndex = (lbIndex - 1 + lbFilteredList.length) % lbFilteredList.length;
        renderLightboxContent();
    });
    dom.lbNext?.addEventListener("click", () => {
        if (lbFilteredList.length < 2) return;
        lbIndex = (lbIndex + 1) % lbFilteredList.length;
        renderLightboxContent();
    });
    dom.ytSimTitleInput?.addEventListener("input", () => {
        if (lbFilteredList[lbIndex]) renderYoutubeSimulator(lbFilteredList[lbIndex]);
    });
    dom.ytToggleTheme?.addEventListener("click", () => {
        ytSimTheme = ytSimTheme === "dark" ? "light" : "dark";
        if (lbFilteredList[lbIndex]) renderYoutubeSimulator(lbFilteredList[lbIndex]);
    });
    dom.ytToggleDevice?.addEventListener("click", () => {
        ytSimDevice = ytSimDevice === "desktop" ? "mobile" : "desktop";
        if (lbFilteredList[lbIndex]) renderYoutubeSimulator(lbFilteredList[lbIndex]);
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            if (!dom.lbModal.classList.contains("hidden")) closeLightbox();
            if (!dom.adminModal.classList.contains("hidden")) toggleAdminModal(false);
        }
        if (!dom.lbModal.classList.contains("hidden") && document.activeElement !== dom.ytSimTitleInput) {
            if (e.key === "ArrowLeft") dom.lbPrev.click();
            if (e.key === "ArrowRight") dom.lbNext.click();
        }
    });

    // FAQ accordion
    dom.faqList?.addEventListener("click", (e) => {
        const trigger = e.target.closest(".faq-trigger");
        if (!trigger) return;
        const item = trigger.closest(".faq-item");
        const isOpen = item.getAttribute("data-open") === "true";
        dom.faqList.querySelectorAll(".faq-item").forEach((el) => el.setAttribute("data-open", "false"));
        item.setAttribute("data-open", isOpen ? "false" : "true");
    });

    // Discord copy
    dom.btnCopyDiscord?.addEventListener("click", () => {
        navigator.clipboard?.writeText(PORTFOLIO_CONFIG.discord).then(() => {
            dom.discordTooltip.classList.remove("opacity-0");
            dom.discordTooltip.classList.add("opacity-100");
            setTimeout(() => {
                dom.discordTooltip.classList.remove("opacity-100");
                dom.discordTooltip.classList.add("opacity-0");
            }, 1800);
        });
    });

    // Admin modal open/close
    dom.btnAdminToggle?.addEventListener("click", () => toggleAdminModal(true));
    dom.btnCloseModal?.addEventListener("click", () => toggleAdminModal(false));
    dom.adminModal?.addEventListener("click", (e) => {
        if (e.target === dom.adminModal) toggleAdminModal(false);
    });

    // Admin login via Firebase Auth (Email/Password)
    dom.formLogin?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const t = dict[currentLang];
        dom.loginError.classList.add("hidden");
        dom.btnLoginSubmit.disabled = true;
        dom.btnLoginSubmit.textContent = t.loggingIn;

        try {
            await signInWithEmailAndPassword(
                auth,
                dom.inputEmail.value.trim(),
                dom.inputPassword.value
            );
            dom.inputPassword.value = "";
            toggleAdminModal(true);
        } catch (err) {
            console.error("Admin login failed:", err);
            dom.loginError.textContent = t.wrongCredentials;
            dom.loginError.classList.remove("hidden");
        } finally {
            dom.btnLoginSubmit.disabled = false;
            dom.btnLoginSubmit.textContent = t.loginBtn;
        }
    });

    // Admin logout
    dom.btnLogout?.addEventListener("click", async () => {
        await signOut(auth);
        isAdmin = false;
        toggleAdminModal(false);
    });

    // Admin tabs
    dom.tabUpload?.addEventListener("click", () => switchAdminTab("upload"));
    dom.tabFilters?.addEventListener("click", () => switchAdminTab("filters"));
    dom.tabReviews?.addEventListener("click", () => switchAdminTab("reviews"));

    // Upload image preview
    dom.inputFile?.addEventListener("change", (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        selectedImageFile = file;
        const reader = new FileReader();
        reader.onload = (ev) => {
            selectedImagePreview = ev.target.result;
            dom.imagePreview.src = selectedImagePreview;
            dom.imagePreview.classList.remove("hidden");
            dom.imagePlaceholder.classList.add("hidden");
            validateUploadForm();
        };
        reader.readAsDataURL(file);
    });

    dom.inputTitle?.addEventListener("input", validateUploadForm);
    dom.selectCategory?.addEventListener("change", validateUploadForm);
    dom.btnCancelEdit?.addEventListener("click", resetUploadForm);

    // Save or update thumbnail
    dom.formUpload?.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (isSavingThumb) return;
        const t = dict[currentLang];
        const editId = dom.editThumbId.value;
        isSavingThumb = true;
        validateUploadForm();
        dom.btnSaveThumbLabel.textContent = t.saving;

        try {
            let imageUrl = selectedImagePreview;
            if (selectedImageFile) {
                imageUrl = await uploadImageWithFallback(selectedImageFile, "thumbnails");
            }

            const payload = {
                title: dom.inputTitle.value.trim(),
                category: dom.selectCategory.value,
                metric: dom.inputMetric.value.trim(),
                videoUrl: safeHttpUrl(dom.inputVideoUrl.value.trim()),
                featured: dom.inputFeatured.checked,
                image: imageUrl
            };

            if (editId) {
                await updateDoc(
                    doc(db, "artifacts", appId, "public", "data", "thumbnails", editId),
                    payload
                );
            } else {
                await addDoc(
                    collection(db, "artifacts", appId, "public", "data", "thumbnails"),
                    { ...payload, createdAt: Date.now() }
                );
            }
            resetUploadForm();
        } catch (err) {
            console.error("Error saving thumbnail:", err);
        } finally {
            isSavingThumb = false;
            dom.btnSaveThumbLabel.textContent = dom.editThumbId.value ? t.update : t.save;
            validateUploadForm();
        }
    });

    // Admin thumb list (Edit & Two-step Delete)
    dom.adminThumbList?.addEventListener("click", async (e) => {
        const editBtn = e.target.closest(".admin-edit-thumb");
        if (editBtn) {
            const thumb = thumbnails.find((item) => item.id === editBtn.dataset.editId);
            if (thumb) startEditThumb(thumb);
            return;
        }

        const delBtn = e.target.closest(".admin-del-thumb");
        if (delBtn) {
            const id = delBtn.dataset.delId;
            if (confirmDeleteId !== id) {
                confirmDeleteId = id;
                renderAdminThumbList();
                return;
            }
            confirmDeleteId = null;
            try {
                await deleteDoc(doc(db, "artifacts", appId, "public", "data", "thumbnails", id));
            } catch (err) {
                console.error("Error deleting thumbnail:", err);
            }
        }
    });

    // Add category
    dom.formAddCategory?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = dom.inputCategory.value.trim();
        if (!name) return;
        try {
            await addDoc(collection(db, "artifacts", appId, "public", "data", "categories"), {
                name,
                createdAt: Date.now()
            });
            dom.inputCategory.value = "";
        } catch (err) {
            console.error("Error adding category:", err);
        }
    });

    // Delete category (Two-step confirmation)
    dom.adminCategoryList?.addEventListener("click", async (e) => {
        const btn = e.target.closest(".admin-del-cat");
        if (!btn) return;
        const catId = btn.dataset.catId;
        if (confirmDeleteCatId !== catId) {
            confirmDeleteCatId = catId;
            renderAdminCategoryList();
            return;
        }
        confirmDeleteCatId = null;
        try {
            const cat = categories.find((c) => c.id === catId);
            await deleteDoc(doc(db, "artifacts", appId, "public", "data", "categories", catId));
            if (cat && activeFilter === cat.name) {
                activeFilter = "all";
                renderFilters();
                renderGallery();
            }
        } catch (err) {
            console.error("Error deleting category:", err);
        }
    });

    // Review linked thumbnail preview
    dom.selectReviewThumb?.addEventListener("change", updateReviewThumbPreview);
    dom.btnCancelReviewEdit?.addEventListener("click", resetReviewForm);

    // Save or update Review
    dom.formReview?.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (isSavingReview) return;
        const t = dict[currentLang];
        const editId = dom.editReviewId.value;
        isSavingReview = true;
        dom.btnSaveReview.disabled = true;
        dom.btnSaveReviewLabel.textContent = t.saving;

        try {
            const payload = {
                name: dom.inputReviewName.value.trim(),
                channel: dom.inputReviewChannel.value.trim(),
                metric: dom.inputReviewMetric.value.trim(),
                quote: dom.inputReviewQuote.value.trim(),
                thumbnailId: dom.selectReviewThumb.value || ""
            };

            if (editId) {
                await updateDoc(
                    doc(db, "artifacts", appId, "public", "data", "testimonials", editId),
                    payload
                );
            } else {
                await addDoc(
                    collection(db, "artifacts", appId, "public", "data", "testimonials"),
                    { ...payload, createdAt: Date.now() }
                );
            }
            resetReviewForm();
        } catch (err) {
            console.error("Error saving review:", err);
        } finally {
            isSavingReview = false;
            dom.btnSaveReview.disabled = false;
            dom.btnSaveReviewLabel.textContent = dom.editReviewId.value ? t.updateReview : t.saveReview;
        }
    });

    // Admin review list (Edit & Two-step Delete)
    dom.adminReviewList?.addEventListener("click", async (e) => {
        const editBtn = e.target.closest(".admin-edit-review");
        if (editBtn) {
            const rev = reviews.find((item) => item.id === editBtn.dataset.editReviewId);
            if (rev) startEditReview(rev);
            return;
        }

        const delBtn = e.target.closest(".admin-del-review");
        if (delBtn) {
            const id = delBtn.dataset.delReviewId;
            if (confirmDeleteReviewId !== id) {
                confirmDeleteReviewId = id;
                renderAdminReviewList();
                return;
            }
            confirmDeleteReviewId = null;
            try {
                await deleteDoc(doc(db, "artifacts", appId, "public", "data", "testimonials", id));
            } catch (err) {
                console.error("Error deleting review:", err);
            }
        }
    });
};

// ============================================================================
// BOOTSTRAP
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
    dom.currentYear.textContent = String(new Date().getFullYear());
    if (dom.discordHandle) dom.discordHandle.textContent = PORTFOLIO_CONFIG.discord;
    if (dom.heroDiscordHandle) dom.heroDiscordHandle.textContent = `@${PORTFOLIO_CONFIG.discord}`;
    updateThemeIcon();

    const browserLang = navigator.language || navigator.userLanguage || "pt";
    if (browserLang.toLowerCase().startsWith("en")) {
        currentLang = "en";
    }

    updateTranslations();
    hydrateBestResultsMetadata();
    setupEventListeners();
    initAuth();
});
