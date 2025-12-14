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
import { Picker } from '@/components/wizard/Picker';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useI18n } from '@/hooks/use-i18n';
import { Step2Data, validateStep2 } from '@/utils/validation';

interface StepTwoProps {
  data: Partial<Step2Data>;
  onChange: (data: Partial<Step2Data>) => void;
  onValidate?: (isValid: boolean) => void;
}

export function StepTwo({ data, onChange, onValidate }: StepTwoProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { t } = useI18n();
  const [errors, setErrors] = useState<Map<string, string>>(new Map());
  const isRTL = I18nManager.isRTL;

  const categoryOptions = [
    { label: t('step2.categories.mental_health'), value: 'mental_health' },
    { label: t('step2.categories.crisis'), value: 'crisis' },
    { label: t('step2.categories.counseling'), value: 'counseling' },
    { label: t('step2.categories.grief'), value: 'grief' },
    { label: t('step2.categories.relationship'), value: 'relationship' },
    { label: t('step2.categories.other'), value: 'other' },
  ];

  const urgencyOptions = [
    { label: t('step2.urgencies.low'), value: 'low' },
    { label: t('step2.urgencies.medium'), value: 'medium' },
    { label: t('step2.urgencies.high'), value: 'high' },
  ];

  const handleFieldChange = (field: keyof Step2Data, value: string) => {
    const newData = { ...data, [field]: value };
    onChange(newData);

    // Real-time validation
    const validation = validateStep2(newData);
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
          <ThemedText style={styles.title}>{t('step2.title')}</ThemedText>
          <ThemedText style={styles.description}>
            {t('step2.description')}
          </ThemedText>

          <View style={styles.form}>
            <Picker
              testID="category-picker"
              label={t('step2.category')}
              placeholder={t('step2.category_placeholder')}
              value={data.category || ''}
              options={categoryOptions}
              onValueChange={(value) => handleFieldChange('category', value)}
              error={getErrorMessage('category')}
              required
            />

            <FormInput
              testID="description-input"
              label={t('step2.description_field')}
              placeholder={t('step2.description_placeholder')}
              value={data.description || ''}
              onChangeText={(value) => handleFieldChange('description', value)}
              error={getErrorMessage('description')}
              multiline
              required
            />

            <Picker
              testID="urgency-picker"
              label={t('step2.urgency')}
              placeholder={t('step2.urgency_error')}
              value={data.urgency || ''}
              options={urgencyOptions}
              onValueChange={(value) => handleFieldChange('urgency', value)}
              error={getErrorMessage('urgency')}
              required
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
