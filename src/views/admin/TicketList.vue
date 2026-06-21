<template>
  <div class="space-y-4">
    <!-- ═══════════════════════════════════════════════════════════
         1. FILTER BAR
         ═══════════════════════════════════════════════════════════ -->
    <div class="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4">
      <div class="flex flex-col md:flex-row md:items-center gap-3">
        <!-- Status -->
        <select
          v-model="filters.status"
          class="bg-white/5 border border-white/10 rounded-lg text-white px-3 py-2 min-w-[140px] focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
        >
          <option value="" class="bg-surface text-white">All Status</option>
          <option
            v-for="s in statusOptions"
            :key="s"
            :value="s"
            class="bg-surface text-white"
          >
            {{ s }}
          </option>
        </select>

        <!-- Category -->
        <select
          v-model="filters.category"
          class="bg-white/5 border border-white/10 rounded-lg text-white px-3 py-2 min-w-[140px] focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
        >
          <option value="" class="bg-surface text-white">All Categories</option>
          <option
            v-for="cat in categories"
            :key="cat.id"
            :value="cat.id"
            class="bg-surface text-white"
          >
            {{ cat.name }}
          </option>
        </select>

        <!-- Date From -->
        <input
          v-model="filters.dateFrom"
          type="date"
          placeholder="From"
          class="bg-white/5 border border-white/10 rounded-lg text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50 transition [color-scheme:dark]"
        />

        <!-- Date To -->
        <input
          v-model="filters.dateTo"
          type="date"
          placeholder="To"
          class="bg-white/5 border border-white/10 rounded-lg text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50 transition [color-scheme:dark]"
        />

        <!-- Search -->
        <div class="relative flex-1 min-w-[200px]">
          <svg
            class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40 pointer-events-none"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
            />
          </svg>
          <input
            v-model="filters.search"
            type="text"
            placeholder="Cari tiket..."
            class="w-full bg-white/5 border border-white/10 rounded-lg text-white pl-9 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50 transition placeholder:text-white/30"
          />
        </div>

        <!-- Reset -->
        <button
          @click="resetFilters"
          class="bg-white/5 border border-white/10 rounded-lg text-white/70 hover:text-white hover:bg-white/10 px-4 py-2 transition flex items-center gap-2 shrink-0"
        >
          <svg
            class="w-4 h-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Reset
        </button>
      </div>
    </div>

    <!-- ═══════════════════════════════════════════════════════════
         LOADING STATE
         ═══════════════════════════════════════════════════════════ -->
    <LoadingSkeleton v-if="loading" type="table" :count="10" />

    <!-- ═══════════════════════════════════════════════════════════
         EMPTY STATE
         ═══════════════════════════════════════════════════════════ -->
    <EmptyState
      v-else-if="paginatedTickets.length === 0"
      title="Tidak ada tiket"
      icon="ticket"
    />

    <template v-else>
      <!-- ═══════════════════════════════════════════════════════════
           2. DESKTOP TABLE
           ═══════════════════════════════════════════════════════════ -->
      <div class="hidden md:block bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b border-white/10 text-white/60 text-xs uppercase tracking-wider">
                <th class="px-4 py-3 w-10">
                  <input
                    type="checkbox"
                    :checked="allSelectedOnPage"
                    :indeterminate="someSelectedOnPage && !allSelectedOnPage"
                    @change="toggleSelectAll"
                    class="rounded border-white/20 bg-white/5 text-primary focus:ring-primary/50 cursor-pointer"
                  />
                </th>
                <th class="px-4 py-3 w-20">ID</th>
                <th
                  class="px-4 py-3 cursor-pointer select-none hover:text-white transition"
                  @click="toggleSort('subject')"
                >
                  <span class="inline-flex items-center gap-1">
                    Subject
                    <span class="inline-flex flex-col leading-none text-[10px]">
                      <svg
                        class="w-3 h-3"
                        :class="sort.column === 'subject' && sort.direction === 'asc' ? 'text-primary' : 'text-white/20'"
                        xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20"
                      >
                        <path d="M5 12l5-5 5 5H5z" />
                      </svg>
                      <svg
                        class="w-3 h-3 -mt-1"
                        :class="sort.column === 'subject' && sort.direction === 'desc' ? 'text-primary' : 'text-white/20'"
                        xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20"
                      >
                        <path d="M15 8l-5 5-5-5h10z" />
                      </svg>
                    </span>
                  </span>
                </th>
                <th class="px-4 py-3">Requester</th>
                <th class="px-4 py-3">Category</th>
                <th class="px-4 py-3">Status</th>
                <th
                  class="px-4 py-3 cursor-pointer select-none hover:text-white transition"
                  @click="toggleSort('created_at')"
                >
                  <span class="inline-flex items-center gap-1">
                    Date
                    <span class="inline-flex flex-col leading-none text-[10px]">
                      <svg
                        class="w-3 h-3"
                        :class="sort.column === 'created_at' && sort.direction === 'asc' ? 'text-primary' : 'text-white/20'"
                        xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20"
                      >
                        <path d="M5 12l5-5 5 5H5z" />
                      </svg>
                      <svg
                        class="w-3 h-3 -mt-1"
                        :class="sort.column === 'created_at' && sort.direction === 'desc' ? 'text-primary' : 'text-white/20'"
                        xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20"
                      >
                        <path d="M15 8l-5 5-5-5h10z" />
                      </svg>
                    </span>
                  </span>
                </th>
                <th class="px-4 py-3 w-32 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/5">
              <tr
                v-for="ticket in paginatedTickets"
                :key="ticket.id"
                class="hover:bg-white/5 transition-colors"
              >
                <!-- Checkbox -->
                <td class="px-4 py-3">
                  <input
                    type="checkbox"
                    :value="ticket.id"
                    v-model="selectedIds"
                    class="rounded border-white/20 bg-white/5 text-primary focus:ring-primary/50 cursor-pointer"
                  />
                </td>

                <!-- ID -->
                <td class="px-4 py-3">
                  <span class="font-mono text-white/50 text-xs">#{{ ticket.id }}</span>
                </td>

                <!-- Subject -->
                <td class="px-4 py-3 max-w-[240px]">
                  <span class="text-white font-medium truncate block">{{ ticket.subject }}</span>
                </td>

                <!-- Requester -->
                <td class="px-4 py-3 text-white/70">{{ ticket.requester }}</td>

                <!-- Category -->
                <td class="px-4 py-3">
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-accent/10 text-accent border border-accent/20">
                    {{ getCategoryName(ticket.category_id) }}
                  </span>
                </td>

                <!-- Status -->
                <td class="px-4 py-3">
                  <StatusBadge :status="ticket.status" />
                </td>

                <!-- Date -->
                <td class="px-4 py-3 text-white/50 text-xs whitespace-nowrap">
                  {{ formatDate(ticket.created_at) }}
                </td>

                <!-- Actions -->
                <td class="px-4 py-3">
                  <div class="flex items-center justify-end gap-1">
                    <!-- View -->
                    <button
                      @click="$emit('view', ticket)"
                      class="p-2 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition"
                      title="View"
                    >
                      <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </button>

                    <!-- Status dropdown -->
                    <div class="relative">
                      <select
                        :value="ticket.status"
                        @change="handleStatusChange(ticket, $event.target.value)"
                        class="appearance-none bg-white/5 border border-white/10 rounded-lg text-white/50 hover:text-white text-xs pl-2 pr-6 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/50 transition cursor-pointer"
                      >
                        <option
                          v-for="s in statusOptions"
                          :key="s"
                          :value="s"
                          class="bg-surface text-white"
                        >
                          {{ s }}
                        </option>
                      </select>
                      <svg class="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-white/30 pointer-events-none" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>

                    <!-- Delete -->
                    <button
                      @click="handleDelete(ticket)"
                      class="p-2 rounded-lg hover:bg-red-500/10 text-white/50 hover:text-red-400 transition"
                      title="Delete"
                    >
                      <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- ═══════════════════════════════════════════════════════════
           3. MOBILE CARD VIEW
           ═══════════════════════════════════════════════════════════ -->
      <div class="block md:hidden space-y-3">
        <div
          v-for="ticket in paginatedTickets"
          :key="'m-' + ticket.id"
          class="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4 space-y-3"
          @click="$emit('view', ticket)"
        >
          <!-- Header row -->
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0 flex-1">
              <h3 class="text-white font-semibold truncate">{{ ticket.subject }}</h3>
              <p class="text-white/50 text-sm mt-0.5">{{ ticket.requester }}</p>
            </div>
            <StatusBadge :status="ticket.status" />
          </div>

          <!-- Meta row -->
          <div class="flex items-center justify-between text-xs">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full font-medium bg-accent/10 text-accent border border-accent/20">
              {{ getCategoryName(ticket.category_id) }}
            </span>
            <span class="text-white/40">{{ formatDate(ticket.created_at) }}</span>
          </div>
        </div>
      </div>

      <!-- ═══════════════════════════════════════════════════════════
           4. PAGINATION
           ═══════════════════════════════════════════════════════════ -->
      <div class="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3">
        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <!-- Info -->
          <p class="text-white/50 text-sm">
            Menampilkan {{ paginationStart }}-{{ paginationEnd }} dari {{ totalFiltered }} tiket
          </p>

          <!-- Page buttons -->
          <div class="flex items-center gap-1 flex-wrap">
            <!-- Prev -->
            <button
              :disabled="pagination.page <= 1"
              @click="pagination.page--"
              class="px-3 py-1.5 rounded-lg text-sm text-white/60 hover:text-white hover:bg-white/10 transition disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>

            <!-- Pages -->
            <template v-for="p in visiblePages" :key="'p-' + p">
              <button
                v-if="p !== '...'"
                @click="pagination.page = Number(p)"
                :class="[
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition',
                  pagination.page === p
                    ? 'bg-primary text-white shadow-lg shadow-primary/25'
                    : 'text-white/60 hover:text-white hover:bg-white/10'
                ]"
              >
                {{ p }}
              </button>
              <span v-else class="px-2 text-white/30">...</span>
            </template>

            <!-- Next -->
            <button
              :disabled="pagination.page >= totalPages"
              @click="pagination.page++"
              class="px-3 py-1.5 rounded-lg text-sm text-white/60 hover:text-white hover:bg-white/10 transition disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <!-- Per page -->
          <select
            v-model.number="pagination.perPage"
            class="bg-white/5 border border-white/10 rounded-lg text-white text-sm px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
          >
            <option v-for="n in [10, 25, 50]" :key="n" :value="n" class="bg-surface text-white">
              {{ n }} / page
            </option>
          </select>
        </div>
      </div>
    </template>

    <!-- ═══════════════════════════════════════════════════════════
         5. BULK ACTIONS (floating bar)
         ═══════════════════════════════════════════════════════════ -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="translate-y-full opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="translate-y-full opacity-0"
    >
      <div
        v-if="selectedIds.length > 0"
        class="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-white/10 backdrop-blur-2xl border border-white/15 rounded-2xl px-6 py-3 shadow-2xl shadow-black/40"
      >
        <div class="flex items-center gap-4">
          <!-- Count -->
          <span class="text-white font-medium text-sm whitespace-nowrap">
            {{ selectedIds.length }} tiket dipilih
          </span>

          <!-- Divider -->
          <div class="w-px h-6 bg-white/10"></div>

          <!-- Bulk status -->
          <select
            v-model="bulkStatus"
            @change="handleBulkStatusChange"
            class="bg-white/5 border border-white/10 rounded-lg text-white text-sm px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary/50 transition"
          >
            <option value="" disabled class="bg-surface text-white">Change Status</option>
            <option
              v-for="s in statusOptions"
              :key="'b-' + s"
              :value="s"
              class="bg-surface text-white"
            >
              {{ s }}
            </option>
          </select>

          <!-- Bulk delete -->
          <button
            @click="handleBulkDelete"
            class="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 hover:text-red-300 transition text-sm font-medium"
          >
            <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete
          </button>

          <!-- Clear selection -->
          <button
            @click="selectedIds = []"
            class="p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition"
            title="Clear selection"
          >
            <svg class="w-4 h-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useTicketStore } from '@/stores/ticket'
