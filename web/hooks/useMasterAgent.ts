import { useCallback } from 'react';
import { useApp } from '@/contexts/AppContext';
import { AgentResponse } from '@/types';

/**
 * Custom hook for interacting with the Master Agent API
 * Handles conversational chat with the AI agent
 */
export function useMasterAgent() {
  const { addMessage, setLoading, setError, setSuccess } = useApp();

  const sendMessage = useCallback(async (message: string): Promise<AgentResponse | null> => {
    if (!message.trim()) {
      setError('Message cannot be empty');
      return null;
    }

    setLoading(true);
    setError(null);

    // Add user message to context immediately
    addMessage({
      role: 'user',
      content: message,
      timestamp: new Date(),
    });

    try {
      const response = await fetch('/api/agent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      });

      const data: AgentResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to get response from agent');
      }

      // Add assistant response to context
      addMessage({
        role: 'assistant',
        content: data.text,
        timestamp: new Date(),
      });

      setSuccess('Message sent successfully');
      setTimeout(() => setSuccess(null), 3000);

      return data;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setError(errorMessage);

      // Add error message to chat
      addMessage({
        role: 'assistant',
        content: `Error: ${errorMessage}`,
        timestamp: new Date(),
      });

      return null;
    } finally {
      setLoading(false);
    }
  }, [addMessage, setLoading, setError, setSuccess]);

  return { sendMessage };
}

