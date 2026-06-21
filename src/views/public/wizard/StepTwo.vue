<template>
  <div class="glass p-6 md:p-8">
    <h2 class="text-xl font-bold text-white mb-2 flex items-center">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 mr-2 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
      Pilih Layanan
    </h2>
    <p class="text-white/60 text-sm mb-6">Pilih unit layanan yang sesuai dengan kebutuhan Anda.</p>
    
    <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div v-for="i in 3" :key="i" class="h-24 bg-white/5 rounded-xl animate-pulse"></div>
    </div>
    
    <div v-else class="space-y-6">
      <!-- Unit Layanan -->
      <div>
        <label class="block text-sm font-medium text-white/70 mb-3">Unit Layanan <span class="text-red-400">*</span></label>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <button 
            v-for="cat in categories" 
            :key="cat.id"
            @click="selectCategory(cat)"
            class="relative p-4 rounded-xl border text-left transition-all duration-300 group overflow-hidden"
            :class="form.category === cat.name 
              ? 'bg-primary/20 border-primary shadow-[0_0_15px_rgba(59,130,246,0.3)]' 
              : 'bg-surface border-white/10 hover:border-white/30 hover:bg-white/5'"
          >
            <div class="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div class="relative z-10">
              <h3 class="font-bold text-white mb-1">{{ cat.name }}</h3>
              <p class="text-xs text-white/50 line-clamp-2">{{ cat.description || 'Unit layanan' }}</p>
            </div>
            <div v-if="form.category === cat.name" class="absolute top-3 right-3 text-primary">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
              </svg>
            </div>
          </button>
        </div>
      </div>

      <!-- Sub Kategori -->
      <div v-if="form.category && subCategories.length > 0" class="animate-fadeIn p-4 border border-white/10 rounded-xl bg-black/20">
        <label class="block text-sm font-medium text-white/70 mb-3">Kategori / Jenis Pengajuan <span class="text-red-400">*</span></label>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label 
            v-for="sub in subCategories" 
            :key="sub.id || sub.nama"
            class="flex items-start p-3 rounded-lg border border-white/10 cursor-pointer transition-colors"
            :class="form.subCategory === (sub.nama || sub.name) ? 'bg-primary/10 border-primary/50' : 'bg-surface hover:bg-white/5'"
          >
            <input type="radio" v-model="form.subCategory" :value="sub.nama || sub.name" class="mt-0.5 text-primary focus:ring-primary bg-surface border-white/20" />
            <div class="ml-3">
              <span class="block text-sm font-medium text-white">{{ sub.nama || sub.name }}</span>
              <span v-if="sub.description" class="block text-xs text-white/50 mt-0.5">{{ sub.description }}</span>
            </div>
          </label>
        </div>
      </div>

      <div v-if="form.category && subCategories.length === 0 && !loadingSub" class="p-3 text-sm text-white/50 bg-white/5 border border-white/10 rounded-lg">
        Tidak ada sub-kategori untuk unit ini. Silakan lanjut.
      </div>
      
      <div v-if="!form.category" class="p-3 text-sm text-amber-400 bg-amber-400/10 border border-amber-400/20 rounded-lg">
        Silakan pilih unit layanan terlebih dahulu.
      </div>
    </div>
    
    <div class="pt-6 mt-6 border-t border-white/10 flex justify-between">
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
        :disabled="!form.category"
        class="bg-primary hover:bg-primary/90 text-white px-8 py-2.5 rounded-lg font-medium shadow-lg shadow-primary/30 transition-all flex items-center group disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Lanjut
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useCategoryStore } from '@/stores/category';
import * as api from '@/services/api';

const props = defineProps({
  formData: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['next', 'prev']);
const categoryStore = useCategoryStore();

const form = ref({
  category: '',
  subCategory: ''
});

const loading = ref(true);
const loadingSub = ref(false);
const categories = ref([]);
const subCategories = ref([]);

onMounted(async () => {
  form.value.category = props.formData.category || '';
  form.value.subCategory = props.formData.subCategory || '';
  
  await categoryStore.fetchCategories();
  categories.value = categoryStore.categories;
  loading.value = false;

  // If category was pre-selected, fetch sub-categories
  if (form.value.category) {
    await fetchSubCategories(form.value.category);
  }
});

watch(() => form.value.category, async (newCat) => {
  if (newCat) {
    await fetchSubCategories(newCat);
  } else {
    subCategories.value = [];
  }
});

const fetchSubCategories = async (categoryName) => {
  loadingSub.value = true;
  subCategories.value = [];
  form.value.subCategory = '';
  
  try {
    const result = await api.getSubCategories(categoryName);
    if (result.success) {
      subCategories.value = result.data || [];
    }
  } catch (err) {
    console.error('Failed to fetch sub-categories:', err);
  } finally {
    loadingSub.value = false;
  }
};

const selectCategory = (cat) => {
  form.value.category = cat.name || cat.nama;
  form.value.subCategory = '';
};

const submit = () => {
  if (form.value.category) {
    emit('next', form.value);
  }
};
</script>
