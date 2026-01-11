import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { getUserProfile } from '../tools/memory-tools';
import { jdAnalyzerAgent } from '../agents/jd-analyzer.agent';
import { cvStrategyAgent } from '../agents/cv-strategy.agent';
import { cvWriterAgent } from '../agents/cv-writer.agent';

/**
 * Generates a CV based on user profile and job description
 * @param jobDescription - Raw job description text
 * @param preferredFormat - Preferred output format (e.g., "PDF", "DOCX", "Markdown")
 * @returns The generated CV text
 */
export async function generateCV(
  jobDescription: string,
  preferredFormat: string = 'Markdown'
): Promise<string> {
  // Step 1: Load user profile from memory
  const userProfile = getUserProfile();

  // Validate that user profile is not empty
  const isProfileEmpty =
    !userProfile.summary &&
    userProfile.experience.length === 0 &&
    userProfile.projects.length === 0 &&
    userProfile.skills.length === 0 &&
    userProfile.education.length === 0;

  if (isProfileEmpty) {
    throw new Error('Cannot generate CV: UserProfile is empty. Please add your information first.');
  }

  // Validate job description
  if (!jobDescription || jobDescription.trim().length === 0) {
    throw new Error('Cannot generate CV: Job description is required.');
  }

  try {
    // Step 2: Analyze job description
    const jobAnalysisResponse = await jdAnalyzerAgent.generate([
      {
        role: 'user',
        content: `Analyze this job description and extract the structured requirements:\n\n${jobDescription}`,
      },
    ]);

    // Parse job analysis (should be JSON)
    let jobAnalysis;
    try {
      jobAnalysis = JSON.parse(jobAnalysisResponse.text);
    } catch (error) {
      // If parsing fails, try to extract JSON from the response
      const jsonMatch = jobAnalysisResponse.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        jobAnalysis = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse job analysis result');
      }
    }

    // Step 3: Generate CV strategy
    const strategyPrompt = `Based on the following user profile and job analysis, create a CV strategy plan.

User Profile:
${JSON.stringify(userProfile, null, 2)}

Job Analysis:
${JSON.stringify(jobAnalysis, null, 2)}

Return a JSON object with the CV strategy.`;

    const strategyResponse = await cvStrategyAgent.generate([
      {
        role: 'user',
        content: strategyPrompt,
      },
    ]);

    // Parse strategy (should be JSON)
    let strategy;
    try {
      strategy = JSON.parse(strategyResponse.text);
    } catch (error) {
      const jsonMatch = strategyResponse.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        strategy = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse CV strategy result');
      }
    }

    // Step 4: Generate CV text
    const cvWriterPrompt = `Write a CV based on the following information:

User Profile:
${JSON.stringify(userProfile, null, 2)}

Job Analysis:
${JSON.stringify(jobAnalysis, null, 2)}

CV Strategy:
${JSON.stringify(strategy, null, 2)}

Preferred Format: ${preferredFormat}

Generate the CV text now.`;

    const cvResponse = await cvWriterAgent.generate([
      {
        role: 'user',
        content: cvWriterPrompt,
      },
    ]);

    // Check if the response contains an error
    if (cvResponse.text.includes('ERROR:') || cvResponse.text.includes('Cannot generate CV')) {
      throw new Error(cvResponse.text);
    }

    return cvResponse.text;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(`Failed to generate CV: ${String(error)}`);
  }
}

// Mastra Workflow Steps
const analyzeJobDescription = createStep({
  id: 'analyze-job-description',
  description: 'Analyzes the job description and extracts structured requirements',
  inputSchema: z.object({
    jobDescription: z.string().describe('The job description text to analyze'),
    preferredFormat: z.string().optional(),
  }),
  outputSchema: z.object({
    jobAnalysis: z.any().describe('Structured job analysis with requirements, skills, and keywords'),
    jobDescription: z.string(),
    preferredFormat: z.string().optional(),
  }),
  execute: async ({ inputData, mastra }) => {
    if (!inputData) {
      throw new Error('Input data not found');
    }

    const agent = mastra?.getAgent('jdAnalyzerAgent');
    if (!agent) {
      throw new Error('JD Analyzer agent not found');
    }

    const response = await agent.generate([
      {
        role: 'user',
        content: `Analyze this job description and extract the structured requirements:\n\n${inputData.jobDescription}`,
      },
    ]);

    // Parse job analysis
    let jobAnalysis;
    try {
      jobAnalysis = JSON.parse(response.text);
    } catch (error) {
      const jsonMatch = response.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        jobAnalysis = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse job analysis result');
      }
    }

    return {
      jobAnalysis,
      jobDescription: inputData.jobDescription,
      preferredFormat: inputData.preferredFormat,
    };
  },
});

