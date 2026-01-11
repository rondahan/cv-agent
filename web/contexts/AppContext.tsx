'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { Message, UserProfile, PreviousCV } from '@/types';

interface AppContextType {
  // Conversation state
  messages: Message[];
  addMessage: (message: Message) => void;
  clearMessages: () => void;
  
  // Profile state
  profile: UserProfile | null;
  setProfile: (profile: UserProfile) => void;
  isLoadingProfile: boolean;
  setLoadingProfile: (loading: boolean) => void;
  
  // CV Generation state
  currentCV: string | null;
  setCurrentCV: (cv: string | null) => void;
  currentJobDescription: string;
  setCurrentJobDescription: (jd: string) => void;
  currentFormat: 'PDF' | 'DOCX' | 'Markdown';
  setCurrentFormat: (format: 'PDF' | 'DOCX' | 'Markdown') => void;
  
  // Previous CVs state
  previousCVs: PreviousCV[];
  setPreviousCVs: (cvs: PreviousCV[]) => void;
  addPreviousCV: (cv: PreviousCV) => void;
  removePreviousCV: (index: number) => void;
  
  // UI state
  isLoading: boolean;
  setLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;
  success: string | null;
  setSuccess: (success: string | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoadingProfile, setLoadingProfile] = useState(false);
  const [currentCV, setCurrentCV] = useState<string | null>(null);
  const [currentJobDescription, setCurrentJobDescription] = useState('');
  const [currentFormat, setCurrentFormat] = useState<'PDF' | 'DOCX' | 'Markdown'>('Markdown');
  const [previousCVs, setPreviousCVs] = useState<PreviousCV[]>([]);
  const [isLoading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const addMessage = useCallback((message: Message) => {
    setMessages((prev) => [...prev, message]);
  }, []);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  const addPreviousCV = useCallback((cv: PreviousCV) => {
    setPreviousCVs((prev) => [...prev, cv]);
  }, []);

  const removePreviousCV = useCallback((index: number) => {
    setPreviousCVs((prev) => prev.filter((_, i) => i !== index));
  }, []);

  return (
    <AppContext.Provider
      value={{
        messages,
        addMessage,
        clearMessages,
        profile,
        setProfile,
        isLoadingProfile,
        setLoadingProfile,
        currentCV,
        setCurrentCV,
        currentJobDescription,
        setCurrentJobDescription,
        currentFormat,
        setCurrentFormat,
        previousCVs,
        setPreviousCVs,
        addPreviousCV,
        removePreviousCV,
        isLoading,
        setLoading,
        error,
        setError,
        success,
        setSuccess,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

