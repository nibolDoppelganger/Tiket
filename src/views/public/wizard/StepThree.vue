<template>
  <div class="glass p-6 md:p-8">
    <h2 class="text-xl font-bold text-white mb-2 flex items-center">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 mr-2 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
      Detail Pengajuan
    </h2>
    <p class="text-white/60 text-sm mb-6">Isi detail permohonan Anda. Field bertanda <span class="text-red-400">*</span> wajib diisi.</p>
    
    <form @submit.prevent="submit" class="space-y-5">
      <!-- Subjek -->
      <div class="space-y-1.5">
        <label class="block text-sm font-medium text-white/70">Subjek Tiket <span class="text-red-400">*</span></label>
        <input 
          v-model="form.subject" 
          type="text" 
          required
          class="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/30 focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
          placeholder="Ringkasan singkat kendala"
        />
      </div>
      
      <!-- Deskripsi -->
      <div class="space-y-1.5 relative">
        <label class="block text-sm font-medium text-white/70">Deskripsi Detail <span class="text-red-400">*</span></label>
        <textarea 
          v-model="form.description" 
          required
          rows="5"
          class="w-full bg-surface border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all resize-y"
          placeholder="Jelaskan secara detail kendala atau permohonan Anda..."
        ></textarea>
        <span class="absolute bottom-3 right-3 text-xs" :class="form.description.length > 5 ? 'text-primary' : 'text-white/30'">
          {{ form.description.length }} karakter
        </span>
      </div>

      <!-- Dynamic Custom Fields from Form_Settings -->
      <div v-if="dynamicFields.length > 0" class="space-y-4 pt-4 border-t border-white/10">
        <h3 class="text-sm font-semibold text-white/70 flex items-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          Informasi Tambahan
        </h3>

        <div v-for="field in visibleDynamicFields" :key="field.field_name" class="space-y-1.5 animate-fadeIn">
          <!-- Text / Number / Date / Time -->
          <template v-if="['text', 'number', 'date', 'time'].includes(field.field_type)">
            <label class="block text-sm font-medium text-white/70">
              {{ field.field_label }}
              <span v-if="field.required" class="text-red-400">*</span>
            </label>
            <input 
              v-model="form.customFields[field.field_name]"
              :type="field.field_type === 'text' ? 'text' : field.field_type"
              :required="field.required"
              class="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-white/30 focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
              :placeholder="field.placeholder || ''"
            />
          </template>

          <!-- Textarea -->
          <template v-else-if="field.field_type === 'textarea'">
            <label class="block text-sm font-medium text-white/70">
              {{ field.field_label }}
              <span v-if="field.required" class="text-red-400">*</span>
            </label>
            <textarea 
              v-model="form.customFields[field.field_name]"
              :required="field.required"
              rows="3"
              class="w-full bg-surface border border-white/10 rounded-lg px-4 py-3 text-white placeholder-white/30 focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all resize-y"
              :placeholder="field.placeholder || ''"
            ></textarea>
          </template>

          <!-- Select / Dropdown -->
          <template v-else-if="field.field_type === 'select'">
            <label class="block text-sm font-medium text-white/70">
              {{ field.field_label }}
              <span v-if="field.required" class="text-red-400">*</span>
            </label>
            <select 
              v-model="form.customFields[field.field_name]"
              :required="field.required"
              class="w-full bg-surface border border-white/10 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
            >
              <option value="" disabled class="text-white/50">-- Pilih --</option>
              <option v-for="opt in parseOptions(field.options)" :key="opt" :value="opt" class="bg-surface text-white">{{ opt }}</option>
            </select>
          </template>

          <!-- Radio -->
          <template v-else-if="field.field_type === 'radio'">
            <label class="block text-sm font-medium text-white/70 mb-2">
              {{ field.field_label }}
              <span v-if="field.required" class="text-red-400">*</span>
            </label>
            <div class="flex flex-wrap gap-3">
              <label v-for="opt in parseOptions(field.options)" :key="opt" class="flex items-center">
                <input type="radio" v-model="form.customFields[field.field_name]" :value="opt" class="text-primary focus:ring-primary bg-surface border-white/20" />
                <span class="ml-2 text-sm text-white/80">{{ opt }}</span>
              </label>
            </div>
          </template>

          <!-- Checkbox -->
          <template v-else-if="field.field_type === 'checkbox'">
            <label class="flex items-start cursor-pointer">
              <input type="checkbox" v-model="form.customFields[field.field_name]" class="mt-1 text-primary focus:ring-primary bg-surface border-white/20 rounded" />
              <span class="ml-2 text-sm text-white/80">{{ field.field_label }}</span>
            </label>
          </template>

          <!-- Multi-Checkbox -->
          <template v-else-if="field.field_type === 'multi_checkbox'">
            <label class="block text-sm font-medium text-white/70 mb-2">
              {{ field.field_label }}
              <span v-if="field.required" class="text-red-400">*</span>
            </label>
            <div class="flex flex-wrap gap-2">
              <label v-for="opt in parseOptions(field.options)" :key="opt" 
                class="flex items-center px-3 py-1.5 rounded-lg border cursor-pointer transition-all text-sm"
                :class="isMultiChecked(field.field_name, opt) ? 'bg-primary/20 border-primary text-primary' : 'bg-surface border-white/10 text-white/70 hover:border-white/30'"
              >
                <input type="checkbox" :value="opt" @change="toggleMultiCheckbox(field.field_name, opt)" class="sr-only" />
                {{ opt }}
              </label>
            </div>
          </template>

          <!-- Info Text -->
          <template v-else-if="field.field_type === 'info'">
            <div class="p-3 bg-primary/5 border border-primary/20 rounded-lg text-sm text-white/70">
              {{ field.options || field.field_label }}
            </div>
          </template>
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
          type="submit" 
          class="bg-primary hover:bg-primary/90 text-white px-8 py-2.5 rounded-lg font-medium shadow-lg shadow-primary/30 transition-all flex items-center group"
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
import { ref, computed, onMounted, watch } from 'vue';
import * as api from '@/services/api';

