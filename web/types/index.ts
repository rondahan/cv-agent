// TypeScript interfaces and types for the CV Agent application

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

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
  previousCVs: PreviousCV[];
}

export interface PreviousCV {
  dateCreated: string;
  jobDescription: string;
  cvText: string;
  format: string;
}

export interface CVGenerationRequest {
  jobDescription: string;
  preferredFormat: 'PDF' | 'DOCX' | 'Markdown';
}

export interface CVGenerationResponse {
  cvText: string;
  success: boolean;
  error?: string;
}

export interface AgentResponse {
  text: string;
  success: boolean;
  error?: string;
}

export interface ProfileUpdateAction {
  action: 'setSummary' | 'addSkill' | 'addExperience' | 'addProject';
  data: any;
}

export interface ProfileResponse {
  profile: UserProfile;
  success: boolean;
  error?: string;
}

