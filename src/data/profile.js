// ─────────────────────────────────────────────────────────────
//  ALL of Tanisha's details live in this one file.
//  Swap the placeholder text below with the real resume and the
//  whole site (apps, AI assistant, recruiter view) updates.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Tanisha Somani',
  firstName: 'Tanisha',
  pronouns: 'she/her',
  role: 'BBA Graduate', // Bachelor of Business Administration (field of specialisation to be confirmed)
  tagline: 'A BBA graduate who loves turning business ideas into clear plans and real results.', // PLACEHOLDER
  location: 'India', // PLACEHOLDER (also used for weather fallback)
  coords: { lat: 19.076, lon: 72.8777 }, // PLACEHOLDER: weather fallback location (Mumbai)
  email: 'tanisha@example.com', // PLACEHOLDER
  phone: '', // optional
  avatar: '/tanisha.webp', // Tanisha's photo (public/tanisha.webp)
  avatarSm: '/tanisha-sm.webp', // small face crop for tiny circles
  resumePdf: '', // put resume PDF in /public (e.g. '/Tanisha_Somani_Resume.pdf')
  openTo: 'Graduate trainee roles, internships and entry-level business roles', // PLACEHOLDER

  about: [
    "Hi, I'm Tanisha! I'm a BBA graduate, and this is my little corner of the internet, built to feel like a computer you can explore.", // PLACEHOLDER
    'I enjoy marketing, management and understanding how businesses really work, and I care about getting the details right and working well with people.', // PLACEHOLDER
    'Click around: every app on this desktop tells you something about me.',
  ],

  socials: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/' }, // PLACEHOLDER
    { label: 'GitHub', url: 'https://github.com/' }, // PLACEHOLDER
    { label: 'Instagram', url: 'https://www.instagram.com/' }, // PLACEHOLDER
  ],

  skills: {
    // PLACEHOLDER: replace with the real skills from the resume
    Business: ['Marketing', 'Management', 'Finance basics', 'Operations'],
    Analytics: ['MS Excel', 'Data analysis', 'Market research', 'Presentations'],
    Tools: ['MS Office', 'Canva', 'Notion', 'Google Workspace'],
    Soft: ['Communication', 'Leadership', 'Problem solving', 'Teamwork'],
  },

  education: [
    // PLACEHOLDER
    {
      title: 'Bachelor of Business Administration (BBA)',
      org: 'Your University',
      period: '2021 – 2024',
      detail: 'Specialisation, CGPA, clubs, honours and key subjects go here.',
    },
    {
      title: 'Higher Secondary (Class XII)',
      org: 'Your School',
      period: '2019 – 2021',
      detail: 'Stream, percentage and highlights go here.',
    },
  ],

  experience: [
    // PLACEHOLDER
    {
      title: 'Business Intern',
      org: 'Company Name',
      period: 'Jun 2024 – Aug 2024',
      detail: 'Describe what you worked on, the impact, and the skills you used.',
    },
    {
      title: 'Marketing & Events Volunteer',
      org: 'College Club',
      period: '2022 – 2024',
      detail: 'Organised events, handled outreach and coordinated the team.',
    },
  ],

  projects: [
    // PLACEHOLDER: each project shows in Finder, the Store and the AI assistant
    {
      id: 'project-one',
      name: 'Marketing Plan Case Study',
      category: 'Marketing',
      year: '2024',
      summary: 'A full marketing plan for a small brand: audience, positioning and campaign ideas.',
      description: 'The problem, the research behind it, your recommendations and the result.',
      tech: ['Market research', 'Branding', 'Canva'],
      url: '',
      repo: '',
      color: ['#7f7fd5', '#86a8e7'],
      size: '24 MB',
      rating: 4.9,
    },
    {
      id: 'project-two',
      name: 'Financial Analysis Report',
      category: 'Finance',
      year: '2024',
      summary: 'A look at a company’s numbers: ratios, trends and what they mean.',
      description: 'The company studied, the method, key findings and your recommendation.',
      tech: ['MS Excel', 'Ratio analysis'],
      url: '',
      repo: '',
      color: ['#f7797d', '#fbd786'],
      size: '12 MB',
      rating: 4.8,
    },
    {
      id: 'project-three',
      name: 'Startup Business Plan',
      category: 'Entrepreneurship',
      year: '2023',
      summary: 'A group project that took a business idea from pitch to launch plan.',
      description: 'The idea, the target market, the budget and what you would do next.',
      tech: ['Business planning', 'Presentation', 'Teamwork'],
      url: '',
      repo: '',
      color: ['#11998e', '#38ef7d'],
      size: '48 MB',
      rating: 4.7,
    },
  ],

  certificates: [
    // PLACEHOLDER: put images in /public/certificates and set `image`
    { name: 'Digital Marketing Fundamentals', issuer: 'Google', date: '2024', image: '', url: '', color: '#4285f4' },
    { name: 'Excel for Business', issuer: 'Coursera', date: '2023', image: '', url: '', color: '#0866ff' },
    { name: 'Business Communication', issuer: 'LinkedIn Learning', date: '2023', image: '', url: '', color: '#0a66c2' },
    { name: 'Best Presentation Award', issuer: 'College', date: '2023', image: '', url: '', color: '#e83e8c' },
  ],

  achievements: [
    // PLACEHOLDER
    'Winner, college business case competition 2023',
    'Led a student club team of 40+ members',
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
    { title: 'Late Night Study', artist: 'TanishaOS Synth', src: '', mood: 1 },
    { title: 'Coffee & Charts', artist: 'TanishaOS Synth', src: '', mood: 2 },
  ],

  failedProjects: [
    // Recycle Bin: funny "failed projects"
    { name: 'budget_v14.xlsx', note: 'My 14th monthly budget. Chai still wins every month.' },
    { name: 'startup_idea_for_cats.pptx', note: 'Cats did not want a subscription. Cats wanted tuna.' },
    { name: 'perfect_sleep_schedule.xlsx', note: 'Lasted exactly one night.' },
    { name: 'five_year_plan_FINAL.docx', note: 'Revised in the first week.' },
    { name: 'final_FINAL_v3_real.pptx', note: 'It was not final.' },
  ],
}

export default profile
