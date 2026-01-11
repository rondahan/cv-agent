import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';
import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import {
  getUserProfileTool,
  setSummaryTool,
  addSkillTool,
  addExperienceTool,
  addProjectTool,
  addPreviousCV,
  getPreviousCVs,
  clearPreviousCVs,
} from '../tools/memory-tools';
import { generateCV, generateCVWorkflow } from '../workflows/generate-cv.workflow';
import { analyzeProfileFitTool } from '../tools/profile-fit-tool';
import { exportCVTool } from '../tools/export-tools-wrapper';
import { masterAgentPrompt } from '../prompts/master-agent.prompt';

/**
 * PREVIOUS CVS INTEGRATION NOTES:
 * 
 * To save a newly generated CV:
 * - After successfully generating a CV with generateCVTool, call addPreviousCV() with:
 *   - dateCreated: new Date().toISOString()
 *   - jobDescription: the job description text used
 *   - cvText: the generated CV text
 *   - format: the format used (e.g., "Markdown", "PDF", "DOCX")
 * 
 * To retrieve previous CVs:
 * - Call getPreviousCVs() to get an array of all previously generated CVs
 * - Use this to show the user their CV history or allow them to view past CVs
 * 
 * To clear CV history:
 * - Call clearPreviousCVs() to remove all stored CVs (optional utility)
 */

// Tool to generate CV using the workflow
const generateCVTool = createTool({
  id: 'generate-cv',
  description: 'Generate a CV based on stored user profile and a job description using the generate-cv-workflow',
  inputSchema: z.object({
    jobDescription: z.string().describe('The job description text to analyze and match against'),
    preferredFormat: z.string().optional().describe('Preferred output format (PDF, DOCX, Markdown). Default: Markdown'),
  }),
  outputSchema: z.object({
    cvText: z.string().describe('The generated CV text'),
    success: z.boolean(),
  }),
  execute: async (inputData, context) => {
    try {
      const format = inputData.preferredFormat || 'Markdown';
      
      // Use the workflow if available via context, otherwise fall back to function
      let cvText: string;
      const mastra = (context as any)?.mastra;
      
      if (mastra) {
        const workflow = mastra.getWorkflow('generate-cv-workflow');
        if (workflow) {
          const result = await workflow.execute({
            jobDescription: inputData.jobDescription,
            preferredFormat: format,
          });
          cvText = result.cvText;
        } else {
          // Fallback to function if workflow not found
          cvText = await generateCV(inputData.jobDescription, format);
        }
      } else {
        // Fallback to function if mastra not available
        cvText = await generateCV(inputData.jobDescription, format);
      }
      
      // Save CV to history
      addPreviousCV({
        dateCreated: new Date().toISOString(),
        jobDescription: inputData.jobDescription,
        cvText,
        format,
      });
      
      return {
        cvText,
        success: true,
      };
    } catch (error) {
      return {
        cvText: error instanceof Error ? error.message : 'Failed to generate CV',
        success: false,
      };
    }
  },
});

export const masterAgent = new Agent({
  id: 'master-agent',
  name: 'Master Agent',
  instructions: masterAgentPrompt,
  model: 'openrouter/openai/gpt-oss-20b',
  tools: {
    getUserProfileTool,
    setSummaryTool,
    addSkillTool,
    addExperienceTool,
    addProjectTool,
    analyzeProfileFitTool,
    generateCVTool,
    exportCVTool,
  },
  workflows: {
    generateCVWorkflow,
  },
  memory: new Memory(),
});

