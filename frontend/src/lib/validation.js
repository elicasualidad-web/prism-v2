import { toast } from 'sonner';

export const validators = {
  email: (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!value) return 'Email is required';
    if (!emailRegex.test(value)) return 'Please enter a valid email';
    return null;
  },
  
  password: (value, minLength = 6) => {
    if (!value) return 'Password is required';
    if (value.length < minLength) return `Password must be at least ${minLength} characters`;
    return null;
  },
  
  required: (value, fieldName = 'This field') => {
    if (!value || (typeof value === 'string' && !value.trim())) {
      return `${fieldName} is required`;
    }
    return null;
  },
  
  username: (value) => {
    if (!value) return 'Username is required';
    if (value.length < 3) return 'Username must be at least 3 characters';
    if (!/^[a-zA-Z0-9_]+$/.test(value)) return 'Username can only contain letters, numbers, and underscores';
    return null;
  },
  
  date: (value) => {
    if (!value) return 'Date is required';
    const date = new Date(value);
    if (isNaN(date.getTime())) return 'Please enter a valid date';
    const now = new Date();
    if (date > now) return 'Date cannot be in the future';
    return null;
  },
};

export function validateForm(fields, values) {
  const errors = {};
  let isValid = true;
  
  for (const [fieldName, rules] of Object.entries(fields)) {
    const value = values[fieldName];
    
    for (const rule of rules) {
      const error = rule(value, fieldName);
      if (error) {
        errors[fieldName] = error;
        isValid = false;
        break;
      }
    }
  }
  
  return { isValid, errors };
}

export function showValidationErrors(errors) {
  const firstError = Object.values(errors)[0];
  if (firstError) {
    toast.error(firstError, {
      duration: 4000,
      position: 'top-center',
    });
  }
}
