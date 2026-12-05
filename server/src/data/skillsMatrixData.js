/**
 * Competency Matrix, Chronological Impact Timeline & 3D Skill Cluster Data
 * Grounded exclusively in Ahmad Hanif Habib Annafi's verified CV milestones
 * (UPN "Veteran" Yogyakarta, B.Sc. Informatics 2021 - 2026, GPA 3.6, S.Kom)
 * and production engineering projects (SAFIRE, YIA Care, Nawasena AVSEC).
 *
 * All scores represent an auditable evidence depth index (0-100 scale)
 * rather than synthetic performance metrics or unverified test benchmarks.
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
        'gateball-diy-data-ops',
      ],
      summary:
        'Full-stack delivery across Nawasena AVSEC, SAFIRE (safire.yia.co.id/login), YIA Care (care.yia.co.id), Duwet Village web, and Gateball data verification.',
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
        'Node.js (22-24), Express REST APIs, Better Auth, Docker, Nginx/PM2, GitHub Actions CI/CD, and Internal Root CA TLS across Nawasena, SAFIRE, Duwet, and TELABATIK.',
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
        'Operational React dashboards and web apps across SAFIRE (safire.yia.co.id/login), YIA Care (React + Vite at care.yia.co.id), and Nawasena (Next.js 16 + React 19).',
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
        'gateball-diy-data-ops',
      ],
      summary:
        'PostgreSQL (avsec_db + Drizzle ORM) in Nawasena, MySQL schemas in SAFIRE and YIA Care (yia_complaints), plus tournament data validation at Gateball DIY.',
    },
    {
      id: 'ai-ml',
      label: 'AI / ML Engineer',
      color: '#22D3EE',
      score: 84,
      maxScore: 100,
      evidenceIds: [
        'pothole-yolo-vit-stylegan3',
        'telabatik-bangkit-gcp',
        'upn-informatics-degree',
      ],
      summary:
        'Applied AI/CV anchored by the S.Kom thesis combining StyleGAN3-ADA synthetic data, YOLO localization, and ViT verification, plus TELABATIK ML API integration.',
    },
  ],

  timelineSeries: [
    {
      year: '2021',
      label: 'Informatics Entry & Foundations',
      itemsCount: 2,
      domains: ['software-dev', 'data-db'],
      highlights: [
        'Completed Senior High School in Mathematics and Natural Sciences at SMA Negeri 1 Pengasih (2018 - 2021, Average Score: 80.33).',
        'Started Bachelor\'s Degree in Informatics at Universitas Pembangunan Nasional "Veteran" Yogyakarta (2021 - 2026), building core foundations in programming and database concepts.',
      ],
    },
    {
      year: '2022',
      label: 'Data Integrity Ops & Core Web',
      itemsCount: 2,
      domains: ['data-db', 'software-dev'],
      highlights: [
        'Asisten Dosen at National Gateball Championship - Special Region of Yogyakarta (November 2022): coordinated data entry personnel, validated competition data, and verified match results for data integrity.',
        'Continued Informatics undergraduate studies at UPN "Veteran" Yogyakarta across web technologies (HTML, CSS, JS, PHP, Laravel, MySQL) and software engineering fundamentals.',
      ],
    },
    {
      year: '2023',
      label: 'Linux, Robotics & Mobile Foundations',
      itemsCount: 3,
      domains: ['software-dev', 'nodejs'],
      highlights: [
        'Public Relations Officer at Linux Study Group (KSL) (June 2023 - May 2024): coordinated recruitment, onboarding, regular technical trainings, and speaker-participant communication.',
        'Wheel Robot Division Member at Robotics Study Group (RUVY) (July 2023 - May 2024): collaborated on wheeled robots using microcontroller-based systems, sensors, and control modules.',
        'Bangkit Academy 2023 Batch 2 - Independent Study Program (August 2023 - January 2024, Mobile Development): designed Figma UI/UX prototypes and developed the EMPAQ Android app using Kotlin, Android Studio, and RESTful APIs.',
      ],
    },
    {
      year: '2024',
      label: 'Cloud Architecture & Community Web/IoT',
      itemsCount: 3,
      domains: ['nodejs', 'software-dev', 'data-db'],
      highlights: [
        'Completed KSL Public Relations Officer and RUVY Wheel Robot Division terms (May 2024), supporting Linux community events and robot reliability optimization.',
        'Bangkit Academy 2024 Batch 2 - Independent Study Program (September 2024 - January 2025, Cloud Computing Cohort): designed cloud-native GCP backend architecture, RESTful APIs, and CI/CD pipelines for TELABATIK.',
        'Community Service Program (KKN) Duwet Village 2 (December 2024 - January 2025, IoT & Web Developer): led multidisciplinary team, deployed village website to production, and built IoT water pH monitoring with Telegram notifications.',
      ],
    },
    {
      year: '2025',
      label: 'Capstone Delivery & AI/CV Thesis Research',
      itemsCount: 2,
      domains: ['ai-ml', 'nodejs', 'software-dev'],
      highlights: [
        'Delivered production-ready TELABATIK cloud capstone (Bangkit 2024) and concluded Duwet Village 2 production web & IoT pH monitoring rollout (January 2025).',
        'Pursued Informatics undergraduate thesis research at UPN "Veteran" Yogyakarta on "Pothole Detection Using YOLO with Vision Transformer (ViT) Verification Using Synthetic Data Generated by StyleGAN3-ADA".',
      ],
    },
    {
      year: '2026+',
      label: 'S.Kom, SAFIRE, YIA Care & Nawasena',
      itemsCount: 4,
      domains: ['software-dev', 'react', 'nodejs', 'data-db', 'ai-ml'],
      highlights: [
        'Completed Bachelor\'s Degree in Informatics (S.Kom, GPA 3.6) at UPN "Veteran" Yogyakarta (2021 - 2026) with thesis "Pothole Detection Using YOLO with Vision Transformer (ViT) Verification Using Synthetic Data Generated by StyleGAN3-ADA".',
        'Engineered SAFIRE (safire.yia.co.id/login) during Software Developer Internship at InJourney Airports - Kacab YIA (August 2026 - Present): ARFF inspection & monitoring platform using React, Node.js REST APIs, MySQL, geolocation, Nginx, and PM2.',
        'Built and shipped YIA Care (care.yia.co.id) during the YIA internship: complaint reporting web system using React, Vite, and the MySQL yia_complaints schema.',
        'Backend Engineer & DevOps for Nawasena AVSEC Ecosystem: architected PostgreSQL (avsec_db) with Drizzle ORM, Better Auth, Node 22-24 runtime, Next.js 16 + React 19 integration, Docker, GitHub Actions CI/CD, and Internal Root CA TLS.',
      ],
    },
  ],

  clusters: [
    {
      id: 'ai-ml',
      label: 'AI / ML Engineer',
      color: '#22D3EE',
      skillCount: 6,
      skills: [
        'Computer Vision',
        'Machine Learning',
        'YOLO',
        'Vision Transformer (ViT)',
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
      skillCount: 5,
      skills: [
        'RESTful API Architecture',
        'Full-Stack Web',
        'MySQL / PostgreSQL',
        'Docker / Nginx / PM2',
        'Git / GitHub',
      ],
      evidenceIds: [
        'nawasena-avsec-ecosystem',
        'safire-arff-yia',
        'yia-care-complaints',
        'duwet-iot-ph-monitoring',
      ],
    },
    {
      id: 'react',
      label: 'React Ecosystem',
      color: '#38BDF8',
      skillCount: 5,
      skills: [
        'React',
        'Vite SPA',
        'Next.js 16',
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
      skillCount: 5,
      skills: [
        'Node.js',
        'Express.js',
        'Better Auth & Security',
        'Drizzle ORM / SQL',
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
    'Evidence Index (0-100 scale, non-synthetic): Each axis weights verified CV and project evidence across live production systems (SAFIRE, YIA Care, Nawasena, Duwet), thesis/capstone depth (YOLO+ViT+StyleGAN3-ADA, Bangkit TELABATIK & EMPAQ), backend/DB/DevOps architecture, and organizational operations (KSL, RUVY, Gateball DIY).',

  evidenceCatalog: {
    'safire-arff-yia': {
      id: 'safire-arff-yia',
      title: 'SAFIRE — ARFF Inspection & Monitoring System (safire.yia.co.id/login)',
      period: 'August 2026 - Present',
      role: 'Software Developer Intern (InJourney Airports – Kacab YIA)',
      artifacts: [
        'Live production deployment accessible at safire.yia.co.id/login',
        'React admin and staff dashboards, Node.js RESTful APIs, MySQL database schema & geolocation',
        'Internal Linux server operations with Nginx, PM2, and automated Git/GitHub update scripts',
      ],
    },
    'yia-care-complaints': {
      id: 'yia-care-complaints',
      title: 'YIA Care — Airport Complaint Management System (care.yia.co.id)',
      period: 'August 2026 - Present',
      role: 'Software Developer Intern (InJourney Airports – Kacab YIA)',
      artifacts: [
        'Live production portal accessible at care.yia.co.id',
        'React + Vite frontend SPA integrated with MySQL yia_complaints relational schema',
      ],
    },
    'nawasena-avsec-ecosystem': {
      id: 'nawasena-avsec-ecosystem',
      title: 'Nawasena AVSEC Ecosystem — Backend & DevOps Architecture',
      period: '2026',
      role: 'Backend Engineer & DevOps',
      artifacts: [
        'PostgreSQL (avsec_db) schema design and type-safe data layer using Drizzle ORM',
        'Authentication & session security via Better Auth on Node.js 22-24 runtime paired with Next.js 16 + React 19',
        'Containerized Docker deployment, GitHub Actions CI/CD pipelines, and Internal Root CA TLS setup',
      ],
    },
    'pothole-yolo-vit-stylegan3': {
      id: 'pothole-yolo-vit-stylegan3',
      title:
        'S.Kom Thesis — Pothole Detection Using YOLO with Vision Transformer (ViT) Verification Using Synthetic Data Generated by StyleGAN3-ADA',
      period: '2021 - 2026',
      role: 'Bachelor\'s Degree in Informatics (GPA 3.6 | S.Kom)',
      artifacts: [
        'Synthetic data generation using StyleGAN3-ADA',
        'YOLO candidate detection paired with Vision Transformer (ViT) verification',
      ],
    },
    'telabatik-bangkit-gcp': {
      id: 'telabatik-bangkit-gcp',
      title: 'Bangkit Academy 2024 Batch 2 — TELABATIK Cloud Computing Capstone',
      period: 'September 2024 - January 2025',
      role: 'Cloud Computing Cohort (Dicoding Indonesia)',
      artifacts: [
        'Cloud-native backend architecture on Google Cloud Platform (GCP)',
        'RESTful APIs connecting frontend, backend, and machine learning services with CI/CD pipelines',
      ],
    },
    'duwet-iot-ph-monitoring': {
      id: 'duwet-iot-ph-monitoring',
      title: 'Community Service Program Duwet Village 2 — Web & IoT Water pH Monitoring',
      period: 'December 2024 - January 2025',
      role: 'IoT & Web Developer (Multidisciplinary Team Lead)',
      artifacts: [
        'UI/UX design, backend development, and production deployment of village website',
        'Water pH monitoring system for catfish farming groups integrated with Telegram notifications',
      ],
    },
    'empaq-bangkit-android': {
      id: 'empaq-bangkit-android',
      title: 'Bangkit Academy 2023 Batch 2 — EMPAQ Android Application',
      period: 'August 2023 - January 2024',
      role: 'Mobile Development (Dicoding Indonesia)',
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
      artifacts: [
        'Member recruitment, onboarding, and coordination of regular technical Linux training programs',
      ],
    },
    'ruvy-wheel-robot': {
      id: 'ruvy-wheel-robot',
      title: 'Robotics Study Group (RUVY) — Wheel Robot Division',
      period: 'July 2023 - May 2024',
      role: 'Wheel Robot Division Member',
      artifacts: [
        'Microcontroller-based wheeled robot design, sensor & control module integration, testing & troubleshooting',
      ],
    },
    'gateball-diy-data-ops': {
      id: 'gateball-diy-data-ops',
      title: 'National Gateball Championship — Special Region of Yogyakarta',
      period: 'November 2022',
      role: 'Asisten Dosen | UPN Veteran Yogyakarta',
      artifacts: [
        'Coordinated data entry personnel, validated competition data, and verified match results for data integrity',
      ],
    },
    'upn-informatics-degree': {
      id: 'upn-informatics-degree',
      title: 'UPN "Veteran" Yogyakarta — B.Sc. Informatics & Core Engineering Stack',
      period: '2021 - 2026',
      role: 'Bachelor\'s Degree in Informatics (GPA 3.6 | S.Kom)',
      artifacts: [
        'Core technical stack: Computer Vision, Machine Learning, GCP, HTML, CSS, JS, PHP, Java, Python, C++, Laravel, Node.js, MySQL, IoT, and Flutter',
      ],
    },
  },
};

export default skillsMatrixData;
