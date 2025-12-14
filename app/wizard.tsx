import React, { useEffect } from 'react';
import { Alert, View, StyleSheet } from 'react-native';
import { Wizard } from '@/components/wizard/Wizard';
import { initializeOpenAI } from '@/services/openai';
import { useI18n } from '@/hooks/use-i18n';

interface WizardFormData {
  step1: {
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
  };
  step2: {
    category?: string;
    description?: string;
    urgency?: string;
  };
  step3: {
    message?: string;
  };
}

export default function WizardScreen() {
  const { t } = useI18n();

  // Initialize OpenAI service
  useEffect(() => {
    const initializeServices = async () => {
      try {
        // In a real application, you would get the API key from:
        // 1. Environment variables via process.env or expo-constants
        // 2. A configuration file
        // 3. The app's configuration system
        // For now, we'll check if the OPENAI_API_KEY environment variable is set
        const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY || '';

        if (apiKey) {
          initializeOpenAI(apiKey);
        }
      } catch (error) {
        console.error('Failed to initialize services:', error);
      }
    };

    initializeServices();
  }, []);

  const handleWizardSubmit = async (data: WizardFormData): Promise<void> => {
    try {
      // In a real application, you would send this data to your backend
      console.log('Submitting wizard data:', data);

      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Here you would typically:
      // 1. Send the data to your backend API
      // 2. Handle any server-side validation
      // 3. Store the submission record
      // 4. Send confirmation emails
      // Example:
      // const response = await fetch('/api/support-requests', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify(data),
      // });
      // if (!response.ok) throw new Error('Submission failed');

      return Promise.resolve();
    } catch (error) {
      throw error;
    }
  };

  return (
    <View style={styles.container}>
      <Wizard onSubmit={handleWizardSubmit} showLanguageToggle={true} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
