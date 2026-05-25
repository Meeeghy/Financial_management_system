import apiClient from './api';

/**
 * auth.js — Authentication service
 */

/**
 * Sign in a user with email and password.
 * Returns { access_token, refresh_token, token_type, user } on success.
 */
export async function signIn(email, password) {
  try {
    const res = await apiClient.post('/auth/login', { email, password });
    const data = res.data;

    // Persist for subsequent requests
    if (data.access_token) {
      localStorage.setItem('access_token', data.access_token);
      localStorage.setItem('refresh_token', data.refresh_token);
      localStorage.setItem('ft_role', data.user.role);
      localStorage.setItem('ft_user', JSON.stringify(data.user));
    }

    return data;
  } catch (error) {
    let message = 'Invalid email or password.';
    if (error.response?.data?.detail) {
      const detail = error.response.data.detail;
      message = typeof detail === 'string' ? detail : detail[0]?.msg || message;
    }
    throw new Error(message);
  }
}

/**
 * Register a new user.
 */
export async function signUp(fullName, email, password, role) {
  try {
    const res = await apiClient.post('/auth/register', { 
      full_name: fullName, 
      email, 
      password, 
      role 
    });
    return res.data;
  } catch (error) {
    let message = 'Registration failed.';
    if (error.response?.data?.detail) {
      const detail = error.response.data.detail;
      if (typeof detail === 'string') {
        message = detail;
      } else if (Array.isArray(detail) && detail[0]?.msg) {
        // Pydantic v2 prefixes field_validator errors with "Value error, "
        message = detail[0].msg.replace(/^Value error,\s*/i, '');
      }
    }
    throw new Error(message);
  }
}

/** Retrieve stored auth token */
export function getToken() {
  return localStorage.getItem('access_token');
}

/** Retrieve stored role */
export function getRole() {
  return localStorage.getItem('ft_role');
}

/** Retrieve stored user info */
export function getUser() {
  const user = localStorage.getItem('ft_user');
  return user ? JSON.parse(user) : null;
}

/** Fetch current user info from backend */
export async function getMe() {
  const res = await apiClient.get('/auth/me');
  const data = res.data;
  localStorage.setItem('ft_user', JSON.stringify(data));
  localStorage.setItem('ft_role', data.role);
  return data;
}

/** Update user profile */
export const updateMe = (data) => apiClient.patch('/auth/me', data);

/** Change password */
export const changePassword = (data) => apiClient.post('/auth/change-password', data);

/** Request email change */
export const changeEmailRequest = (email) => 
    apiClient.post('/auth/change-email/request', { email });

/** Confirm email change */
export const changeEmailConfirm = (otp, email) => 
    apiClient.post('/auth/change-email/confirm', { otp, email });

/** Request phone addition */
export const addPhoneRequest = (phone) => 
    apiClient.post('/auth/add-phone/request', { phone });

/** Confirm phone addition */
export const addPhoneConfirm = (otp, phone) => 
    apiClient.post('/auth/add-phone/confirm', { otp, phone });

/** Sign out — clear stored credentials */
export function signOut() {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
  localStorage.removeItem('ft_role');
  localStorage.removeItem('ft_user');
}