import { useCategoryStore } from '@/stores/category'
import * as api from '@/services/api'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import LoadingSkeleton from '@/components/ui/LoadingSkeleton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const ticketStore = useTicketStore()
const categoryStore = useCategoryStore()

// ─── Types ───────────────────────────────────────────────────────────
const statusOptions = ['Open', 'On Proses', 'Pending', 'Solved', 'Reject']

// ─── Emits ───────────────────────────────────────────────────────────
const emit = defineEmits(['view'])

// ─── State ───────────────────────────────────────────────────────────
const loading = ref(true)
const tickets = ref([])
const categories = ref([])
const selectedIds = ref([])
const bulkStatus = ref('')

const filters = reactive({
  status: '',
  category: '',
  dateFrom: '',
  dateTo: '',
  search: '',
})

const sort = reactive({
  column: 'created_at',
  direction: 'desc',
})

const pagination = reactive({
  page: 1,
  perPage: 10,
})

// ─── Data Fetching ───────────────────────────────────────────────────
async function fetchData() {
  loading.value = true
  try {
    const [ticketsRes, categoriesRes] = await Promise.all([
      api.getTickets(),
      api.getCategories(),
    ])
    if (ticketsRes.success) {
      const raw = ticketsRes.data?.tickets || ticketsRes.data || []
      tickets.value = raw.map(t => ({
        id: t.ticketId || t.ticket_id || t.id,
        subject: t.sub_layanan || t.deskripsi || 'Tiket',
        requester: t.nama || '',
        category: t.kategori || '',
        status: t.status || '',
        created_at: t.createdAt || t.created_at || '',
        _raw: t
      }))
    } else {
      tickets.value = []
    }
    if (categoriesRes.success) {
      categories.value = (categoriesRes.data || []).map(c => ({
        id: c.nama || c.id,
        name: c.nama || c.id
      }))
    }
  } catch (err) {
    console.error('Failed to fetch data:', err)
    tickets.value = []
    categories.value = []
  } finally {
    loading.value = false
  }
}

