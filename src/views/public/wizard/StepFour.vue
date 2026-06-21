<template>
  <div class="glass p-6 md:p-8">
    <h2 class="text-xl font-bold text-white mb-2 flex items-center">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 mr-2 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
      </svg>
      Lampiran (Opsional)
    </h2>
    <p class="text-white/60 text-sm mb-6">Tambahkan screenshot atau dokumen pendukung untuk mempercepat penyelesaian.</p>
    
    <div class="space-y-6">
      <!-- Drag Drop Zone -->
      <div 
        @dragover.prevent="dragOver = true"
        @dragleave.prevent="dragOver = false"
        @drop.prevent="handleDrop"
        class="border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300"
        :class="dragOver ? 'border-primary bg-primary/10' : 'border-white/20 bg-surface hover:bg-white/5 hover:border-white/40'"
      >
        <input type="file" multiple accept=".jpg,.jpeg,.png,.pdf,.doc,.docx" @change="handleFileSelect" class="hidden" ref="fileInput" />
        
        <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto text-white/40 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
        </svg>
        
        <p class="text-white font-medium mb-1">Tarik & lepas file di sini</p>
        <p class="text-white/50 text-sm mb-4">atau klik untuk memilih file</p>
        <button type="button" @click="$refs.fileInput.click()" class="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-sm rounded-lg transition-colors border border-white/10">
          Pilih File
        </button>
        <p class="text-[11px] text-white/30 mt-4">Maksimal 3 file. Format: JPG, PNG, PDF, DOCX (Maks 4MB/file).</p>
      </div>
      
      <div v-if="errorMsg" class="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400 flex items-start">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>{{ errorMsg }}</span>
      </div>

      <!-- File List -->
      <div v-if="form.attachments.length > 0" class="space-y-3">
        <h3 class="text-sm font-medium text-white/70">File Terpilih ({{ form.attachments.length }}/3):</h3>
        <div v-for="(file, index) in form.attachments" :key="index" class="flex items-center justify-between bg-black/20 border border-white/10 p-3 rounded-lg animate-slideUp" :style="{ animationDelay: `${index * 0.1}s` }">
          <div class="flex items-center overflow-hidden">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-primary mr-3 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <div class="truncate pr-4">
              <p class="text-sm font-medium text-white truncate">{{ file.name }}</p>
              <p class="text-[11px] text-white/40">{{ (file.size / 1024 / 1024).toFixed(2) }} MB</p>
            </div>
          </div>
          <button type="button" @click="removeFile(index)" class="p-2 text-white/40 hover:text-red-400 transition-colors rounded-lg hover:bg-red-400/10">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
      
      <div class="pt-6 border-t border-white/10 flex justify-between">
        <button 
          type="button" 
          @click="$emit('prev', form)"
          class="bg-surface hover:bg-white/10 text-white px-6 py-2.5 rounded-lg font-medium transition-all flex items-center border border-white/10"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
          Kembali
        </button>
        
        <button 
          type="button" 
          @click="submit"
          class="bg-primary hover:bg-primary/90 text-white px-8 py-2.5 rounded-lg font-medium shadow-lg shadow-primary/30 transition-all flex items-center group"
        >
          Lanjut Review
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const props = defineProps({
  formData: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['next', 'prev']);

const fileInput = ref(null);
const dragOver = ref(false);
const errorMsg = ref('');

const form = ref({
  attachments: []
});

onMounted(() => {
  form.value.attachments = props.formData.attachments || [];
});

const processFiles = (newFiles) => {
  errorMsg.value = '';
  const currentCount = form.value.attachments.length;
  
  if (currentCount + newFiles.length > 3) {
    errorMsg.value = 'Maksimal 3 file yang diizinkan.';
    return;
  }
  
  const validFiles = [];
  for (const file of newFiles) {
    // 4MB limit
    if (file.size > 4 * 1024 * 1024) {
      errorMsg.value = `File ${file.name} terlalu besar (Maks 4MB).`;
      return;
    }
    // Type check
    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      errorMsg.value = `Format file ${file.name} tidak didukung.`;
      return;
    }
    validFiles.push(file);
  }
  
  form.value.attachments = [...form.value.attachments, ...validFiles];
};

const handleDrop = (e) => {
  dragOver.value = false;
  if (e.dataTransfer.files) {
    processFiles(Array.from(e.dataTransfer.files));
  }
};

const handleFileSelect = (e) => {
  if (e.target.files) {
    processFiles(Array.from(e.target.files));
  }
  e.target.value = ''; // Reset input
};

const removeFile = (index) => {
  form.value.attachments.splice(index, 1);
};

const submit = () => {
  emit('next', form.value);
};
</script>
