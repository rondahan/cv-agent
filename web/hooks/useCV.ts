import { useCallback } from 'react';
import { useApp } from '@/contexts/AppContext';
import { CVGenerationRequest, CVGenerationResponse, PreviousCV } from '@/types';

/**
 * Custom hook for CV generation and management
 * Handles generating CVs and managing previous CVs
 */
export function useCV() {
  const {
    setCurrentCV,
    setCurrentJobDescription,
    currentFormat,
    setCurrentFormat,
    addPreviousCV,
    setPreviousCVs,
    removePreviousCV,
    isLoading,
    setLoading,
    setError,
    setSuccess,
  } = useApp();

  // Generate a new CV
  const generateCV = useCallback(
    async (jobDescription: string, format: 'PDF' | 'DOCX' | 'Markdown' = 'Markdown'): Promise<string | null> => {
      if (!jobDescription.trim()) {
        setError('Job description cannot be empty');
        return null;
      }

      setLoading(true);
      setError(null);
      setCurrentJobDescription(jobDescription);
      setCurrentFormat(format);

      try {
        const response = await fetch('/api/cv/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            jobDescription,
            preferredFormat: format,
          } as CVGenerationRequest),
        });

        const data: CVGenerationResponse = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Failed to generate CV');
        }

        setCurrentCV(data.cvText);

        // The backend should automatically save to previousCVs via the master agent
        // But we'll also add it here to ensure UI consistency
        const newCV: PreviousCV = {
          dateCreated: new Date().toISOString(),
          jobDescription,
          cvText: data.cvText,
          format,
        };
        addPreviousCV(newCV);

        setSuccess('CV generated successfully');
        setTimeout(() => setSuccess(null), 3000);

        return data.cvText;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        setError(errorMessage);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [setCurrentCV, setCurrentJobDescription, setCurrentFormat, addPreviousCV, setLoading, setError, setSuccess]
  );

  // Fetch all previous CVs
  const fetchPreviousCVs = useCallback(async (): Promise<PreviousCV[]> => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/cv/previous', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch previous CVs');
      }

      const data = await response.json();
      setPreviousCVs(data.cvs || []);
      return data.cvs || [];
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setError(errorMessage);
      return [];
    } finally {
      setLoading(false);
    }
  }, [setPreviousCVs, setLoading, setError]);

  // Delete a previous CV
  const deletePreviousCV = useCallback(
    async (index: number): Promise<boolean> => {
      setError(null);

      try {
        const response = await fetch('/api/cv/previous', {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ index }),
        });

        if (!response.ok) {
          throw new Error('Failed to delete CV');
        }

        removePreviousCV(index);
        setSuccess('CV deleted successfully');
        setTimeout(() => setSuccess(null), 3000);

        return true;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        setError(errorMessage);
        return false;
      }
    },
    [removePreviousCV, setError, setSuccess]
  );

  // Download CV as file
  const downloadCV = useCallback((cvText: string, format: string, filename?: string) => {
    const blob = new Blob([cvText], {
      type: format === 'PDF' ? 'application/pdf' : format === 'DOCX' ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' : 'text/markdown',
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename || `cv-${new Date().toISOString()}.${format.toLowerCase()}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setSuccess('CV downloaded successfully');
    setTimeout(() => setSuccess(null), 3000);
  }, [setSuccess]);

  return {
    generateCV,
    fetchPreviousCVs,
    deletePreviousCV,
    downloadCV,
    isLoading,
  };
}

