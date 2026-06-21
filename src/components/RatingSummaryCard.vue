<template>
  <div class="glass p-6 text-white h-full flex flex-col">
    <h3 class="text-lg font-bold mb-4 border-b border-white/10 pb-2">Ringkasan Rating Layanan</h3>
    
    <div v-if="loading" class="flex-1 flex items-center justify-center">
      <svg class="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
    </div>

    <div v-else class="flex-1 space-y-6">
      <!-- Overall Average -->
      <div class="flex items-center space-x-6">
        <div class="text-center">
          <p class="text-5xl font-bold text-accent drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]">{{ summary.overall.toFixed(1) }}</p>
          <div class="flex text-accent mt-2 justify-center">
            <svg v-for="i in 5" :key="i" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" :class="i <= Math.round(summary.overall) ? 'fill-current' : 'text-white/20 fill-current'" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </div>
          <p class="text-xs text-white/50 mt-1">{{ summary.totalRatings }} Ulasan</p>
        </div>

        <!-- Distribution Bars -->
        <div class="flex-1 space-y-1.5">
          <div v-for="(count, star) in summary.distribution" :key="star" class="flex items-center text-xs">
            <span class="w-2 text-white/60 text-right mr-2">{{ 5 - parseInt(star) + 1 }}</span>
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 text-accent mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <div class="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
              <div class="h-full bg-accent" :style="{ width: `${(count / summary.totalRatings) * 100}%` }"></div>
            </div>
            <span class="w-6 text-right text-white/50 ml-2">{{ count }}</span>
          </div>
        </div>
      </div>

      <!-- Recent Feedback -->
      <div v-if="recentFeedback.length > 0" class="pt-4 border-t border-white/10">
        <h4 class="text-sm font-semibold text-white/70 mb-3">Ulasan Terbaru</h4>
        <div class="space-y-3">
          <div v-for="fb in recentFeedback" :key="fb.id" class="bg-black/20 p-3 rounded-lg border border-white/5 text-sm">
            <div class="flex justify-between items-start mb-1">
              <div class="flex text-accent">
                <svg v-for="i in fb.score" :key="i" xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
              </div>
              <span class="text-[10px] text-white/40">{{ fb.date }}</span>
            </div>
            <p class="text-white/80 line-clamp-2 italic text-xs">"{{ fb.comment || 'Tidak ada komentar' }}"</p>
            <p class="text-[10px] text-white/50 mt-1 text-right">— Tiket #{{ fb.ticketId }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRatingStore } from '@/stores/rating';

const ratingStore = useRatingStore();
const loading = ref(true);

const summary = ref({
  overall: 0,
  totalRatings: 0,
  distribution: { 4: 0, 3: 0, 2: 0, 1: 0, 0: 0 } // index 0 is 1 star
});
const recentFeedback = ref([]);

onMounted(async () => {
  const res = await ratingStore.fetchSummary();
  if (res.success && res.data) {
    summary.value = res.data.summary || summary.value;
    recentFeedback.value = res.data.recentFeedback || [];
  }
  loading.value = false;
});
</script>
