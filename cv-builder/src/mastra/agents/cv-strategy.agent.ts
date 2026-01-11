import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';
import { z } from 'zod';
import { cvStrategyAgentPrompt } from '../prompts/cv-strategy-agent.prompt';

// Output schema for the CV strategy plan
const cvStrategySchema = z.object({
  includeSummary: z.boolean().describe('Whether to include the professional summary section'),
  includeExperience: z.boolean().describe('Whether to include the work experience section'),
  includeProjects: z.boolean().describe('Whether to include the projects section'),
  includeEducation: z.boolean().describe('Whether to include the education section'),
  includeSkills: z.boolean().describe('Whether to include the skills section'),
  maxBulletsPerRole: z.number().describe('Maximum number of bullet points per role (to fit 1 page)'),
  emphasis: z.enum(['skills', 'projects', 'experience']).describe('Which section to emphasize based on user profile and job requirements'),
});

export const cvStrategyAgent = new Agent({
  id: 'cv-strategy-agent',
  name: 'CV Strategy Agent',
  instructions: cvStrategyAgentPrompt,
  model: 'openrouter/openai/gpt-oss-20b',
  memory: new Memory(),
});

// Export schema for validation if needed elsewhere
export { cvStrategySchema };

