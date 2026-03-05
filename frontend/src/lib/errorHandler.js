import { toast } from 'sonner';

export function handleError(error, fallbackMessage = 'Something went wrong') {
  console.error('[Error]', error);
  
  // Extract message from different error formats
  let message = fallbackMessage;
  
  if (typeof error === 'string') {
    message = error;
  } else if (error?.detail) {
    message = error.detail;
  } else if (error?.message) {
    message = error.message;
  } else if (error?.error) {
    message = error.error;
  }
  
  toast.error(message, {
    duration: 4000,
    position: 'top-center',
  });
  
  return message;
}

export function handleSuccess(message, description) {
  toast.success(message, {
    description,
    duration: 3000,
    position: 'top-center',
  });
}

export function handleLoading(message) {
  return toast.loading(message, {
    position: 'top-center',
  });
}

export function dismissToast(toastId) {
  if (toastId) toast.dismiss(toastId);
}
