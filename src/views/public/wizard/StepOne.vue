<template>
  <div class="glass p-6 md:p-8">
    <h2 class="text-xl font-bold text-white mb-6 flex items-center">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 mr-2 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
      Informasi Pemohon
    </h2>
    
    <form @submit.prevent="submit" class="space-y-5">
      <!-- Nama & Kontak -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div class="space-y-1.5">
          <label class="block text-sm font-medium text-white/70">Nama Lengkap <span class="text-red-400">*</span></label>
          <input 
            v-model="form.requesterName" 
            type="text" 
            required
            class="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/30 focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
            placeholder="Masukkan nama lengkap"
          />
        </div>
        
        <div class="space-y-1.5">
          <label class="block text-sm font-medium text-white/70">No. WhatsApp <span class="text-red-400">*</span></label>
          <div class="flex">
            <span class="inline-flex items-center px-3 bg-white/5 border border-white/10 border-r-0 rounded-l-lg text-sm text-emerald-400 font-semibold">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clip-rule="evenodd" />
              </svg>
              +62
            </span>
            <input 
              v-model="form.requesterPhone" 
              type="tel" 
              required
              class="flex-1 bg-surface border border-white/10 rounded-r-lg px-4 py-2.5 text-white placeholder-white/30 focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all font-mono text-sm"
              placeholder="8xxxxxxxxxx"
              @input="form.requesterPhone = form.requesterPhone.replace(/[^0-9]/g, '')"
            />
          </div>
          <p class="text-[11px] text-white/40 mt-1">Masukkan nomor tanpa awalan 0 atau +62</p>
        </div>
        
        <div class="space-y-1.5">
          <label class="block text-sm font-medium text-white/70">Email <span class="text-white/40 text-xs">(Opsional)</span></label>
          <input 
            v-model="form.requesterEmail" 
            type="email"
            class="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/30 focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
            placeholder="email@contoh.com"
          />
        </div>
      </div>

      <!-- Divisi Pengaju -->
      <div class="space-y-1.5">
        <label class="block text-sm font-medium text-white/70">Divisi <span class="text-red-400">*</span></label>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button
            v-for="div in divisiOptions"
            :key="div.value"
            type="button"
            @click="selectDivisi(div.value)"
            class="relative p-3 rounded-xl border text-center transition-all duration-300 group overflow-hidden"
            :class="form.requesterDivisi === div.value 
              ? 'bg-primary/20 border-primary shadow-[0_0_15px_rgba(59,130,246,0.3)]' 
              : 'bg-surface border-white/10 hover:border-white/30 hover:bg-white/5'"
          >
            <div class="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div class="relative z-10">
              <div class="text-2xl mb-1">{{ div.icon }}</div>
              <div class="text-sm font-semibold text-white">{{ div.label }}</div>
            </div>
            <div v-if="form.requesterDivisi === div.value" class="absolute top-2 right-2 text-primary">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
              </svg>
            </div>
          </button>
        </div>
      </div>

      <!-- Sub-Divisi -->
      <div v-if="form.requesterDivisi && subDivisiOptions.length > 0" class="space-y-1.5 animate-fadeIn">
        <label class="block text-sm font-medium text-white/70">Sub-Divisi <span class="text-red-400">*</span></label>
        <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
          <button
            v-for="sub in subDivisiOptions"
            :key="sub"
            type="button"
            @click="form.requesterSubDivisi = sub"
            class="p-3 rounded-xl border text-left transition-all duration-200 text-sm"
            :class="form.requesterSubDivisi === sub 
              ? 'bg-primary/20 border-primary text-white font-medium' 
              : 'bg-surface border-white/10 text-white/70 hover:border-white/30 hover:bg-white/5'"
          >
            {{ sub }}
          </button>
        </div>
      </div>

      <!-- Jabatan -->
      <div class="space-y-1.5">
        <label class="block text-sm font-medium text-white/70">Jabatan <span class="text-red-400">*</span></label>
        <select 
          v-model="form.requesterJabatan" 
          required
          class="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
        >
          <option value="" disabled class="text-white/50">-- Pilih Jabatan --</option>
          <option v-for="j in jabatanOptions" :key="j" :value="j" class="bg-surface text-white">{{ j }}</option>
        </select>
      </div>
      
      <div class="pt-6 border-t border-white/10 flex justify-end">
        <button 
          type="submit" 
          :disabled="!isFormValid"
          class="bg-primary hover:bg-primary/90 text-white px-8 py-2.5 rounded-lg font-medium shadow-lg shadow-primary/30 transition-all flex items-center group disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Lanjut
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';

const props = defineProps({
  formData: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['next']);

const form = ref({
  requesterName: '',
  requesterEmail: '',
  requesterPhone: '',
  requesterDivisi: '',
  requesterSubDivisi: '',
  requesterJabatan: '',
  requesterUnit: ''
});

const divisiOptions = [
  { value: 'Sekretariat', label: 'Sekretariat', icon: '🏛️' },
  { value: 'LAZ', label: 'LAZ', icon: '🤲' },
  { value: 'Keuangan', label: 'Keuangan', icon: '💰' },
  { value: 'Wakaf', label: 'Wakaf', icon: '🕌' },
];

const subDivisiMap = {
  'Sekretariat': ['Umum', 'Kepegawaian', 'Hukum', 'TIK', 'Humas'],
  'LAZ': ['Penghimpunan', 'Pendistribusian', 'Krustis', 'Kemitraan'],
  'Keuangan': ['Akuntansi', 'Bendahara', 'Pelaporan', 'Anggaran'],
  'Wakaf': ['Profesional', 'Sosial', 'Produktif', 'Sosial Produktif'],
};

const subDivisiOptions = computed(() => {
  return subDivisiMap[form.value.requesterDivisi] || [];
});

const jabatanOptions = ['Direksi', 'Kepala Divisi', 'Manager', 'Koordinator', 'Staff'];

const isFormValid = computed(() => {
  return form.value.requesterName && 
         form.value.requesterPhone && 
         form.value.requesterDivisi && 
         form.value.requesterJabatan;
});

const selectDivisi = (divisi) => {
  form.value.requesterDivisi = divisi;
  form.value.requesterSubDivisi = '';
  // Set unit = divisi for backend compatibility
  form.value.requesterUnit = divisi;
};

onMounted(() => {
  form.value.requesterName = props.formData.requesterName || '';
  form.value.requesterEmail = props.formData.requesterEmail || '';
  form.value.requesterPhone = props.formData.requesterPhone || '';
  form.value.requesterDivisi = props.formData.requesterDivisi || '';
  form.value.requesterSubDivisi = props.formData.requesterSubDivisi || '';
  form.value.requesterJabatan = props.formData.requesterJabatan || '';
  form.value.requesterUnit = props.formData.requesterUnit || '';
});

const submit = () => {
  if (isFormValid.value) {
    emit('next', form.value);
  }
};
</script>
