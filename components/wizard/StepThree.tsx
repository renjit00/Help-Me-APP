import React, { useState, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  I18nManager,
  KeyboardAvoidingView,
  Platform,
  Modal,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { FormInput } from '@/components/wizard/FormInput';
import { Button } from '@/components/wizard/Button';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useI18n } from '@/hooks/use-i18n';
import { Step3Data, validateStep3 } from '@/utils/validation';
import { getOpenAIService } from '@/services/openai';

interface StepThreeProps {
  data: Partial<Step3Data>;
  category?: string;
  onChange: (data: Partial<Step3Data>) => void;
  onValidate?: (isValid: boolean) => void;
}

export function StepThree({
  data,
  category = '',
  onChange,
  onValidate,
}: StepThreeProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const { t } = useI18n();
  const [errors, setErrors] = useState<Map<string, string>>(new Map());
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const isRTL = I18nManager.isRTL;

  const handleFieldChange = (field: keyof Step3Data, value: string) => {
    const newData = { ...data, [field]: value };
    onChange(newData);

    // Real-time validation
    const validation = validateStep3(newData);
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

  const handleAiAssistance = useCallback(async () => {
    if (!data.message || data.message.trim().length === 0) {
      setAiError(t('step3.aiError'));
      return;
    }

    try {
      setAiLoading(true);
      setAiError(null);
      const openaiService = getOpenAIService();

      const improvedMessage = await openaiService.generateMessage(
        category,
        data.message
      );

      // Update the message with the improved version
      handleFieldChange('message', improvedMessage);

      setShowSuggestions(false);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : t('step3.aiError');
      setAiError(errorMessage);
      console.error('AI assistance error:', error);
    } finally {
      setAiLoading(false);
    }
  }, [data.message, category, t]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>
        <View style={[styles.content, isRTL && styles.contentRTL]}>
          <ThemedText style={styles.title}>{t('step3.title')}</ThemedText>
          <ThemedText style={styles.description}>
            {t('step3.description')}
          </ThemedText>

          <View style={styles.form}>
            <View style={styles.messageContainer}>
              <FormInput
                testID="message-input"
                label={t('step3.message')}
                placeholder={t('step3.message_placeholder')}
                value={data.message || ''}
                onChangeText={(value) => handleFieldChange('message', value)}
                error={getErrorMessage('message')}
                multiline
                maxLength={2000}
                showCharCount
                required
              />

              {data.message && (
                <Button
                  testID="ai-button"
                  onPress={handleAiAssistance}
                  title={t('step3.aiButton')}
                  variant="outline"
                  size="small"
                  loading={aiLoading}
                  style={styles.aiButton}
                />
              )}

              {aiError && (
                <ThemedText style={styles.aiErrorText}>{aiError}</ThemedText>
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={showSuggestions}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSuggestions(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.suggestionsModal,
              { backgroundColor: colors.background },
            ]}
          >
            <View style={styles.modalHeader}>
              <ThemedText style={styles.modalTitle}>
                {t('step3.aiButton')}
              </ThemedText>
              <TouchableOpacity
                onPress={() => setShowSuggestions(false)}
                style={styles.closeButton}
              >
                <ThemedText style={styles.closeButtonText}>✕</ThemedText>
              </TouchableOpacity>
            </View>

            {aiLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.tint} />
                <ThemedText style={styles.loadingText}>
                  {t('step3.aiLoading')}
                </ThemedText>
              </View>
            ) : (
              <ScrollView style={styles.suggestionsContent}>
                {suggestions.map((suggestion, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.suggestionItem,
                      { borderBottomColor: colors.icon },
                    ]}
                    onPress={() => {
                      handleFieldChange(
                        'message',
                        data.message + ' ' + suggestion
                      );
                      setShowSuggestions(false);
                    }}
                  >
                    <ThemedText style={styles.suggestionText}>
                      {suggestion}
                    </ThemedText>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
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
  messageContainer: {
    gap: 12,
  },
  aiButton: {
    marginTop: 12,
  },
  aiErrorText: {
    color: '#ef4444',
    fontSize: 12,
    marginTop: 8,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  suggestionsModal: {
    maxHeight: '70%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 0,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 24,
    fontWeight: '300',
  },
  suggestionsContent: {
    maxHeight: '100%',
  },
  suggestionItem: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  suggestionText: {
    fontSize: 15,
    lineHeight: 22,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 32,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
  },
});
