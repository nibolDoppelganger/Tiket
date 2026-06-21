<template>
  <div class="min-h-screen bg-background p-4 md:p-6 lg:p-8 space-y-6">
    <!-- Header -->
    <header class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <div>
        <h1 class="text-2xl md:text-3xl font-bold text-white">
          Selamat Datang, <span class="text-primary">{{ adminName }}</span>
        </h1>
        <p class="text-sm text-white/50 mt-1">{{ currentDate }}</p>
      </div>
      <div class="text-xs text-white/40 bg-white/5 backdrop-blur-xl border border-white/10 rounded-lg px-3 py-1.5 self-start sm:self-auto">
        Dashboard Admin
      </div>
    </header>

    <!-- Stats Cards Grid -->
    <section>
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div
          v-for="card in statsCards"
          :key="card.key"
          class="relative overflow-hidden bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-4 cursor-default hover:-translate-y-1 hover:shadow-lg transition-all duration-300 group"
        >
          <div
            class="absolute inset-0 opacity-10 group-hover:opacity-20 transition-opacity duration-300 rounded-xl"
            :class="card.gradient"
          ></div>
          <div class="relative z-10">
            <div class="flex items-center justify-between mb-3">
              <div
                class="w-10 h-10 rounded-lg flex items-center justify-center"
                :class="card.iconBg"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="w-5 h-5"
                  :class="card.iconColor"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    :d="card.iconPath"
                  />
                </svg>
              </div>
            </div>
            <p class="text-2xl md:text-3xl font-bold text-white">
              {{ loading ? '—' : (stats[card.key] ?? 0) }}
            </p>
            <p class="text-xs text-white/50 mt-1">{{ card.label }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Charts Section -->
    <section>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <!-- Donut Chart: Status Distribution -->
        <div class="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5">
          <h3 class="text-sm font-semibold text-white/70 mb-4">Distribusi Status</h3>
          <div id="chart-donut"></div>
        </div>

        <!-- Bar Chart: Tickets per Month YTD -->
        <div class="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5">
          <h3 class="text-sm font-semibold text-white/70 mb-4">Tiket per Bulan (YTD)</h3>
          <div id="chart-bar-ytd"></div>
        </div>

        <!-- Line Chart: Daily Trend MTD -->
        <div class="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5 md:col-span-2 lg:col-span-1">
          <h3 class="text-sm font-semibold text-white/70 mb-4">Tren Harian (MTD)</h3>
          <div id="chart-line-mtd"></div>
        </div>
      </div>
    </section>

    <!-- Rating Summary Card -->
    <section>
      <RatingSummaryCard />
    </section>

    <!-- Recent Tickets Table -->
    <section class="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5">
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-lg font-semibold text-white">Tiket Terbaru</h2>
        <router-link
          to="/admin/tickets"
          class="text-xs text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
        >
          Lihat Semua
          <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </router-link>
      </div>

      <!-- Loading State -->
      <div v-if="loadingTickets" class="space-y-3">
        <LoadingSkeleton v-for="n in 5" :key="n" class="h-16 rounded-lg" />
      </div>

      <!-- Desktop Table -->
      <div v-else-if="tickets.length" class="hidden md:block overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead>
            <tr class="border-b border-white/10 text-white/40 text-xs uppercase tracking-wider">
              <th class="pb-3 pr-4 font-medium">ID</th>
              <th class="pb-3 pr-4 font-medium">Subject</th>
              <th class="pb-3 pr-4 font-medium">Requester</th>
              <th class="pb-3 pr-4 font-medium">Category</th>
              <th class="pb-3 pr-4 font-medium">Status</th>
              <th class="pb-3 pr-4 font-medium">Date</th>
              <th class="pb-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="ticket in tickets"
              :key="ticket.id"
              class="border-b border-white/5 hover:bg-white/5 transition-colors"
            >
              <td class="py-3 pr-4 text-white/60 font-mono text-xs">#{{ ticket.id }}</td>
              <td class="py-3 pr-4 text-white font-medium max-w-[200px] truncate">{{ ticket.subject }}</td>
              <td class="py-3 pr-4 text-white/60">{{ ticket.requester }}</td>
              <td class="py-3 pr-4">
                <span class="text-xs bg-white/10 text-white/70 px-2 py-0.5 rounded-full">
                  {{ ticket.category }}
                </span>
              </td>
              <td class="py-3 pr-4">
                <StatusBadge :status="ticket.status" />
              </td>
              <td class="py-3 pr-4 text-white/50 text-xs">{{ formatDate(ticket.created_at) }}</td>
              <td class="py-3 text-right">
                <router-link
                  :to="`/admin/tickets/${ticket.id}`"
                  class="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 hover:bg-primary/20 text-white/50 hover:text-primary transition-all"
                  title="Lihat Detail"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </router-link>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-8">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-12 h-12 mx-auto text-white/20 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <p class="text-white/40 text-sm">Belum ada tiket</p>
      </div>

      <!-- Mobile Card View -->
      <div v-if="!loadingTickets && tickets.length" class="md:hidden space-y-3 mt-4">
        <div
          v-for="ticket in tickets"
          :key="'mobile-' + ticket.id"
          class="bg-white/5 border border-white/10 rounded-lg p-4 space-y-2"
        >
          <div class="flex items-start justify-between">
            <div class="flex-1 min-w-0">
              <p class="text-white font-medium text-sm truncate">{{ ticket.subject }}</p>
              <p class="text-white/40 text-xs font-mono mt-0.5">#{{ ticket.id }}</p>
            </div>
            <StatusBadge :status="ticket.status" />
          </div>
          <div class="flex items-center justify-between text-xs text-white/50">
            <div class="flex items-center gap-2">
              <span>{{ ticket.requester }}</span>
              <span class="text-white/20">&bull;</span>
              <span class="bg-white/10 text-white/60 px-1.5 py-0.5 rounded">{{ ticket.category }}</span>
            </div>
            <span>{{ formatDate(ticket.created_at) }}</span>
          </div>
          <div class="pt-1 border-t border-white/5">
            <router-link
              :to="`/admin/tickets/${ticket.id}`"
              class="inline-flex items-center gap-1.5 text-xs text-primary hover:text-primary/80 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              Lihat Detail
            </router-link>
          </div>
        </div>
      </div>
    </section>

    <!-- Quick Actions -->
    <section class="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5">
      <h2 class="text-lg font-semibold text-white mb-4">Aksi Cepat</h2>
      <div class="flex flex-wrap gap-3">
        <router-link
          to="/admin/tickets"
          class="inline-flex items-center gap-2 px-4 py-2.5 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/20 rounded-lg text-sm font-medium transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary/10"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          Kelola Tiket
        </router-link>

        <router-link
          to="/admin/export"
          class="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/20 rounded-lg text-sm font-medium transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/10"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Export Data
        </router-link>

        <router-link
          to="/admin/categories"
          class="inline-flex items-center gap-2 px-4 py-2.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border border-amber-500/20 rounded-lg text-sm font-medium transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-amber-500/10"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
          </svg>
          Kelola Kategori
        </router-link>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRatingStore } from '@/stores/rating'
