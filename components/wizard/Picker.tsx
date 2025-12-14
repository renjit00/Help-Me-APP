import React, { useState } from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  I18nManager,
  Modal,
  FlatList,
  ViewStyle,
} from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

interface PickerOption {
  label: string;
  value: string;
}

interface PickerProps {
  label: string;
  placeholder: string;
  value: string;
  options: PickerOption[];
  onValueChange: (value: string) => void;
  error?: string;
  required?: boolean;
  style?: ViewStyle;
  testID?: string;
}

export function Picker({
  label,
  placeholder,
  value,
  options,
  onValueChange,
  error,
  required = false,
  style,
  testID,
}: PickerProps) {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? 'light'];
  const [isModalVisible, setIsModalVisible] = useState(false);
  const isRTL = I18nManager.isRTL;

  const selectedOption = options.find((opt) => opt.value === value);
  const displayText = selectedOption?.label || placeholder;

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.labelContainer, isRTL && styles.labelContainerRTL]}>
        <ThemedText style={styles.label}>
          {label}
          {required && <ThemedText style={styles.required}> *</ThemedText>}
        </ThemedText>
      </View>

      <TouchableOpacity
        testID={testID}
        onPress={() => setIsModalVisible(true)}
        style={[
          styles.button,
          {
            backgroundColor: colors.background,
            borderColor: error ? '#ef4444' : '#E5E7EB',
          },
        ]}
        activeOpacity={0.7}
      >
        <ThemedText
          style={[
            styles.buttonText,
            !selectedOption && styles.placeholderText,
            { color: !selectedOption ? colors.icon : colors.text },
          ]}
        >
          {displayText}
        </ThemedText>
        <ThemedText style={styles.chevron}>▼</ThemedText>
      </TouchableOpacity>

      {error && <ThemedText style={styles.errorText}>{error}</ThemedText>}

      <Modal
        visible={isModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.background },
            ]}
          >
            <View style={styles.modalHeader}>
              <ThemedText style={styles.modalTitle}>{label}</ThemedText>
              <TouchableOpacity
                onPress={() => setIsModalVisible(false)}
                style={styles.closeButton}
              >
                <ThemedText style={styles.closeButtonText}>✕</ThemedText>
              </TouchableOpacity>
            </View>

            <FlatList
              data={options}
              keyExtractor={(item) => item.value}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    onValueChange(item.value);
                    setIsModalVisible(false);
                  }}
                  style={[
                    styles.option,
                    item.value === value && {
                      backgroundColor: colors.tint,
                      opacity: 0.1,
                    },
                  ]}
                  activeOpacity={0.6}
                >
                  <ThemedText
                    style={[
                      styles.optionText,
                      item.value === value && styles.selectedOptionText,
                      { color: item.value === value ? colors.tint : colors.text },
                    ]}
                  >
                    {item.label}
                  </ThemedText>
                  {item.value === value && (
                    <ThemedText style={[styles.checkmark, { color: colors.tint }]}>
                      ✓
                    </ThemedText>
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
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
  button: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  buttonText: {
    fontSize: 16,
    flex: 1,
  },
  placeholderText: {
    fontWeight: '400',
  },
  chevron: {
    fontSize: 12,
    marginLeft: 8,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 12,
    marginTop: 6,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    maxHeight: '80%',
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
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F0F0F0',
  },
  optionText: {
    fontSize: 16,
    flex: 1,
  },
  selectedOptionText: {
    fontWeight: '600',
  },
  checkmark: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
});
