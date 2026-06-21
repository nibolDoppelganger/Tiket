<template>
  <div class="max-w-4xl space-y-6 animate-fadeIn">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-2xl font-bold text-white">Konfigurasi Aplikasi</h2>
      <button 
        @click="saveConfig" 
        :disabled="loading"
        class="bg-primary hover:bg-primary/90 text-white px-6 py-2 rounded-lg font-medium shadow-lg shadow-primary/30 transition flex items-center"
      >
        <svg v-if="loading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
        </svg>
        Simpan Perubahan
      </button>
    </div>

    <div v-if="loadingData" class="glass p-6">
      <LoadingSkeleton type="text" count="6" />
    </div>

    <div v-else class="space-y-6">
      <!-- Info Aplikasi -->
      <div class="glass p-6">
        <h3 class="text-lg font-bold mb-4 border-b border-white/10 pb-2">Informasi Umum</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label class="block text-sm font-medium text-white/70 mb-1">Nama Aplikasi</label>
            <input v-model="form.appName" type="text" class="w-full bg-surface border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-primary/50" />
          </div>
          <div>
            <label class="block text-sm font-medium text-white/70 mb-1">Headline / Subjudul</label>
            <input v-model="form.headline" type="text" class="w-full bg-surface border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-primary/50" />
          </div>
          <div class="md:col-span-2">
            <label class="block text-sm font-medium text-white/70 mb-1">Email Kontak</label>
            <input v-model="form.email" type="email" class="w-full bg-surface border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-primary/50" />
          </div>
        </div>
      </div>

      <!-- WhatsApp Gateway -->
      <div class="glass p-6">
        <h3 class="text-lg font-bold mb-4 border-b border-white/10 pb-2 text-emerald-400 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clip-rule="evenodd" />
          </svg>
          Konfigurasi WhatsApp Gateway
        </h3>
        <p class="text-sm text-white/50 mb-4">Pengaturan API untuk pengiriman notifikasi via WhatsApp.</p>
        <div class="grid grid-cols-1 gap-6">
          <div>
            <label class="block text-sm font-medium text-white/70 mb-1">Endpoint URL</label>
            <input v-model="form.waGatewayUrl" type="text" placeholder="https://api.fonnte.com/send" class="w-full bg-surface border border-white/10 rounded-lg px-4 py-2 text-white font-mono text-sm focus:ring-2 focus:ring-primary/50" />
          </div>
          <div>
            <label class="block text-sm font-medium text-white/70 mb-1">API Key / Token</label>
            <input v-model="form.waApiKey" type="password" class="w-full bg-surface border border-white/10 rounded-lg px-4 py-2 text-white font-mono text-sm focus:ring-2 focus:ring-primary/50" />
          </div>
        </div>
      </div>

      <!-- Sistem -->
      <div class="glass p-6">
        <h3 class="text-lg font-bold mb-4 border-b border-white/10 pb-2">Pengaturan Sistem</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label class="block text-sm font-medium text-white/70 mb-1">Auto-Logout (Menit)</label>
            <input v-model.number="form.autoLogoutMinutes" type="number" min="5" max="120" class="w-full bg-surface border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-primary/50" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useConfigStore } from '@/stores/config';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton.vue';

const configStore = useConfigStore();
const loadingData = ref(true);
const loading = ref(false);

const form = ref({
  appName: '',
  headline: '',
  email: '',
  waGatewayUrl: '',
  waApiKey: '',
  autoLogoutMinutes: 20
});

onMounted(async () => {
  await configStore.fetchConfig();
  if (configStore.appConfig) {
    form.value = { ...configStore.appConfig };
  }
  loadingData.value = false;
});

const saveConfig = async () => {
  loading.value = true;
  const res = await configStore.updateConfig(form.value);
  loading.value = false;
  
  if (res.success) {
    alert('Konfigurasi berhasil disimpan!');
  } else {
    alert('Gagal menyimpan konfigurasi: ' + res.error);
  }
};
</script>