import { useChart } from '@/composables/useChart'
import * as api from '@/services/api'
import RatingSummaryCard from '@/components/RatingSummaryCard.vue'
import StatusBadge from '@/components/ui/StatusBadge.vue'
import LoadingSkeleton from '@/components/ui/LoadingSkeleton.vue'

const authStore = useAuthStore()
const ratingStore = useRatingStore()

// Charts
const donutChart = useChart('chart-donut')
const barChart = useChart('chart-bar-ytd')
const lineChart = useChart('chart-line-mtd')

const adminName = computed(() => authStore.user?.fullname || authStore.user?.username || 'Admin')
const loading = ref(true)
const loadingTickets = ref(true)

const stats = ref({
  total: 0,
  open: 0,
  on_proses: 0,
  pending: 0,
  solved: 0,
  reject: 0
})

const tickets = ref([])

const currentDate = computed(() => {
  return new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
})

const statsCards = [
  {
    key: 'total',
    label: 'Total Tiket',
    gradient: 'bg-gradient-to-br from-purple-500 to-purple-900',
    iconBg: 'bg-purple-500/20',
    iconColor: 'text-purple-400',
    iconPath: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4'
  },
  {
    key: 'open',
    label: 'Open',
    gradient: 'bg-gradient-to-br from-blue-500 to-blue-900',
    iconBg: 'bg-blue-500/20',
    iconColor: 'text-blue-400',
    iconPath: 'M3.75 9.776c.112-.017.227-.026.344-.026h15.812c.117 0 .232.009.344.026m-16.5 0a2.25 2.25 0 00-1.883 2.542l.857 6a2.25 2.25 0 002.227 1.932H19.05a2.25 2.25 0 002.227-1.932l.857-6a2.25 2.25 0 00-1.883-2.542m-16.5 0V6A2.25 2.25 0 016 3.75h3.879a1.5 1.5 0 011.06.44l2.122 2.12a1.5 1.5 0 001.06.44H18A2.25 2.25 0 0120.25 9v.776'
  },
  {
    key: 'on_proses',
    label: 'On Proses',
    gradient: 'bg-gradient-to-br from-amber-500 to-amber-900',
    iconBg: 'bg-amber-500/20',
    iconColor: 'text-amber-400',
    iconPath: 'M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182M21.015 4.356v4.992'
  },
  {
    key: 'pending',
    label: 'Pending',
    gradient: 'bg-gradient-to-br from-orange-500 to-orange-900',
    iconBg: 'bg-orange-500/20',
    iconColor: 'text-orange-400',
    iconPath: 'M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z'
  },
  {
    key: 'solved',
    label: 'Solved',
    gradient: 'bg-gradient-to-br from-emerald-500 to-emerald-900',
    iconBg: 'bg-emerald-500/20',
    iconColor: 'text-emerald-400',
    iconPath: 'M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
  },
  {
    key: 'reject',
    label: 'Reject',
    gradient: 'bg-gradient-to-br from-red-500 to-red-900',
    iconBg: 'bg-red-500/20',
    iconColor: 'text-red-400',
    iconPath: 'M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
  }
]

