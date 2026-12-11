/**
 * Reusable Form Validation Rules for AK Travels
 */

// 1. Email validation
export const validateEmail = (email) => {
  if (!email || !email.trim()) {
    return 'Email address is required';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return 'Please enter a valid email address (e.g. name@example.com)';
  }
  return '';
};

// 2. Pakistani Phone Number validation
// Valid formats: 03XXXXXXXXX (11 digits) or +923XXXXXXXXX (13 chars)
export const validatePakistaniPhone = (phone) => {
  if (!phone || !phone.trim()) {
    return 'Phone number is required';
  }
  const cleanPhone = phone.replace(/[\s-]/g, '');
  const pakPhoneRegex = /^(\+923[0-9]{9}|03[0-9]{9})$/;
  if (!pakPhoneRegex.test(cleanPhone)) {
    return 'Enter a valid Pakistani phone number (e.g. 03001234567 or +923001234567)';
  }
  return '';
};

// 3. Username validation
export const validateUsername = (username) => {
  if (!username || !username.trim()) {
    return 'Username is required';
  }
  if (username.trim().length < 3) {
    return 'Username must be at least 3 characters long';
  }
  return '';
};

// 4. City validation
export const validateCity = (city) => {
  if (!city || !city.trim()) {
    return 'City is required';
  }
  if (city.trim().length < 2) {
    return 'City must be at least 2 characters long';
  }
  return '';
};

// 5. Signup Password validation (min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char)
export const validatePassword = (password) => {
  if (!password) {
    return 'Password is required';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters long';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must contain at least one uppercase letter (A-Z)';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must contain at least one lowercase letter (a-z)';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must contain at least one number (0-9)';
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return 'Password must contain at least one special character (!@#$%^&*)';
  }
  return '';
};

// 6. Confirm Password validation
export const validateConfirmPassword = (confirmPassword, password) => {
  if (!confirmPassword) {
    return 'Please confirm your password';
  }
  if (confirmPassword !== password) {
    return 'Passwords do not match';
  }
  return '';
};

// 7. Login Identifier (Email or Username)
export const validateLoginIdentifier = (identifier) => {
  if (!identifier || !identifier.trim()) {
    return 'Email or username is required';
  }
  const val = identifier.trim();
  if (val.includes('@')) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(val)) {
      return 'Please enter a valid email address';
    }
  } else {
    if (val.length < 3) {
      return 'Username must be at least 3 characters long';
    }
  }
  return '';
};

// 8. Login Password validation
export const validateLoginPassword = (password) => {
  if (!password) {
    return 'Password is required';
  }
  if (password.length < 8) {
    return 'Password must be at least 8 characters long';
  }
  return '';
};
