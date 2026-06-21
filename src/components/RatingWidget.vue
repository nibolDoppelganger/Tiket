<template>
  <div class="text-center">
    <h3 class="text-xl font-bold text-white mb-2">Beri Penilaian Layanan Kami</h3>
    <p class="text-white/60 mb-6 text-sm">Bagaimana pengalaman Anda dengan layanan tiket ini?</p>
    
    <div class="flex justify-center items-center space-x-2 mb-6" @mouseleave="hoverRating = 0">
      <button 
        v-for="star in 5" 
        :key="star"
        @mouseover="hoverRating = star"
        @click="form.rating = star"
        class="focus:outline-none transition-all duration-200"
        :class="(hoverRating ? star <= hoverRating : star <= form.rating) ? 'text-accent scale-110 drop-shadow-[0_0_8px_rgba(234,179,8,0.5)]' : 'text-white/20 hover:scale-110'"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-10 w-10 fill-current" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      </button>
    </div>
    
    <div v-if="form.rating > 0" class="animate-fadeIn space-y-4 max-w-md mx-auto">
      <div class="relative">
        <textarea 
          v-model="form.comment" 
          rows="3" 
          maxlength="500"
          placeholder="Berikan saran atau masukan Anda (opsional)..."
          class="w-full bg-surface border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-accent/50 resize-none text-sm"
        ></textarea>
        <span class="absolute bottom-3 right-3 text-xs text-white/30">{{ form.comment.length }}/500</span>
      </div>
      
      <button 
        @click="submitRating"
        :disabled="loading"
        class="w-full bg-accent hover:bg-accent/90 text-background px-6 py-3 rounded-lg font-bold shadow-lg shadow-accent/20 transition disabled:opacity-50 flex items-center justify-center"
      >
        <svg v-if="loading" class="animate-spin -ml-1 mr-2 h-5 w-5 text-background" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        Kirim Penilaian
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRatingStore } from '@/stores/rating';

const props = defineProps({
  ticketId: {
    type: String,
    required: true
  }
});

const emit = defineEmits(['submitted']);
const ratingStore = useRatingStore();

const hoverRating = ref(0);
const loading = ref(false);
const form = ref({
  rating: 0,
  comment: ''
});

const submitRating = async () => {
  if (form.value.rating < 1 || loading.value) return;
  
  loading.value = true;
  
  const res = await ratingStore.submitRating(props.ticketId, {
    rating: form.value.rating,
    comment: form.value.comment.trim()
  });
  
  loading.value = false;
  
  if (res.success) {
    emit('submitted');
  } else {
    alert('Gagal mengirim rating: ' + res.error);
  }
};
</script>
