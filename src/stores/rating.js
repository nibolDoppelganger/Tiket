import { defineStore } from 'pinia';
import { ref } from 'vue';
import * as api from '@/services/api';

export const useRatingStore = defineStore('rating', () => {
  // ─── State ───────────────────────────────────────────────────────────────────
  const ratingSummary = ref({
    overall: 0,
    byCategory: [],
    byAdmin: [],
  });
  const recentFeedback = ref([]);
  const loading = ref(false);

  // ─── Actions ─────────────────────────────────────────────────────────────────

  async function submitRating(ticketId, data) {
    loading.value = true;
    try {
      const result = await api.submitRating(ticketId, data);
      if (result.success) {
        return { success: true, data: result.data };
      }
      return { success: false, error: result.error };
    } catch (err) {
      console.error('[RatingStore] submitRating exception:', err);
      return { success: false, error: err.message };
    } finally {
      loading.value = false;
    }
  }

  async function fetchSummary(filters = {}) {
    loading.value = true;
    try {
      const result = await api.getRatingSummary(filters);
      if (result.success) {
        const data = result.data || {};
        ratingSummary.value = {
          overall: data.overall ?? 0,
          byCategory: data.byCategory || [],
          byAdmin: data.byAdmin || [],
        };
        recentFeedback.value = data.recentFeedback || [];
      } else {
        console.error('[RatingStore] fetchSummary error:', result.error);
      }
    } catch (err) {
      console.error('[RatingStore] fetchSummary exception:', err);
    } finally {
      loading.value = false;
    }
  }

  return {
    // State
    ratingSummary,
    recentFeedback,
    loading,
    // Actions
    submitRating,
    fetchSummary,
  };
});
