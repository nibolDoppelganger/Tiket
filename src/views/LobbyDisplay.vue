<template>
  <div class="min-h-screen bg-background text-white overflow-hidden flex flex-col font-sans relative">
    <!-- Background Elements -->
    <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 pointer-events-none"></div>
    <div class="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none"></div>
    
    <!-- Header -->
    <header class="p-6 md:p-8 flex justify-between items-center z-10 border-b border-white/5 bg-white/5 backdrop-blur-md">
      <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-2xl font-bold shadow-lg shadow-primary/30">
          LA
        </div>
        <div>
          <h1 class="text-2xl md:text-3xl font-bold tracking-tight">Sistem Ticketing</h1>
          <p class="text-white/60 text-sm md:text-base">LAZ Al Azhar</p>
        </div>
      </div>
      <div class="text-right">
        <p class="text-3xl md:text-5xl font-light tabular-nums tracking-wider text-accent drop-shadow-[0_0_10px_rgba(234,179,8,0.3)]">{{ currentTime }}</p>
        <p class="text-white/60 text-sm md:text-base mt-1">{{ currentDate }}</p>
      </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1 p-6 md:p-8 z-10 flex flex-col gap-6">
      
      <!-- Stats Row -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        <div class="glass p-6 text-center flex flex-col justify-center border-t-2 border-white/20">
          <p class="text-white/50 font-medium uppercase tracking-widest text-xs mb-2">Total Tiket Hari Ini</p>
          <p class="text-5xl font-bold text-white">{{ stats.totalTickets }}</p>
        </div>
        <div class="glass p-6 text-center flex flex-col justify-center border-t-2 border-blue-500/50 relative overflow-hidden group">
          <div class="absolute inset-0 bg-blue-500/5 transition-colors group-hover:bg-blue-500/10"></div>
          <p class="text-blue-400 font-medium uppercase tracking-widest text-xs mb-2 relative z-10">Open</p>
          <p class="text-5xl font-bold text-white relative z-10">{{ stats.openCount }}</p>
        </div>
        <div class="glass p-6 text-center flex flex-col justify-center border-t-2 border-amber-500/50 relative overflow-hidden group">
          <div class="absolute inset-0 bg-amber-500/5 transition-colors group-hover:bg-amber-500/10"></div>
          <p class="text-amber-400 font-medium uppercase tracking-widest text-xs mb-2 relative z-10">On Proses</p>
          <p class="text-5xl font-bold text-white relative z-10">{{ stats.processCount }}</p>
        </div>
        <div class="glass p-6 text-center flex flex-col justify-center border-t-2 border-emerald-500/50 relative overflow-hidden group">
          <div class="absolute inset-0 bg-emerald-500/5 transition-colors group-hover:bg-emerald-500/10"></div>
          <p class="text-emerald-400 font-medium uppercase tracking-widest text-xs mb-2 relative z-10">Solved</p>
          <p class="text-5xl font-bold text-white relative z-10">{{ stats.solvedCount }}</p>
        </div>
      </div>

      <!-- Recent Tickets Table -->
      <div class="flex-1 glass overflow-hidden flex flex-col">
        <div class="px-6 py-4 border-b border-white/5 bg-white/5 flex justify-between items-center">
          <h2 class="text-lg font-bold text-white tracking-wide">10 Tiket Terbaru</h2>
          <div class="flex items-center text-xs text-white/40">
            <span class="w-2 h-2 rounded-full bg-accent animate-pulse mr-2"></span>
            Auto-refresh aktif
          </div>
        </div>
        <div class="flex-1 overflow-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="text-white/40 text-xs uppercase tracking-wider border-b border-white/5">
                <th class="px-6 py-4 font-medium">ID Tiket</th>
                <th class="px-6 py-4 font-medium">Kategori</th>
                <th class="px-6 py-4 font-medium">Subjek</th>
                <th class="px-6 py-4 font-medium">Pemohon</th>
                <th class="px-6 py-4 font-medium">Waktu</th>
                <th class="px-6 py-4 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody class="text-sm">
              <transition-group name="list">
                <tr v-for="ticket in recentTickets" :key="ticket.id" class="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td class="px-6 py-4 font-mono text-white/70">{{ ticket.id }}</td>
                  <td class="px-6 py-4 text-white/90">
                    <div>{{ ticket.category }}</div>
                    <div class="text-xs text-white/40 mt-0.5">{{ ticket.subCategory }}</div>
                  </td>
                  <td class="px-6 py-4 text-white font-medium truncate max-w-[200px] md:max-w-[300px]">{{ ticket.subject }}</td>
                  <td class="px-6 py-4 text-white/70">{{ ticket.requesterName }}</td>
                  <td class="px-6 py-4 text-white/50">{{ formatTimeOnly(ticket.createdAt) }}</td>
                  <td class="px-6 py-4 text-right">
                    <StatusBadge :status="ticket.status" class="text-xs shadow-sm" />
                  </td>
                </tr>
              </transition-group>
              <tr v-if="recentTickets.length === 0">
                <td colspan="6" class="px-6 py-12 text-center text-white/40 italic">Tidak ada tiket aktif hari ini.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { apiCall } from '@/services/api';
import StatusBadge from '@/components/ui/StatusBadge.vue';

const currentTime = ref('');
const currentDate = ref('');
let clockTimer = null;
let dataTimer = null;

const stats = ref({
  totalTickets: 0,
  openCount: 0,
  processCount: 0,
  solvedCount: 0
});

const recentTickets = ref([]);

const updateClock = () => {
  const now = new Date();
  currentTime.value = now.toLocaleTimeString('id-ID', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  currentDate.value = now.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
};

const fetchData = async () => {
  try {
    const res = await apiCall('getLobbyData');
    if (res.success && res.data) {
      stats.value = res.data.stats || stats.value;
      recentTickets.value = res.data.recentTickets || [];
    }
  } catch (err) {
    console.error('Failed to fetch lobby data', err);
  }
};

const formatTimeOnly = (dateString) => {
  if (!dateString) return '-';
  const d = new Date(dateString);
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
};

onMounted(() => {
  updateClock();
  clockTimer = setInterval(updateClock, 1000);
  
  fetchData();
  dataTimer = setInterval(fetchData, 15000); // 15s refresh
});

onUnmounted(() => {
  clearInterval(clockTimer);
  clearInterval(dataTimer);
});
</script>

<style scoped>
.list-enter-active,
.list-leave-active {
  transition: all 0.5s ease;
}
.list-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}
.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