const generateCVStrategy = createStep({
  id: 'generate-cv-strategy',
  description: 'Generates a CV strategy plan based on user profile and job analysis',
  inputSchema: z.object({
    jobAnalysis: z.any(),
    jobDescription: z.string(),
    preferredFormat: z.string().optional(),
  }),
  outputSchema: z.object({
    jobAnalysis: z.any(),
    jobDescription: z.string(),
    strategy: z.any().describe('CV strategy plan with sections to include and emphasis'),
    preferredFormat: z.string().optional(),
  }),
  execute: async ({ inputData, mastra }) => {
    if (!inputData) {
      throw new Error('Input data not found');
    }

    const userProfile = getUserProfile();

    // Validate that user profile is not empty
    const isProfileEmpty =
      !userProfile.summary &&
      userProfile.experience.length === 0 &&
      userProfile.projects.length === 0 &&
      userProfile.skills.length === 0 &&
      userProfile.education.length === 0;

    if (isProfileEmpty) {
      throw new Error('Cannot generate CV: UserProfile is empty. Please add your information first.');
    }

    const agent = mastra?.getAgent('cvStrategyAgent');
    if (!agent) {
      throw new Error('CV Strategy agent not found');
    }

    const strategyPrompt = `Based on the following user profile and job analysis, create a CV strategy plan.

User Profile:
${JSON.stringify(userProfile, null, 2)}

Job Analysis:
${JSON.stringify(inputData.jobAnalysis, null, 2)}

Return a JSON object with the CV strategy.`;

    const response = await agent.generate([
      {
        role: 'user',
        content: strategyPrompt,
      },
    ]);

    // Parse strategy
    let strategy;
    try {
      strategy = JSON.parse(response.text);
    } catch (error) {
      const jsonMatch = response.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        strategy = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse CV strategy result');
      }
    }

    return {
      jobAnalysis: inputData.jobAnalysis,
      jobDescription: inputData.jobDescription,
      strategy,
      preferredFormat: inputData.preferredFormat,
    };
  },
});

const writeCV = createStep({
  id: 'write-cv',
  description: 'Writes the final CV text based on user profile, job analysis, and strategy',
  inputSchema: z.object({
    jobAnalysis: z.any(),
    jobDescription: z.string(),
    strategy: z.any(),
    preferredFormat: z.string().optional(),
  }),
  outputSchema: z.object({
    cvText: z.string().describe('The generated CV text'),
  }),
  execute: async ({ inputData, mastra }) => {
    if (!inputData) {
      throw new Error('Input data not found');
    }

    const userProfile = getUserProfile();
    const format = inputData.preferredFormat || 'Markdown';

    const agent = mastra?.getAgent('cvWriterAgent');
    if (!agent) {
      throw new Error('CV Writer agent not found');
    }

    const cvWriterPrompt = `Write a CV based on the following information:

User Profile:
${JSON.stringify(userProfile, null, 2)}

Job Analysis:
${JSON.stringify(inputData.jobAnalysis, null, 2)}

CV Strategy:
${JSON.stringify(inputData.strategy, null, 2)}

Preferred Format: ${format}

Generate the CV text now.`;

    const response = await agent.generate([
      {
        role: 'user',
        content: cvWriterPrompt,
      },
    ]);

    // Check if the response contains an error
    if (response.text.includes('ERROR:') || response.text.includes('Cannot generate CV')) {
      throw new Error(response.text);
    }

    return {
      cvText: response.text,
    };
  },
});

// Create the workflow
const generateCVWorkflow = createWorkflow({
  id: 'generate-cv-workflow',
  inputSchema: z.object({
    jobDescription: z.string().describe('The job description text to analyze and match against'),
    preferredFormat: z.string().optional().describe('Preferred output format (PDF, DOCX, Markdown). Default: Markdown'),
  }),
  outputSchema: z.object({
    cvText: z.string().describe('The generated CV text'),
  }),
})
  .then(analyzeJobDescription)
  .then(generateCVStrategy)
  .then(writeCV);

generateCVWorkflow.commit();

export { generateCVWorkflow };

