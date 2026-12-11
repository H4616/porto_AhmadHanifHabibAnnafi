/**
 * Competency Matrix, Chronological Impact Timeline & ATS Skill Cluster Data
 * Grounded exclusively in Ahmad Hanif Habib Annafi's verified academic profile
 * (Universitas Pembangunan Nasional "Veteran" Yogyakarta, B.Sc. Informatics 2021 - 2026, GPA 3.6, S.Kom),
 * S.Kom Computer Vision thesis outcomes (YOLOv8m + ViT Weighted Score Fusion + StyleGAN3-ADA),
 * and Kemenaker Internship projects at InJourney Airports – Yogyakarta International Airport (YIA).
 */

export const skillsMatrixData = {
  radarScores: [
    {
      id: 'software-dev',
      label: 'Software Developer',
      color: '#F59E0B',
      score: 92,
      maxScore: 100,
      evidenceIds: [
        'nawasena-avsec-ecosystem',
        'safire-arff-yia',
        'yia-care-complaints',
        'duwet-iot-ph-monitoring',
        'exp-gateball-upn',
      ],
      summary:
        'Full-stack delivery during the Kemenaker Internship at InJourney Airports – Yogyakarta International Airport (YIA) (August 2026 – Present, Ends February 2027)—spanning YIA-TI/SkyGuard (Nawasena, On Develop), YIA-TI/SkyAPAR (SAFIRE), and YIA-TI/SkyCare (YIA Care)—alongside Duwet Village web and Gateball Data Operations.',
    },
    {
      id: 'nodejs',
      label: 'Node.js & Backend',
      color: '#10B981',
      score: 90,
      maxScore: 100,
      evidenceIds: [
        'nawasena-avsec-ecosystem',
        'safire-arff-yia',
        'duwet-iot-ph-monitoring',
        'telabatik-bangkit-gcp',
      ],
      summary:
        'Backend and DevOps engineering with Node.js, Express.js RESTful APIs, TypeScript, Drizzle ORM, Better Auth, multi-stage Docker, GitHub Actions CI/CD, Nginx, PM2, and Internal Root CA TLS across Nawasena (On Develop), SAFIRE, Duwet, and TELABATIK.',
    },
    {
      id: 'react',
      label: 'React Ecosystem',
      color: '#38BDF8',
      score: 88,
      maxScore: 100,
      evidenceIds: [
        'safire-arff-yia',
        'yia-care-complaints',
        'nawasena-avsec-ecosystem',
        'upn-informatics-degree',
      ],
      summary:
        'Frontend engineering across operational dashboards and modern web applications: SAFIRE (YIA-TI/SkyAPAR at https://safire.yia.co.id), YIA Care (YIA-TI/SkyCare React + Vite SPA at https://care.yia.co.id), and Nawasena AVSEC (YIA-TI/SkyGuard Next.js 16 + React 19 with Tailwind CSS at https://nawasena.yia.co.id).',
    },
    {
      id: 'ai-ml',
      label: 'AI / ML Engineer',
      color: '#22D3EE',
      score: 87,
      maxScore: 100,
      evidenceIds: [
        'pothole-yolo-vit-stylegan3',
        'telabatik-bangkit-gcp',
        'upn-informatics-degree',
      ],
      summary:
        'Applied Computer Vision and ML anchored by the S.Kom thesis using YOLOv8m + ViT Weighted Score Fusion + StyleGAN3-ADA (+27.4% mAP@0.5 YOLOv8m, +55.0% mAP@0.5-0.95, +8.49% ViT accuracy, +8.19% ViT F1, and +39.9% mAP@0.5 Fusion), plus TELABATIK ML API integration.',
    },
    {
      id: 'data-db',
      label: 'Data & Databases',
      color: '#6366F1',
      score: 86,
      maxScore: 100,
      evidenceIds: [
        'nawasena-avsec-ecosystem',
        'safire-arff-yia',
        'yia-care-complaints',
        'exp-gateball-upn',
      ],
      summary:
        'Relational schema architecture, ORM workflows, and data integrity across PostgreSQL (avsec_db with Drizzle ORM) in Nawasena, MySQL schemas in SAFIRE and YIA Care (yia_complaints), and Tournament Data Validation at National Gateball Championship DIY.',
    },
  ],

  timelineSeries: [
    {
      year: '2021',
      label: 'High School Graduation & Informatics Foundations',
      itemsCount: 2,
      domains: ['software-dev', 'data-db'],
      highlights: [
        'Graduated from SMA Negeri 1 Pengasih (2018 - 2021, Senior High School | Mathematics and Natural Sciences, Average Score: 80.33).',
        'Began Bachelor\'s Degree in Informatics at Universitas Pembangunan Nasional "Veteran" Yogyakarta (2021 - 2026), building core foundations in software engineering, algorithms, and relational databases.',
      ],
    },
    {
      year: '2022',
      label: 'Data Operations & Core Web Engineering',
      itemsCount: 2,
      domains: ['data-db', 'software-dev'],
      highlights: [
        'Asisten Dosen (Data Operations / Tournament Data Validation) at National Gateball Championship - Special Region of Yogyakarta (November 2022): coordinated data entry personnel, validated competition data, and verified match results for data integrity.',
        'Completed foundational Informatics coursework at UPN "Veteran" Yogyakarta covering web development (HTML, CSS, JS, PHP, Laravel) and MySQL relational databases.',
      ],
    },
    {
      year: '2023',
      label: 'Linux Community, Robotics & Mobile Development',
      itemsCount: 3,
      domains: ['software-dev', 'nodejs'],
      highlights: [
        'Public Relations Officer at Linux Study Group (KSL) (June 2023 - May 2024): coordinated recruitment, member onboarding, and regular technical Linux training programs.',
        'Wheel Robot Division Member at Robotics Study Group (RUVY) (July 2023 - May 2024): developed microcontroller-based wheeled robots with integrated sensors and control modules.',
        'Bangkit Academy 2023 Batch 2 - Independent Study Program (August 2023 - January 2024, Mobile Development | Dicoding Indonesia): designed Figma UI/UX prototypes and built the EMPAQ Android app with Kotlin, Android Studio, and RESTful APIs.',
      ],
    },
    {
      year: '2024',
      label: 'Cloud Architecture & Community Web/IoT Delivery',
      itemsCount: 3,
      domains: ['nodejs', 'software-dev', 'data-db'],
      highlights: [
        'Concluded KSL Public Relations Officer and RUVY Wheel Robot Division terms (May 2024), delivering community Linux workshops and robot reliability optimization.',
        'Bangkit Academy 2024 Batch 2 - Independent Study Program (September 2024 - January 2025, Cloud Computing Cohort | Dicoding Indonesia): designed cloud-native GCP backend architecture, RESTful APIs, and CI/CD pipelines for TELABATIK.',
        'Community Service Program (KKN) Duwet Village 2 (December 2024 - January 2025, IoT & Web Developer): led a multidisciplinary team, deployed the village website to production, and built IoT water pH monitoring with real-time Telegram notifications.',
      ],
    },
    {
      year: '2025',
      label: 'Capstone Delivery & Computer Vision Thesis Research',
      itemsCount: 2,
      domains: ['ai-ml', 'nodejs', 'software-dev'],
      highlights: [
        'Delivered production-ready TELABATIK cloud capstone (Bangkit 2024) and concluded Duwet Village 2 production web and IoT pH monitoring deployment (January 2025).',
        'Conducted undergraduate Computer Vision thesis research at UPN "Veteran" Yogyakarta integrating StyleGAN3-ADA synthetic augmentation, YOLOv8m localization, and Vision Transformer (ViT) Weighted Score Fusion.',
      ],
    },
    {
      year: '2026+',
      label: 'S.Kom, SAFIRE, YIA Care & Nawasena (On Develop)',
      itemsCount: 4,
      domains: ['software-dev', 'react', 'nodejs', 'data-db', 'ai-ml'],
      highlights: [
        'Completed Bachelor\'s Degree in Informatics (S.Kom, GPA 3.6) at UPN "Veteran" Yogyakarta (2021 - 2026) with thesis on YOLOv8m + ViT Weighted Score Fusion + StyleGAN3-ADA achieving +27.4% mAP@0.5 YOLOv8m, +55.0% mAP@0.5-0.95, +8.49% ViT accuracy, +8.19% ViT F1, and +39.9% mAP@0.5 Fusion.',
        'Engineered SAFIRE (repo: YIA-TI/SkyAPAR, live: https://safire.yia.co.id) during the Kemenaker Internship (Software Developer Intern) at InJourney Airports – Yogyakarta International Airport (YIA) (August 2026 – Present (Ends February 2027)): ARFF inspection & monitoring platform using React, Node.js REST APIs, MySQL, geolocation, Nginx, and PM2.',
        'Built and shipped YIA Care (repo: YIA-TI/SkyCare, live: https://care.yia.co.id) within the Kemenaker Internship at InJourney Airports – Yogyakarta International Airport (YIA) (August 2026 – Present (Ends February 2027)): passenger complaint portal powered by React, Vite, and the MySQL yia_complaints schema.',
        'Developed Nawasena AVSEC Ecosystem (repo: YIA-TI/SkyGuard, live: https://nawasena.yia.co.id, Status: On Develop) as Software Developer Intern (Kemenaker Internship — Backend & DevOps, AVSEC) at InJourney Airports – Yogyakarta International Airport (YIA) (August 2026 – Present (Ends February 2027)): Next.js 16 + React 19 / TypeScript backend with PostgreSQL (avsec_db), Drizzle ORM, Better Auth, multi-stage Docker, GitHub Actions CI/CD, and Internal Root CA TLS.',
      ],
    },
  ],

  clusters: [
    {
      id: 'ai-ml',
      label: 'AI / ML Engineer',
      color: '#22D3EE',
      skillCount: 7,
      skills: [
        'Computer Vision',
        'Machine Learning',
        'YOLOv8m',
        'Vision Transformer (ViT)',
        'Weighted Score Fusion',
        'StyleGAN3-ADA',
        'Python',
      ],
      evidenceIds: [
        'pothole-yolo-vit-stylegan3',
        'telabatik-bangkit-gcp',
        'upn-informatics-degree',
      ],
    },
    {
      id: 'software-dev',
      label: 'Software Developer',
      color: '#F59E0B',
      skillCount: 8,
      skills: [
        'TypeScript',
        'RESTful API Architecture',
        'Full-Stack Web Engineering',
        'PostgreSQL',
        'MySQL',
        'Docker',
        'GitHub Actions',
        'Nginx & PM2',
      ],
      evidenceIds: [
        'nawasena-avsec-ecosystem',
        'safire-arff-yia',
        'yia-care-complaints',
        'duwet-iot-ph-monitoring',
        'exp-gateball-upn',
      ],
    },
    {
      id: 'react',
      label: 'React Ecosystem',
      color: '#38BDF8',
      skillCount: 7,
      skills: [
        'React',
        'React 19',
        'Next.js 16',
        'Vite SPA',
        'Tailwind CSS',
        'Operational Dashboards',
        'Three.js / R3F',
      ],
      evidenceIds: [
        'safire-arff-yia',
        'yia-care-complaints',
        'nawasena-avsec-ecosystem',
      ],
    },
    {
      id: 'nodejs',
      label: 'Node.js & Backend',
      color: '#10B981',
      skillCount: 6,
      skills: [
        'Node.js',
        'Express.js',
        'Drizzle ORM',
        'Better Auth & TLS',
        'PostgreSQL / MySQL',
        'CI/CD & Linux Services',
      ],
      evidenceIds: [
        'nawasena-avsec-ecosystem',
        'safire-arff-yia',
        'duwet-iot-ph-monitoring',
        'telabatik-bangkit-gcp',
      ],
    },
  ],

  methodologyNote:
    'Evidence Index (0-100 scale): Competency axis scores reflect documented engineering depth across verified systems built during the Kemenaker Internship at InJourney Airports – Yogyakarta International Airport (YIA) (August 2026 – Present (Ends February 2027): YIA-TI/SkyAPAR SAFIRE, YIA-TI/SkyCare YIA Care, and YIA-TI/SkyGuard Nawasena [On Develop]), validated S.Kom thesis gains (YOLOv8m + ViT Weighted Score Fusion + StyleGAN3-ADA), Bangkit Academy capstones (TELABATIK & EMPAQ), and operational/organizational execution (KSL, RUVY, KKN Duwet Village 2, and National Gateball Championship DIY Data Operations).',

  evidenceCatalog: {
    'safire-arff-yia': {
      id: 'safire-arff-yia',
      experienceId: 'exp-injourney-yia',
      organization: 'InJourney Airports – Yogyakarta International Airport (YIA)',
      repoLabel: 'YIA-TI/SkyAPAR',
      liveUrl: 'https://safire.yia.co.id',
      title: 'SAFIRE — ARFF Inspection & Monitoring System (YIA-TI/SkyAPAR)',
      period: 'August 2026 – Present (Ends February 2027)',
      role: 'Software Developer Intern (Kemenaker Internship)',
      status: 'Live Production',
      artifacts: [
        'Official repository YIA-TI/SkyAPAR with live production deployment at https://safire.yia.co.id',
        'React operational admin and staff dashboards, Node.js & Express.js RESTful APIs, MySQL schema, and geolocation features',
        'Internal Linux server maintenance with Nginx, PM2, and automated Git/GitHub update workflows',
      ],
    },
    'yia-care-complaints': {
      id: 'yia-care-complaints',
      experienceId: 'exp-injourney-yia',
      organization: 'InJourney Airports – Yogyakarta International Airport (YIA)',
      repoLabel: 'YIA-TI/SkyCare',
      liveUrl: 'https://care.yia.co.id',
      title: 'YIA Care — Passenger Complaint Management Portal (YIA-TI/SkyCare)',
      period: 'August 2026 – Present (Ends February 2027)',
      role: 'Software Developer Intern (Kemenaker Internship)',
      status: 'Live Production',
      artifacts: [
        'Official repository YIA-TI/SkyCare with live public passenger portal at https://care.yia.co.id',
        'React + Vite frontend SPA integrated via REST API with the MySQL yia_complaints schema',
      ],
    },
    'nawasena-avsec-ecosystem': {
      id: 'nawasena-avsec-ecosystem',
      experienceId: 'exp-injourney-yia',
      organization: 'InJourney Airports – Yogyakarta International Airport (YIA)',
      repoLabel: 'YIA-TI/SkyGuard',
      liveUrl: 'https://nawasena.yia.co.id',
      title: 'Nawasena — Integrated Airport Security (AVSEC) Ecosystem (YIA-TI/SkyGuard)',
      period: 'August 2026 – Present (Ends February 2027)',
      role: 'Software Developer Intern (Kemenaker Internship — Backend & DevOps, AVSEC)',
      status: 'On Develop',
      artifacts: [
        'Official repository YIA-TI/SkyGuard targeted for deployment at https://nawasena.yia.co.id (Status: On Develop)',
        'Unified Next.js 16 + React 19 / TypeScript architecture backed by PostgreSQL (avsec_db) and Drizzle ORM',
        'Better Auth (scrypt + timingSafeEqual) security across logbook, walking-patrol, perimeter, batch approval, and digital signature workflows',
        'Multi-stage Docker builds (node:22-alpine & node:24-alpine), GitHub Actions CI/CD to GHCR, PostgreSQL dump backups, and Internal Root CA TLS',
      ],
    },
    'pothole-yolo-vit-stylegan3': {
      id: 'pothole-yolo-vit-stylegan3',
      title:
        'S.Kom Thesis — Pothole Detection Using YOLOv8m with Vision Transformer (ViT) Weighted Score Fusion and Synthetic Data Generated by StyleGAN3-ADA',
      period: '2021 - 2026',
      role: 'Bachelor\'s Degree in Informatics (GPA 3.6 | S.Kom)',
      status: 'Completed',
      artifacts: [
        'YOLOv8m detector enhanced with StyleGAN3-ADA synthetic data (+27.4% mAP@0.5 and +55.0% mAP@0.5-0.95)',
        'Vision Transformer (ViT) patch verification (+8.49% ViT accuracy and +8.19% ViT F1)',
        'Weighted Score Fusion combining YOLOv8m and ViT verification (+39.9% mAP@0.5 Fusion)',
      ],
    },
    'telabatik-bangkit-gcp': {
      id: 'telabatik-bangkit-gcp',
      title: 'Bangkit Academy 2024 Batch 2 — TELABATIK Cloud Computing Capstone',
      period: 'September 2024 - January 2025',
      role: 'Cloud Computing Cohort | Dicoding Indonesia',
      status: 'Completed',
      artifacts: [
        'Cloud-native backend architecture on Google Cloud Platform (GCP)',
        'RESTful APIs connecting frontend, backend, and machine learning inference services with CI/CD pipelines',
      ],
    },
    'duwet-iot-ph-monitoring': {
      id: 'duwet-iot-ph-monitoring',
      title: 'Community Service Program Duwet Village 2 — Web & IoT Water pH Monitoring',
      period: 'December 2024 - January 2025',
      role: 'IoT & Web Developer (Multidisciplinary Team Lead)',
      status: 'Completed',
      artifacts: [
        'UI/UX design, backend development, and production deployment of the village website',
        'IoT water pH monitoring system for catfish farming groups integrated with real-time Telegram notifications',
      ],
    },
    'empaq-bangkit-android': {
      id: 'empaq-bangkit-android',
      title: 'Bangkit Academy 2023 Batch 2 — EMPAQ Android Application',
      period: 'August 2023 - January 2024',
      role: 'Mobile Development | Dicoding Indonesia',
      status: 'Completed',
      artifacts: [
        'Android application built with Kotlin and Android Studio',
        'Figma UI/UX prototypes and RESTful API integration for real-time data interactions',
      ],
    },
    'ksl-linux-community': {
      id: 'ksl-linux-community',
      title: 'Linux Study Group (KSL) — UPN "Veteran" Yogyakarta',
      period: 'June 2023 - May 2024',
      role: 'Public Relations Officer',
      status: 'Completed',
      artifacts: [
        'Member recruitment, onboarding, and coordination of regular technical Linux training programs',
      ],
    },
    'ruvy-wheel-robot': {
      id: 'ruvy-wheel-robot',
      title: 'Robotics Study Group (RUVY) — Wheel Robot Division',
      period: 'July 2023 - May 2024',
      role: 'Wheel Robot Division Member',
      status: 'Completed',
      artifacts: [
        'Microcontroller-based wheeled robot design, sensor & control module integration, testing, and troubleshooting',
      ],
    },
    'exp-gateball-upn': {
      id: 'exp-gateball-upn',
      title: 'National Gateball Championship – Special Region of Yogyakarta',
      period: 'November 2022',
      role: 'Asisten Dosen (Data Operations / Tournament Data Validation) | UPN "Veteran" Yogyakarta',
      status: 'Completed',
      artifacts: [
        'Coordinated data entry personnel for efficient tournament reporting',
        'Validated competition data and verified match results prior to final submission for data integrity',
      ],
    },
    'edu-sman1-pengasih': {
      id: 'edu-sman1-pengasih',
      title: 'SMA Negeri 1 Pengasih — Mathematics and Natural Sciences',
      period: '2018 - 2021',
      role: 'Senior High School Diploma (Average Score: 80.33)',
      status: 'Completed',
      artifacts: [
        'Completed Mathematics and Natural Sciences track in Kulon Progo, D.I Yogyakarta with an average score of 80.33',
      ],
    },
    'upn-informatics-degree': {
      id: 'upn-informatics-degree',
      title: 'Universitas Pembangunan Nasional "Veteran" Yogyakarta — B.Sc. Informatics',
      period: '2021 - 2026',
      role: 'Bachelor\'s Degree in Informatics (GPA 3.6 | S.Kom)',
      status: 'Completed',
      artifacts: [
        'Graduated with S.Kom in Informatics (GPA 3.6) specializing in Computer Vision, Machine Learning, Full-Stack Web Engineering, Node.js, React, and Relational Databases',
      ],
    },
  },
};

export default skillsMatrixData;
