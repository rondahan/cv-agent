import { useCallback, useEffect } from 'react';
import { useApp } from '@/contexts/AppContext';
import { UserProfile, ProfileUpdateAction, ProfileResponse } from '@/types';

/**
 * Custom hook for managing user profile
 * Handles fetching and updating profile data
 */
export function useProfile() {
  const {
    profile,
    setProfile,
    isLoadingProfile,
    setLoadingProfile,
    setError,
    setSuccess,
  } = useApp();

  // Fetch profile from API
  const fetchProfile = useCallback(async (): Promise<UserProfile | null> => {
    setLoadingProfile(true);
    setError(null);

    try {
      const response = await fetch('/api/profile', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data: ProfileResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch profile');
      }

      setProfile(data.profile);
      return data.profile;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      setError(errorMessage);
      return null;
    } finally {
      setLoadingProfile(false);
    }
  }, [setProfile, setLoadingProfile, setError]);

  // Update profile via API
  const updateProfile = useCallback(
    async (action: ProfileUpdateAction): Promise<boolean> => {
      setError(null);

      try {
        const response = await fetch('/api/profile', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(action),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Failed to update profile');
        }

        // Refresh profile after update
        await fetchProfile();
        setSuccess('Profile updated successfully');
        setTimeout(() => setSuccess(null), 3000);

        return true;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
        setError(errorMessage);
        return false;
      }
    },
    [fetchProfile, setError, setSuccess]
  );

  // Convenience methods for common updates
  const setSummary = useCallback(
    (summary: string) => updateProfile({ action: 'setSummary', data: { summary } }),
    [updateProfile]
  );

  const addSkill = useCallback(
    (skill: string) => updateProfile({ action: 'addSkill', data: { skill } }),
    [updateProfile]
  );

  const addExperience = useCallback(
    (experience: {
      role: string;
      company: string;
      startDate: string;
      endDate: string;
      bullets: string[];
    }) => updateProfile({ action: 'addExperience', data: experience }),
    [updateProfile]
  );

  const addProject = useCallback(
    (project: {
      name: string;
      description: string;
      technologies: string[];
    }) => updateProfile({ action: 'addProject', data: project }),
    [updateProfile]
  );

  // Auto-fetch profile on mount
  useEffect(() => {
    if (!profile) {
      fetchProfile();
    }
  }, []); // Only run once on mount

  return {
    profile,
    fetchProfile,
    updateProfile,
    setSummary,
    addSkill,
    addExperience,
    addProject,
    isLoading: isLoadingProfile,
  };
}

