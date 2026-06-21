import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import * as api from '@/services/api';

export const useResponseStore = defineStore('response', () => {
  // ─── State ───────────────────────────────────────────────────────────────────
  const responses = ref([]);
  const loading = ref(false);

  // ─── Getters ─────────────────────────────────────────────────────────────────

  const publicResponses = computed(() => {
    return responses.value.filter((r) => r.type !== 'internal');
  });

  const internalResponses = computed(() => {
    return responses.value.filter((r) => r.type === 'internal');
  });

  const sortedResponses = computed(() => {
    return [...responses.value].sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );
  });

  // ─── Actions ─────────────────────────────────────────────────────────────────

  async function fetchResponses(ticketId) {
    loading.value = true;
    try {
      const result = await api.getResponses(ticketId);
      if (result.success) {
        responses.value = result.data || [];
      } else {
        console.error('[ResponseStore] fetchResponses error:', result.error);
        responses.value = [];
      }
    } catch (err) {
      console.error('[ResponseStore] fetchResponses exception:', err);
      responses.value = [];
    } finally {
      loading.value = false;
    }
  }

  async function addResponse(ticketId, data) {
    loading.value = true;
    try {
      const result = await api.addResponse(ticketId, data);
      if (result.success) {
        // Append the new response to the list
        if (result.data) {
          responses.value.push(result.data);
        }
        return { success: true, data: result.data };
      }
      return { success: false, error: result.error };
    } catch (err) {
      console.error('[ResponseStore] addResponse exception:', err);
      return { success: false, error: err.message };
    } finally {
      loading.value = false;
    }
  }

  return {
    // State
    responses,
    loading,
    // Getters
    publicResponses,
    internalResponses,
    sortedResponses,
    // Actions
    fetchResponses,
    addResponse,
  };
});
