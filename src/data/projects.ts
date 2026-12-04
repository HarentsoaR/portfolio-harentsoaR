export type Project = {
  key: string;
  descriptionKey: string;
  image: string;
  technologies: string[];
  gitUrls?: { label: string; url: string }[];
  liveUrl?: string;
};

export const projects: Project[] = [
  {
    key: 'schoolManagementSystem',
    descriptionKey: 'schoolManagementSystemDescription',
    image: '/school.png',
    technologies: ['React', 'Spring Boot', 'Spring Security', 'PostgreSQL', 'Docker'],
    gitUrls: [
      { label: 'School-Management', url: 'https://github.com/HarentsoaR/School-Management' },
      { label: 'School-ManagementAPI', url: 'https://github.com/HarentsoaR/School-ManagementAPI' },
    ],
  },
  {
    key: 'wineManagementApplication',
    descriptionKey: 'wineManagementApplicationDescription',
    image: '/vineyard.png',
    technologies: ['Java', 'Spring Boot', 'Thymeleaf', 'Hibernate', 'JPA', 'PostgreSQL'],
    gitUrls: [{ label: 'Wine-Management', url: 'https://github.com/HarentsoaR/Wine-Management' }],
  },
  {
    key: 'personalPortfolioWebsite',
    descriptionKey: 'personalPortfolioWebsiteDescription',
    image: '/portfolio.png',
    technologies: ['Next.js', 'Tailwind CSS', 'Framer Motion', 'Next-intl'],
    liveUrl: 'https://www.harentsoa.com',
  },
  {
    key: 'carSalesManagementPlatform',
    descriptionKey: 'carSalesManagementPlatformDescription',
    image: '/carsales.jpeg',
    technologies: ['PHP', 'CSS', 'HTML', 'FPDF', 'Java'],
    gitUrls: [
      { label: 'Car Sales Desktop', url: 'https://github.com/HarentsoaR/car-sales-desktop' },
      { label: 'Car Sales Management', url: 'https://github.com/HarentsoaR/car-sales-management' },
    ],
  },
  {
    key: 'realTimeWeatherApplication',
    descriptionKey: 'realTimeWeatherApplicationDescription',
    image: '/weather.png',
    technologies: ['React Native', 'JavaScript', 'Tailwind CSS', 'API'],
    gitUrls: [{ label: 'Weather App', url: 'https://github.com/HarentsoaR/weatheractu' }],
  },
  {
    key: 'scientificSocialNetwork',
    descriptionKey: 'scientificSocialNetworkDescription',
    image: '/socialNetwork.png',
    technologies: ['Next.js', 'NestJS', 'PostgreSQL', 'JWT', 'OAuth'],
    gitUrls: [
      { label: 'Frontend', url: 'https://github.com/HarentsoaR/scimlgFrontend' },
      { label: 'Backend', url: 'https://github.com/HarentsoaR/scimlgBackend' },
    ],
  },
  {
    key: 'aiTrainingGeneration',
    descriptionKey: 'aiTrainingGenerationDescription',
    image: '/dailyWorkout.png',
    technologies: ['NextJS', 'GEMINI API', 'AI', 'TAILWIND'],
    liveUrl: 'https://dailyworkoutgenerator.netlify.app/',
  },
  {
    key: 'carMusicParty',
    descriptionKey: 'carMusicPartyDescription',
    image: '/CarMusicParty.png',
    technologies: ['React Native', 'NextJs', 'Firebase', 'Socket.IO', 'API', 'Tailwind CSS'],
    liveUrl: 'https://carmusicparty.vercel.app/',
  },
  {
    key: 'dentalPracticeManagementSystem',
    descriptionKey: 'dentalPracticeManagementSystemDescription',
    image: '/dentalcare.jpg',
    technologies: ['Figma', 'UX/UI Design', 'Swift', 'NuxtJs', 'MongoDB', 'Golang'],
    liveUrl: 'https://dentaheal.netlify.app/',
  },
  {
    key: 'akoraMG',
    descriptionKey: 'akoraMGDescription',
    image: '/akoraMg.png',
    technologies: ['NextJs', 'Tailwind CSS', 'React Hooks', 'Figma', 'UX/UI Design', 'IHM'],
    liveUrl: 'https://akoramg.netlify.app/',
  },
  {
    key: 'worldTour',
    descriptionKey: 'worldTourDescription',
    image: '/worldTour.png',
    technologies: ['NextJs', 'Supabase', 'GSAP', 'Framer Motion', 'Tailwind CSS', 'Figma', 'UX/UI Design'],
    liveUrl: 'https://world-tour-henna.vercel.app/home',
  },
];
