/**
 * Learn & Gamified Quiz Service
 * Handles sustainability modules, daily quizzes, verified environmental facts, and government schemes.
 */

import { request } from './apiClient';
import quizQuestions from '../data/quizData.json';
import factsData from '../data/facts.json';
import schemesData from '../data/schemes.json';
import wasteCategories from '../data/wasteCategories.json';
import recyclingMaterials from '../data/recyclingMaterials.json';

export const learnService = {
  /**
   * Fetch daily sustainability quiz questions
   * @returns {Promise<Array>}
   */
  async getQuizzes() {
    try {
      const res = await request('/learn/quizzes');
      if (Array.isArray(res)) return res;
      if (res?.quizzes) return res.quizzes;
      return quizQuestions;
    } catch (_) {
      return quizQuestions;
    }
  },

  /**
   * Submit quiz results and earn points
   * @param {{ score: number, totalPts: number, percentage: number }} submission
   * @returns {Promise<{ message: string, pointsAwarded: number }>}
   */
  async submitQuiz(submission) {
    try {
      return await request('/learn/quizzes/submit', {
        method: 'POST',
        body: JSON.stringify(submission),
      });
    } catch (_) {
      return { message: 'Quiz score submitted locally.', pointsAwarded: submission.score || 0 };
    }
  },

  /**
   * Fetch environmental trivia and sustainability facts
   * @returns {Promise<Array>}
   */
  async getFacts() {
    try {
      const res = await request('/learn/facts');
      if (Array.isArray(res)) return res;
      if (res?.facts) return res.facts;
      return factsData;
    } catch (_) {
      return factsData;
    }
  },

  /**
   * Fetch environmental policies, incentives, and government schemes
   * @returns {Promise<Array>}
   */
  async getSchemes() {
    try {
      const res = await request('/learn/schemes');
      if (Array.isArray(res)) return res;
      if (res?.schemes) return res.schemes;
      return schemesData;
    } catch (_) {
      return schemesData;
    }
  },

  /**
   * Get waste classification categories and recycling material data
   */
  async getMaterialGuide() {
    return {
      categories: wasteCategories,
      materials: recyclingMaterials,
    };
  },
};

export default learnService;

