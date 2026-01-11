'use client';

import { useState, useRef } from 'react';
import { Upload, FileText, X } from 'lucide-react';
import Button from './ui/Button';
import Card from './ui/Card';

interface JobDescriptionInputProps {
  value: string;
  onChange: (value: string) => void;
  onFileUpload?: (file: File) => void;
}

/**
 * JobDescriptionInput - Component for entering job descriptions
 * Supports text input and optional file upload
 */
export default function JobDescriptionInput({
  value,
  onChange,
  onFileUpload,
}: JobDescriptionInputProps) {
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      const text = await file.text();
      onChange(text);
      if (onFileUpload) {
        onFileUpload(file);
      }
    } else {
      alert('Please upload a .txt file');
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <Card>
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-white mb-2">Job Description</h2>
        <p className="text-gray-400 text-sm">
          Enter or upload a job description to generate a tailored CV
        </p>
      </div>

      <div className="space-y-4">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste the job description here, or upload a .txt file below..."
          className="w-full bg-[#2d2d44] border border-[#3d3d54] rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none min-h-[200px]"
          rows={10}
        />

        <div
          className={`
            border-2 border-dashed rounded-lg p-6 text-center transition-colors
            ${dragActive ? 'border-indigo-500 bg-indigo-500/10' : 'border-[#3d3d54] bg-[#2d2d44]'}
          `}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt"
            onChange={handleChange}
            className="hidden"
          />
          <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
          <p className="text-gray-400 mb-2">
            Drag and drop a .txt file here, or
          </p>
          <Button variant="outline" size="sm" onClick={handleButtonClick}>
            <FileText className="w-4 h-4 mr-2" />
            Browse Files
          </Button>
        </div>

        {value && (
          <div className="flex items-center justify-between p-3 bg-indigo-500/10 border border-indigo-500/30 rounded-lg">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-400" />
              <span className="text-sm text-gray-300">
                {value.length} characters entered
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onChange('')}
            >
              <X className="w-4 h-4 mr-2" />
              Clear
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}

