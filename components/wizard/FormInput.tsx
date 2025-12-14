import React, { useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  I18nManager,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface FormInputProps {
  label: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  multiline?: boolean;
  maxLength?: number;
  editable?: boolean;
  style?: ViewStyle;
  inputStyle?: TextStyle;
  showCharCount?: boolean;
  required?: boolean;
  keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'numeric';
  testID?: string;
}

export function FormInput({
  label,
  placeholder,
  value,
  onChangeText,
  error,
  multiline = false,
  maxLength,
  editable = true,
  style,
  inputStyle,
  showCharCount = false,
  required = false,
  keyboardType = 'default',
  testID,
}: FormInputProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [isFocused, setIsFocused] = useState(false);

  const isRTL = I18nManager.isRTL;

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.labelContainer, isRTL && styles.labelContainerRTL]}>
        <ThemedText style={styles.label}>
          {label}
          {required && <ThemedText style={styles.required}> *</ThemedText>}
        </ThemedText>
        {showCharCount && maxLength && (
          <ThemedText style={styles.charCount}>
            {value.length}/{maxLength}
          </ThemedText>
        )}
      </View>

      <TextInput
        testID={testID}
        style={[
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.background,
            borderColor: error ? '#ef4444' : isFocused ? colors.tint : '#E5E7EB',
            textAlign: isRTL ? 'right' : 'left',
          },
          multiline && styles.multilineInput,
          inputStyle,
        ]}
        placeholder={placeholder}
        placeholderTextColor={colors.icon}
        value={value}
        onChangeText={onChangeText}
        maxLength={maxLength}
        multiline={multiline}
        editable={editable}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        keyboardType={keyboardType}
      />

      {error && <ThemedText style={styles.errorText}>{error}</ThemedText>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  labelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  labelContainerRTL: {
    flexDirection: 'row-reverse',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  required: {
    color: '#ef4444',
    fontWeight: '600',
  },
  charCount: {
    fontSize: 12,
    opacity: 0.6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    fontFamily: 'system-ui',
  },
  multilineInput: {
    minHeight: 100,
    paddingTop: 10,
    textAlignVertical: 'top',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 12,
    marginTop: 6,
    fontWeight: '500',
  },
});
