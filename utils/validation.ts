export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;

export const validators = {
  email: (value: string): boolean => {
    if (!value) return false;
    return EMAIL_REGEX.test(value.trim());
  },

  phone: (value: string): boolean => {
    if (!value) return true; // Phone is optional
    return PHONE_REGEX.test(value.trim());
  },

  required: (value: string | number | boolean): boolean => {
    if (typeof value === 'string') {
      return value.trim().length > 0;
    }
    if (typeof value === 'boolean') {
      return value === true;
    }
    return value !== null && value !== undefined;
  },

  minLength: (value: string, min: number): boolean => {
    return value.trim().length >= min;
  },

  maxLength: (value: string, max: number): boolean => {
    return value.length <= max;
  },

  pattern: (value: string, pattern: RegExp): boolean => {
    return pattern.test(value);
  },
};

export interface Step1Data {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
}

export interface Step2Data {
  category: string;
  description: string;
  urgency: string;
}

export interface Step3Data {
  message: string;
}

export const validateStep1 = (data: Partial<Step1Data>): ValidationResult => {
  const errors: ValidationError[] = [];

  if (!validators.required(data.firstName || '')) {
    errors.push({
      field: 'firstName',
      message: 'step1.firstName_error',
    });
  }

  if (!validators.required(data.lastName || '')) {
    errors.push({
      field: 'lastName',
      message: 'step1.lastName_error',
    });
  }

  if (!data.email || !validators.email(data.email)) {
    errors.push({
      field: 'email',
      message: 'step1.email_error',
    });
  }

  if (data.phone && !validators.phone(data.phone)) {
    errors.push({
      field: 'phone',
      message: 'step1.phone_error',
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateStep2 = (data: Partial<Step2Data>): ValidationResult => {
  const errors: ValidationError[] = [];

  if (!validators.required(data.category || '')) {
    errors.push({
      field: 'category',
      message: 'step2.category_error',
    });
  }

  if (!data.description || !validators.minLength(data.description, 10)) {
    errors.push({
      field: 'description',
      message: 'step2.description_error',
    });
  }

  if (!validators.required(data.urgency || '')) {
    errors.push({
      field: 'urgency',
      message: 'step2.urgency_error',
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

export const validateStep3 = (data: Partial<Step3Data>): ValidationResult => {
  const errors: ValidationError[] = [];

  if (!data.message || !validators.minLength(data.message, 20)) {
    errors.push({
      field: 'message',
      message: 'step3.message_error',
    });
  }

  if (!validators.maxLength(data.message || '', 2000)) {
    errors.push({
      field: 'message',
      message: 'step3.maxCharacters',
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
