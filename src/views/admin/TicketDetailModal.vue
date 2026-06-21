<template>
  <div class="space-y-6 animate-fadeIn">
    <!-- Back Button & Header -->
    <div class="flex items-center justify-between">
      <button @click="router.back()" class="flex items-center text-primary hover:text-white transition">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Kembali ke Daftar
      </button>
    </div>

    <div v-if="loading" class="glass p-6">
      <LoadingSkeleton type="text" count="4" />
    </div>

    <div v-else-if="ticket" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Main Content Area: Timeline & Responses -->
      <div class="lg:col-span-2 space-y-6">
        <!-- Ticket Header Card -->
        <div class="glass p-6">
          <div class="flex justify-between items-start mb-4">
            <div>
              <p class="text-sm text-white/50 mb-1">ID Tiket: {{ ticket.id }}</p>
              <h2 class="text-2xl font-bold text-white">{{ ticket.subject }}</h2>
            </div>
            <StatusBadge :status="ticket.status" class="text-sm px-3 py-1" />
          </div>
          
          <div class="bg-surface/50 rounded-lg p-4 mb-4 text-white/80 whitespace-pre-wrap">
            {{ ticket.description }}
          </div>
          
          <!-- Attachments -->
          <div v-if="ticket.attachments && ticket.attachments.length > 0" class="mt-4">
            <h4 class="text-sm font-semibold text-white/60 mb-2">Lampiran:</h4>
            <div class="flex flex-wrap gap-2">
              <a v-for="(file, idx) in ticket.attachments" :key="idx" :href="file.url" target="_blank"
                 class="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-md text-sm text-primary transition border border-white/10 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
                {{ file.name || `Lampiran ${idx + 1}` }}
              </a>
            </div>
          </div>
        </div>

        <!-- Thread Timeline -->
        <div class="glass p-6">
          <h3 class="text-lg font-bold mb-6 border-b border-white/10 pb-2">Riwayat Respon</h3>
          <ThreadTimeline :responses="responses" :showInternal="true" />
        </div>

        <!-- Response Composer -->
        <div class="glass p-6">
          <ResponseComposer :ticketId="ticket.id" @submitted="fetchData" />
        </div>
      </div>

      <!-- Sidebar: Meta Info & Status Actions -->
      <div class="space-y-6">
        <!-- Status Action Card -->
        <div class="glass p-6">
          <h3 class="text-lg font-bold mb-4 border-b border-white/10 pb-2">Update Status</h3>
          <div class="space-y-3">
            <button @click="updateStatus('On Proses')" :disabled="ticket.status === 'On Proses'" class="w-full py-2 rounded-lg font-medium transition text-white" :class="ticket.status === 'On Proses' ? 'bg-amber-500/20 border-amber-500/50 cursor-not-allowed opacity-50' : 'bg-amber-500/80 hover:bg-amber-500 border border-amber-400'">
              Tandai On Proses
            </button>
            <button @click="updateStatus('Pending')" :disabled="ticket.status === 'Pending'" class="w-full py-2 rounded-lg font-medium transition text-white" :class="ticket.status === 'Pending' ? 'bg-orange-500/20 border-orange-500/50 cursor-not-allowed opacity-50' : 'bg-orange-500/80 hover:bg-orange-500 border border-orange-400'">
              Tandai Pending
            </button>
            <button @click="updateStatus('Solved')" :disabled="ticket.status === 'Solved'" class="w-full py-2 rounded-lg font-medium transition text-white" :class="ticket.status === 'Solved' ? 'bg-emerald-500/20 border-emerald-500/50 cursor-not-allowed opacity-50' : 'bg-emerald-500/80 hover:bg-emerald-500 border border-emerald-400'">
              Tandai Solved
            </button>
            <button @click="updateStatus('Reject')" :disabled="ticket.status === 'Reject'" class="w-full py-2 rounded-lg font-medium transition text-white" :class="ticket.status === 'Reject' ? 'bg-red-500/20 border-red-500/50 cursor-not-allowed opacity-50' : 'bg-red-500/80 hover:bg-red-500 border border-red-400'">
              Tandai Reject
            </button>
          </div>
        </div>

        <!-- Meta Info Card -->
        <div class="glass p-6">
          <h3 class="text-lg font-bold mb-4 border-b border-white/10 pb-2">Informasi Tiket</h3>
          <div class="space-y-4 text-sm">
            <div>
              <p class="text-white/50">Kategori</p>
              <p class="font-medium">{{ ticket.category }}</p>
              <p class="text-white/70 text-xs mt-0.5" v-if="ticket.subCategory">{{ ticket.subCategory }}</p>
            </div>
            <div>
              <p class="text-white/50">Pemohon</p>
              <p class="font-medium">{{ ticket.requesterName }}</p>
              <p class="text-white/70">{{ ticket.requesterEmail }}</p>
              <p class="text-white/70">{{ ticket.requesterPhone }}</p>
              <p class="text-white/70">{{ ticket.requesterUnit }}</p>
            </div>
            <div>
              <p class="text-white/50">Tanggal Dibuat</p>
              <p class="font-medium">{{ formatDate(ticket.createdAt) }}</p>
            </div>
            <div>
              <p class="text-white/50">Terakhir Update</p>
              <p class="font-medium">{{ formatDate(ticket.updatedAt) }}</p>
            </div>
            <div v-if="ticket.rating">
              <p class="text-white/50">Rating Pemohon</p>
              <div class="flex items-center mt-1 text-accent">
                <span v-for="i in 5" :key="i">
                  <svg v-if="i <= ticket.rating.score" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                  <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-white/20 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div v-else class="glass p-6 text-center text-white/50">
      Tiket tidak ditemukan.
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useTicketStore } from '@/stores/ticket';
import { useResponseStore } from '@/stores/response';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton.vue';
import ThreadTimeline from '@/components/ThreadTimeline.vue';
import ResponseComposer from '@/components/ResponseComposer.vue';

const route = useRoute();
const router = useRouter();
const ticketStore = useTicketStore();
const responseStore = useResponseStore();

const loading = ref(true);
const ticket = ref(null);
const responses = ref([]);

const fetchData = async () => {
  loading.value = true;
  const id = route.params.id;
  
  // Fetch ticket details
  await ticketStore.fetchTicket(id);
  ticket.value = ticketStore.currentTicket;
  
  // Fetch responses
  await responseStore.fetchResponses(id);
  responses.value = responseStore.responses;
  
  loading.value = false;
};

const updateStatus = async (newStatus) => {
  if (!confirm(`Ubah status tiket menjadi ${newStatus}?`)) return;
  
  loading.value = true;
  const res = await ticketStore.updateStatus(ticket.value.id, newStatus, 'Status diupdate via dashboard');
  if (res.success) {
    await fetchData();
  } else {
    alert('Gagal update status: ' + res.error);
    loading.value = false;
  }
};

const formatDate = (dateString) => {
  if (!dateString) return '-';
  const d = new Date(dateString);
  return d.toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};

onMounted(() => {
  fetchData();
});
</script>