onMounted(fetchData)

// ─── Filters / Sorting / Pagination (computed) ──────────────────────
const filteredTickets = computed(() => {
  let result = [...tickets.value]

  if (filters.status) {
    result = result.filter((t) => t.status === filters.status)
  }
  if (filters.category) {
    result = result.filter((t) => t.category === filters.category)
  }
  if (filters.dateFrom) {
    const from = new Date(filters.dateFrom)
    result = result.filter((t) => new Date(t.created_at) >= from)
  }
  if (filters.dateTo) {
    const to = new Date(filters.dateTo)
    to.setHours(23, 59, 59, 999)
    result = result.filter((t) => new Date(t.created_at) <= to)
  }
  if (filters.search.trim()) {
    const q = filters.search.toLowerCase()
    result = result.filter(
      (t) =>
        t.subject.toLowerCase().includes(q) ||
        t.requester.toLowerCase().includes(q) ||
        String(t.id).toLowerCase().includes(q)
    )
  }

  return result
})

const sortedTickets = computed(() => {
  const data = [...filteredTickets.value]
  const { column, direction } = sort
  const dir = direction === 'asc' ? 1 : -1

  data.sort((a, b) => {
    const valA = a[column]
    const valB = b[column]
    if (typeof valA === 'string' && typeof valB === 'string') {
      return valA.localeCompare(valB) * dir
    }
    if (valA == null) return 1
    if (valB == null) return -1
    return (valA > valB ? 1 : valA < valB ? -1 : 0) * dir
  })

  return data
})

