// ─────────────────────────────────────────────────────────────
//  ALL of Tanisha's details live in this one file.
//  Swap the placeholder text below with the real resume and the
//  whole site (apps, AI assistant, recruiter view) updates.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Tanisha Somani',
  firstName: 'Tanisha',
  pronouns: 'she/her',
  role: 'Creative Technologist & Designer', // PLACEHOLDER
  tagline: 'I design and build delightful digital experiences.', // PLACEHOLDER
  location: 'India', // PLACEHOLDER (also used for weather fallback)
  coords: { lat: 19.076, lon: 72.8777 }, // PLACEHOLDER: weather fallback location (Mumbai)
  email: 'tanisha@example.com', // PLACEHOLDER
  phone: '', // optional
  avatar: '/tanisha.webp', // Tanisha's photo (public/tanisha.webp)
  avatarSm: '/tanisha-sm.webp', // small face crop for tiny circles
  resumePdf: '', // put resume PDF in /public (e.g. '/Tanisha_Somani_Resume.pdf')
  openTo: 'Internships, full-time roles and freelance projects', // PLACEHOLDER

  about: [
    "Hi, I'm Tanisha! This is my little corner of the internet, built to feel like a computer you can explore.", // PLACEHOLDER
    'I love turning ideas into clean, thoughtful products, and I care a lot about the details that make people smile.', // PLACEHOLDER
    'Click around: every app on this desktop tells you something about me.',
  ],

  socials: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/' }, // PLACEHOLDER
    { label: 'GitHub', url: 'https://github.com/' }, // PLACEHOLDER
    { label: 'Instagram', url: 'https://www.instagram.com/' }, // PLACEHOLDER
  ],

  skills: {
    // PLACEHOLDER
    Design: ['Figma', 'UI/UX', 'Prototyping', 'Branding'],
    Development: ['JavaScript', 'React', 'HTML & CSS', 'Python'],
    Tools: ['Git', 'Notion', 'Canva', 'Photoshop'],
    Soft: ['Communication', 'Leadership', 'Problem solving', 'Teamwork'],
  },

  education: [
    // PLACEHOLDER
    {
      title: 'Bachelor of Technology',
      org: 'Your University',
      period: '2021 – 2025',
      detail: 'CGPA: 9.0 / 10. Clubs, honours and coursework go here.',
    },
    {
      title: 'Higher Secondary (Class XII)',
      org: 'Your School',
      period: '2019 – 2021',
      detail: 'Science stream. Percentage and highlights go here.',
    },
  ],

  experience: [
    // PLACEHOLDER
    {
      title: 'Design Intern',
      org: 'Company Name',
      period: 'Jun 2024 – Aug 2024',
      detail: 'Describe what you built, the impact, and the tools you used.',
    },
    {
      title: 'Frontend Developer (Freelance)',
      org: 'Self-employed',
      period: '2023 – Present',
      detail: 'Websites and landing pages for small businesses and friends.',
    },
  ],

  projects: [
    // PLACEHOLDER: each project shows in Finder, the Store and the AI assistant
    {
      id: 'project-one',
      name: 'Project One',
      category: 'Web App',
      year: '2024',
      summary: 'A short one-line description of what this project does.',
      description: 'A longer description: the problem, your approach, and the result.',
      tech: ['React', 'Firebase'],
      url: 'https://example.com',
      repo: 'https://github.com/',
      color: ['#7f7fd5', '#86a8e7'],
      size: '24 MB',
      rating: 4.9,
    },
    {
      id: 'project-two',
      name: 'Project Two',
      category: 'Design',
      year: '2024',
      summary: 'A UI case study with research, wireframes and a polished prototype.',
      description: 'Explain the users you designed for and what you learned.',
      tech: ['Figma', 'User Research'],
      url: 'https://example.com',
      repo: '',
      color: ['#f7797d', '#fbd786'],
      size: '12 MB',
      rating: 4.8,
    },
    {
      id: 'project-three',
      name: 'Project Three',
      category: 'Machine Learning',
      year: '2023',
      summary: 'A model that predicts something useful from real data.',
      description: 'Dataset, approach, accuracy and what you would improve next.',
      tech: ['Python', 'scikit-learn'],
      url: '',
      repo: 'https://github.com/',
      color: ['#11998e', '#38ef7d'],
      size: '48 MB',
      rating: 4.7,
    },
  ],

  certificates: [
    // PLACEHOLDER: put images in /public/certificates and set `image`
    { name: 'Google UX Design', issuer: 'Coursera', date: '2024', image: '', url: '', color: '#4285f4' },
    { name: 'Meta Front-End Developer', issuer: 'Coursera', date: '2023', image: '', url: '', color: '#0866ff' },
    { name: 'AWS Cloud Practitioner', issuer: 'Amazon', date: '2023', image: '', url: '', color: '#ff9900' },
    { name: 'Hackathon Winner', issuer: 'Some Hackathon', date: '2023', image: '', url: '', color: '#e83e8c' },
  ],

  achievements: [
    // PLACEHOLDER
    'Winner, College Hackathon 2023',
    'Led a design club of 40+ members',
  ],

  // Calendar app: when Tanisha is usually free to chat (local time)
  availability: {
    timezone: 'IST (UTC+5:30)',
    weekly: {
      // 0 = Sunday … 6 = Saturday
      1: ['10:00', '15:00', '18:00'],
      2: ['11:00', '17:00'],
      3: ['10:00', '14:00', '18:30'],
      4: ['16:00', '19:00'],
      5: ['10:00', '12:00'],
      6: ['11:00'],
    },
    bookingUrl: '', // optional Calendly / Cal.com link
  },

  photos: [
    // PLACEHOLDER: replace with your own photography in /public/photos
    { src: 'https://picsum.photos/seed/tanisha1/1600/1000', caption: 'Golden hour' },
    { src: 'https://picsum.photos/seed/tanisha2/1600/1000', caption: 'City lights' },
    { src: 'https://picsum.photos/seed/tanisha3/1600/1000', caption: 'Quiet mornings' },
    { src: 'https://picsum.photos/seed/tanisha4/1600/1000', caption: 'Wanderlust' },
    { src: 'https://picsum.photos/seed/tanisha5/1600/1000', caption: 'Little details' },
    { src: 'https://picsum.photos/seed/tanisha6/1600/1000', caption: 'Ocean breeze' },
    { src: 'https://picsum.photos/seed/tanisha7/1600/1000', caption: 'Mountains' },
    { src: 'https://picsum.photos/seed/tanisha8/1600/1000', caption: 'Street stories' },
  ],

  songs: [
    // Add MP3s to /public/music and set `src`. Songs without `src` play a built-in synth tune.
    { title: 'Sunset Drive', artist: 'TanishaOS Synth', src: '', mood: 0 },
    { title: 'Late Night Code', artist: 'TanishaOS Synth', src: '', mood: 1 },
    { title: 'Coffee & Pixels', artist: 'TanishaOS Synth', src: '', mood: 2 },
  ],

  failedProjects: [
    // Recycle Bin: funny "failed projects"
    { name: 'todo-app-v14.zip', note: 'My 14th todo app. I still have 37 things to do.' },
    { name: 'crypto-for-cats.fig', note: 'Cats did not want crypto. Cats wanted tuna.' },
    { name: 'perfect_sleep_schedule.xlsx', note: 'Lasted exactly one night.' },
    { name: 'ai_that_writes_my_resume.py', note: 'It wrote "hire me pls" 4,000 times.' },
    { name: 'final_FINAL_v3_real.psd', note: 'It was not final.' },
  ],
}

export default profile
