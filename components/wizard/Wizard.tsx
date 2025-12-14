import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  SafeAreaView,
  I18nManager,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/wizard/Button';
import { ProgressIndicator } from '@/components/wizard/ProgressIndicator';
import { StepOne } from '@/components/wizard/StepOne';
import { StepTwo } from '@/components/wizard/StepTwo';
import { StepThree } from '@/components/wizard/StepThree';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useI18n } from '@/hooks/use-i18n';
import { useLocalStorage } from '@/hooks/use-local-storage';
import {
  Step1Data,
  Step2Data,
  Step3Data,
  validateStep1,
  validateStep2,
  validateStep3,
} from '@/utils/validation';

interface WizardFormData {
  step1: Partial<Step1Data>;
  step2: Partial<Step2Data>;
  step3: Partial<Step3Data>;
}

interface WizardProps {
  onSubmit?: (data: WizardFormData) => Promise<void>;
  showLanguageToggle?: boolean;
}

const INITIAL_FORM_DATA: WizardFormData = {
  step1: {},
  step2: {},
  step3: {},
};

export function Wizard({ onSubmit, showLanguageToggle = true }: WizardProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { t, language, setLanguage } = useI18n();
  const isRTL = I18nManager.isRTL;

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<WizardFormData>(INITIAL_FORM_DATA);
  const [stepValidation, setStepValidation] = useState({
    step1: false,
    step2: false,
    step3: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);

  const {
    value: savedData,
    setValue: setSavedData,
    removeValue: clearSavedData,
  } = useLocalStorage<WizardFormData>('wizard_form_data', INITIAL_FORM_DATA, {
    debounceMs: 1000,
  });

  const autoSaveTimer = useRef<NodeJS.Timeout>();

  // Load saved data on mount
  useEffect(() => {
    if (savedData && Object.keys(savedData.step1).length > 0) {
      setFormData(savedData);
    }
  }, [savedData]);

  // Auto-save form data when it changes
  useEffect(() => {
    if (autoSaveTimer.current) {
      clearTimeout(autoSaveTimer.current);
    }

    autoSaveTimer.current = setTimeout(() => {
      setSavedData(formData);
    }, 1000);

    return () => {
      if (autoSaveTimer.current) {
        clearTimeout(autoSaveTimer.current);
      }
    };
  }, [formData, setSavedData]);

  const validateCurrentStep = (): boolean => {
    switch (currentStep) {
      case 1:
        const validation1 = validateStep1(formData.step1);
        return validation1.isValid;
      case 2:
        const validation2 = validateStep2(formData.step2);
        return validation2.isValid;
      case 3:
        const validation3 = validateStep3(formData.step3);
        return validation3.isValid;
      default:
        return false;
    }
  };

  const handleNextStep = () => {
    if (!validateCurrentStep()) {
      Alert.alert(t('common.error'), t('errors.validation_failed'));
      return;
    }

    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    if (!validateStep3(formData.step3).isValid) {
      Alert.alert(t('common.error'), t('errors.validation_failed'));
      return;
    }

    try {
      setSubmitting(true);

      if (onSubmit) {
        await onSubmit(formData);
      }

      // Clear saved data after successful submission
      await clearSavedData();
      setFormData(INITIAL_FORM_DATA);
      setCurrentStep(1);
      setSuccessMessage(true);

      // Hide success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage(false);
      }, 3000);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t('errors.submission_failed');
      Alert.alert(t('common.error'), message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStep1Change = (data: Partial<Step1Data>) => {
    setFormData((prev) => ({ ...prev, step1: data }));
  };

  const handleStep2Change = (data: Partial<Step2Data>) => {
    setFormData((prev) => ({ ...prev, step2: data }));
  };

  const handleStep3Change = (data: Partial<Step3Data>) => {
    setFormData((prev) => ({ ...prev, step3: data }));
  };

  const handleStep1Validate = (isValid: boolean) => {
    setStepValidation((prev) => ({ ...prev, step1: isValid }));
  };

  const handleStep2Validate = (isValid: boolean) => {
    setStepValidation((prev) => ({ ...prev, step2: isValid }));
  };

  const handleStep3Validate = (isValid: boolean) => {
    setStepValidation((prev) => ({ ...prev, step3: isValid }));
  };

  const stepLabels = [
    t('wizard.step1'),
    t('wizard.step2'),
    t('wizard.step3'),
  ];

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: colors.background },
        isRTL && styles.containerRTL,
      ]}
    >
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <ThemedText style={styles.headerTitle}>
            {t('wizard.title')}
          </ThemedText>
          {showLanguageToggle && (
            <Button
              testID="language-toggle"
              onPress={() => setLanguage(language === 'en' ? 'ar' : 'en')}
              title={language === 'en' ? 'العربية' : 'English'}
              variant="outline"
              size="small"
            />
          )}
        </View>
      </View>

      <ProgressIndicator
        currentStep={currentStep}
        totalSteps={3}
        labels={stepLabels}
      />

      <View style={styles.stepContainer}>
        {currentStep === 1 && (
          <StepOne
            data={formData.step1}
            onChange={handleStep1Change}
            onValidate={handleStep1Validate}
          />
        )}
        {currentStep === 2 && (
          <StepTwo
            data={formData.step2}
            onChange={handleStep2Change}
            onValidate={handleStep2Validate}
          />
        )}
        {currentStep === 3 && (
          <StepThree
            data={formData.step3}
            category={formData.step2.category}
            onChange={handleStep3Change}
            onValidate={handleStep3Validate}
          />
        )}
      </View>

      <View style={[styles.footer, isRTL && styles.footerRTL]}>
        {currentStep > 1 && (
          <Button
            testID="back-button"
            onPress={handlePreviousStep}
            title={t('wizard.back')}
            variant="secondary"
            size="medium"
            style={styles.footerButton}
          />
        )}
        {currentStep < 3 ? (
          <Button
            testID="next-button"
            onPress={handleNextStep}
            title={t('wizard.next')}
            size="medium"
            style={[
              styles.footerButton,
              currentStep === 1 && styles.fullWidthButton,
            ]}
          />
        ) : (
          <Button
            testID="submit-button"
            onPress={handleSubmit}
            title={t('wizard.submit')}
            size="medium"
            loading={submitting}
            style={[styles.footerButton, styles.fullWidthButton]}
          />
        )}
      </View>

      <Modal visible={successMessage} transparent animationType="fade">
        <View style={styles.successOverlay}>
          <View
            style={[
              styles.successBox,
              { backgroundColor: colors.background },
            ]}
          >
            <ThemedText style={styles.successTitle}>
              {t('success.submission_success')}
            </ThemedText>
            <ThemedText style={styles.successMessage}>
              {t('success.submission_message')}
            </ThemedText>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  containerRTL: {
    flexDirection: 'row-reverse',
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  stepContainer: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 16,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  footerRTL: {
    flexDirection: 'row-reverse',
  },
  footerButton: {
    flex: 1,
  },
  fullWidthButton: {
    flex: 1,
  },
  successOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  successBox: {
    borderRadius: 12,
    paddingHorizontal: 32,
    paddingVertical: 24,
    minWidth: '80%',
    maxWidth: '90%',
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
    color: '#10b981',
  },
  successMessage: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    opacity: 0.8,
  },
});