const totalFiltered = computed(() => sortedTickets.value.length)
const totalPages = computed(() => Math.max(1, Math.ceil(totalFiltered.value / pagination.perPage)))

const paginatedTickets = computed(() => {
  const start = (pagination.page - 1) * pagination.perPage
  return sortedTickets.value.slice(start, start + pagination.perPage)
})

const paginationStart = computed(() =>
  totalFiltered.value === 0 ? 0 : (pagination.page - 1) * pagination.perPage + 1
)
const paginationEnd = computed(() =>
  Math.min(pagination.page * pagination.perPage, totalFiltered.value)
)

const visiblePages = computed(() => {
  const total = totalPages.value
  const current = pagination.page
  const pages = []

  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i)
    return pages
  }
  pages.push(1)
  if (current > 3) pages.push('...')
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)
  for (let i = start; i <= end; i++) pages.push(i)
  if (current < total - 2) pages.push('...')
  pages.push(total)
  return pages
})

// ─── Selection ───────────────────────────────────────────────────────
const allSelectedOnPage = computed(() => {
  if (paginatedTickets.value.length === 0) return false
  return paginatedTickets.value.every((t) => selectedIds.value.includes(t.id))
})

const someSelectedOnPage = computed(() =>
  paginatedTickets.value.some((t) => selectedIds.value.includes(t.id))
)

