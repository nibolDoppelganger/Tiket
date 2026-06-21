<template>
  <div class="relative">
    <!-- Vertical line -->
    <div class="absolute left-6 top-4 bottom-4 w-px bg-white/10" v-if="responses && responses.length > 0"></div>
    
    <div v-if="!responses || responses.length === 0" class="text-center text-white/50 py-8 italic">
      Belum ada respon/riwayat.
    </div>
    
    <div class="space-y-6">
      <div 
        v-for="(resp, idx) in sortedResponses" 
        :key="idx"
        class="relative flex gap-4 animate-slideUp"
        :style="{ animationDelay: `${idx * 0.1}s` }"
      >
        <!-- Avatar/Icon -->
        <div class="relative z-10 flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center border-4 border-[#121c2d] shadow-sm"
             :class="getAvatarColor(resp.responder_type)">
          <span class="text-lg font-bold text-white">{{ resp.responder_name ? resp.responder_name.charAt(0).toUpperCase() : 'S' }}</span>
        </div>
        
        <!-- Content Box -->
        <div class="flex-grow">
          <div class="rounded-xl p-4 border transition-all"
               :class="resp.visibility === 'internal' ? 'bg-amber-500/5 border-amber-500/30 border-dashed' : 'bg-white/5 border-white/10 backdrop-blur-sm'">
            
            <!-- Header -->
            <div class="flex justify-between items-start mb-2">
              <div class="flex items-center gap-2">
                <span class="font-bold text-white">{{ resp.responder_name || 'Sistem' }}</span>
                <span class="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/70">{{ getRoleLabel(resp.responder_type) }}</span>
                
                <span v-if="resp.visibility === 'internal'" class="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 flex items-center" title="Catatan Internal">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 mr-1" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd" />
                  </svg>
                  Internal
                </span>
              </div>
              <span class="text-xs text-white/50 whitespace-nowrap">{{ formatDate(resp.created_at) }}</span>
            </div>
            
            <!-- Status Change Badge -->
            <div v-if="resp.status_change_from && resp.status_change_to" class="mb-3 inline-flex items-center text-xs px-2.5 py-1 rounded-md bg-white/10 border border-white/5">
              <span class="opacity-60">{{ resp.status_change_from }}</span>
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 mx-1.5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
              <span class="font-medium" :class="getStatusColor(resp.status_change_to)">{{ resp.status_change_to }}</span>
            </div>
            
            <!-- Message text -->
            <div class="text-white/80 whitespace-pre-wrap text-sm" v-if="resp.message">
              {{ resp.message }}
            </div>
            
            <!-- Attachment -->
            <div v-if="resp.attachment_url" class="mt-3">
              <a :href="resp.attachment_url" target="_blank" class="inline-flex items-center px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 rounded-md text-xs transition">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
                Lihat Lampiran Balasan
              </a>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  responses: {
    type: Array,
    default: () => []
  },
  showInternal: {
    type: Boolean,
    default: false
  }
});

const sortedResponses = computed(() => {
  let filtered = props.responses || [];
  if (!props.showInternal) {
    filtered = filtered.filter(r => r.visibility !== 'internal');
  }
  // Sort by date ascending (oldest first)
  return [...filtered].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
});

const getAvatarColor = (type) => {
  if (type === 'admin') return 'bg-primary';
  if (type === 'requester') return 'bg-emerald-500';
  return 'bg-gray-500';
};

const getRoleLabel = (type) => {
  if (type === 'admin') return 'Admin';
  if (type === 'requester') return 'Pemohon';
  return 'Sistem';
};

const getStatusColor = (status) => {
  switch (status) {
    case 'Open': return 'text-blue-400';
    case 'On Proses': return 'text-amber-400';
    case 'Pending': return 'text-orange-400';
    case 'Solved': return 'text-emerald-400';
    case 'Reject': return 'text-red-400';
    default: return 'text-white/70';
  }
};

const formatDate = (dateString) => {
  if (!dateString) return '';
  const d = new Date(dateString);
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute:'2-digit' });
};
</script>
