import { useEffect } from 'react';

const STORAGE_KEY = 'booking_form_draft';

export const useFormPersistence = (watch, setValue, reset) => {
  // Save form data to localStorage
  const saveFormData = (data) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        ...data,
        timestamp: Date.now()
      }));
    } catch (error) {
      console.error('Failed to save form data:', error);
    }
  };

  // Load form data from localStorage
  const loadFormData = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        // Check if data is not older than 24 hours
        if (Date.now() - data.timestamp < 24 * 60 * 60 * 1000) {
          delete data.timestamp;
          return data;
        } else {
          clearFormData();
        }
      }
    } catch (error) {
      console.error('Failed to load form data:', error);
    }
    return null;
  };

  // Clear saved form data
  const clearFormData = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to clear form data:', error);
    }
  };

  // Check if there's saved data
  const hasSavedData = () => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved !== null;
  };

  // Auto-save form data when it changes
  useEffect(() => {
    const subscription = watch((data) => {
      // Only save if there's meaningful data
      if (data.applicantFullName || data.applicantEmail || data.propertyId) {
        saveFormData(data);
      }
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  return {
    saveFormData,
    loadFormData,
    clearFormData,
    hasSavedData
  };
};