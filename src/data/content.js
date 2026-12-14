// All site text. Empty fields and removed items are hidden. See README.md.

export const profile = {
  name: 'Loigen Lariosa',
  fullName: 'Loigen Arnado Lariosa',
  role: 'Software Engineer / Application Developer',
  roles: [
    'Android & Android TV Developer',
    'Cross-Platform Mobile Developer',
    'Full-Stack Web & Desktop Developer',
    'IT Hardware Diagnostics Specialist',
  ],
  tagline: 'Building reliable, cross-platform apps across Android TV, mobile, web, and desktop, from clean frontends to scalable backend systems.',
  location: 'Cebu, Philippines · Open to remote',
  email: 'lariosaloigen5@gmail.com',
  phone: '+63 970 3310 975',
  replyTime: 'Within 24 hours',
  availability: 'Open to remote full-time roles and freelance projects',
  resumeUrl: '',      // e.g. '/resume.pdf' (put the file in /public)
  socials: [
    // { label: 'GitHub', url: 'https://github.com/your-handle' },
    // { label: 'LinkedIn', url: 'https://linkedin.com/in/your-handle' },
    { label: 'Email', url: 'mailto:lariosaloigen5@gmail.com' },
  ],
};

export const about = {
  paragraphs: [
    'I’m a Software Engineer and Application Developer based in Cebu, Philippines, with hands-on experience building and maintaining enterprise and consumer applications across mobile (Android, Android TV, Flutter, React Native), web, and desktop platforms.',
    'Whether I’m crafting Android TV apps in Kotlin and Jetpack Compose, contributing to large-scale POS systems, or troubleshooting PC hardware on-site, I focus on clean code, dependable performance, and practical problem-solving as part of a collaborative team.',
  ],
  facts: [
    { label: 'Years building', value: 2, suffix: '+' },
    { label: 'Apps shipped', value: 4, suffix: '+' },
    { label: 'Clients', value: 4, suffix: '+' },
    { label: 'Black coffees / day', value: 2, suffix: '+' },
  ],
};

export const coreSkills = [
  { name: 'Kotlin & Jetpack Compose (Android / TV)', level: 90 },
  { name: 'React Native & Flutter', level: 85 },
  { name: 'Databases (SQL & NoSQL) & REST / SOAP APIs', level: 85 },
  { name: 'Java Spring Boot & Node.js', level: 80 },
  { name: 'React & Electron (Web / Desktop)', level: 80 },
];

export const skills = [
  { group: 'Languages', items: ['Kotlin', 'Java', 'JavaScript', 'TypeScript', 'Dart'] },
  { group: 'Frontend', items: ['React', 'Jetpack Compose', 'Electron'] },
  { group: 'Mobile', items: ['Native Android', 'Android TV', 'Coroutines', 'StateFlow', 'Flutter', 'React Native'] },
  { group: 'Backend', items: ['Java Spring Boot', 'Node.js', 'REST APIs', 'SOAP APIs'] },
  { group: 'Databases', items: ['MongoDB', 'MySQL', 'SQLite', 'Microsoft SQL Server (SSMS)', 'Firebase'] },
  { group: 'Cloud & DevOps', items: ['Microsoft Azure', 'Git', 'Docker', 'Linux', 'Railway', 'Snowflake'] },
  { group: 'AI tools', items: ['Claude Code', 'GitHub Copilot Pro', 'Google AI Studio'] },
  { group: 'Practices', items: ['Cross-platform development', 'API integration', 'Team collaboration', 'Hardware diagnostics'] },
];

export const experience = [
  {
    role: 'Android Developer (Remote Independent Contractor)',
    company: 'GuestBox',
    period: '2026 — Present',
    current: true,
    points: [
      'Develop Android TV and smart TV applications using Kotlin and Jetpack Compose.',
      'Deliver remote development work on a graveyard shift schedule.',
      'Build clean, responsive TV-first UIs optimized for smart TV hardware and navigation.',
    ],
  },
  {
    role: 'Software Developer / Technical Specialist I',
    company: 'Alliance Software Inc.',
    period: 'Present',
    current: true,
    points: [
      'Built and maintained enterprise applications across web, desktop, and mobile platforms as part of a collaborative engineering team.',
      'Shared team duties on CloudPOS, a large-scale POS system spanning a web app, desktop app, six backend services, and a MySQL database.',
      'Worked on UNAHCO – STK Mobile (Android-only, supervised by Unilab) using Flutter and SOAP APIs, and contributed to the native Kotlin Cebu Pacific mobile app.',
    ],
  },
  {
    role: 'Intern (Mobile, Full Stack & Partner Relations)',
    company: 'M Lhuillier Technology Group',
    period: 'Internship',
    points: [
      'Rotated across Partner Relations Officer, Full Stack Developer, and Mobile Developer roles.',
      'Co-developed the frontend of the revamped MCash mobile application using React Native in collaboration with Symph.',
      'Gained hands-on exposure to full-stack workflows, team collaboration, and production mobile UI development.',
    ],
  },
  {
    role: 'Freelance IT Hardware Diagnostics & Maintenance',
    company: 'Independent',
    period: 'Ongoing',
    current: true,
    points: [
      'Provide on-site hardware troubleshooting, bench testing, component replacement, and system setup for commercial clients in Cebu, including Polaris Construction.',
      'Diagnose motherboard, PSU, thermal, and multi-monitor setup issues for reliable daily operations.',
      'Plan and scale maintenance services by coordinating with additional technicians.',
    ],
  },
];