function toggleSelectAll() {
  if (allSelectedOnPage.value) {
    const pageIds = new Set(paginatedTickets.value.map((t) => t.id))
    selectedIds.value = selectedIds.value.filter((id) => !pageIds.has(id))
  } else {
    const existing = new Set(selectedIds.value)
    paginatedTickets.value.forEach((t) => existing.add(t.id))
    selectedIds.value = Array.from(existing)
  }
}

// ─── Sorting ─────────────────────────────────────────────────────────
function toggleSort(column) {
  if (sort.column === column) {
    sort.direction = sort.direction === 'asc' ? 'desc' : 'asc'
  } else {
    sort.column = column
    sort.direction = 'asc'
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────
function getCategoryName(name) {
  return name || 'Unknown'
}

function formatDate(dateStr) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function resetFilters() {
  filters.status = ''
  filters.category = ''
  filters.dateFrom = ''
  filters.dateTo = ''
  filters.search = ''
  pagination.page = 1
}

// ─── Actions ─────────────────────────────────────────────────────────
async function handleStatusChange(ticket, newStatus) {
  try {
    const result = await api.updateTicketStatus(ticket.id, newStatus)
    if (result.success) {
      ticket.status = newStatus
    }
  } catch (err) {
    console.error('Failed to update status:', err)
  }
}

async function handleDelete(ticket) {
  if (!confirm(`Hapus tiket #${ticket.id} "${ticket.subject}"?`)) return
  try {
    await api.deleteTicket(ticket.id)
    tickets.value = tickets.value.filter((t) => t.id !== ticket.id)
    selectedIds.value = selectedIds.value.filter((id) => id !== ticket.id)
  } catch (err) {
    console.error('Failed to delete ticket:', err)
  }
}

async function handleBulkStatusChange() {
  if (!bulkStatus.value) return
  const status = bulkStatus.value
  try {
    await Promise.all(
      selectedIds.value.map((id) => api.updateTicketStatus(id, status))
    )
    tickets.value.forEach((t) => {
      if (selectedIds.value.includes(t.id)) {
        t.status = status
      }
    })
    selectedIds.value = []
  } catch (err) {
    console.error('Failed to bulk update:', err)
  }
  bulkStatus.value = ''
}

async function handleBulkDelete() {
  if (!confirm(`Hapus ${selectedIds.value.length} tiket yang dipilih?`)) return
  try {
    await Promise.all(selectedIds.value.map((id) => api.deleteTicket(id)))
    const idsSet = new Set(selectedIds.value)
    tickets.value = tickets.value.filter((t) => !idsSet.has(t.id))
    selectedIds.value = []
  } catch (err) {
    console.error('Failed to bulk delete:', err)
  }
}

// ─── Watchers ────────────────────────────────────────────────────────
watch(
  () => [filters.status, filters.category, filters.dateFrom, filters.dateTo, filters.search],
  () => {
    pagination.page = 1
    selectedIds.value = []
  }
)

watch(
  () => pagination.perPage,
  () => {
    pagination.page = 1
    selectedIds.value = []
  }
)

watch(totalPages, (newTotal) => {
  if (pagination.page > newTotal) {
    pagination.page = newTotal
  }
})
</script>
