// User Profile Memory - Data structure for storing user's CV information
// This is the single source of truth for all user experience, skills, and education

export interface UserProfile {
  summary: string;
  experience: Array<{
    role: string;
    company: string;
    startDate: string;
    endDate: string;
    bullets: string[];
  }>;
  projects: Array<{
    name: string;
    description: string;
    technologies: string[];
  }>;
  skills: string[];
  education: Array<{
    degree: string;
    institution: string;
    year: string;
  }>;
  tools: string[];
  languages: string[];
  previousCVs: Array<{
    dateCreated: string;      // ISO string of when CV was generated
    jobDescription: string;   // the job description text for this CV
    cvText: string;           // full text content of the generated CV
    format: string;           // "PDF", "DOCX", "Markdown", or "Plain text"
  }>;
}

