import React from 'react';
import { View, StyleSheet, I18nManager } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps: number;
  labels: string[];
}

export function ProgressIndicator({
  currentStep,
  totalSteps,
  labels,
}: ProgressIndicatorProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];

  return (
    <View style={styles.container}>
      <View style={styles.progressBar}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${(currentStep / totalSteps) * 100}%`,
              backgroundColor: colors.tint,
            },
          ]}
        />
      </View>

      <View
        style={[
          styles.stepsContainer,
          I18nManager.isRTL && styles.stepsContainerRTL,
        ]}
      >
        {labels.map((label, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isCompleted = stepNumber < currentStep;

          return (
            <View
              key={stepNumber}
              style={[
                styles.stepItem,
                I18nManager.isRTL && styles.stepItemRTL,
              ]}
            >
              <View
                style={[
                  styles.stepCircle,
                  isCompleted && {
                    backgroundColor: colors.tint,
                    borderColor: colors.tint,
                  },
                  isActive && {
                    borderColor: colors.tint,
                    borderWidth: 2,
                  },
                  !isActive && !isCompleted && {
                    backgroundColor: colors.icon,
                    opacity: 0.3,
                  },
                ]}
              >
                <ThemedText
                  style={[
                    styles.stepNumber,
                    {
                      color: isCompleted || isActive ? colors.background : colors.text,
                    },
                  ]}
                >
                  {isCompleted ? '✓' : stepNumber}
                </ThemedText>
              </View>
              <ThemedText
                style={[
                  styles.stepLabel,
                  isActive && styles.stepLabelActive,
                  { color: isActive ? colors.tint : colors.text },
                ]}
                numberOfLines={2}
              >
                {label}
              </ThemedText>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
    marginBottom: 20,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  stepsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-start',
  },
  stepsContainerRTL: {
    flexDirection: 'row-reverse',
  },
  stepItem: {
    alignItems: 'center',
    maxWidth: 80,
  },
  stepItemRTL: {
    flexDirection: 'row-reverse',
  },
  stepCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginBottom: 8,
  },
  stepNumber: {
    fontSize: 16,
    fontWeight: '600',
  },
  stepLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  stepLabelActive: {
    fontWeight: '600',
  },
});
