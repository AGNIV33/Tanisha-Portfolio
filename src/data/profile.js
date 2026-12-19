// ─────────────────────────────────────────────────────────────
//  ALL of Tanisha's details live in this one file (taken from her resume).
//  Edit here and the whole site (apps, AI assistant, recruiter view) updates.
//  Phone number and age are deliberately left off the public site.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Tanisha Somani',
  firstName: 'Tanisha',
  pronouns: 'she/her',
  role: 'BBA Graduate',
  tagline: 'BBA graduate with hands-on experience in finance, operations and marketing, and a National B-Plan competition winner.',
  location: 'India', // also used for the weather fallback
  coords: { lat: 19.076, lon: 72.8777 }, // PLACEHOLDER: weather fallback location (Mumbai)
  email: 'tanisharsomani@gmail.com',
  phone: '', // optional
  avatar: '/tanisha.webp', // Tanisha's photo (public/tanisha.webp)
  avatarSm: '/tanisha-sm.webp', // small face crop for tiny circles
  resumePdf: '', // put resume PDF in /public (e.g. '/Tanisha_Somani_Resume.pdf')
  openTo: 'Graduate trainee roles, internships and entry-level business roles',

  about: [
    "Hi, I'm Tanisha! I'm a BBA graduate from Symbiosis Skills and Professional University, Pune, and this is my little corner of the internet, built to feel like a computer you can explore.",
    "I've interned in financial analysis, operations strategy and social media, led PR for my student council, and won a national B-plan competition at IIM Lucknow. Outside work I'm a trained Kathak dancer.",
    'Click around: every app on this desktop tells you something about me.',
  ],

  socials: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/tanisha-somani-b04588307/' },
  ],

  skills: {
    Finance: ['Financial research', 'Financial forecasting', 'Investor pitch decks', 'ROI analysis'],
    Marketing: ['Digital campaigns', 'SEO', 'Marketing analytics', 'Social media'],
    Operations: ['Inventory optimisation (EOQ)', 'KPI dashboards', 'Recruitment & onboarding', 'Survey analysis'],
    Leadership: ['Public relations', 'Event management', 'Sponsorships', 'Mentoring'],
  },

  education: [
    { title: 'Bachelor of Business Administration (BBA)', org: 'Symbiosis Skills and Professional University, Pune', period: '2026', detail: '8.86 CGPA.' },
    { title: 'Higher Secondary (Class XII)', org: 'Shri Dawale Junior College, Akola', period: '2023', detail: '83.00% (top 15 percentile).' },
    { title: 'Class X', org: 'Podar International School, Akola', period: '2021', detail: '92.40% (rank 6 of 120+).' },
  ],

  experience: [
    { title: 'Financial Analyst Intern', org: 'Factsheet Inc.', period: 'Apr 2025 – Jul 2025', detail: 'Built 6K+ backlinks and optimised content across 10+ platforms for SEO, mapped outreach for 25+ VC firms, and designed 3-year financial forecasts for investor pitch decks.' },
    { title: 'HR Intern (live project)', org: 'Shapoorji Pallonji, Science City Patna', period: 'Jan 2025 – Mar 2025', detail: 'Screened and shortlisted resumes, scheduled interviews, managed employee records and reports, and supported new-hire onboarding.' },
    { title: 'Operations Strategy Intern', org: 'Motorology Transwheel Pvt Ltd', period: 'May 2024 – Jul 2024', detail: 'Automated EOQ-based reordering (30% shorter lead time, 6% cost savings), tracked top SKUs and campaign ROI across 3+ regions, and helped raise revenue by 12%.' },
    { title: 'Marketing Analyst (live project)', org: 'Google', period: 'Jan 2024 – Feb 2024', detail: 'Built dashboards for spend, impressions and conversions across 5 channels, improving data access by 30%, with a 15% drop in CAC and 20% higher conversion.' },
    { title: 'Social Media Analyst Intern', org: 'Kudo study', period: 'Jan 2023 – Mar 2023', detail: 'Raised social visibility by 18%, ran 10+ digital campaigns that brought 120+ qualified leads, and built 5+ automated dashboards.' },
    { title: 'Director of PR', org: 'Student Council', period: '2023', detail: 'Led 15+ campaigns across 5 events (turnout up 40%), led the Barclays tie-up and outreach to 3K+ students, and represented the council at NSE Mumbai.' },
    { title: 'Coordinator', org: 'College Fest', period: '2023', detail: 'Secured 6 brand sponsors including vivo and Zepto, raising ₹10,00,000+, and drew 1.2K+ attendees across 3 flagship events.' },
    { title: 'House Captain', org: 'School', period: '2020', detail: 'Directed 25+ inter-house events, led the house to 1st rank and mentored 40+ juniors.' },
    { title: 'President', org: 'Rotary Interact Club', period: '2019', detail: 'Elected from 1,200 applicants; led 6 initiatives reaching 500+ students, including blood donation and cleaning drives.' },
  ],

  projects: [
    // each project shows in Finder, the Store and the AI assistant
    {
      id: 'digital-payments',
      name: 'Digital Payment Adoption Study',
      category: 'Research',
      year: '2024',
      summary: 'A survey study showing that convenience drives digital payment adoption.',
      description: 'Statistically validated, through analysis of 260+ survey responses, that convenience drives digital payment adoption.',
      tech: ['Survey analysis', 'Statistics'],
      url: '',
      repo: '',
      color: ['#7f7fd5', '#86a8e7'],
      size: '24 MB',
      rating: 4.9,
    },
    {
      id: 'elderly-care',
      name: 'Elderly Care Service Design',
      category: 'Design Thinking',
      year: '2022',
      summary: 'Prototyping service solutions for elderly care with design thinking.',
      description: 'Led an end-to-end design thinking process to prototype elderly care service solutions using lean mental models.',
      tech: ['Design thinking', 'Service prototyping'],
      url: '',
      repo: '',
      color: ['#11998e', '#38ef7d'],
      size: '18 MB',
      rating: 4.8,
    },
  ],

  certificates: [
    // put images in /public/certificates and set `image`; add `date` when known
    { name: 'Young Professional', issuer: 'TCS iON', date: '', image: '', url: '', color: '#4285f4' },
    { name: 'Marketing Analytics', issuer: 'Coursera', date: '', image: '', url: '', color: '#0866ff' },
    { name: 'Principles of Marketing', issuer: 'Saylor', date: '', image: '', url: '', color: '#e83e8c' },
    { name: 'Financial Management', issuer: 'Great Learning', date: '', image: '', url: '', color: '#0a66c2' },
    { name: 'Stock Market Basics', issuer: 'Finschool', date: '', image: '', url: '', color: '#11998e' },
    { name: 'Insurance Basics', issuer: 'Finschool', date: '', image: '', url: '', color: '#f7797d' },
  ],

  achievements: [
    'National Winner, B-Plan competition at IIM Lucknow (500+ entries)',
    'National Runner-Up, B-Plan competition at NMIMS Mumbai (100+ entries)',
    'National Finalist, Azim Premji Foundation B-Plan competition (100+ entries)',
    'Tutored 50+ girls through Go Girl Foundation, raising CS grades by 35%',
    'Raised ₹8K+ in one day for HelpAge India (highest in the district)',
    'Kathak: merit rank in 5 All India exams and 3+ titles',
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
