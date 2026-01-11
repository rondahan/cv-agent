'use client';

import { useState } from 'react';
import Navigation from '@/components/Navigation';
import JobDescriptionInput from '@/components/JobDescriptionInput';
import CVOutput from '@/components/CVOutput';
import { useCV } from '@/hooks/useCV';
import { useApp } from '@/contexts/AppContext';
import Button from '@/components/ui/Button';
import { Loader2, Sparkles } from 'lucide-react';

export default function CVPage() {
  const { currentJobDescription, currentFormat, setCurrentJobDescription, setCurrentFormat } = useApp();
  const { generateCV, isLoading } = useCV();
  const [localJD, setLocalJD] = useState('');

  const handleGenerate = async () => {
    const jd = localJD || currentJobDescription;
    if (jd.trim()) {
      await generateCV(jd, currentFormat);
    }
  };

  return (
    <div className="min-h-screen relative z-10 w-full">
      <Navigation />
      <main className="w-full h-[calc(100vh-4rem)] flex flex-col px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Generate CV
          </h1>
          <p className="text-gray-400 text-lg">
            Create a tailored CV based on a job description
          </p>
        </div>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0">
          <div className="space-y-6 overflow-y-auto">
            <JobDescriptionInput
              value={localJD}
              onChange={setLocalJD}
            />

            <div className="flex items-center gap-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Output Format
                </label>
                <select
                  value={currentFormat}
                  onChange={(e) => setCurrentFormat(e.target.value as 'PDF' | 'DOCX' | 'Markdown')}
                  className="w-full bg-[#2d2d44] border border-[#3d3d54] rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Markdown">Markdown</option>
                  <option value="DOCX">DOCX</option>
                  <option value="PDF">PDF</option>
                </select>
              </div>
              <div className="flex items-end">
                <Button
                  onClick={handleGenerate}
                  disabled={isLoading || !localJD.trim()}
                  size="lg"
                  className="min-w-[200px]"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Generate CV
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
          <div className="overflow-y-auto">
            <CVOutput />
          </div>
        </div>
      </main>
    </div>
  );
}
