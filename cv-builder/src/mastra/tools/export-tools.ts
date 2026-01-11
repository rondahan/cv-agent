// Export Tools - Functions to convert CV text into formatted outputs
// These are pure formatting tools, separate from business logic

/**
 * Exports CV text to PDF format
 * @param text - The CV text content (plain text or markdown)
 * @returns Buffer containing the PDF file
 * 
 * Requires: npm install pdfkit
 * Library: pdfkit (https://pdfkit.org/)
 */
export async function exportToPDF(text: string): Promise<Buffer> {
  try {
    // Dynamic import to handle case where library is not installed
    const PDFDocument = (await import('pdfkit')).default;
    
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      const doc = new PDFDocument({ margin: 50 });
      
      // Collect PDF data
      doc.on('data', (chunk: Buffer) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);
      
      // Convert text to lines and add to PDF
      const lines = text.split('\n');
      lines.forEach((line) => {
        // Simple formatting: detect headers (lines starting with #)
        if (line.startsWith('# ')) {
          doc.fontSize(18).font('Helvetica-Bold').text(line.substring(2), { paragraphGap: 5 });
        } else if (line.startsWith('## ')) {
          doc.fontSize(14).font('Helvetica-Bold').text(line.substring(3), { paragraphGap: 3 });
        } else if (line.startsWith('- ') || line.startsWith('* ')) {
          doc.fontSize(10).font('Helvetica').text(`• ${line.substring(2)}`, { paragraphGap: 2, indent: 20 });
        } else if (line.trim()) {
          doc.fontSize(10).font('Helvetica').text(line, { paragraphGap: 2 });
        } else {
          doc.moveDown(0.5);
        }
      });
      
      doc.end();
    });
  } catch (error) {
    if (error instanceof Error && error.message.includes('Cannot find module')) {
      throw new Error('PDF export requires pdfkit library. Install with: npm install pdfkit @types/pdfkit');
    }
    throw error;
  }
}

/**
 * Exports CV text to DOCX format
 * @param text - The CV text content (plain text or markdown)
 * @returns Buffer containing the DOCX file
 * 
 * Requires: npm install docx
 * Library: docx (https://github.com/dolanmiu/docx)
 */
export async function exportToDOCX(text: string): Promise<Buffer> {
  try {
    // Dynamic import to handle case where library is not installed
    const { Document, Packer, Paragraph, TextRun, HeadingLevel } = await import('docx');
    
    // Convert text to DOCX paragraphs
    const lines = text.split('\n');
    const paragraphs: Paragraph[] = [];
    
    lines.forEach((line) => {
      if (line.startsWith('# ')) {
        paragraphs.push(
          new Paragraph({
            text: line.substring(2),
            heading: HeadingLevel.HEADING_1,
            spacing: { after: 200 },
          })
        );
      } else if (line.startsWith('## ')) {
        paragraphs.push(
          new Paragraph({
            text: line.substring(3),
            heading: HeadingLevel.HEADING_2,
            spacing: { after: 150 },
          })
        );
      } else if (line.startsWith('- ') || line.startsWith('* ')) {
        paragraphs.push(
          new Paragraph({
            text: line.substring(2),
            bullet: { level: 0 },
            spacing: { after: 100 },
          })
        );
      } else if (line.trim()) {
        paragraphs.push(
          new Paragraph({
            children: [new TextRun(line)],
            spacing: { after: 100 },
          })
        );
      } else {
        paragraphs.push(
          new Paragraph({
            text: '',
            spacing: { after: 50 },
          })
        );
      }
    });
    
    const doc = new Document({
      sections: [
        {
          properties: {},
          children: paragraphs,
        },
      ],
    });
    
    return await Packer.toBuffer(doc);
  } catch (error) {
    if (error instanceof Error && error.message.includes('Cannot find module')) {
      throw new Error('DOCX export requires docx library. Install with: npm install docx');
    }
    throw error;
  }
}

/**
 * Exports CV text to Markdown format
 * @param text - The CV text content
 * @returns Formatted markdown string
 * 
 * This function ensures proper markdown formatting and structure
 */
export function exportToMarkdown(text: string): string {
  // Ensure proper markdown formatting
  // Add proper spacing between sections
  let markdown = text;
  
  // Ensure sections are separated by blank lines
  markdown = markdown.replace(/\n(#{1,2}\s)/g, '\n\n$1');
  
  // Ensure bullet lists have proper spacing
  markdown = markdown.replace(/(\n- .+)\n([^-#\n])/g, '$1\n\n$2');
  
  // Clean up excessive blank lines (max 2 consecutive)
  markdown = markdown.replace(/\n{3,}/g, '\n\n');
  
  // Trim and return
  return markdown.trim() + '\n';
}

