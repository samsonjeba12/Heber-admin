/* eslint-disable @typescript-eslint/no-explicit-any */
export interface ApiError extends Error {
  response?: {
    status: number;
    data?: {
      message?: string;
      error?: string;
    };
  };
}

export const getErrorMessage = (error: any): string => {
  if (!error.response) {
    return error.message || "Network error: Unable to connect to server";
  }

  const status = error.response.status;
  const backendMessage = error.response.data?.message || error.response.data?.error;

  switch (status) {
    case 400:
      return backendMessage || "Bad request: Invalid data provided";
    
    case 401:
      return "Unauthorized: Please login again";
    
    case 403:
      return "Forbidden: Access denied";
    
    case 404:
      return backendMessage || "Resource not found";
    
    case 409:
      return backendMessage || "Conflict: Resource already exists";
    
    case 422:
      return backendMessage || "Validation error: Check your input";
    
    case 500:
      return error.response.data?.error || "Server error: Please try again later";
    
    case 502:
      return "Bad gateway: Server is temporarily unavailable";
    
    case 503:
      return "Service unavailable: Server is under maintenance";
    
    default:
      return backendMessage || `Error ${status}: Something went wrong`;
  }
};

// Helper to check if error is an API error
export const isApiError = (error: any): error is ApiError => {
  return error && typeof error === 'object' && 'response' in error;
};

// Helper to get status code
export const getErrorStatus = (error: any): number | null => {
  return error.response?.status || null;
};