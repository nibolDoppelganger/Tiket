<template>
  <div class="max-w-4xl space-y-6 animate-fadeIn">
    <div class="flex items-center justify-between">
      <h2 class="text-2xl font-bold text-white">Export Data Tiket</h2>
    </div>

    <div class="glass p-6">
      <p class="text-white/60 mb-6">Pilih filter untuk mengunduh laporan data tiket dalam format Excel atau PDF.</p>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <!-- Filter Status -->
        <div>
          <label class="block text-sm font-medium text-white/70 mb-2">Status</label>
          <select v-model="filters.status" class="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-primary/50">
            <option value="">Semua Status</option>
            <option value="Open">Open</option>
            <option value="On Proses">On Proses</option>
            <option value="Pending">Pending</option>
            <option value="Solved">Solved</option>
            <option value="Reject">Reject</option>
          </select>
        </div>

        <!-- Filter Kategori -->
        <div>
          <label class="block text-sm font-medium text-white/70 mb-2">Kategori</label>
          <select v-model="filters.category" class="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-primary/50">
            <option value="">Semua Kategori</option>
            <option v-for="c in categories" :key="c.id" :value="c.name">{{ c.name }}</option>
          </select>
        </div>

        <!-- Filter Tanggal -->
        <div>
          <label class="block text-sm font-medium text-white/70 mb-2">Dari Tanggal</label>
          <input v-model="filters.dateFrom" type="date" class="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-primary/50 [color-scheme:dark]" />
        </div>
        <div>
          <label class="block text-sm font-medium text-white/70 mb-2">Sampai Tanggal</label>
          <input v-model="filters.dateTo" type="date" class="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-primary/50 [color-scheme:dark]" />
        </div>
      </div>

      <!-- Format Selection -->
      <div class="mb-8 border-t border-white/10 pt-6">
        <label class="block text-sm font-medium text-white/70 mb-3">Format Unduhan</label>
        <div class="flex gap-4">
          <label class="flex-1 relative">
            <input type="radio" v-model="format" value="excel" class="peer sr-only" />
            <div class="glass p-4 rounded-xl cursor-pointer peer-checked:border-emerald-500 peer-checked:bg-emerald-500/10 transition-all text-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 mx-auto mb-2 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span class="font-medium text-white block">Microsoft Excel (.xlsx)</span>
            </div>
          </label>
          <label class="flex-1 relative">
            <input type="radio" v-model="format" value="pdf" class="peer sr-only" />
            <div class="glass p-4 rounded-xl cursor-pointer peer-checked:border-red-500 peer-checked:bg-red-500/10 transition-all text-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 mx-auto mb-2 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <span class="font-medium text-white block">Dokumen PDF (.pdf)</span>
            </div>
          </label>
        </div>
      </div>

      <!-- Action -->
      <div class="flex justify-end">
        <button 
          @click="exportData"
          :disabled="loading"
          class="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-primary/30 transition flex items-center disabled:opacity-50"
        >
          <svg v-if="loading" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          {{ loading ? 'Memproses...' : 'Unduh Laporan' }}
        </button>
      </div>
      
      <div v-if="downloadUrl" class="mt-6 p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg flex items-center justify-between animate-fadeIn">
        <span class="text-emerald-400">File siap diunduh!</span>
        <a :href="downloadUrl" target="_blank" class="px-4 py-1.5 bg-emerald-500 text-white rounded-md text-sm font-medium hover:bg-emerald-600 transition">Download Sekarang</a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useCategoryStore } from '@/stores/category';
import { apiCall } from '@/services/api';

const categoryStore = useCategoryStore();

const filters = ref({
  status: '',
  category: '',
  dateFrom: '',
  dateTo: ''
});
const format = ref('excel');
const loading = ref(false);
const downloadUrl = ref('');

const categories = computed(() => categoryStore.categories);

onMounted(async () => {
  if (categoryStore.categories.length === 0) {
    await categoryStore.fetchCategories();
  }
});

const exportData = async () => {
  loading.value = true;
  downloadUrl.value = '';
  
  try {
    const res = await apiCall('exportTickets', { filters: filters.value, format: format.value });
    if (res.success && res.data && res.data.url) {
      downloadUrl.value = res.data.url;
      // Auto trigger download for UX
      window.open(res.data.url, '_blank');
    } else {
      alert('Gagal mengekspor data: ' + (res.error || 'URL tidak ditemukan'));
    }
  } catch (err) {
    alert('Terjadi kesalahan.');
  } finally {
    loading.value = false;
  }
};
</script>
