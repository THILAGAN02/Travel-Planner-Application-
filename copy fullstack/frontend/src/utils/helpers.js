// Format currency to Indian Rupees
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

// Format date to readable format
export const formatDate = (date) => {
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(date));
};

// Format date and time
export const formatDateTime = (date) => {
  return new Intl.DateTimeFormat('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
};

// Get status badge class
export const getStatusBadgeClass = (status) => {
  const statusClasses = {
    'Pending': 'status-pending',
    'Approved': 'status-approved',
    'Rejected': 'status-rejected',
    'Cancelled': 'status-cancelled',
  };
  return statusClasses[status] || 'status-pending';
};

// Validate email
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate phone number (Indian format)
export const isValidPhone = (phone) => {
  const phoneRegex = /^[6-9]\d{9}$/;
  return phoneRegex.test(phone.replace(/\D/g, ''));
};

// Generate booking reference
export const generateBookingReference = () => {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substr(2, 5);
  return `TP${timestamp}${randomStr}`.toUpperCase();
};

// Calculate days from duration string
export const getDaysFromDuration = (duration) => {
  const match = duration.match(/(\d+)D/);
  return match ? parseInt(match[1]) : 1;
};

// Calculate nights from duration string
export const getNightsFromDuration = (duration) => {
  const match = duration.match(/(\d+)N/);
  return match ? parseInt(match[1]) : 0;
};

// Get duration display text
export const getDurationDisplay = (duration) => {
  const days = getDaysFromDuration(duration);
  const nights = getNightsFromDuration(duration);
  
  if (nights === 0) {
    return `${days} Day`;
  }
  return `${days} Day${days > 1 ? 's' : ''} ${nights} Night${nights > 1 ? 's' : ''}`;
};

// Debounce function
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Truncate text
export const truncateText = (text, maxLength) => {
  if (text.length <= maxLength) return text;
  return text.substr(0, maxLength) + '...';
};

// Get user ID from localStorage (simplified for demo)
export const getUserId = () => {
  return localStorage.getItem('userId') || 'guest';
};

// Set user ID in localStorage
export const setUserId = (userId) => {
  localStorage.setItem('userId', userId);
};

// Get user email from localStorage
export const getUserEmail = () => {
  return localStorage.getItem('userEmail') || '';
};

// Set user email in localStorage
export const setUserEmail = (email) => {
  localStorage.setItem('userEmail', email);
};

// Calculate age from date of birth
export const calculateAge = (dateOfBirth) => {
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
};

// Check if date is in the future
export const isFutureDate = (date) => {
  return new Date(date) > new Date();
};

// Get minimum booking date (tomorrow)
export const getMinBookingDate = () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
};

// Format phone number for display
export const formatPhoneNumber = (phone) => {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `+91 ${cleaned.substr(0, 5)} ${cleaned.substr(5)}`;
  }
  return phone;
};

// Get transport icon/emoji
export const getTransportIcon = (transport) => {
  const icons = {
    'Car': '🚗',
    'Van': '🚐',
    'Bus': '🚌',
    'Bike': '🏍️',
  };
  return icons[transport] || '🚗';
};

// Generate random color for avatars
export const getRandomColor = () => {
  const colors = [
    'bg-red-500',
    'bg-blue-500',
    'bg-green-500',
    'bg-yellow-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-indigo-500',
    'bg-teal-500',
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

// Local storage helpers
export const storage = {
  get: (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return defaultValue;
    }
  },
  
  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Error writing to localStorage:', error);
    }
  },
  
  remove: (key) => {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Error removing from localStorage:', error);
    }
  },
  
  clear: () => {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  },
};
