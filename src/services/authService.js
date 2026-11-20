/**
 * Authentication Service
 * Handles user sign in, registration, session checks, and token management.
 */

import { request } from './apiClient';
import { MOCK_USER, DEMO_CREDENTIALS, DEMO_USER } from '../mocks/mockData';

export { DEMO_CREDENTIALS };

export const authService = {
  /**
   * Demo credentials getter
   */
  getDemoCredentials() {
    return DEMO_CREDENTIALS;
  },

  /**
   * Login with username and password
   * @param {{ username: string, password: string }} credentials
   * @returns {Promise<{ token: string, user: object }>}
   */
  async login({ username, password }) {
    try {
      return await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
    } catch (err) {
      if (err.isOffline) {
        console.warn('[authService] Backend offline: Falling back to local offline session.');

        // Verify demo credentials
        const unameLower = (username || '').trim().toLowerCase();
        if (unameLower === DEMO_CREDENTIALS.username) {
          if (password !== DEMO_CREDENTIALS.password) {
            throw new Error('Incorrect password. Demo user password is "admin".');
          }
          return {
            token: 'demo_admin_token_' + Date.now(),
            user: DEMO_USER,
          };
        }

        const mockUser = {
          ...MOCK_USER,
          username,
          name: username,
        };
        return {
          token: 'mock_token_' + Date.now(),
          user: mockUser,
        };
      }
      throw err;
    }
  },

  /**
   * Register a new student account
   * @param {{ name: string, username: string, password: string, hostel?: string }} userData
   * @returns {Promise<{ token: string, user: object }>}
   */
  async register(userData) {
    try {
      return await request('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData),
      });
    } catch (err) {
      if (err.isOffline) {
        console.warn('[authService] Backend offline: Created offline user session.');
        const mockUser = {
          ...MOCK_USER,
          id: 'usr_' + Date.now(),
          name: userData.name || userData.username,
          username: userData.username,
          hostel: userData.hostel || 'Hostel Block A',
        };
        return {
          token: 'mock_token_' + Date.now(),
          user: mockUser,
        };
      }
      throw err;
    }
  },

  /**
   * Fetch current session profile
   * @returns {Promise<{ user: object }>}
   */
  async getMe() {
    try {
      return await request('/auth/me');
    } catch (err) {
      if (err.isOffline) {
        const cached = localStorage.getItem('gh-user');
        return { user: cached ? JSON.parse(cached) : MOCK_USER };
      }
      throw err;
    }
  },

  /**
   * Invalidate session token
   */
  async logout() {
    try {
      await request('/auth/logout', { method: 'POST' });
    } catch (_) {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem('gh-token');
      localStorage.removeItem('gh-auth');
      localStorage.removeItem('gh-user');
    }
  },

  /**
   * Check if token exists in storage
   */
  isAuthenticated() {
    return Boolean(localStorage.getItem('gh-token') || localStorage.getItem('gh-auth'));
  },
};

export default authService;

