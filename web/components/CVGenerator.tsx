'use client';

import { useState } from 'react';
import { FileText, Loader2, Download } from 'lucide-react';
import Button from './ui/Button';
import Card from './ui/Card';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function CVGenerator() {
  const [jobDescription, setJobDescription] = useState('');
  const [format, setFormat] = useState('Markdown');
  const [cvText, setCvText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generateCV = async () => {
    if (!jobDescription.trim()) {
      setError('Please enter a job description');
      return;
    }

    setLoading(true);
    setError('');
    setCvText('');

    try {
      const response = await fetch('/api/cv/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jobDescription,
          preferredFormat: format,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setCvText(data.cvText);
      } else {
        setError(data.error || 'Failed to generate CV');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const downloadCV = () => {
    const blob = new Blob([cvText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cv-${new Date().getTime()}.${format.toLowerCase() === 'markdown' ? 'md' : 'txt'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Card variant="gradient">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">CV Generator</h2>
            <p className="text-gray-400">Generate a tailored CV based on job description</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Job Description
            </label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here..."
              className="w-full bg-[#2d2d44] border border-[#3d3d54] rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              rows={8}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Output Format
            </label>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full bg-[#2d2d44] border border-[#3d3d54] rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="Markdown">Markdown</option>
              <option value="PDF">PDF</option>
              <option value="DOCX">DOCX</option>
            </select>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-lg p-4 text-red-400">
              {error}
            </div>
          )}

          <Button
            onClick={generateCV}
            disabled={loading || !jobDescription.trim()}
            className="w-full"
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin mr-2" />
                Generating CV...
              </>
            ) : (
              <>
                <FileText className="w-5 h-5 mr-2" />
                Generate CV
              </>
            )}
          </Button>
        </div>
      </Card>

      {cvText && (
        <Card variant="gradient">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white">Generated CV</h3>
            <Button onClick={downloadCV} variant="accent" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div>
          <div className="bg-[#0f0f23] rounded-lg p-6 border border-[#2d2d44] overflow-auto max-h-[600px]">
            <div className="prose prose-invert max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{cvText}</ReactMarkdown>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

