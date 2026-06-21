<template>
  <div>
    <h3 class="text-lg font-bold mb-4 border-b border-white/10 pb-2">Kirim Respon</h3>
    
    <div class="space-y-4">
      <!-- Visibility Toggle -->
      <div class="flex items-center space-x-4 mb-2">
        <label class="flex items-center cursor-pointer">
          <input type="radio" v-model="form.visibility" value="public" class="sr-only peer" />
          <div class="px-4 py-2 rounded-lg border border-white/10 bg-white/5 text-white/50 peer-checked:bg-primary/20 peer-checked:text-primary peer-checked:border-primary/50 transition flex items-center text-sm font-medium">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
            </svg>
            Publik
          </div>
        </label>
        
        <label class="flex items-center cursor-pointer">
          <input type="radio" v-model="form.visibility" value="internal" class="sr-only peer" />
          <div class="px-4 py-2 rounded-lg border border-white/10 bg-white/5 text-white/50 peer-checked:bg-amber-500/20 peer-checked:text-amber-500 peer-checked:border-amber-500/50 transition flex items-center text-sm font-medium">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            Internal Note
          </div>
        </label>
      </div>

      <!-- Message Textarea -->
      <div>
        <textarea
          v-model="form.message"
          rows="4"
          placeholder="Tulis balasan atau catatan di sini..."
          class="w-full bg-surface border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-primary/50 resize-y"
          @keydown.ctrl.enter="submitResponse"
        ></textarea>
        <p class="text-xs text-white/40 mt-1 flex justify-between">
          <span>Tekan Ctrl+Enter untuk kirim</span>
          <span v-if="form.visibility === 'internal'" class="text-amber-500/70">Catatan ini tidak akan terlihat oleh pemohon.</span>
          <span v-else class="text-primary/70">Balasan ini akan dikirim via notifikasi ke pemohon.</span>
        </p>
      </div>

      <!-- File Attachment & Status Change Row -->
      <div class="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <!-- Status optional change -->
        <div class="flex items-center space-x-2 w-full sm:w-auto">
          <label class="text-sm text-white/70 whitespace-nowrap">Ubah Status:</label>
          <select
            v-model="form.statusChange"
            class="bg-surface border border-white/10 rounded-lg text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 w-full sm:w-auto"
          >
            <option value="">Jangan ubah</option>
            <option value="Open">Open</option>
            <option value="On Proses">On Proses</option>
            <option value="Pending">Pending</option>
            <option value="Solved">Solved</option>
            <option value="Reject">Reject</option>
          </select>
        </div>

        <div class="flex items-center space-x-3 w-full sm:w-auto">
          <!-- File Attach button -->
          <input
            ref="fileInput"
            type="file"
            class="hidden"
            @change="handleFileSelect"
            accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.zip,.rar"
          />
          <button
            type="button"
            @click="$refs.fileInput.click()"
            class="text-white/70 hover:text-white p-2 rounded-full hover:bg-white/10 transition"
            :class="{ 'text-primary bg-primary/20': form.attachment }"
            :title="form.attachment ? form.attachment.name : 'Lampirkan File'"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </button>
          <span v-if="form.attachment" class="text-xs text-white/50 truncate max-w-[120px]">{{ form.attachment.name }}</span>
          
          <button
            @click="submitResponse"
            :disabled="loading || !form.message.trim()"
            class="bg-primary hover:bg-primary/90 text-white px-6 py-2 rounded-lg font-medium shadow-lg shadow-primary/30 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center w-full sm:w-auto justify-center"
          >
            <svg v-if="loading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Kirim Respon
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useResponseStore } from '@/stores/response';
import * as api from '@/services/api';

const props = defineProps({
  ticketId: {
    type: String,
    required: true
  }
});

const emit = defineEmits(['submitted']);
const responseStore = useResponseStore();

const loading = ref(false);
const fileInput = ref(null);
const form = ref({
  message: '',
  visibility: 'public',
  statusChange: '',
  attachment: null
});

const handleFileSelect = (e) => {
  const file = e.target.files[0];
  if (file) {
    if (file.size > 10 * 1024 * 1024) {
      alert('Ukuran file maksimal 10MB');
      e.target.value = '';
      return;
    }
    form.value.attachment = file;
  }
};

const submitResponse = async () => {
  if (!form.value.message.trim() || loading.value) return;
  
  loading.value = true;
  
  try {
    // Upload attachment if present
    let attachmentUrl = null;
    if (form.value.attachment) {
      const uploadRes = await api.uploadFile(form.value.attachment, { ticketId: props.ticketId });
      if (uploadRes.success) {
        attachmentUrl = uploadRes.data?.url || uploadRes.data?.fileUrl || null;
      } else {
        console.warn('Attachment upload failed:', uploadRes.error);
      }
    }

    const res = await responseStore.addResponse(props.ticketId, {
      message: form.value.message,
      visibility: form.value.visibility,
      statusChange: form.value.statusChange || null,
      attachment: attachmentUrl
    });
    
    if (res.success) {
      form.value.message = '';
      form.value.visibility = 'public';
      form.value.statusChange = '';
      form.value.attachment = null;
      if (fileInput.value) fileInput.value.value = '';
      emit('submitted');
    } else {
      alert('Gagal mengirim respon: ' + res.error);
    }
  } catch (err) {
    alert('Gagal mengirim respon: ' + err.message);
  } finally {
    loading.value = false;
  }
};
</script>