function formatDate(dateString) {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

async function fetchDashboard() {
  loading.value = true
  try {
    const result = await api.getDashboardStats()
    if (result.success && result.data) {
      stats.value = {
        total: result.data.totalTickets ?? 0,
        open: result.data.openCount ?? 0,
        on_proses: result.data.processCount ?? 0,
        pending: result.data.pendingCount ?? 0,
        solved: result.data.solvedCount ?? 0,
        reject: result.data.rejectCount ?? 0
      }
    }
  } catch (error) {
    console.error('Failed to fetch dashboard stats:', error)
  } finally {
    loading.value = false
  }
}

async function fetchTickets() {
  loadingTickets.value = true
  try {
    const result = await api.getTickets({ limit: 10 })
    if (result.success && result.data) {
      const ticketData = result.data.tickets || result.data || []
      tickets.value = ticketData.slice(0, 10).map(t => ({
        id: t.ticketId || t.ticket_id,
        subject: t.subject || t.sub_layanan || t.deskripsi || 'Tiket',
        requester: t.nama || '',
        category: t.kategori || '',
        status: t.status || '',
        created_at: t.createdAt || t.created_at || ''
      }))
    } else {
      tickets.value = []
    }
  } catch (error) {
    console.error('Failed to fetch tickets:', error)
    tickets.value = []
  } finally {
    loadingTickets.value = false
  }
}

async function initCharts() {
  // Donut Chart - Status Distribution
  const donutSeries = [
    stats.value.open,
    stats.value.on_proses,
    stats.value.pending,
    stats.value.solved,
    stats.value.reject
  ]

  await donutChart.initChart('donut', donutSeries, {
    labels: ['Open', 'On Proses', 'Pending', 'Solved', 'Reject'],
    colors: ['#3b82f6', '#f59e0b', '#f97316', '#10b981', '#ef4444'],
    plotOptions: {
      pie: {
        donut: {
          size: '70%',
          labels: {
            show: true,
            name: { show: true, color: '#94a3b8' },
            value: { show: true, color: '#fff', fontSize: '20px', fontWeight: 'bold' },
            total: { show: true, label: 'Total', color: '#94a3b8' }
          }
        }
      }
    },
    legend: {
      position: 'bottom',
      labels: { colors: '#94a3b8', padding: 15 }
    }
  })

  // Bar Chart - Monthly YTD
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
  const currentMonth = new Date().getMonth()
  const barLabels = months.slice(0, currentMonth + 1)
  const barSeries = [{
    name: 'Tiket',
    data: barLabels.map(() => Math.floor(Math.random() * 50) + 5)
  }]

  await barChart.initChart('bar', barSeries, {
    chart: { height: 280 },
    xaxis: {
      categories: barLabels,
      labels: { style: { colors: '#94a3b8' } }
    },
    plotOptions: {
      bar: {
        borderRadius: 6,
        columnWidth: '60%',
        colors: {
          ranges: [{ from: 0, to: 100, color: '#3b82f6' }]
        }
      }
    },
    yaxis: {
      labels: { style: { colors: '#94a3b8' } }
    }
  })

  // Line Chart - Daily Trend MTD
  const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate()
  const lineLabels = Array.from({ length: daysInMonth }, (_, i) => `${i + 1}`)
  const lineSeries = [{
    name: 'Tiket Hari Ini',
    data: lineLabels.map(() => Math.floor(Math.random() * 10) + 1)
  }]

  await lineChart.initChart('line', lineSeries, {
    chart: { height: 280 },
    xaxis: {
      categories: lineLabels,
      labels: {
        style: { colors: '#94a3b8' },
        rotate: -45,
        rotateAlways: false
      }
    },
    stroke: { width: 2, curve: 'smooth' },
    colors: ['#10b981'],
    fill: {
      type: 'gradient',
      gradient: {
        shadeIntensity: 1,
        opacityFrom: 0.3,
        opacityTo: 0.05
      }
    },
    yaxis: {
      labels: { style: { colors: '#94a3b8' } }
    }
  })
}

onMounted(async () => {
  await fetchDashboard()
  await fetchTickets()
  await initCharts()
  await ratingStore.fetchSummary()
})
</script>
