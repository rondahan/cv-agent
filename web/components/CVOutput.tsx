'use client';

import { Download, FileText, FileCode, File } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { useCV } from '@/hooks/useCV';
import Button from './ui/Button';
import Card from './ui/Card';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/**
 * CVOutput - Displays generated CV and provides export options
 * Supports viewing CV in different formats and downloading
 */
export default function CVOutput() {
  const { currentCV, currentFormat, currentJobDescription } = useApp();
  const { downloadCV } = useCV();

  if (!currentCV) {
    return (
      <Card>
        <div className="text-center py-12">
          <FileText className="w-16 h-16 mx-auto mb-4 text-gray-500" />
          <p className="text-gray-400 text-lg">No CV generated yet</p>
          <p className="text-gray-500 text-sm mt-2">
            Enter a job description and generate a CV to see it here
          </p>
        </div>
      </Card>
    );
  }

  const handleDownload = (format: 'PDF' | 'DOCX' | 'Markdown') => {
    downloadCV(currentCV, format, `cv-${new Date().toISOString()}.${format.toLowerCase()}`);
  };

  return (
    <Card className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <h2 className="text-2xl font-bold text-white">Generated CV</h2>
        <div className="flex gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDownload('Markdown')}
          >
            <FileCode className="w-4 h-4 mr-2" />
            Download MD
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDownload('DOCX')}
          >
            <FileText className="w-4 h-4 mr-2" />
            Download DOCX
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleDownload('PDF')}
          >
            <File className="w-4 h-4 mr-2" />
            Download PDF
          </Button>
        </div>
      </div>

      <div className="mb-4 p-3 bg-[#2d2d44] rounded-lg flex-shrink-0">
        <p className="text-sm text-gray-400 mb-1">Format: {currentFormat}</p>
        {currentJobDescription && (
          <details className="mt-2">
            <summary className="text-sm text-indigo-400 cursor-pointer hover:text-indigo-300">
              View Job Description
            </summary>
            <div className="mt-2 p-3 bg-[#1a1a2e] rounded text-sm text-gray-300 whitespace-pre-wrap max-h-40 overflow-y-auto">
              {currentJobDescription}
            </div>
          </details>
        )}
      </div>

      <div className="bg-[#1a1a2e] border border-[#2d2d44] rounded-lg p-6 flex-1 overflow-y-auto min-h-0">
        {currentFormat === 'Markdown' ? (
          <div className="prose prose-invert max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {currentCV}
            </ReactMarkdown>
          </div>
        ) : (
          <pre className="text-gray-300 whitespace-pre-wrap font-mono text-sm">
            {currentCV}
          </pre>
        )}
      </div>
    </Card>
  );
}

