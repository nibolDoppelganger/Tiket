<template>
  <div class="animate-fadeIn max-w-4xl mx-auto space-y-8">
    <!-- Search Box -->
    <div class="glass p-6 md:p-8 text-center">
      <h2 class="text-2xl font-bold text-white mb-2">Lacak Status Tiket</h2>
      <p class="text-white/60 mb-6">Masukkan ID Tiket Anda untuk melihat status dan riwayat penanganan.</p>
      
      <form @submit.prevent="searchTicket" class="max-w-md mx-auto flex gap-2">
        <input 
          v-model="searchId" 
          type="text" 
          placeholder="Contoh: TIK-2606-1234" 
          class="flex-1 bg-surface border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-primary/50 uppercase"
          required
        />
        <button 
          type="submit" 
          :disabled="loading || !searchId"
          class="bg-primary hover:bg-primary/90 text-white px-6 py-3 rounded-lg font-medium shadow-lg shadow-primary/30 transition disabled:opacity-50"
        >
          <span v-if="!loading">Lacak</span>
          <svg v-else class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </button>
      </form>
      
      <p v-if="errorMsg" class="mt-4 text-red-400 text-sm">{{ errorMsg }}</p>
    </div>

    <!-- Ticket Detail (If Found) -->
    <div v-if="ticket && !loading" class="space-y-6 animate-slideUp">
      
      <!-- Header -->
      <div class="glass p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4" :class="getStatusBorderColor(ticket.status)">
        <div>
          <p class="text-white/50 text-sm mb-1">Tiket: <span class="font-mono text-white/80">{{ ticket.id }}</span></p>
          <h3 class="text-xl font-bold text-white mb-2">{{ ticket.subject }}</h3>
          <p class="text-white/70 text-sm">Diajukan pada: {{ formatDate(ticket.createdAt) }}</p>
        </div>
        <div class="flex flex-col items-end">
          <StatusBadge :status="ticket.status" class="mb-2 text-sm px-4 py-1.5" />
          <p class="text-white/50 text-xs">Update: {{ formatDate(ticket.updatedAt) }}</p>
        </div>
      </div>
      
      <!-- Timeline/Responses -->
      <div class="glass p-6">
        <h4 class="text-lg font-bold text-white mb-6 border-b border-white/10 pb-2">Riwayat Penanganan</h4>
        <ThreadTimeline :responses="publicResponses" :showInternal="false" />
      </div>

      <!-- Rating Widget (Only if Solved/Reject and not yet rated) -->
      <div v-if="isFinalStatus(ticket.status) && !ticket.rating" class="glass p-6 border-t border-accent/20">
        <RatingWidget :ticketId="ticket.id" @submitted="handleRatingSubmitted" />
      </div>
      <div v-else-if="ticket.rating" class="glass p-6 text-center border-t border-accent/20 bg-accent/5">
        <h4 class="text-lg font-bold text-accent mb-2">Terima Kasih Atas Penilaian Anda</h4>
        <div class="flex justify-center items-center text-accent mb-3">
          <span v-for="i in 5" :key="i">
            <svg v-if="i <= ticket.rating.score" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-white/20 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
          </span>
        </div>
        <p class="text-white/70 italic text-sm">"{{ ticket.rating.comment || 'Tidak ada komentar.' }}"</p>
      </div>

    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useTicketStore } from '@/stores/ticket';
import { useResponseStore } from '@/stores/response';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import ThreadTimeline from '@/components/ThreadTimeline.vue';
import RatingWidget from '@/components/RatingWidget.vue';

const route = useRoute();
const router = useRouter();
const ticketStore = useTicketStore();
const responseStore = useResponseStore();

const searchId = ref('');
const loading = ref(false);
const errorMsg = ref('');
const ticket = ref(null);

const publicResponses = computed(() => {
  return responseStore.publicResponses;
});

const searchTicket = async () => {
  if (!searchId.value.trim()) return;
  
  loading.value = true;
  errorMsg.value = '';
  ticket.value = null;
  
  // Format string uppercase
  searchId.value = searchId.value.toUpperCase();
  
  // Update URL without reload
  router.replace({ params: { id: searchId.value } });
  
  const res = await ticketStore.fetchTicket(searchId.value);
  if (res.success) {
    ticket.value = res.data;
    await responseStore.fetchResponses(searchId.value);
  } else {
    errorMsg.value = res.error || 'Tiket tidak ditemukan. Periksa kembali ID Tiket Anda.';
  }
  
  loading.value = false;
};

const handleRatingSubmitted = async () => {
  // Refresh ticket to show the completed rating
  await searchTicket();
};

const isFinalStatus = (status) => {
  return status === 'Solved' || status === 'Reject';
};

const getStatusBorderColor = (status) => {
  switch(status) {
    case 'Open': return 'border-blue-500';
    case 'On Proses': return 'border-amber-500';
    case 'Pending': return 'border-orange-500';
    case 'Solved': return 'border-emerald-500';
    case 'Reject': return 'border-red-500';
    default: return 'border-white/10';
  }
};

const formatDate = (dateString) => {
  if (!dateString) return '-';
  const d = new Date(dateString);
  return d.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};

onMounted(() => {
  if (route.params.id) {
    searchId.value = route.params.id;
    searchTicket();
  }
});
</script>
