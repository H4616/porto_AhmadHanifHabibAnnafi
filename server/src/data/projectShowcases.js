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
    repoLabel: 'YIA-TI/SkyAPAR',
    featured: true,
    status: 'Live Production',
    enterpriseAccess: 'private-internal',
    title: 'SAFIRE (ARFF YIA) — Airport Rescue & Fire Fighting System',
    subtitle:
      'ARFF inspection reporting & monitoring system with Staff & Admin dashboards, geolocation verification, and Linux/Nginx/PM2 deployment.',
    category: 'fullstack',
    period: 'August 2026 – Present (Ends February 2027)',
    role: 'Software Developer Intern (Kemenaker Internship)',
    organization: 'InJourney Airports – Yogyakarta International Airport (YIA)',
    summary:
      'Production ARFF inspection reporting and monitoring platform serving YIA operations. Combines Node.js & MySQL REST APIs with Staff & Admin React dashboards, geolocation verification, and automated Linux/Nginx/PM2 deployment.',
    problem:
      'ARFF readiness inspections require structured, location-verified digital reporting and centralized operational visibility across Staff and Admin workflows.',
    solution:
      'Developed refactored and tested Node.js + MySQL REST APIs powering Staff & Admin React dashboards with geolocation capture and automated Linux + Nginx + PM2 delivery via Git/GitHub.',
    architectureHighlights: [
      'Node.js REST APIs backed by relational MySQL persistence for ARFF inspection workflows.',
      'Dedicated Staff & Admin React dashboards with field geolocation verification.',
      'Linux + Nginx + PM2 production stack with automated Git/GitHub updates.',
    ],
    impactMetrics: [
      'Live production at safire.yia.co.id (Linux + Nginx + PM2)',
      'Staff & Admin dashboards with geolocation verification',
      'Refactored & tested Node.js / MySQL REST APIs',
    ],
    financialImpact: {
      headline: 'Digitalized ARFF Compliance & Self-Hosted Server Efficiency',
      summary:
        'Eliminates manual paper logging overhead and reduces release downtime through geolocation-verified reporting and automated Linux/Nginx/PM2 deployment.',
      levers: [
        'Centralized digital inspection logs prevent duplicate entries and lost physical records.',
        'Self-hosted Linux + Nginx + PM2 operations with Git/GitHub automation avoid recurring third-party hosting fees.',
      ],
    },
    techStack: ['Node.js', 'MySQL', 'React', 'Linux', 'Nginx', 'PM2', 'Git/GitHub'],
    scenePreset: 'airport-radar',
    links: {
      live: 'https://safire.yia.co.id',
    },
    translations: {
      id: {
        title: 'SAFIRE (ARFF YIA) — Sistem Pelaporan & Monitoring ARFF',
        subtitle:
          'Sistem pelaporan dan monitoring inspeksi ARFF dengan dashboard Staff & Admin, verifikasi geolokasi, serta deployment Linux/Nginx/PM2.',
        period: 'Agustus 2026 – Sekarang (Selesai Februari 2027)',
        role: 'Software Developer Intern (Magang Kemenaker)',
        organization: 'InJourney Airports – Yogyakarta International Airport (YIA)',
        summary:
          'Platform produksi pelaporan dan monitoring inspeksi ARFF untuk operasional YIA. Menggabungkan REST API Node.js & MySQL dengan dashboard React Staff & Admin, verifikasi geolokasi, dan otomasi deployment Linux/Nginx/PM2.',
        problem:
          'Inspeksi kesiapan ARFF membutuhkan pencatatan digital terstruktur yang terverifikasi lokasi serta visibilitas terpusat di sisi Staff dan Admin.',
        solution:
          'Mengembangkan REST API Node.js + MySQL yang telah direfaktor dan diuji bersama dashboard React Staff & Admin, geolokasi lapangan, dan otomasi rilis Linux + Nginx + PM2 via Git/GitHub.',
        architectureHighlights: [
          'REST API Node.js dengan basis data relasional MySQL untuk alur inspeksi ARFF.',
          'Dashboard React terpisah untuk Staff & Admin dengan verifikasi geolokasi.',
          'Stack produksi Linux + Nginx + PM2 dengan otomasi pembaruan Git/GitHub.',
        ],
        impactMetrics: [
          'Produksi live di safire.yia.co.id (Linux + Nginx + PM2)',
          'Dashboard Staff & Admin dengan verifikasi geolokasi',
          'REST API Node.js / MySQL ter-refaktor & teruji',
        ],
        financialImpact: {
          headline: 'Digitalisasi Kepatuhan Inspeksi ARFF & Efisiensi Server Mandiri',
          summary:
            'Menekan beban administrasi manual dan risiko downtime rilis melalui pelaporan terverifikasi geolokasi serta otomasi deploy Linux/Nginx/PM2.',
          levers: [
            'Arsip inspeksi terpusat mengurangi duplikasi data dan risiko kehilangan formulir fisik.',
            'Operasional mandiri Linux + Nginx + PM2 dengan update Git/GitHub menekan biaya lisensi tambahan.',
          ],
        },
      },
    },
  },
  {
    id: 'proj-yia-care-complaints',
    slug: 'yia-care-complaints',
    repoLabel: 'YIA-TI/SkyCare',
    featured: true,
    status: 'Live Production',
    enterpriseAccess: 'private-internal',
    title: 'YIA Care — Customer Complaint & Aspiration Portal',
    subtitle:
      'Public passenger complaint & admin portal featuring ticket sequencing, attachments, and status history tracking on React + Vite and MySQL yia_complaints.',
    category: 'fullstack',
    period: 'August 2026 – Present (Ends February 2027)',
    role: 'Software Developer Intern (Kemenaker Internship)',
    organization: 'InJourney Airports – Yogyakarta International Airport (YIA)',
    summary:
      'Live passenger complaint intake and admin portal for YIA. Combines a fast React + Vite interface with REST API persistence into the MySQL yia_complaints schema supporting ticket sequencing, file attachments, and status history tracking.',
    problem:
      'Passenger service feedback needs a responsive intake and admin tracking channel with traceable ticket numbering, supporting attachments, and clear resolution history.',
    solution:
      'Built the React + Vite portal and admin workflow integrated via REST API with the MySQL yia_complaints schema for ticket sequencing, attachment handling, and status history tracking.',
    architectureHighlights: [
      'Responsive React + Vite passenger intake UI and admin tracking portal.',
      'MySQL yia_complaints relational schema with ticket sequencing, attachments, and status history tracking.',
      'REST API submission pipeline connecting public intake directly to customer service logs.',
    ],
    impactMetrics: [
      'Live public portal at care.yia.co.id',
      'Ticket sequencing, attachments, status histories & admin portal',
      'Structured MySQL yia_complaints schema',
    ],
    financialImpact: {
      headline: 'Structured Complaint Triage for Passenger Service Efficiency',
      summary:
        'Unifies passenger complaints into the structured MySQL yia_complaints schema, reducing manual re-logging and speeding up cross-unit triage.',
      levers: [
        'Automated ticket sequencing and status history tracking minimize manual follow-up coordination.',
        'Lightweight React + Vite form ensures passengers can attach evidence directly without heavy client overhead.',
      ],
    },
    techStack: ['React', 'Vite', 'MySQL', 'REST API'],
    scenePreset: 'service-ticket',
    links: {
      live: 'https://care.yia.co.id',
    },
    translations: {
      id: {
        title: 'YIA Care — Formulir Keluhan & Aspirasi Pelanggan YIA',
        subtitle:
          'Portal keluhan penumpang & portal admin dengan penomoran tiket, lampiran, dan pelacakan riwayat status berbasis React + Vite serta skema MySQL yia_complaints.',
        period: 'Agustus 2026 – Sekarang (Selesai Februari 2027)',
        role: 'Software Developer Intern (Magang Kemenaker)',
        organization: 'InJourney Airports – Yogyakarta International Airport (YIA)',
        summary:
          'Portal publik keluhan, aspirasi penumpang, dan portal admin YIA yang aktif di produksi. Menggabungkan antarmuka React + Vite dengan REST API dan skema MySQL yia_complaints untuk penomoran tiket, lampiran, dan riwayat status.',
        problem:
          'Masukan layanan penumpang membutuhkan kanal pengaduan yang cepat dengan nomor tiket terlacak, lampiran bukti, dan riwayat penyelesaian yang jelas.',
        solution:
          'Membangun antarmuka React + Vite yang terhubung via REST API ke skema MySQL yia_complaints untuk penomoran tiket, unggah lampiran, dan pelacakan status.',
        architectureHighlights: [
          'Antarmuka React + Vite yang responsif dan ringan untuk pengisian di perangkat bergerak.',
          'Skema relasional MySQL yia_complaints dengan penomoran tiket, lampiran, dan pelacakan riwayat status.',
          'Pipeline REST API yang menghubungkan laporan publik langsung ke sistem pencatatan layanan.',
        ],
        impactMetrics: [
          'Portal publik aktif di care.yia.co.id',
          'Penomoran tiket, lampiran & pelacakan riwayat status',
          'Skema relasional MySQL yia_complaints terstruktur',
        ],
        financialImpact: {
          headline: 'Triase Keluhan Terstruktur untuk Efisiensi Layanan Penumpang',
          summary:
            'Menyatukan alur keluhan penumpang ke skema MySQL yia_complaints untuk menekan beban rekapitulasi manual lintas unit layanan.',
          levers: [
            'Penomoran tiket dan riwayat status otomatis mempercepat triase tanpa pencatatan ulang manual.',
            'Frontend React + Vite yang ringkas memudahkan pelanggan melampirkan bukti langsung dari ponsel.',
          ],
        },
      },
    },
  },
  {
    id: 'proj-nawasena-avsec',
    slug: 'nawasena-avsec-ecosystem',
    repoLabel: 'YIA-TI/SkyGuard',
    featured: true,
    status: 'On Develop',
    enterpriseAccess: 'private-internal',
    title: 'Nawasena — Integrated Airport Security (AVSEC) Ecosystem',
    subtitle:
      'Unified 3-module AVSEC backend (Portal SSO, APRS Perimeter, e-Logbook & Walking Patrol) on Next.js 16, PostgreSQL (avsec_db), Drizzle ORM, Better Auth, and Docker CI/CD.',
    category: 'fullstack',
    period: 'August 2026 – Present (Ends February 2027)',
    role: 'Software Developer Intern (Kemenaker — Backend & DevOps)',
    organization: 'InJourney Airports – Yogyakarta International Airport (YIA)',
    summary:
      'Integrated 3-module Airport Security (AVSEC) ecosystem uniting Portal SSO, APRS Perimeter, and e-Logbook & Walking Patrol on Next.js 16, TypeScript, PostgreSQL (avsec_db), Drizzle ORM, and Better Auth. Automated via multi-stage Docker builds, GHCR CI/CD, PostgreSQL dump backups, and Internal Root CA TLS.',
    problem:
      'Airport security operations across Portal SSO, APRS Perimeter, e-Logbook & Walking Patrol, batch approvals, and digital signatures require strict authentication security, unified auditability, and self-hosted deployment.',
    solution:
      'Engineered unified Drizzle ORM + Better Auth (scrypt + timingSafeEqual) API routes across all 3 AVSEC modules paired with multi-stage Dockerfiles (node:22-alpine & node:24-alpine), GitHub Actions CI/CD to GHCR, PostgreSQL dump backups, and Nawasena AVSEC Internal Root CA TLS.',
    architectureHighlights: [
      'Unified PostgreSQL (avsec_db) + Drizzle ORM backend serving Portal SSO, APRS Perimeter, and e-Logbook & Walking Patrol.',
      'Hardened Better Auth (scrypt + timingSafeEqual) securing batch approval workflows and digital signature uploads.',
      'Multi-stage Docker CI/CD to GHCR, automated PostgreSQL dump backups, and Internal Root CA TLS.',
    ],
    impactMetrics: [
      'Portal live at nawasena.yia.co.id (3 AVSEC modules)',
      'Better Auth (scrypt + timingSafeEqual) & signature uploads',
      'Docker GHCR CI/CD, DB backups & Internal Root CA TLS',
    ],
    financialImpact: {
      headline: 'Consolidated Security Modules & Self-Hosted TLS/Container Infrastructure',
      summary:
        'Unifies 3 operational AVSEC modules, batch approval, and internal TLS trust into one self-hosted platform without recurring external license dependencies.',
      levers: [
        'Digital logbooks, batch approvals, and signature uploads eliminate manual patrol paperwork overhead.',
        'Multi-stage Docker CI/CD to GHCR, PostgreSQL dump backups, and Internal Root CA reduce deployment error and commercial certificate costs.',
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
    links: {
      live: 'https://nawasena.yia.co.id',
    },
    translations: {
      id: {
        title: 'Nawasena — Ekosistem Terpadu Keamanan Bandara (AVSEC)',
        subtitle:
          'Backend terpadu 3 modul AVSEC (Portal SSO, APRS Perimeter, e-Logbook & Walking Patrol) berbasis Next.js 16, PostgreSQL (avsec_db), Drizzle ORM, Better Auth, dan Docker CI/CD.',
        period: 'Agustus 2026 – Sekarang (Selesai Februari 2027)',
        status: 'Sedang Dikembangkan',
        role: 'Software Developer Intern (Magang Kemenaker — Backend & DevOps)',
        organization: 'InJourney Airports – Yogyakarta International Airport (YIA)',
        summary:
          'Ekosistem terpadu keamanan bandara (AVSEC) dengan 3 modul utama: Portal SSO, APRS Perimeter, serta e-Logbook & Walking Patrol di atas Next.js 16, TypeScript, PostgreSQL (avsec_db), Drizzle ORM, dan Better Auth. Dilengkapi multi-stage Docker, GHCR CI/CD, backup dump PostgreSQL, dan Internal Root CA TLS.',
        problem:
          'Operasional keamanan bandara lintas Portal SSO, APRS Perimeter, e-Logbook & Walking Patrol, batch approval, dan tanda tangan digital membutuhkan integritas autentikasi, audit terpusat, dan deployment mandiri.',
        solution:
          'Membangun API routes terpadu berbasis Drizzle ORM + Better Auth (scrypt + timingSafeEqual) untuk 3 modul AVSEC, dipadukan multi-stage Dockerfile (node:22-alpine & node:24-alpine), GitHub Actions ke GHCR, backup PostgreSQL, dan Nawasena AVSEC Internal Root CA TLS.',
        architectureHighlights: [
          'Backend PostgreSQL (avsec_db) + Drizzle ORM terpadu untuk Portal SSO, APRS Perimeter, serta e-Logbook & Walking Patrol.',
          'Keamanan Better Auth (scrypt + timingSafeEqual) untuk alur batch approval dan unggah tanda tangan digital.',
          'Multi-stage Docker CI/CD ke GHCR, backup dump PostgreSQL otomatis, dan Internal Root CA TLS.',
        ],
        impactMetrics: [
          '3 modul AVSEC terintegrasi di atas satu avsec_db',
          'Better Auth (scrypt + timingSafeEqual) & tanda tangan digital',
          'Docker GHCR CI/CD, backup DB & Internal Root CA TLS',
        ],
        financialImpact: {
          headline: 'Konsolidasi 3 Modul Keamanan & Infrastruktur TLS/Container Mandiri',
          summary:
            'Menggabungkan 3 modul AVSEC, batch approval, dan sertifikat TLS internal dalam satu platform self-hosted tanpa ketergantungan lisensi eksternal berulang.',
          levers: [
            'Digitalisasi logbook, batch-approval, dan tanda tangan digital memangkas administrasi kertas patroli.',
            'CI/CD GHCR, multi-stage Docker, dump backup PostgreSQL, dan Internal Root CA menekan risiko error rilis serta biaya sertifikat komersial.',
          ],
        },
      },
    },
  },
  {
    id: 'proj-pothole-yolo-vit',
    slug: 'pothole-yolo-vit-stylegan3',
    featured: true,
    title: 'Hybrid Pothole Detection (YOLOv8m + ViT Fusion + StyleGAN3-ADA)',
    subtitle:
      'Computer Vision pipeline combining StyleGAN3-ADA synthetic augmentation, YOLOv8m localization, and Vision Transformer (ViT) Weighted Score Fusion.',
    category: 'ai-cv',
    period: '2021 - 2026',
    role: 'Informatics Undergraduate Researcher (S.Kom Thesis)',
    organization: 'Universitas Pembangunan Nasional “Veteran” Yogyakarta',
    summary:
      'S.Kom Informatics undergraduate thesis combining StyleGAN3-ADA synthetic pothole generation with YOLOv8m detection and Vision Transformer (ViT) Weighted Score Fusion. Delivers measurable relative improvements over baseline (+27.4% YOLOv8m mAP@0.5, +55.0% mAP@0.5–0.95, +8.49% ViT Accuracy, +8.19% ViT F1-score, and +39.9% Fusion mAP@0.5).',
    problem:
      'Road pothole datasets suffer from scarce minority samples and visual false positives caused by shadows, road markings, and asphalt patches.',
    solution:
      'Augmented minority pothole samples using StyleGAN3-ADA and paired YOLOv8m candidate localization with Vision Transformer (ViT) Weighted Score Fusion to improve detection quality and false-positive resilience.',
    architectureHighlights: [
      'StyleGAN3-ADA synthetic pothole generation boosting YOLOv8m (+27.4% mAP@0.5, +55.0% mAP@0.5–0.95).',
      'Vision Transformer (ViT) patch verifier improving classification (+8.49% Accuracy, +8.19% F1-score).',
      'Weighted Score Fusion combining YOLOv8m and ViT confidence scores (+39.9% Fusion mAP@0.5).',
    ],
    impactMetrics: [
      '+27.4% YOLOv8m mAP@0.5 & +55.0% mAP@0.5–0.95',
      '+8.49% ViT Accuracy & +8.19% ViT F1-score',
      '+39.9% Weighted Score Fusion mAP@0.5',
    ],
    financialImpact: {
      headline: 'Synthetic Dataset Efficiency & False-Positive Inspection Mitigation',
      summary:
        'StyleGAN3-ADA synthetic augmentation and ViT Weighted Score Fusion reduce manual field annotation effort and prevent costly false-alarm road maintenance dispatches.',
      levers: [
        'StyleGAN3-ADA synthetic samples lower manual collection and labeling effort for scarce road defect conditions.',
        'ViT verification filters shadows and asphalt patches so inspection teams prioritize genuine surface defects.',
      ],
    },
    techStack: [
      'Python',
      'Computer Vision',
      'Machine Learning',
      'YOLOv8m',
      'Vision Transformer (ViT)',
      'StyleGAN3-ADA',
      'Weighted Score Fusion',
    ],
    scenePreset: 'cv-pothole',
    links: {},
    translations: {
      id: {
        title: 'Deteksi Lubang Jalan Hibrida (YOLOv8m + ViT Fusion + StyleGAN3-ADA)',
        subtitle:
          'Pipeline Computer Vision memadukan data sintetis StyleGAN3-ADA, lokalisasi YOLOv8m, dan verifikasi Vision Transformer (ViT) Weighted Score Fusion.',
        summary:
          'Skripsi S1 Informatika (S.Kom) yang menggabungkan generasi citra sintetis StyleGAN3-ADA, deteksi YOLOv8m, dan Vision Transformer (ViT) Weighted Score Fusion. Menghasilkan peningkatan relatif nyata terhadap baseline (+27.4% YOLOv8m mAP@0.5, +55.0% mAP@0.5–0.95, +8.49% ViT Accuracy, +8.19% ViT F1-score, dan +39.9% Fusion mAP@0.5).',
        problem:
          'Dataset lubang jalan mengalami keterbatasan sampel minoritas dan rentan false positive akibat bayangan, marka, serta tambalan aspal.',
        solution:
          'Mengaugmentasi sampel minoritas dengan StyleGAN3-ADA dan memadukan lokalisasi YOLOv8m bersama Vision Transformer (ViT) Weighted Score Fusion untuk menekan false positive.',
        architectureHighlights: [
          'Data sintetis StyleGAN3-ADA meningkatkan performa YOLOv8m (+27.4% mAP@0.5, +55.0% mAP@0.5–0.95).',
          'Verifikator patch Vision Transformer (ViT) meningkatkan klasifikasi (+8.49% Accuracy, +8.19% F1-score).',
          'Weighted Score Fusion menggabungkan skor YOLOv8m dan ViT (+39.9% Fusion mAP@0.5).',
        ],
        impactMetrics: [
          '+27.4% YOLOv8m mAP@0.5 & +55.0% mAP@0.5–0.95',
          '+8.49% ViT Accuracy & +8.19% ViT F1-score',
          '+39.9% Weighted Score Fusion mAP@0.5',
        ],
        financialImpact: {
          headline: 'Efisiensi Anotasi Dataset & Mitigasi Inspeksi Palsu',
          summary:
            'Augmentasi StyleGAN3-ADA dan verifikasi ViT Weighted Score Fusion menekan kebutuhan anotasi manual serta mencegah biaya tindak lanjut inspeksi akibat deteksi palsu.',
          levers: [
            'Sampel sintetis StyleGAN3-ADA mengurangi biaya pengumpulan dan pelabelan manual kondisi kerusakan langka.',
            'Verifikasi ViT menyaring bayangan/tambalan agar tim lapangan fokus pada kerusakan jalan nyata.',
          ],
        },
      },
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
    period: 'September 2024 – January 2025',
    role: 'Cloud Computing Cohort',
    organization: 'Bangkit Academy 2024 Batch 2 – Dicoding Indonesia',
    summary:
      'Cloud-native GCP backend built during Bangkit Academy 2024 Batch 2 to connect FE, BE, and ML services through unified REST APIs and automated CI/CD pipelines.',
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
      headline: 'Cloud Cost Governance & Cross-Team Integration Efficiency',
      summary:
        'Scalability and cloud cost evaluation on GCP prevents resource over-provisioning while integrating FE, BE, and ML services.',
      levers: [
        'Structured compute cost evaluation prevents unnecessary GCP resource over-provisioning.',
        'Automated CI/CD pipelines accelerate cross-track integration and cut manual debugging time.',
      ],
    },
    techStack: ['GCP', 'REST API', 'CI/CD'],
    scenePreset: 'cloud-mesh',
    links: {},
    translations: {
      id: {
        period: 'September 2024 – Januari 2025',
        summary:
          'Backend cloud-native di GCP yang dibangun pada Bangkit Academy 2024 Batch 2 untuk menghubungkan layanan FE, BE, dan ML melalui REST API terpadu dan pipeline CI/CD otomatis.',
        problem:
          'Tim lintas disiplin FE, BE, dan ML memerlukan kontrak API yang konsisten, rilis otomatis, serta visibilitas biaya cloud.',
        solution:
          'Menerapkan REST API di GCP beserta pipeline CI/CD dan evaluasi skalabilitas serta biaya cloud.',
        architectureHighlights: [
          'REST API cloud-native GCP yang mengorkestrasi endpoint FE, BE, dan ML.',
          'Pipeline deployment CI/CD otomatis.',
          'Evaluasi trade-off skalabilitas dan biaya cloud.',
        ],
        impactMetrics: [
          'Integrasi REST API lintas tim FE, BE & ML',
          'Pipeline CI/CD otomatis di Google Cloud Platform',
          'Evaluasi skalabilitas & biaya cloud',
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
      },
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
    period: 'December 2024 – January 2025',
    role: 'IoT & Web Developer',
    organization: 'Community Service Program Duwet Village 2',
    summary:
      'Multidisciplinary community service project combining an IoT catfish water pH monitoring system with real-time Telegram alerts and a production village website.',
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
      headline: 'Aquaculture Water-Quality Risk Mitigation Without Paid Alert Gateways',
      summary:
        'Delivers real-time water pH alerts over Telegram bots and runs a self-managed village portal without paid SMS gateway subscriptions.',
      levers: [
        'Early Telegram pH notifications help farmers act quickly to avoid catfish harvest losses.',
        'Telegram bot channel eliminates recurring SMS or commercial push-notification fees.',
      ],
    },
    techStack: ['IoT', 'Telegram', 'UI/UX'],
    scenePreset: 'iot-sensor',
    links: {},
    translations: {
      id: {
        title: 'Monitoring pH Air Lele IoT & Portal Web Desa Duwet',
        subtitle:
          'Pemantauan pH air IoT real-time dengan notifikasi Telegram bersama situs web produksi Desa Duwet.',
        period: 'Desember 2024 – Januari 2025',
        role: 'Developer IoT & Web',
        summary:
          'Proyek pengabdian masyarakat multidisiplin yang memadukan sistem pemantauan pH air budidaya lele berbasis IoT dengan notifikasi Telegram real-time dan situs web produksi desa.',
        problem:
          'Petambak lele membutuhkan visibilitas pH air secara tepat waktu sementara Desa Duwet memerlukan portal informasi daring.',
        solution:
          'Memimpin tim dalam membangun dan men-deploy situs web desa (UI/UX + backend) serta sistem monitoring pH IoT dengan notifikasi Telegram.',
        architectureHighlights: [
          'Sistem pemantauan pH air IoT untuk kolam budidaya lele.',
          'Alur notifikasi bot Telegram secara real-time.',
          'Desain UI/UX, backend, dan deployment produksi situs web desa.',
        ],
        impactMetrics: [
          'Peringatan pH air real-time via Telegram',
          'Situs web produksi desa ter-deploy',
          'Memimpin tim multidisiplin',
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
      },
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
    period: 'August 2023 – January 2024',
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
      headline: 'Early Figma Validation to Minimize Mobile Rework',
      summary:
        'Validating interactive Figma prototypes and decoupling REST API contracts minimizes late-stage UI rework during Kotlin Android implementation.',
      levers: [
        'Early design validation in Figma reduces costly UI layout revisions.',
        'Standardized REST API client integration simplifies ongoing mobile maintenance.',
      ],
    },
    techStack: ['Kotlin', 'Android Studio', 'Figma', 'REST API'],
    scenePreset: 'mobile-node',
    links: {},
    translations: {
      id: {
        title: 'EMPAQ — Aplikasi Android Kotlin',
        subtitle:
          'Aplikasi Android native yang dirancang di Figma dan dibangun dengan Kotlin serta integrasi REST API.',
        period: 'Agustus 2023 – Januari 2024',
        summary:
          'Aplikasi Android Kotlin native yang dikembangkan pada Bangkit Academy 2023 Batch 2, menerjemahkan prototipe UI/UX Figma ke layar mobile yang terhubung REST API.',
        problem:
          'Menghadirkan aplikasi Android native yang selaras dengan desain UI/UX serta endpoint backend yang aktif.',
        solution:
          'Merancang alur pengguna di Figma dan mengimplementasikan aplikasi EMPAQ di Kotlin serta Android Studio dengan integrasi REST API.',
        architectureHighlights: [
          'Implementasi Kotlin native di Android Studio.',
          'Prototipe UI/UX interaktif di Figma.',
          'Integrasi klien REST API dengan layanan backend.',
        ],
        impactMetrics: [
          'Implementasi Figma UI/UX ke Android Kotlin',
          'Integrasi backend REST API',
          'Proyek Bangkit Academy 2023 Batch 2',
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
      },
    },
  },
  {
    id: 'proj-ruvy-wheel-robot',
    slug: 'ruvy-wheel-robot',
    featured: false,
    title: 'RUVY Wheeled Robotics Division',
    subtitle:
      'Wheel Robot Division collaboration inside Robotics Study Group (RUVY) at UPN Veteran Yogyakarta.',
    category: 'iot',
    period: 'July 2023 – May 2024',
    role: 'Wheel Robot Division Member',
    organization: 'Robotics Study Group (RUVY)',
    summary:
      'Hands-on wheeled robotics collaboration as a Wheel Robot Division Member at Robotics Study Group (RUVY), UPN "Veteran" Yogyakarta.',
    problem:
      'Building practical wheeled robotics skills across hardware integration and IoT control.',
    solution:
      'Contributed within the RUVY Wheel Robot Division in Sleman, D.I Yogyakarta from July 2023 to May 2024.',
    architectureHighlights: [
      'Wheel Robot Division collaboration in Robotics Study Group (RUVY).',
      'Applied IoT and robotics hardware-software practices.',
    ],
    impactMetrics: [
      'Wheel Robot Division Member at RUVY (2023–2024)',
      'Applied IoT & robotics collaboration in Sleman, DIY',
    ],
    financialImpact: {
      headline: 'Modular Community Robotics Prototyping',
      summary:
        'RUVY Wheel Robot Division collaboration supports modular component reuse across campus robotics prototypes without costly proprietary kits.',
      levers: [
        'Modular prototyping encourages component reuse across iterative robot builds.',
        'Campus robotics research reduces reliance on closed commercial hardware kits.',
      ],
    },
    techStack: ['IoT', 'Robotics'],
    scenePreset: 'robotics-rover',
    links: {},
    translations: {
      id: {
        title: 'Divisi Robot Roda RUVY',
        subtitle:
          'Kolaborasi Divisi Robot Roda pada Kelompok Studi Robotika (RUVY) di UPN Veteran Yogyakarta.',
        period: 'Juli 2023 – Mei 2024',
        role: 'Anggota Divisi Robot Roda',
        summary:
          'Kolaborasi teknis robotika beroda sebagai Anggota Divisi Robot Roda di Kelompok Studi Robotika (RUVY), UPN "Veteran" Yogyakarta.',
        problem:
          'Membangun keterampilan praktis robotika beroda mencakup integrasi perangkat keras dan kontrol IoT.',
        solution:
          'Berkontribusi dalam Divisi Robot Roda RUVY di Sleman, D.I. Yogyakarta dari Juli 2023 hingga Mei 2024.',
        architectureHighlights: [
          'Kolaborasi Divisi Robot Roda di Kelompok Studi Robotika (RUVY).',
          'Penerapan praktik integrasi perangkat keras-lunak IoT dan robotika.',
        ],
        impactMetrics: [
          'Anggota Divisi Robot Roda di RUVY (2023–2024)',
          'Kolaborasi IoT & robotika di Sleman, DIY',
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
      },
    },
  },
];

export default projectShowcases;
