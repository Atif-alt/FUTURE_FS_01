export const profile = {
  name: 'Mohammed Atifuddin',
  roles: ['Full Stack Developer', 'Python Developer', 'AI Enthusiast'],
  intro:
    'I am a B.Tech Computer Science student at GITAM University, Hyderabad, focused on backend development, full stack applications and applied AI. I enjoy turning ideas into reliable, well-built software — from designing REST APIs to deploying machine learning models.',
  location: 'Hyderabad, India',
};

export const socials = {
  github: 'https://github.com/Atif-alt',
  linkedin: 'https://www.linkedin.com/in/atif-md-2700ab299/',
};

export const education = {
  university: 'GITAM University, Hyderabad',
  degree: 'B.Tech in Computer Science and Engineering',
  period: 'August 2023 – June 2027',
  cgpa: '8.73 / 10',
};

export const skillGroups = [
  {
    label: 'Languages',
    skills: ['Python', 'Java', 'C', 'SQL', 'JavaScript', 'HTML', 'CSS'],
  },
  {
    label: 'Frameworks & APIs',
    skills: ['FastAPI', 'REST APIs', 'React (basics)'],
  },
  {
    label: 'Databases',
    skills: ['PostgreSQL', 'SQLite'],
  },
  {
    label: 'AI & Data',
    skills: ['Pandas', 'NumPy', 'Scikit-learn'],
  },
  {
    label: 'Tools & DevOps',
    skills: ['Git', 'GitHub', 'Docker'],
  },
];

export type Project = {
  title: string;
  description: string;
  tech: string[];
  githubUrl?: string;
  liveUrl?: string;
};

export const projects: Project[] = [
  {
    title: 'SupportPilot AI',
    description:
      'An AI-powered support assistant that helps handle customer queries by generating context-aware, helpful responses using LLMs.',
    tech: ['Python', 'FastAPI', 'React', 'LLM APIs'],
    githubUrl: 'https://github.com/Atif-alt/supportpilot-ai',
    liveUrl: 'https://supportpilot-ai-bzex.onrender.com/',
  },
  {
    title: 'Spam Email Classifier',
    description:
      'A machine learning model that classifies emails as spam or legitimate, built with classic NLP preprocessing and scikit-learn.',
    tech: ['Python', 'Scikit-learn', 'NLP', 'Pandas'],
    githubUrl: 'https://github.com/Atif-alt/Spam-Email-Classifier',
  },
  {
    title: 'Personal AI Assistant',
    description:
      'A conversational assistant that handles everyday tasks and answers questions through natural language commands.',
    tech: ['Python', 'AI', 'APIs'],
  },
  {
    title: 'AI Air Sketch to Image Generator',
    description:
      'Turns simple air-drawn sketches into generated images using gesture recognition and generative AI models.',
    tech: ['Python', 'Computer Vision', 'Generative AI'],
  },
  {
    title: 'Student Management API',
    description:
      'A RESTful API for managing student records with authentication and full CRUD operations backed by SQL.',
    tech: ['Python', 'FastAPI', 'SQL', 'REST'],
  },
];

export type Experience = {
  role: string;
  org: string;
  points: string[];
};

export const experience: Experience[] = [
  {
    role: 'AI & Data Analytics Intern',
    org: 'InAmigos Foundation',
    points: [
      'Worked on AI and data analytics projects, applying Python and data-processing libraries to real datasets.',
    ],
  },
  {
    role: 'Python Development / Machine Learning Intern',
    org: 'CODSOFT',
    points: [
      'Built Python development and machine learning tasks covering model training and data handling.',
    ],
  },
  {
    role: 'Machine Learning Intern',
    org: 'Codec Technologies',
    points: [
      'Worked on machine learning projects, focusing on data preparation and building predictive models.',
    ],
  },
];

export const certifications = [
  {
    title: 'TCS iON Career Edge – Young Professional',
    issuer: 'TCS iON',
  },
  {
    title: 'Google x Kaggle 5-Day AI Agents Intensive',
    issuer: 'Google & Kaggle',
    date: 'June 2026',
  },
];
