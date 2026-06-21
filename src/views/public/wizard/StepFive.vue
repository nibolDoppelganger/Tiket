<template>
  <div class="glass p-6 md:p-8 relative overflow-hidden">
    <!-- Success State overlay -->
    <div v-if="success" class="absolute inset-0 bg-surface z-50 flex flex-col items-center justify-center p-8 text-center animate-fadeIn">
      <div class="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6 animate-pulseGlow">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-10 w-10 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h2 class="text-3xl font-bold text-white mb-2">Tiket Berhasil Dibuat!</h2>
      <p class="text-white/70 mb-8 max-w-md">Tim kami akan segera memproses permintaan Anda. Notifikasi akan dikirim ke WhatsApp Anda.</p>
      
      <div class="glass p-6 w-full max-w-sm mb-8 relative border-emerald-500/30">
        <div class="absolute -top-3 -right-3 w-6 h-6 bg-surface rounded-full border-b border-l border-white/10"></div>
        <div class="absolute -top-3 -left-3 w-6 h-6 bg-surface rounded-full border-b border-r border-white/10"></div>
        <div class="absolute -bottom-3 -right-3 w-6 h-6 bg-surface rounded-full border-t border-l border-white/10"></div>
        <div class="absolute -bottom-3 -left-3 w-6 h-6 bg-surface rounded-full border-t border-r border-white/10"></div>
        
        <p class="text-sm text-white/50 mb-1">ID Tiket Anda</p>
        <div class="flex items-center justify-center bg-black/30 rounded-lg p-3">
          <p class="text-2xl font-mono font-bold text-emerald-400 tracking-wider mr-3">{{ createdTicketId }}</p>
          <button @click="copyId" class="text-white/50 hover:text-white transition p-1 rounded" title="Salin ID">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
        </div>
        <p v-if="copied" class="text-xs text-emerald-400 mt-2 animate-fadeIn">Tersalin ke clipboard!</p>
      </div>
      
      <div class="flex gap-4 w-full max-w-sm">
        <router-link to="/track" class="flex-1 bg-surface border border-white/10 hover:bg-white/5 text-white py-3 rounded-lg font-medium transition text-center">Lacak Tiket</router-link>
        <button @click="resetForm" class="flex-1 bg-primary hover:bg-primary/90 text-white py-3 rounded-lg font-medium shadow-lg shadow-primary/30 transition">Selesai</button>
      </div>
    </div>

    <!-- Review Form -->
    <div v-else>
      <h2 class="text-xl font-bold text-white mb-6 flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 mr-2 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
        </svg>
        Review & Kirim
      </h2>
      
      <div class="space-y-4 mb-8">
        <!-- Section 1: Info Pemohon -->
        <div class="bg-black/20 rounded-xl p-4 border border-white/5">
          <h3 class="text-sm font-semibold text-white/50 mb-3 border-b border-white/10 pb-2 uppercase tracking-wider">Info Pemohon</h3>
          <div class="grid grid-cols-2 gap-y-2 text-sm">
            <div class="text-white/40">Nama</div><div class="text-white font-medium">{{ formData.requesterName }}</div>
            <div class="text-white/40">WhatsApp</div><div class="text-white font-medium">+62{{ formData.requesterPhone }}</div>
            <template v-if="formData.requesterEmail">
              <div class="text-white/40">Email</div><div class="text-white font-medium">{{ formData.requesterEmail }}</div>
            </template>
            <div class="text-white/40">Divisi</div><div class="text-white font-medium">{{ formData.requesterDivisi }}</div>
            <template v-if="formData.requesterSubDivisi">
              <div class="text-white/40">Sub-Divisi</div><div class="text-white font-medium">{{ formData.requesterSubDivisi }}</div>
            </template>
            <div class="text-white/40">Jabatan</div><div class="text-white font-medium">{{ formData.requesterJabatan }}</div>
          </div>
        </div>

        <!-- Section 2: Kategori -->
        <div class="bg-black/20 rounded-xl p-4 border border-white/5">
          <h3 class="text-sm font-semibold text-white/50 mb-3 border-b border-white/10 pb-2 uppercase tracking-wider">Layanan</h3>
          <div class="grid grid-cols-2 gap-y-2 text-sm">
            <div class="text-white/40">Unit Layanan</div><div class="text-white font-medium">{{ formData.category }}</div>
            <template v-if="formData.subCategory">
              <div class="text-white/40">Kategori</div><div class="text-white font-medium">{{ formData.subCategory }}</div>
            </template>
          </div>
        </div>

        <!-- Section 3: Detail -->
        <div class="bg-black/20 rounded-xl p-4 border border-white/5">
          <h3 class="text-sm font-semibold text-white/50 mb-3 border-b border-white/10 pb-2 uppercase tracking-wider">Detail Masalah</h3>
          <div class="space-y-2 text-sm">
            <div>
              <div class="text-white/40 mb-1">Subjek</div>
              <div class="text-white font-medium">{{ formData.subject }}</div>
            </div>
            <div>
              <div class="text-white/40 mb-1">Deskripsi</div>
              <div class="text-white/80 whitespace-pre-wrap bg-white/5 p-3 rounded border border-white/5 text-sm">{{ formData.description }}</div>
            </div>
          </div>
        </div>

        <!-- Section 4: Custom Fields -->
        <div v-if="hasCustomFields" class="bg-black/20 rounded-xl p-4 border border-white/5">
          <h3 class="text-sm font-semibold text-white/50 mb-3 border-b border-white/10 pb-2 uppercase tracking-wider">Informasi Tambahan</h3>
          <div class="grid grid-cols-2 gap-y-2 text-sm">
            <template v-for="(value, key) in formData.customFields" :key="key">
              <template v-if="value !== '' && value !== false && value !== null && (!Array.isArray(value) || value.length > 0)">
                <div class="text-white/40">{{ formatFieldName(key) }}</div>
                <div class="text-white font-medium">{{ formatFieldValue(value) }}</div>
              </template>
            </template>
          </div>
        </div>
        
        <!-- Section 5: Lampiran -->
        <div v-if="formData.attachments && formData.attachments.length > 0" class="bg-black/20 rounded-xl p-4 border border-white/5">
          <h3 class="text-sm font-semibold text-white/50 mb-3 border-b border-white/10 pb-2 uppercase tracking-wider">Lampiran ({{ formData.attachments.length }})</h3>
          <div class="flex flex-wrap gap-2 text-sm">
            <span v-for="(file, i) in formData.attachments" :key="i" class="px-2 py-1 bg-white/5 rounded border border-white/10 text-white/80 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
              {{ file.name }}
            </span>
          </div>
        </div>
      </div>
      
      <div v-if="errorMsg" class="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400">
        {{ errorMsg }}
      </div>

      <div class="pt-6 border-t border-white/10 flex justify-between">
        <button 
          type="button" 
          @click="$emit('prev')"
          :disabled="submitting"
          class="bg-surface hover:bg-white/10 text-white px-6 py-2.5 rounded-lg font-medium transition-all flex items-center border border-white/10 disabled:opacity-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
          Kembali Edit
        </button>
        
        <button 
          type="button" 
          @click="submit"
          :disabled="submitting"
          class="bg-emerald-500 hover:bg-emerald-400 text-white px-8 py-2.5 rounded-lg font-bold shadow-[0_0_15px_rgba(16,185,129,0.4)] hover:shadow-[0_0_25px_rgba(16,185,129,0.6)] transition-all flex items-center disabled:opacity-70 disabled:cursor-wait"
        >
          <svg v-if="submitting" class="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
          {{ submitting ? 'Memproses...' : 'Kirim Tiket' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useTicketStore } from '@/stores/ticket';
import * as api from '@/services/api';

const props = defineProps({
  formData: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['prev', 'reset']);
const router = useRouter();
const ticketStore = useTicketStore();

const submitting = ref(false);
const success = ref(false);
const errorMsg = ref('');
const createdTicketId = ref('');
const copied = ref(false);

const hasCustomFields = computed(() => {
  const cf = props.formData.customFields || {};
  return Object.keys(cf).length > 0;
});

const formatFieldName = (name) => {
  return name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

const formatFieldValue = (value) => {
  if (Array.isArray(value)) return value.join(', ');
  if (typeof value === 'boolean') return value ? 'Ya' : 'Tidak';
  return value;
};

const copyId = () => {
  navigator.clipboard.writeText(createdTicketId.value);
  copied.value = true;
  setTimeout(() => { copied.value = false; }, 2000);
};

const resetForm = () => {
  window.location.reload();
};

const submit = async () => {
  submitting.value = true;
  errorMsg.value = '';

  try {
    const payload = {
      nama: props.formData.requesterName || '',
      whatsapp: props.formData.requesterPhone || '',
      email: props.formData.requesterEmail || '',
      divisi_pengaju: props.formData.requesterDivisi || '',
      sub_divisi_pengaju: props.formData.requesterSubDivisi || '',
      jabatan_pengaju: props.formData.requesterJabatan || '',
      kategori: props.formData.category || '',
      sub_layanan: props.formData.subCategory || '',
      deskripsi: props.formData.description || '',
      subject: props.formData.subject || '',
      customFields: props.formData.customFields || {}
    };

    const res = await ticketStore.createTicket(payload);

    if (res.success) {
      const ticketId = res.data?.ticketId || res.data?.id || 'UNKNOWN';

      // Upload attachments if any
      if (props.formData.attachments && props.formData.attachments.length > 0) {
        for (const file of props.formData.attachments) {
          try {
            await api.uploadFile(file, { ticketId });
          } catch (uploadErr) {
            console.warn('Attachment upload failed:', uploadErr);
          }
        }
      }

      success.value = true;
      createdTicketId.value = ticketId;
    } else {
      errorMsg.value = 'Terjadi kesalahan saat mengirim tiket: ' + (res.error || 'Server error');
    }
  } catch (err) {
    errorMsg.value = 'Terjadi kesalahan: ' + (err.message || 'Unknown error');
  } finally {
    submitting.value = false;
  }
};
</script>
