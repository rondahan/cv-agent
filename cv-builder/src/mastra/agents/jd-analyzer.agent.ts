import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';
import { z } from 'zod';
import { jdAnalyzerAgentPrompt } from '../prompts/jd-analyzer-agent.prompt';

// Output schema for the structured job description analysis
const jobDescriptionAnalysisSchema = z.object({
  roleTitle: z.string().describe('The job title or role name'),
  requiredSkills: z.array(z.string()).describe('Skills explicitly marked as required or must-have'),
  niceToHaveSkills: z.array(z.string()).describe('Skills marked as nice-to-have, preferred, or bonus'),
  requiredYearsExperience: z.string().describe('Years of experience required (e.g., "3-5 years", "5+ years", or "unknown" if not mentioned)'),
  seniorityLevel: z.enum(['junior', 'mid', 'senior', 'unknown']).describe('Seniority level: junior, mid, senior, or unknown if unclear'),
  keywords: z.array(z.string()).describe('Important keywords and phrases from the job description'),
});

export const jdAnalyzerAgent = new Agent({
  id: 'jd-analyzer-agent',
  name: 'Job Description Analyzer Agent',
  instructions: jdAnalyzerAgentPrompt,
  model: 'openrouter/openai/gpt-oss-20b',
  memory: new Memory(),
});

// Export schema for validation if needed elsewhere
export { jobDescriptionAnalysisSchema };

