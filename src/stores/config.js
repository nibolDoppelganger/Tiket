import { defineStore } from 'pinia';
import { ref } from 'vue';
import * as api from '@/services/api';

export const useConfigStore = defineStore('config', () => {
  // ─── State ───────────────────────────────────────────────────────────────────
  const appConfig = ref({});
  const loading = ref(false);

  // ─── Actions ─────────────────────────────────────────────────────────────────

  async function fetchConfig() {
    loading.value = true;
    try {
      const result = await api.getAppConfig();
      if (result.success) {
        appConfig.value = result.data || {};
      } else {
        console.error('[ConfigStore] fetchConfig error:', result.error);
      }
    } catch (err) {
      console.error('[ConfigStore] fetchConfig exception:', err);
    } finally {
      loading.value = false;
    }
  }

  async function updateConfig(configData) {
    loading.value = true;
    try {
      const result = await api.updateAppConfig(configData);
      if (result.success) {
        // Merge returned data into current config
        appConfig.value = {
          ...appConfig.value,
          ...configData,
          ...(result.data || {}),
        };
        return { success: true };
      }
      return { success: false, error: result.error };
    } catch (err) {
      console.error('[ConfigStore] updateConfig exception:', err);
      return { success: false, error: err.message };
    } finally {
      loading.value = false;
    }
  }

  return {
    // State
    appConfig,
    loading,
    // Actions
    fetchConfig,
    updateConfig,
  };
});
