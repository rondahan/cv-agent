import 'dotenv/config';

import { Mastra } from '@mastra/core/mastra';
import { PinoLogger } from '@mastra/loggers';
import { LibSQLStore } from '@mastra/libsql';
import { Observability } from '@mastra/observability';
import { weatherWorkflow } from './workflows/weather-workflow';
import { generateCVWorkflow } from './workflows/generate-cv.workflow';
import { weatherAgent } from './agents/weather-agent';
import { userIngestionAgent } from './agents/user-ingestion.agent';
import { jdAnalyzerAgent } from './agents/jd-analyzer.agent';
import { cvStrategyAgent } from './agents/cv-strategy.agent';
import { cvWriterAgent } from './agents/cv-writer.agent';
import {masterAgent} from './agents/master-agent';
import { toolCallAppropriatenessScorer, completenessScorer, translationScorer } from './scorers/weather-scorer';

export const mastra = new Mastra({
  workflows: { weatherWorkflow, generateCVWorkflow },
  agents: {
    weatherAgent,
    userIngestionAgent,
    jdAnalyzerAgent,
    cvStrategyAgent,
    cvWriterAgent,
    masterAgent,
  },
  scorers: { toolCallAppropriatenessScorer, completenessScorer, translationScorer },
  storage: new LibSQLStore({
    id: "mastra-storage",
    // stores observability, scores, ... into memory storage, if it needs to persist, change to file:../mastra.db
    url: ":memory:",
  }),
  logger: new PinoLogger({
    name: 'Mastra',
    level: 'info',
  }),
  observability: new Observability({
    // Enables DefaultExporter and CloudExporter for tracing
    default: { enabled: true },
  }),
});

// Export masterAgent directly for easier access
export { masterAgent };
