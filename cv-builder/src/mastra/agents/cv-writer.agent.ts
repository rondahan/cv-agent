import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';
import { cvWriterAgentPrompt } from '../prompts/cv-writer-agent.prompt';

export const cvWriterAgent = new Agent({
  id: 'cv-writer-agent',
  name: 'CV Writer Agent',
  instructions: cvWriterAgentPrompt,
  model: 'openrouter/openai/gpt-oss-20b',
  memory: new Memory(),
});

