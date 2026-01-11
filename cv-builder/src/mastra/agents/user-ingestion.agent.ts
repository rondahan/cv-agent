import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';
import {
  getUserProfileTool,
  setSummaryTool,
  addSkillTool,
  addExperienceTool,
  addProjectTool,
} from '../tools/memory-tools';
import { userIngestionAgentPrompt } from '../prompts/user-ingestion-agent.prompt';

export const userIngestionAgent = new Agent({
  id: 'user-ingestion-agent',
  name: 'User Ingestion Agent',
  instructions: userIngestionAgentPrompt,
  model: 'openrouter/openai/gpt-oss-20b',
  tools: {
    getUserProfileTool,
    setSummaryTool,
    addSkillTool,
    addExperienceTool,
    addProjectTool,
  },
  memory: new Memory(),
});