const props = defineProps({
  formData: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['next', 'prev']);

const form = ref({
  subject: '',
  description: '',
  customFields: {}
});

const dynamicFields = ref([]);

const visibleDynamicFields = computed(() => {
  return dynamicFields.value.filter(field => {
    // If field has a condition, check it
    if (field.condition_field && field.condition_value) {
      const dependentValue = form.value.customFields[field.condition_field];
      return dependentValue === field.condition_value;
    }
    return true;
  });
});

onMounted(async () => {
  form.value.subject = props.formData.subject || '';
  form.value.description = props.formData.description || '';
  form.value.customFields = { ...(props.formData.customFields || {}) };

  // Fetch dynamic fields if category is selected
  if (props.formData.category) {
    await fetchDynamicFields(props.formData.category, props.formData.subCategory);
  }
});

watch(() => props.formData.subCategory, async (newSub) => {
  if (props.formData.category) {
    await fetchDynamicFields(props.formData.category, newSub);
  }
});

const fetchDynamicFields = async (category, subCategory) => {
  try {
    const result = await api.getFormFields(category);
    if (result.success && result.data) {
      dynamicFields.value = result.data.filter(f => {
        // Filter by sub-category if specified
        if (subCategory && f.sub_category && f.sub_category !== subCategory) {
          return false;
        }
        return true;
      });

      // Initialize empty values for new fields
      dynamicFields.value.forEach(field => {
        if (form.value.customFields[field.field_name] === undefined) {
          if (field.field_type === 'checkbox') {
            form.value.customFields[field.field_name] = false;
          } else if (field.field_type === 'multi_checkbox') {
            form.value.customFields[field.field_name] = [];
          } else {
            form.value.customFields[field.field_name] = '';
          }
        }
      });
    }
  } catch (err) {
    console.error('Failed to fetch dynamic fields:', err);
  }
};

const parseOptions = (optionsStr) => {
  if (!optionsStr) return [];
  return optionsStr.split(',').map(o => o.trim()).filter(Boolean);
};

const isMultiChecked = (fieldName, value) => {
  const arr = form.value.customFields[fieldName];
  return Array.isArray(arr) && arr.includes(value);
};

const toggleMultiCheckbox = (fieldName, value) => {
  if (!Array.isArray(form.value.customFields[fieldName])) {
    form.value.customFields[fieldName] = [];
  }
  const idx = form.value.customFields[fieldName].indexOf(value);
  if (idx > -1) {
    form.value.customFields[fieldName].splice(idx, 1);
  } else {
    form.value.customFields[fieldName].push(value);
  }
};

const submit = () => {
  emit('next', form.value);
};
</script>
