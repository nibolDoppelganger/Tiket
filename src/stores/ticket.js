import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import * as api from '@/services/api';

export const useTicketStore = defineStore('ticket', () => {
  // ─── State ───────────────────────────────────────────────────────────────────
  const tickets = ref([]);
  const currentTicket = ref(null);
  const totalCount = ref(0);
  const loading = ref(false);

  const filters = ref({
    status: '',
    category: '',
    dateFrom: '',
    dateTo: '',
    search: '',
    page: 1,
    perPage: 20,
  });

  // ─── Getters ─────────────────────────────────────────────────────────────────

  /**
   * Client-side filtering on top of the already-fetched tickets.
   * Primary filtering is done server-side via fetchTickets params.
   */
  const filteredTickets = computed(() => {
    let result = [...tickets.value];

    if (filters.value.status) {
      result = result.filter((t) => t.status === filters.value.status);
    }
    if (filters.value.category) {
      result = result.filter((t) => t.categoryId === filters.value.category);
    }
    if (filters.value.search) {
      const q = filters.value.search.toLowerCase();
      result = result.filter(
        (t) =>
          (t.title && t.title.toLowerCase().includes(q)) ||
          (t.ticketId && t.ticketId.toLowerCase().includes(q)) ||
          (t.description && t.description.toLowerCase().includes(q))
      );
    }
    if (filters.value.dateFrom) {
      const from = new Date(filters.value.dateFrom);
      result = result.filter((t) => new Date(t.createdAt) >= from);
    }
    if (filters.value.dateTo) {
      const to = new Date(filters.value.dateTo);
      to.setHours(23, 59, 59, 999);
      result = result.filter((t) => new Date(t.createdAt) <= to);
    }

    return result;
  });

  const statusCounts = computed(() => {
    const counts = {
      open: 0,
      process: 0,
      pending: 0,
      solved: 0,
      rejected: 0,
      total: tickets.value.length,
    };
    for (const ticket of tickets.value) {
      const s = (ticket.status || '').toLowerCase();
      if (s in counts) {
        counts[s]++;
      }
    }
    return counts;
  });

  // ─── Actions ─────────────────────────────────────────────────────────────────

  async function fetchTickets() {
    loading.value = true;
    try {
      const result = await api.getTickets({
        status: filters.value.status,
        category: filters.value.category,
        dateFrom: filters.value.dateFrom,
        dateTo: filters.value.dateTo,
        search: filters.value.search,
        page: filters.value.page,
        perPage: filters.value.perPage,
      });

      if (result.success) {
        tickets.value = result.data.tickets || result.data || [];
        totalCount.value =
          result.data.totalCount ?? result.data.total ?? tickets.value.length;
      } else {
        console.error('[TicketStore] fetchTickets error:', result.error);
      }
    } catch (err) {
      console.error('[TicketStore] fetchTickets exception:', err);
    } finally {
      loading.value = false;
    }
  }

  async function fetchTicket(ticketId) {
    loading.value = true;
    try {
      const result = await api.getTicket(ticketId);
      if (result.success) {
        currentTicket.value = result.data;
      } else {
        console.error('[TicketStore] fetchTicket error:', result.error);
        currentTicket.value = null;
      }
    } catch (err) {
      console.error('[TicketStore] fetchTicket exception:', err);
      currentTicket.value = null;
    } finally {
      loading.value = false;
    }
  }

  async function createTicket(ticketData) {
    loading.value = true;
    try {
      const result = await api.createTicket(ticketData);
      if (result.success) {
        // Prepend the new ticket to the list
        if (result.data) {
          tickets.value.unshift(result.data);
          totalCount.value++;
        }
        return { success: true, data: result.data };
      }
      return { success: false, error: result.error };
    } catch (err) {
      console.error('[TicketStore] createTicket exception:', err);
      return { success: false, error: err.message };
    } finally {
      loading.value = false;
    }
  }

  async function updateStatus(ticketId, status, note = '') {
    loading.value = true;
    try {
      const result = await api.updateTicketStatus(ticketId, status, note);
      if (result.success) {
        // Update in-list ticket status
        const idx = tickets.value.findIndex((t) => t.ticketId === ticketId);
        if (idx !== -1) {
          tickets.value[idx] = { ...tickets.value[idx], status };
        }
        // Update current ticket if viewing
        if (currentTicket.value?.ticketId === ticketId) {
          currentTicket.value = { ...currentTicket.value, status };
        }
        return { success: true };
      }
      return { success: false, error: result.error };
    } catch (err) {
      console.error('[TicketStore] updateStatus exception:', err);
      return { success: false, error: err.message };
    } finally {
      loading.value = false;
    }
  }

  function setFilter(key, value) {
    if (key in filters.value) {
      filters.value[key] = value;
      // Reset to page 1 when any filter changes (except page itself)
      if (key !== 'page') {
        filters.value.page = 1;
      }
    }
  }

  function clearFilters() {
    filters.value = {
      status: '',
      category: '',
      dateFrom: '',
      dateTo: '',
      search: '',
      page: 1,
      perPage: filters.value.perPage,
    };
  }

  return {
    // State
    tickets,
    currentTicket,
    filters,
    totalCount,
    loading,
    // Getters
    filteredTickets,
    statusCounts,
    // Actions
    fetchTickets,
    fetchTicket,
    createTicket,
    updateStatus,
    setFilter,
    clearFilters,
  };
});
