export const profile = {
  name: 'Mohammed Atifuddin',
  roles: ['Full Stack Developer', 'Python Developer', 'AI Enthusiast'],
  intro:
    'I am a Computer Science and Engineering undergraduate at GITAM University, Hyderabad, with hands-on experience building Python backends, REST APIs, full-stack web applications and AI/ML projects.',
  location: 'Hyderabad, Telangana, India',
};

export const socials = {
  github: 'https://github.com/Atif-alt',
  linkedin: 'https://www.linkedin.com/in/atif-md-2700ab299/',
};

export const education = {
  university: 'GITAM (Deemed to be University), Hyderabad',
  degree: 'B.Tech in Computer Science and Engineering',
  period: 'August 2023 – Expected June 2027',
  cgpa: '8.73 / 10',
};

export const skillGroups = [
  {
    label: 'Programming',
    skills: ['Python', 'Java', 'C', 'SQL', 'JavaScript'],
  },
  {
    label: 'Backend & APIs',
    skills: ['FastAPI', 'REST APIs', 'SQLAlchemy', 'Node.js', 'API integration', 'Swagger/OpenAPI'],
  },
  {
    label: 'Frontend',
    skills: ['HTML5', 'CSS3', 'JavaScript', 'React', 'Responsive UI'],
  },
  {
    label: 'Databases',
    skills: ['PostgreSQL', 'SQLite', 'MySQL', 'Relational data modelling'],
  },
  {
    label: 'AI/ML & Data',
    skills: ['Pandas', 'NumPy', 'Scikit-learn', 'NLP', 'TF-IDF', 'Classification', 'Recommendation systems', 'Gemini API', 'Ollama'],
  },
  {
    label: 'Tools & Cloud',
    skills: ['Git', 'GitHub', 'Docker', 'PowerShell', 'VS Code', 'Jupyter', 'Google Colab', 'Render', 'Supabase', 'Claude Code'],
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
      'Built and deployed a full-stack support-ticket platform with ticket creation and management, pagination, status filtering, Gemini-powered response suggestions and interactive Swagger/OpenAPI documentation.',
    tech: ['Python', 'FastAPI', 'SQLAlchemy', 'SQLite', 'HTML', 'CSS', 'JavaScript', 'Gemini API'],
    githubUrl: 'https://github.com/Atif-alt/supportpilot-ai',
    liveUrl: 'https://supportpilot-ai-bzex.onrender.com/',
  },
  {
    title: 'Responsive NGO Website',
    description:
      'Completed a responsive web application for She Can Foundation with donation and volunteer registration functionality backed by database integration.',
    tech: ['React', 'Node.js', 'Database', 'Responsive UI'],
  },
  {
    title: 'Student Management REST API',
    description:
      'Developed six REST API endpoints with SQLite persistence and request validation, then documented the API with Swagger/OpenAPI and covered its behaviour with 55+ automated tests.',
    tech: ['Python', 'FastAPI', 'SQLite', 'SQLAlchemy', 'Pytest', 'Swagger/OpenAPI'],
  },
  {
    title: 'DocSpace',
    description:
      'Worked in an existing full-stack document-management repository, exploring dashboard and editor workflows, CRUD, sharing, permission checks, Supabase authentication and import functionality.',
    tech: ['TanStack Start', 'Supabase', 'PostgreSQL'],
  },
  {
    title: 'Spam Email Classifier',
    description:
      'Built a text-classification pipeline using 5,572 messages, text preprocessing and TF-IDF feature extraction, reaching approximately 97.8% accuracy during evaluation.',
    tech: ['Python', 'Pandas', 'Scikit-learn', 'NLP', 'TF-IDF'],
    githubUrl: 'https://github.com/Atif-alt/Spam-Email-Classifier',
  },
  {
    title: 'AI Air Sketch to Image Generator',
    description:
      'Developed a computer-vision prototype using hand tracking and gesture-based drawing, with an image-generation workflow that turns sketches into generated visuals.',
    tech: ['Python', 'OpenCV', 'MediaPipe'],
  },
  {
    title: 'Personal AI Voice Assistant',
    description:
      'Built a local voice-assistant prototype combining speech recognition, text-to-speech and an Ollama-hosted language model for conversational voice interaction.',
    tech: ['Python', 'Ollama', 'SpeechRecognition', 'pyttsx3'],
  },
  {
    title: 'Movie Recommendation System',
    description:
      'Created a recommendation prototype that suggests related movies based on similarity and user-selected titles.',
    tech: ['Python', 'Pandas'],
  },
];

export type Experience = {
  role: string;
  org: string;
  date?: string;
  points: string[];
};

export const experience: Experience[] = [
  {
    role: 'Software Development Intern',
    org: 'Infosys',
    points: [
      'Developed a Student Management REST API using Python, FastAPI, SQLite, SQLAlchemy and Pytest.',
      'Implemented six API endpoints, database persistence, request validation and 55+ automated tests; documented the APIs with Swagger/OpenAPI.',
    ],
  },
  {
    role: 'AI & Data Analytics Intern',
    org: 'InAmigos Foundation',
    date: 'July 2026',
    points: [
      'Completed research and data-analytics activities covering data collection, cleaning, analysis, reporting and AI-driven insights.',
      'Received an internship completion certificate, Certificate of Appreciation and Letter of Recommendation.',
    ],
  },
  {
    role: 'Python Development Intern',
    org: 'CODSOFT',
    points: [
      'Completed Python development internship activities and built programming projects, strengthening application logic, debugging and Git/GitHub practices.',
    ],
  },
  {
    role: 'Machine Learning Intern',
    org: 'Codec Technologies',
    points: [
      'Worked on machine-learning project activities, including a spam-email classification solution and a movie-recommendation project.',
    ],
  },
  {
    role: 'Full Stack Web Development Internship – Selected',
    org: 'Future Interns',
    date: 'December 2026',
    points: [
      'Selected for the Full Stack Web Development Internship Program (CIN: FIT/DEC26/FS22251). Selection only; project work has not yet been completed.',
    ],
  },
];

export type Certification = {
  title: string;
  issuer: string;
  date?: string;
};

export const certifications: Certification[] = [
  {
    title: 'Google × Kaggle – 5-Day AI Agents Intensive / Vibe Coding',
    issuer: 'Google × Kaggle',
    date: 'June 2026',
  },
  {
    title: 'TCS iON Career Edge – Young Professional',
    issuer: 'TCS iON',
  },
  {
    title: 'AI & Data Analytics Internship Completion, Certificate of Appreciation and Letter of Recommendation',
    issuer: 'InAmigos Foundation',
    date: 'July 2026',
  },
  {
    title: 'Python Development Internship Certificate',
    issuer: 'CODSOFT',
  },
  {
    title: 'Machine Learning Internship Certificate',
    issuer: 'Codec Technologies',
  },
];
