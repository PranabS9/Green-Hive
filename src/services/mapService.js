/**
 * Eco Map & Environmental Locations Service
 * Handles map bins, verified e-waste depots, city AQI data, and NGOs.
 */

import { request } from './apiClient';
import { MOCK_ENV_CITIES, MOCK_RECYCLING_CENTERS } from '../mocks/mockData';
import { MOCK_NATIONWIDE_ORGS } from '../data/mapPlaceholders';

export const mapService = {
  /**
   * Get recycling centers and verified collection points
   * @param {object} params
   * @returns {Promise<Array>}
   */
  async getMapLocations(params = {}) {
    const qs = new URLSearchParams(params).toString();
    try {
      const res = await request(`/map/locations${qs ? `?${qs}` : ''}`);
      if (Array.isArray(res)) return res;
      if (res?.locations) return res.locations;
      return MOCK_RECYCLING_CENTERS;
    } catch (_) {
      return MOCK_RECYCLING_CENTERS;
    }
  },

  /**
   * Get city-wide air quality, green cover & waste statistics
   * @returns {Promise<Array>}
   */
  async getEnvironmentalData() {
    try {
      const res = await request('/map/environmental');
      if (Array.isArray(res)) return res;
      if (res?.data) return res.data;
      return MOCK_ENV_CITIES;
    } catch (_) {
      return MOCK_ENV_CITIES;
    }
  },

  /**
   * Get nationwide environmental NGOs and student community groups
   * @returns {Promise<Array>}
   */
  async getOrganizations() {
    try {
      const res = await request('/map/organizations');
      if (Array.isArray(res)) return res;
      if (res?.organizations) return res.organizations;
      return MOCK_NATIONWIDE_ORGS;
    } catch (_) {
      return MOCK_NATIONWIDE_ORGS;
    }
  },
};

export default mapService;

