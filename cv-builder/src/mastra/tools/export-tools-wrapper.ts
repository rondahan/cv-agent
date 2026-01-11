// Export Tools Wrapper - Tools for the agent to export CVs
import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { exportToPDF, exportToDOCX, exportToMarkdown } from './export-tools';
import { getPreviousCVs } from './memory-tools';

export const exportCVTool = createTool({
  id: 'export-cv',
  description: 'Export CV text to a specific format (PDF, DOCX, or Markdown). If cvText is not provided, uses the most recently generated CV.',
  inputSchema: z.object({
    cvText: z.string().optional().describe('The CV text content to export. If not provided, uses the most recent CV from history.'),
    format: z.enum(['PDF', 'DOCX', 'Markdown']).describe('The export format'),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    message: z.string().describe('Success message or error description'),
    format: z.string().optional().describe('The format that was exported'),
    downloadUrl: z.string().optional().describe('Download URL or data URL for the exported file'),
    fileName: z.string().optional().describe('Name of the exported file'),
    cvText: z.string().optional().describe('The exported CV text (for Markdown format)'),
  }),
  execute: async (inputData) => {
    try {
      let { cvText, format } = inputData;
      
      // If cvText not provided, get the most recent CV from history
      if (!cvText) {
        const previousCVs = getPreviousCVs();
        if (previousCVs.length > 0) {
          // Get the most recent CV (last in array)
          cvText = previousCVs[previousCVs.length - 1].cvText;
        } else {
          return {
            success: false,
            message: 'No CV text provided and no previous CV found. Please generate a CV first.',
          };
        }
      }
      
      // Create exports directory if it doesn't exist
      // Use relative path from the project root
      const exportsDir = join(process.cwd(), 'cv-builder/src/mastra/public/exports');
      try {
        await mkdir(exportsDir, { recursive: true });
      } catch (error) {
        // Directory might already exist, ignore
      }
      
      // Generate unique filename with timestamp
      const timestamp = Date.now();
      const sanitizedFormat = format.toLowerCase();
      
      if (format === 'PDF') {
        const pdfBuffer = await exportToPDF(cvText);
        const fileName = `cv-${timestamp}.pdf`;
        const filePath = join(exportsDir, fileName);
        
        // Save file
        await writeFile(filePath, pdfBuffer);
        
        // Create base64 data URL for direct download
        const base64 = pdfBuffer.toString('base64');
        const dataUrl = `data:application/pdf;base64,${base64}`;
        
        return {
          success: true,
          message: 'CV exported to PDF successfully.',
          format: 'PDF',
          downloadUrl: dataUrl,
          fileName: fileName,
        };
      } else if (format === 'DOCX') {
        const docxBuffer = await exportToDOCX(cvText);
        const fileName = `cv-${timestamp}.docx`;
        const filePath = join(exportsDir, fileName);
        
        // Save file
        await writeFile(filePath, docxBuffer);
        
        // Create base64 data URL for direct download
        const base64 = docxBuffer.toString('base64');
        const dataUrl = `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${base64}`;
        
        return {
          success: true,
          message: 'CV exported to DOCX successfully.',
          format: 'DOCX',
          downloadUrl: dataUrl,
          fileName: fileName,
        };
      } else if (format === 'Markdown') {
        const markdown = exportToMarkdown(cvText);
        const fileName = `cv-${timestamp}.md`;
        const filePath = join(exportsDir, fileName);
        
        // Save file
        await writeFile(filePath, markdown, 'utf-8');
        
        return {
          success: true,
          message: 'CV formatted as Markdown.',
          format: 'Markdown',
          downloadUrl: `data:text/markdown;charset=utf-8,${encodeURIComponent(markdown)}`,
          fileName: fileName,
          cvText: markdown,
        };
      } else {
        return {
          success: false,
          message: `Unsupported format: ${format}. Supported formats are PDF, DOCX, and Markdown.`,
        };
      }
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to export CV',
      };
    }
  },
});

