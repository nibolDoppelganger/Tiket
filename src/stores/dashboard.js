import { defineStore } from 'pinia';
import { ref } from 'vue';
import * as api from '@/services/api';

export const useDashboardStore = defineStore('dashboard', () => {
  // ─── State ───────────────────────────────────────────────────────────────────
  const stats = ref({
    totalTickets: 0,
    openCount: 0,
    processCount: 0,
    pendingCount: 0,
    solvedCount: 0,
    rejectCount: 0,
    avgRating: 0,
  });

  const chartData = ref({
    donut: null,
    barYTD: null,
    trendMTD: null,
  });

  const loading = ref(false);

  // ─── Actions ─────────────────────────────────────────────────────────────────

  async function fetchStats(filters = {}) {
    loading.value = true;
    try {
      const result = await api.getDashboardStats(filters);
      if (result.success) {
        const data = result.data || {};
        stats.value = {
          totalTickets: data.totalTickets ?? 0,
          openCount: data.openCount ?? 0,
          processCount: data.processCount ?? 0,
          pendingCount: data.pendingCount ?? 0,
          solvedCount: data.solvedCount ?? 0,
          rejectCount: data.rejectCount ?? 0,
          avgRating: data.avgRating ?? 0,
        };
      } else {
        console.error('[DashboardStore] fetchStats error:', result.error);
      }
    } catch (err) {
      console.error('[DashboardStore] fetchStats exception:', err);
    } finally {
      loading.value = false;
    }
  }

  async function fetchChartData(filters = {}) {
    loading.value = true;
    try {
      const result = await api.getChartData(filters);
      if (result.success) {
        const data = result.data || {};
        chartData.value = {
          donut: data.donut ?? null,
          barYTD: data.barYTD ?? null,
          trendMTD: data.trendMTD ?? null,
        };
      } else {
        console.error('[DashboardStore] fetchChartData error:', result.error);
      }
    } catch (err) {
      console.error('[DashboardStore] fetchChartData exception:', err);
    } finally {
      loading.value = false;
    }
  }

  return {
    // State
    stats,
    chartData,
    loading,
    // Actions
    fetchStats,
    fetchChartData,
  };
});
