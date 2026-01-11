'use client';

import { useEffect, useState } from 'react';
import { FileText, Download, Trash2, Eye, Calendar } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { useCV } from '@/hooks/useCV';
import { PreviousCV } from '@/types';
import Button from './ui/Button';
import Card from './ui/Card';

/**
 * PreviousCVsList - Displays list of previously generated CVs
 * Supports viewing, downloading, and deleting CVs
 */
export default function PreviousCVsList() {
  const { previousCVs, setCurrentCV, setCurrentFormat, setCurrentJobDescription } = useApp();
  const { fetchPreviousCVs, deletePreviousCV, downloadCV } = useCV();
  const [viewingCV, setViewingCV] = useState<PreviousCV | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadCVs = async () => {
      setIsLoading(true);
      await fetchPreviousCVs();
      setIsLoading(false);
    };
    loadCVs();
  }, []);

  const handleView = (cv: PreviousCV) => {
    setViewingCV(cv);
    setCurrentCV(cv.cvText);
    setCurrentFormat(cv.format as 'PDF' | 'DOCX' | 'Markdown');
    setCurrentJobDescription(cv.jobDescription);
  };

  const handleDownload = (cv: PreviousCV) => {
    downloadCV(cv.cvText, cv.format, `cv-${cv.dateCreated}.${cv.format.toLowerCase()}`);
  };

  const handleDelete = async (index: number) => {
    if (confirm('Are you sure you want to delete this CV?')) {
      await deletePreviousCV(index);
      if (viewingCV && previousCVs[index] === viewingCV) {
        setViewingCV(null);
        setCurrentCV(null);
      }
    }
  };

  if (isLoading) {
    return (
      <Card>
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading previous CVs...</p>
        </div>
      </Card>
    );
  }

  if (previousCVs.length === 0) {
    return (
      <Card>
        <div className="text-center py-12">
          <FileText className="w-16 h-16 mx-auto mb-4 text-gray-500" />
          <p className="text-gray-400 text-lg">No previous CVs</p>
          <p className="text-gray-500 text-sm mt-2">
            Generate a CV to see it appear here
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-2xl font-bold text-white mb-4">Previous CVs</h2>
        <div className="space-y-3">
          {previousCVs.map((cv, index) => (
            <div
              key={index}
              className="p-4 bg-[#2d2d44] rounded-lg border border-[#3d3d54] hover:border-indigo-500/50 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="w-5 h-5 text-indigo-400" />
                    <span className="font-semibold text-white">
                      CV #{previousCVs.length - index}
                    </span>
                    <span className="px-2 py-1 bg-indigo-500/20 text-indigo-300 rounded text-xs border border-indigo-500/30">
                      {cv.format}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(cv.dateCreated).toLocaleString()}</span>
                  </div>
                  <p className="text-sm text-gray-300 line-clamp-2">
                    {cv.jobDescription.substring(0, 150)}
                    {cv.jobDescription.length > 150 ? '...' : ''}
                  </p>
                </div>
                <div className="flex gap-2 ml-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleView(cv)}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDownload(cv)}
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(index)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {viewingCV && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-white">Viewing CV</h3>
            <Button variant="outline" size="sm" onClick={() => setViewingCV(null)}>
              Close
            </Button>
          </div>
          <div className="bg-[#1a1a2e] border border-[#2d2d44] rounded-lg p-6 max-h-[600px] overflow-y-auto">
            <pre className="text-gray-300 whitespace-pre-wrap font-mono text-sm">
              {viewingCV.cvText}
            </pre>
          </div>
        </Card>
      )}
    </div>
  );
}

