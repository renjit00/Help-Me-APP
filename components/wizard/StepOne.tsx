import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  I18nManager,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { FormInput } from '@/components/wizard/FormInput';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useI18n } from '@/hooks/use-i18n';
import { Step1Data, validateStep1, ValidationError } from '@/utils/validation';

interface StepOneProps {
  data: Partial<Step1Data>;
  onChange: (data: Partial<Step1Data>) => void;
  onValidate?: (isValid: boolean) => void;
}

export function StepOne({ data, onChange, onValidate }: StepOneProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { t } = useI18n();
  const [errors, setErrors] = useState<Map<string, string>>(new Map());
  const isRTL = I18nManager.isRTL;

  const handleFieldChange = (field: keyof Step1Data, value: string) => {
    const newData = { ...data, [field]: value };
    onChange(newData);

    // Real-time validation
    const validation = validateStep1(newData);
    const newErrors = new Map<string, string>();
    validation.errors.forEach((error) => {
      newErrors.set(error.field, t(error.message));
    });
    setErrors(newErrors);

    // Notify parent of validation status
    onValidate?.(validation.isValid);
  };

  const getErrorMessage = (field: string): string | undefined => {
    return errors.get(field);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
        <View style={[styles.content, isRTL && styles.contentRTL]}>
          <ThemedText style={styles.title}>{t('step1.title')}</ThemedText>
          <ThemedText style={styles.description}>
            {t('step1.description')}
          </ThemedText>

          <View style={styles.form}>
            <FormInput
              testID="firstName-input"
              label={t('step1.firstName')}
              placeholder={t('step1.firstName_placeholder')}
              value={data.firstName || ''}
              onChangeText={(value) => handleFieldChange('firstName', value)}
              error={getErrorMessage('firstName')}
              required
            />

            <FormInput
              testID="lastName-input"
              label={t('step1.lastName')}
              placeholder={t('step1.lastName_placeholder')}
              value={data.lastName || ''}
              onChangeText={(value) => handleFieldChange('lastName', value)}
              error={getErrorMessage('lastName')}
              required
            />

            <FormInput
              testID="email-input"
              label={t('step1.email')}
              placeholder={t('step1.email_placeholder')}
              value={data.email || ''}
              onChangeText={(value) => handleFieldChange('email', value)}
              error={getErrorMessage('email')}
              keyboardType="email-address"
              required
            />

            <FormInput
              testID="phone-input"
              label={t('step1.phone')}
              placeholder={t('step1.phone_placeholder')}
              value={data.phone || ''}
              onChangeText={(value) => handleFieldChange('phone', value)}
              error={getErrorMessage('phone')}
              keyboardType="phone-pad"
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  contentRTL: {
    flexDirection: 'column-reverse',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    marginTop: 24,
  },
  description: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 24,
    lineHeight: 20,
  },
  form: {
    gap: 0,
  },
});
