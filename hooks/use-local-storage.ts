import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UseLocalStorageOptions {
  debounceMs?: number;
}

export function useLocalStorage<T>(
  key: string,
  initialValue?: T,
  options?: UseLocalStorageOptions
) {
  const [storedValue, setStoredValue] = useState<T | undefined>(initialValue);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  let debounceTimer: NodeJS.Timeout | null = null;

  // Initialize by reading from storage
  useEffect(() => {
    const loadValue = async () => {
      try {
        setIsLoading(true);
        const item = await AsyncStorage.getItem(key);
        if (item !== null) {
          setStoredValue(JSON.parse(item));
        } else if (initialValue !== undefined) {
          setStoredValue(initialValue);
        }
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to load from storage'));
        setIsLoading(false);
      } finally {
        setIsLoading(false);
      }
    };

    loadValue();
  }, [key, initialValue]);

  const setValue = useCallback(
    (value: T | ((val: T | undefined) => T)) => {
      try {
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);

        // Clear existing debounce timer
        if (debounceTimer) {
          clearTimeout(debounceTimer);
        }

        // Set new debounce timer
        debounceTimer = setTimeout(async () => {
          try {
            await AsyncStorage.setItem(key, JSON.stringify(valueToStore));
            setError(null);
          } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to save to storage'));
          }
        }, options?.debounceMs ?? 500);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to set value'));
      }
    },
    [key, storedValue, options?.debounceMs]
  );

  const removeValue = useCallback(async () => {
    try {
      await AsyncStorage.removeItem(key);
      setStoredValue(undefined);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to remove from storage'));
    }
  }, [key]);

  const clearValue = useCallback(() => {
    setStoredValue(initialValue);
  }, [initialValue]);

  return {
    value: storedValue,
    setValue,
    removeValue,
    clearValue,
    isLoading,
    error,
  };
}
