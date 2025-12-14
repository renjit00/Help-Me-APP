import React from 'react';
import {
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  I18nManager,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface ButtonProps {
  onPress: () => void;
  title: string;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  testID?: string;
  icon?: string;
}

export function Button({
  onPress,
  title,
  variant = 'primary',
  size = 'medium',
  loading = false,
  disabled = false,
  style,
  testID,
  icon,
}: ButtonProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const isRTL = I18nManager.isRTL;

  const isDisabled = disabled || loading;

  let backgroundColor = colors.tint;
  let textColor = colors.background;
  let borderColor = 'transparent';

  if (variant === 'secondary') {
    backgroundColor = '#F0F0F0';
    textColor = colors.text;
  } else if (variant === 'outline') {
    backgroundColor = 'transparent';
    textColor = colors.tint;
    borderColor = colors.tint;
  }

  if (isDisabled) {
    backgroundColor = colors.icon;
    textColor = colors.background;
  }

  return (
    <TouchableOpacity
      testID={testID}
      onPress={onPress}
      disabled={isDisabled}
      style={[
        styles.button,
        styles[`button_${size}`],
        {
          backgroundColor,
          borderColor,
          opacity: isDisabled ? 0.6 : 1,
        },
        style,
      ]}
      activeOpacity={isDisabled ? 1 : 0.7}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <ThemedText
          style={[
            styles.text,
            styles[`text_${size}`],
            { color: textColor },
            icon && (isRTL ? styles.textWithIconRTL : styles.textWithIcon),
          ]}
        >
          {icon && <ThemedText style={styles.icon}>{icon} </ThemedText>}
          {title}
        </ThemedText>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    borderWidth: 1,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  button_small: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  button_medium: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  button_large: {
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
  text_small: {
    fontSize: 14,
  },
  text_medium: {
    fontSize: 16,
  },
  text_large: {
    fontSize: 18,
  },
  textWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  textWithIconRTL: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  icon: {
    fontSize: 16,
    marginRight: 4,
  },
});