// Optional: year, metric, live, code.
export const projects = [
  {
    title: 'GuestBox Android TV App',
    type: 'Android TV / Smart TV',
    year: '2026',
    status: 'Live',
    desc: 'Remote development of Android TV and smart TV applications designed for hospitality and guest entertainment experiences.',
    stack: ['Kotlin', 'Jetpack Compose', 'Coroutines', 'StateFlow', 'Android TV'],
  },
  {
    title: 'CloudPOS',
    type: 'Enterprise POS',
    year: '2025–2026',
    status: 'Live',
    desc: 'Part of the team maintaining a large-scale POS system across a web app, desktop app, six backend services, and a relational database.',
    stack: ['Java Spring Boot', 'React', 'Node.js', 'Electron', 'MySQL'],
  },
  {
    title: 'UNAHCO – STK Mobile',
    type: 'Android app',
    year: '2025–2026',
    status: 'Live',
    desc: 'An Android-only enterprise mobile application for field operations, supervised by Unilab.',
    stack: ['Flutter', 'SOAP APIs', 'Android'],
  },
  {
    title: 'MCash Revamp (Frontend)',
    type: 'Fintech mobile app',
    status: 'Live',
    desc: 'Co-developed the frontend of the revamped MCash app with Symph during my internship at M Lhuillier Technology Group.',
    stack: ['React Native'],
  },
];

// icon: tv, mobile, web, api, scale, hardware
export const services = [
  { icon: 'tv', title: 'Android & Android TV', desc: 'Native Kotlin and Jetpack Compose apps for phones, tablets, and smart TVs.' },
  { icon: 'mobile', title: 'Cross-platform mobile', desc: 'Responsive mobile applications using Flutter and React Native.' },
  { icon: 'web', title: 'Web & desktop apps', desc: 'Full-stack solutions with React, Node.js, Electron, and Java Spring Boot backed by MySQL.' },
  { icon: 'hardware', title: 'IT hardware & setup', desc: 'On-site troubleshooting, bench testing, component replacement, and multi-monitor workstations.' },
];

export const process = ['Discover', 'Design', 'Build', 'Test', 'Launch', 'Support'];

export const education = [
  {
    title: 'Certificate of Computer Technology (CCT)',
    place: 'University of San Carlos – Technological Center · 1.7 grade equivalent',
    period: '2.5-year program',
  },
];

export const certifications = [
  // { title: 'Certification name', place: 'Issuer', period: '2026' },
];

export const learning = '';

export const hobbies = {
  title: 'Off the clock',
  intro: 'When I’m not shipping apps, you’ll probably find me doing one of these.',
  items: [
    { icon: '🏃', name: 'Calisthenics & running', desc: 'Push-ups on breaks, 7 km jogs, and the occasional long-distance run.' },
    { icon: '🚵', name: 'Trekking & MTB', desc: 'Overnight Cebu trails like Budlaan–Sirao Peak, and downhill mountain biking.' },
    { icon: '🎮', name: 'Gaming', desc: 'Dota 2, Mobile Legends, CrossFire, chess, and other strategy and logic games.' },
    { icon: '📖', name: 'Manhwa & manhua', desc: 'Binge-reading long-running fantasy, regression, and system series.' },
    { icon: '🖥️', name: 'PC hardware tinkering', desc: 'Building, testing, and troubleshooting rigs and multi-monitor setups.' },
  ],
  footnote: 'Fueled by unsweetened black coffee and Stoic philosophy.',
};

export const setup = {
  title: 'My setup',
  intro: 'Where the work happens, at the desk or on the go.',
  items: [
    { icon: '🖥️', name: 'High-performance PC', desc: 'My main workstation, with a multi-monitor setup for building, testing, and debugging.' },
    { icon: '💻', name: 'MacBook Air', desc: 'My portable setup for working remotely and on the go.' },
  ],
  footnote: '',
};
