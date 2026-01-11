// Memory Tools - Functions to read and write user profile data
// This is a simple in-memory store (not a database)

import { UserProfile } from '../memory/user-profile.memory';

// In-memory storage for user profile
let userProfile: UserProfile = {
  summary: '',
  experience: [],
  projects: [],
  skills: [],
  education: [],
  tools: [],
  languages: [],
  previousCVs: [],
};

// Get the current user profile
export function getUserProfile(): UserProfile {
  return userProfile;
}

// Set the summary
export function setSummary(summary: string): void {
  userProfile.summary = summary;
}

// Add an experience entry
export function addExperience(experience: {
  role: string;
  company: string;
  startDate: string;
  endDate: string;
  bullets: string[];
}): void {
  userProfile.experience.push(experience);
}

// Add a project
export function addProject(project: {
  name: string;
  description: string;
  technologies: string[];
}): void {
  userProfile.projects.push(project);
}

// Add a skill
export function addSkill(skill: string): void {
  userProfile.skills.push(skill);
}

// Add a previous CV to the history
export function addPreviousCV(cv: {
  dateCreated: string;
  jobDescription: string;
  cvText: string;
  format: string;
}): void {
  userProfile.previousCVs.push(cv);
}

// Get all previous CVs
export function getPreviousCVs(): Array<{
  dateCreated: string;
  jobDescription: string;
  cvText: string;
  format: string;
}> {
  return userProfile.previousCVs;
}

// Clear all previous CVs
export function clearPreviousCVs(): void {
  userProfile.previousCVs = [];
}

// Mastra tool wrappers for the agent
import { createTool } from '@mastra/core/tools';
import { z } from 'zod';

export const getUserProfileTool = createTool({
  id: 'get-user-profile',
  description: 'Get the current user profile data',
  inputSchema: z.object({}),
  outputSchema: z.any(),
  execute: async () => {
    return getUserProfile();
  },
});

export const setSummaryTool = createTool({
  id: 'set-summary',
  description: 'Set the user profile summary',
  inputSchema: z.object({
    summary: z.string().describe('The professional summary text'),
  }),
  outputSchema: z.object({
    success: z.boolean(),
  }),
  execute: async (inputData) => {
    setSummary(inputData.summary);
    return { success: true };
  },
});

export const addSkillTool = createTool({
  id: 'add-skill',
  description: 'Add a skill to the user profile',
  inputSchema: z.object({
    skill: z.string().describe('The skill to add'),
  }),
  outputSchema: z.object({
    success: z.boolean(),
  }),
  execute: async (inputData) => {
    addSkill(inputData.skill);
    return { success: true };
  },
});

export const addExperienceTool = createTool({
  id: 'add-experience',
  description: 'Add a work experience entry to the user profile',
  inputSchema: z.object({
    role: z.string().describe('Job title or role'),
    company: z.string().describe('Company name'),
    startDate: z.string().describe('Start date (e.g., "2020-01" or "January 2020")'),
    endDate: z.string().describe('End date (e.g., "2022-12" or "December 2022" or "Present")'),
    bullets: z.array(z.string()).describe('Array of bullet points describing achievements and responsibilities'),
  }),
  outputSchema: z.object({
    success: z.boolean(),
  }),
  execute: async (inputData) => {
    addExperience({
      role: inputData.role,
      company: inputData.company,
      startDate: inputData.startDate,
      endDate: inputData.endDate,
      bullets: inputData.bullets,
    });
    return { success: true };
  },
});

export const addProjectTool = createTool({
  id: 'add-project',
  description: 'Add a project to the user profile',
  inputSchema: z.object({
    name: z.string().describe('Project name'),
    description: z.string().describe('Project description'),
    technologies: z.array(z.string()).describe('Array of technologies used in the project'),
  }),
  outputSchema: z.object({
    success: z.boolean(),
  }),
  execute: async (inputData) => {
    addProject({
      name: inputData.name,
      description: inputData.description,
      technologies: inputData.technologies,
    });
    return { success: true };
  },
});

