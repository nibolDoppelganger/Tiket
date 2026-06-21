import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import * as api from '@/services/api';

const AUTO_LOGOUT_MS = 20 * 60 * 1000; // 20 minutes

export const useAuthStore = defineStore('auth', () => {
  // ─── State ───────────────────────────────────────────────────────────────────
  const user = ref(null);
  const token = ref(localStorage.getItem('auth_token') || null);
  const isAuthenticated = ref(false);
  let logoutTimer = null;

  // ─── Getters ─────────────────────────────────────────────────────────────────
  const isSuperAdmin = computed(() => {
    return user.value?.role === 'superadmin';
  });

  const isAdminKategori = computed(() => {
    return user.value?.role === 'admin_kategori';
  });

  const canAccessCategory = computed(() => {
    return (categoryId) => {
      if (isSuperAdmin.value) return true;
      if (!user.value?.categories) return false;
      return user.value.categories.includes(categoryId);
    };
  });

  // ─── Auto-logout timer ──────────────────────────────────────────────────────
  function startLogoutTimer() {
    clearLogoutTimer();
    logoutTimer = setTimeout(() => {
      logout();
    }, AUTO_LOGOUT_MS);
  }

  function clearLogoutTimer() {
    if (logoutTimer) {
      clearTimeout(logoutTimer);
      logoutTimer = null;
    }
  }

  function resetLogoutTimer() {
    if (isAuthenticated.value) {
      startLogoutTimer();
    }
  }

  // ─── Actions ─────────────────────────────────────────────────────────────────
  async function login(username, password) {
    try {
      const result = await api.login(username, password);
      if (result.success) {
        user.value = result.data.user;
        token.value = result.data.token;
        isAuthenticated.value = true;
        localStorage.setItem('auth_token', result.data.token);
        startLogoutTimer();
        return { success: true };
      }
      return { success: false, error: result.error };
    } catch (err) {
      console.error('[AuthStore] login error:', err);
      return { success: false, error: err.message };
    }
  }

  async function logout() {
    try {
      await api.logout();
    } catch {
      // ignore logout API errors
    } finally {
      user.value = null;
      token.value = null;
      isAuthenticated.value = false;
      localStorage.removeItem('auth_token');
      clearLogoutTimer();
    }
  }

  async function checkSession() {
    if (!token.value) {
      isAuthenticated.value = false;
      return false;
    }

    try {
      const result = await api.checkSession();
      if (result.success) {
        user.value = result.data.user;
        isAuthenticated.value = true;
        startLogoutTimer();
        return true;
      }
      // Session invalid — clean up
      user.value = null;
      token.value = null;
      isAuthenticated.value = false;
      localStorage.removeItem('auth_token');
      clearLogoutTimer();
      return false;
    } catch (err) {
      console.error('[AuthStore] checkSession error:', err);
      isAuthenticated.value = false;
      return false;
    }
  }

  return {
    // State
    user,
    token,
    isAuthenticated,
    // Getters
    isSuperAdmin,
    isAdminKategori,
    canAccessCategory,
    // Actions
    login,
    logout,
    checkSession,
    resetLogoutTimer,
  };
});
