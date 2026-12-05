export const PROJECT_CATEGORIES = [
  'all',
  'ai-cv',
  'cloud',
  'iot',
  'fullstack',
  'mobile',
];

export const projectShowcases = [
  {
    id: 'proj-safire-arff-yia',
    slug: 'safire-arff-yia',
    repoLabel: 'Project_Magang_Kemenaker_YIA',
    featured: true,
    title: 'SAFIRE (ARFF YIA) — Airport Rescue & Fire Fighting System',
    subtitle:
      'ARFF inspection reporting & monitoring system with geolocation and Linux/Nginx/PM2 deployment.',
    category: 'fullstack',
    period: 'August 2026 – Present',
    role: 'Software Developer Intern',
    organization: 'InJourney Airports – Kacab YIA',
    summary:
      'Production ARFF inspection reporting and monitoring web platform for Yogyakarta International Airport (YIA). Built with Node.js & MySQL REST APIs, React dashboards, geolocation verification, and automated Linux/Nginx/PM2 delivery.',
    problem:
      'ARFF readiness inspections require structured, location-verified digital reporting and centralized operational monitoring.',
    solution:
      'Developed refactored & tested Node.js + MySQL REST APIs paired with React dashboards, geolocation capture, and Linux + Nginx + PM2 production automation via Git/GitHub.',
    architectureHighlights: [
      'Node.js REST APIs backed by relational MySQL inspection records.',
      'React operational dashboard with field geolocation capture.',
      'Linux + Nginx + PM2 production stack with Git/GitHub update automation.',
    ],
    impactMetrics: [
      'Live at safire.yia.co.id (Linux + Nginx + PM2)',
      'Geolocation-verified ARFF inspection reporting',
      'Refactored & tested Node.js/MySQL REST APIs',
    ],
    financialImpact: {
      headline: 'Digitalisasi Inspeksi ARFF & Otomasi Server Mandiri',
      summary:
        'Menekan biaya administrasi manual dan risiko downtime rilis melalui pelaporan terverifikasi geolokasi serta otomasi deploy Linux/Nginx/PM2.',
      levers: [
        'Arsip inspeksi terpusat mengurangi duplikasi data dan risiko kehilangan formulir fisik.',
        'Stack mandiri Linux + Nginx + PM2 dengan update Git/GitHub menekan biaya lisensi tambahan.',
      ],
    },
    techStack: ['Node.js', 'MySQL', 'React', 'Linux', 'Nginx', 'PM2', 'Git/GitHub'],
    scenePreset: 'airport-radar',
    links: {
      live: 'https://safire.yia.co.id/login',
    },
  },
  {
    id: 'proj-yia-care-complaints',
    slug: 'yia-care-complaints',
    repoLabel: 'Customer_Complain_Form',
    featured: true,
    title: 'YIA Care — Formulir Keluhan & Aspirasi Pelanggan YIA',
    subtitle:
      'Public passenger complaint portal built with React + Vite and the MySQL yia_complaints schema.',
    category: 'fullstack',
    period: 'August 2026 – Present',
    role: 'Software Developer Intern',
    organization: 'InJourney Airports – Kacab YIA',
    summary:
      'Live passenger complaint and aspiration intake portal for YIA. Combines a lightweight React + Vite interface with REST API persistence into the MySQL yia_complaints schema.',
    problem:
      'Passenger service feedback needs a fast, accessible digital intake channel so reports are logged consistently.',
    solution:
      'Built the React + Vite customer complaint form connected via REST API to the structured MySQL yia_complaints schema.',
    architectureHighlights: [
      'Responsive React + Vite complaint & aspiration form UI.',
      'Structured relational persistence in MySQL yia_complaints schema.',
      'REST API submission pipeline for airport service intake.',
    ],
    impactMetrics: [
      'Live public portal at care.yia.co.id',
      'Structured MySQL yia_complaints data schema',
      'Fast React + Vite submission UX',
    ],
    financialImpact: {
      headline: 'Triase Keluhan Terstruktur untuk Efisiensi Layanan Penumpang',
      summary:
        'Menyatukan alur keluhan penumpang ke skema MySQL yia_complaints untuk menekan beban rekapitulasi manual lintas unit layanan.',
      levers: [
        'Penyimpanan terstruktur di yia_complaints mempercepat triase tanpa pencatatan ulang manual.',
        'Frontend React + Vite yang ringan memudahkan akses langsung dari perangkat penumpang.',
      ],
    },
    techStack: ['React', 'Vite', 'MySQL', 'REST API'],
    scenePreset: 'service-ticket',
    links: {
      live: 'https://care.yia.co.id/',
    },
  },
  {
    id: 'proj-nawasena-avsec',
    slug: 'nawasena-avsec-ecosystem',
    repoLabel: 'nawasena',
    featured: true,
    title: 'Nawasena — Integrated Airport Security (AVSEC) Ecosystem',
    subtitle:
      'Next.js 16 / TypeScript & PostgreSQL (avsec_db) backend with Drizzle ORM, Better Auth, Docker CI/CD, and Internal Root CA TLS.',
    category: 'fullstack',
    period: '2026 – Present (In Progress)',
    role: 'Backend Engineer & DevOps',
    organization: 'Nawasena — Airport Security (AVSEC) Ecosystem',
    summary:
      'Unified Airport Security (AVSEC) backend and DevOps platform running on Next.js 16, TypeScript, PostgreSQL (avsec_db), Drizzle ORM, and Better Auth. Automates delivery via multi-stage Docker builds, GHCR CI/CD, PostgreSQL dump backups, and Internal Root CA TLS.',
    problem:
      'AVSEC logbooks, walking patrols, perimeter checks, batch approvals, and digital signatures require strict auth integrity, auditability, and isolated self-hosted deployment.',
    solution:
      'Engineered unified Drizzle ORM + Better Auth (scrypt + timingSafeEqual) API routes paired with multi-stage Dockerfiles (node:22-alpine & node:24-alpine), GitHub Actions to GHCR, PostgreSQL backups, and Nawasena AVSEC Internal Root CA TLS.',
    architectureHighlights: [
      'Unified Next.js 16 / TypeScript + PostgreSQL (avsec_db) backend via Drizzle ORM.',
      'Better Auth security (scrypt + timingSafeEqual) for logbook, patrol, perimeter, batch approval & signature uploads.',
      'Multi-stage Docker CI/CD to GHCR, PostgreSQL dump backups, and Internal Root CA TLS.',
    ],
    impactMetrics: [
      'Unified PostgreSQL (avsec_db) + Drizzle ORM backend',
      'Better Auth (scrypt + timingSafeEqual) & signature uploads',
      'Docker GHCR CI/CD, DB backups & Internal Root CA TLS',
    ],
    financialImpact: {
      headline: 'Konsolidasi Sistem Keamanan & Infrastruktur TLS/Container Mandiri',
      summary:
        'Menggabungkan modul patroli, logbook, approval, dan keamanan TLS internal dalam satu platform self-hosted tanpa ketergantungan lisensi eksternal berulang.',
      levers: [
        'Digitalisasi logbook, batch-approval, dan tanda tangan digital memangkas administrasi kertas patroli.',
        'CI/CD GHCR, multi-stage Docker, dan dump backup PostgreSQL menekan risiko error rilis dan biaya pemulihan.',
        'Nawasena AVSEC Internal Root CA mengamankan TLS jaringan internal tanpa biaya sertifikat komersial.',
      ],
    },
    techStack: [
      'Node.js',
      'Next.js 16',
      'React 19',
      'TypeScript',
      'PostgreSQL',
      'Drizzle ORM',
      'Better Auth',
      'Docker',
      'GitHub Actions',
    ],
    scenePreset: 'perimeter-security',
    links: {},
  },
  {
    id: 'proj-pothole-yolo-vit',
    slug: 'pothole-yolo-vit-stylegan3',
    featured: true,
    title: 'Hybrid Pothole Detection (StyleGAN3-ADA + YOLO + ViT)',
    subtitle:
      'Computer Vision pipeline combining StyleGAN3-ADA synthetic data, YOLO localization, and ViT verification.',
    category: 'ai-cv',
    period: '2021 - 2026',
    role: 'Informatics Undergraduate Researcher (S.Kom Thesis)',
    organization: 'Universitas Pembangunan Nasional “Veteran” Yogyakarta',
    summary:
      'S.Kom Informatics undergraduate thesis combining StyleGAN3-ADA synthetic pothole generation with YOLO candidate localization and Vision Transformer (ViT) verification to reduce visual false positives.',
    problem:
      'Road pothole datasets face scarce class diversity and false positives from shadows or asphalt patches.',
    solution:
      'Combined StyleGAN3-ADA synthetic training augmentation, real-time YOLO bounding-box detection, and ViT patch verification.',
    architectureHighlights: [
      'StyleGAN3-ADA synthetic pothole generation for training augmentation.',
      'YOLO detector for fast spatial candidate localization.',
      'Vision Transformer (ViT) verification filtering non-pothole artifacts.',
    ],
    impactMetrics: [
      'Pipeline: StyleGAN3-ADA -> YOLO -> ViT',
      'S.Kom Informatics thesis at UPN "Veteran" Yogyakarta',
      'GPA 3.6 (2021 - 2026)',
    ],
    financialImpact: {
      headline: 'Efisiensi Anotasi Dataset & Mitigasi Inspeksi Palsu',
      summary:
        'Data sintetis StyleGAN3-ADA dan verifikasi ViT menekan kebutuhan anotasi manual serta mencegah biaya tindak lanjut inspeksi akibat deteksi palsu.',
      levers: [
        'Augmentasi StyleGAN3-ADA mengurangi biaya pengumpulan dan pelabelan manual sampel kerusakan langka.',
        'Verifikasi ViT menyaring bayangan/tambalan agar tim lapangan fokus pada kerusakan jalan nyata.',
      ],
    },
    techStack: [
      'Python',
      'Computer Vision',
      'Machine Learning',
      'YOLO',
      'Vision Transformer (ViT)',
      'StyleGAN3-ADA',
    ],
    scenePreset: 'cv-pothole',
    links: {
      github: 'https://github.com/H4616',
    },
  },
  {
    id: 'proj-telabatik-gcp',
    slug: 'telabatik-bangkit-gcp',
    featured: false,
    title: 'TELABATIK — Cloud-Native Backend on GCP',
    subtitle:
      'Google Cloud Platform REST API hub connecting Frontend, Backend, and Machine Learning services.',
    category: 'cloud',
    period: 'September 2024 - January 2025',
    role: 'Cloud Computing Cohort',
    organization: 'Bangkit Academy 2024 Batch 2 – Dicoding Indonesia',
    summary:
      'Cloud-native GCP backend built during Bangkit Academy 2024 Batch 2 to connect FE, BE, and ML services through unified REST APIs and CI/CD pipelines.',
    problem:
      'Cross-functional FE, BE, and ML teams require reliable API integration, automated delivery, and cloud cost visibility.',
    solution:
      'Deployed GCP REST APIs with CI/CD pipelines alongside structured scalability and cloud cost evaluations.',
    architectureHighlights: [
      'GCP cloud-native REST API orchestrating FE, BE, and ML endpoints.',
      'Automated CI/CD delivery pipelines.',
      'Scalability and cloud cost trade-off evaluation.',
    ],
    impactMetrics: [
      'Cross-functional FE, BE & ML REST API integration',
      'Automated CI/CD on Google Cloud Platform',
      'Cloud scalability & cost evaluation',
    ],
    financialImpact: {
      headline: 'Pengendalian Biaya Cloud & Efisiensi Integrasi Lintas Tim',
      summary:
        'Evaluasi skalabilitas dan biaya cloud di GCP membantu mencegah pemborosan resource selama integrasi layanan FE, BE, dan ML.',
      levers: [
        'Evaluasi biaya komputasi mencegah over-provisioning layanan GCP.',
        'Pipeline CI/CD mempercepat integrasi antar-tim dan memangkas waktu debugging manual.',
      ],
    },
    techStack: ['GCP', 'REST API', 'CI/CD'],
    scenePreset: 'cloud-mesh',
    links: {
      github: 'https://github.com/H4616',
    },
  },
  {
    id: 'proj-duwet-iot-ph',
    slug: 'duwet-iot-ph-monitoring',
    featured: false,
    title: 'Duwet Village IoT Catfish Water pH & Village Portal',
    subtitle:
      'Real-time IoT water pH monitoring with Telegram alerts alongside a production village website.',
    category: 'iot',
    period: 'December 2024 - January 2025',
    role: 'IoT & Web Developer',
    organization: 'Community Service Program Duwet Village 2',
    summary:
      'Multidisciplinary KKN project combining an IoT catfish water pH monitoring system with real-time Telegram notifications and a production village website.',
    problem:
      'Catfish farmers needed timely water pH visibility while Duwet Village lacked an online informational portal.',
    solution:
      'Led team delivery of the production village website (UI/UX + backend) and IoT pH monitoring with Telegram notifications.',
    architectureHighlights: [
      'IoT water pH monitoring system for catfish aquaculture.',
      'Real-time Telegram bot notification workflow.',
      'Production village website UI/UX, backend, and deployment.',
    ],
    impactMetrics: [
      'Real-time Telegram water pH alerts',
      'Production village website deployed',
      'Led multidisciplinary team',
    ],
    financialImpact: {
      headline: 'Mitigasi Risiko Kualitas Air Tanpa Biaya Kanal Notifikasi Berbayar',
      summary:
        'Mengirim peringatan pH air real-time via Telegram dan mengelola portal desa mandiri tanpa ketergantungan gateway SMS berbayar.',
      levers: [
        'Peringatan dini pH via Telegram membantu mencegah risiko kerugian panen budidaya lele.',
        'Kanal bot Telegram menggantikan biaya langganan layanan SMS/notifikasi berbayar.',
      ],
    },
    techStack: ['IoT', 'Telegram', 'UI/UX'],
    scenePreset: 'iot-sensor',
    links: {
      github: 'https://github.com/H4616',
    },
  },
  {
    id: 'proj-empaq-android',
    slug: 'empaq-bangkit-android',
    featured: false,
    title: 'EMPAQ — Kotlin Android Application',
    subtitle:
      'Native Android application designed in Figma and built in Kotlin with REST API integration.',
    category: 'mobile',
    period: 'Agustus 2023 – Januari 2024',
    role: 'Mobile Development | Dicoding Indonesia',
    organization: 'Bangkit Academy 2023 Batch 2 – Independent Study Program',
    summary:
      'Native Kotlin Android app developed during Bangkit Academy 2023 Batch 2, translating Figma UI/UX prototypes into REST API-connected mobile screens.',
    problem:
      'Delivering a cohesive native Android client synchronized with UI/UX designs and live backend endpoints.',
    solution:
      'Designed user flows in Figma and implemented the EMPAQ app in Kotlin and Android Studio with REST API integration.',
    architectureHighlights: [
      'Native Kotlin implementation in Android Studio.',
      'Interactive UI/UX prototyped in Figma.',
      'REST API client integration with backend services.',
    ],
    impactMetrics: [
      'Figma UI/UX to Kotlin Android implementation',
      'REST API backend integration',
      'Bangkit Academy 2023 Batch 2 project',
    ],
    financialImpact: {
      headline: 'Validasi Awal Figma untuk Menekan Revisi Implementasi Mobile',
      summary:
        'Prototipe Figma dan pemisahan integrasi REST API meminimalkan pengerjaan ulang antarmuka selama pengembangan aplikasi Android.',
      levers: [
        'Validasi desain di Figma sebelum implementasi Kotlin mengurangi biaya revisi UI.',
        'Klien REST API terstandar memudahkan pemeliharaan saat skema backend berkembang.',
      ],
    },
    techStack: ['Kotlin', 'Android Studio', 'Figma', 'REST API'],
    scenePreset: 'mobile-node',
    links: {
      github: 'https://github.com/H4616',
    },
  },
  {
    id: 'proj-ruvy-wheel-robot',
    slug: 'ruvy-wheel-robot',
    featured: false,
    title: 'RUVY Wheeled Robotics Division',
    subtitle:
      'Wheel Robot Division work inside Robotics Study Group (RUVY) at UPN Veteran Yogyakarta.',
    category: 'iot',
    period: 'Juli 2023 – May 2024',
    role: 'Wheel Robot Division Member',
    organization: 'Robotics Study Group (RUVY)',
    summary:
      'Hands-on wheeled robotics collaboration as a Wheel Robot Division Member at Robotics Study Group (RUVY), UPN "Veteran" Yogyakarta.',
    problem:
      'Building practical wheeled robotics skills across hardware integration and IoT control.',
    solution:
      'Contributed within the RUVY Wheel Robot Division in Sleman, D.I Yogyakarta from Juli 2023 to May 2024.',
    architectureHighlights: [
      'Wheel Robot Division collaboration in Robotics Study Group (RUVY).',
      'Applied IoT and robotics hardware-software practices.',
    ],
    impactMetrics: [
      'Wheel Robot Division Member at RUVY (2023–2024)',
      'Applied IoT & robotics collaboration in Sleman, DIY',
    ],
    financialImpact: {
      headline: 'Eksplorasi Purwarupa Robotika Modular Berbasis Komunitas',
      summary:
        'Kolaborasi divisi robot roda RUVY mendukung perakitan dan penggunaan ulang komponen purwarupa secara hemat biaya.',
      levers: [
        'Pendekatan modular mendukung penggunaan ulang komponen antar iterasi riset.',
        'Riset komunitas kampus menekan ketergantungan pada kit komersial tertutup.',
      ],
    },
    techStack: ['IoT', 'Robotics'],
    scenePreset: 'robotics-rover',
    links: {
      github: 'https://github.com/H4616',
    },
  },
];

export default projectShowcases;
