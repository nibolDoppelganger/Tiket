<template>
  <div class="space-y-6 animate-fadeIn">
    <div class="flex items-center justify-between">
      <h2 class="text-2xl font-bold text-white">Manajemen Unit Layanan</h2>
      <button @click="showAddModal = true" class="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-primary/30 transition flex items-center text-sm">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        Tambah Unit/Kategori
      </button>
    </div>

    <div class="glass p-6">
      <div v-if="loading" class="space-y-4">
        <LoadingSkeleton type="table" count="5" />
      </div>
      
      <div v-else class="space-y-4">
        <div v-if="categories.length === 0" class="text-center py-8 text-white/50 italic">
          Belum ada unit layanan. Silakan tambah baru.
        </div>
        
        <div v-for="cat in categories" :key="cat.id" class="border border-white/10 rounded-lg bg-surface overflow-hidden group">
          <div class="px-5 py-4 flex justify-between items-center hover:bg-white/5 transition">
            <div>
              <h3 class="text-lg font-bold text-white flex items-center">
                {{ cat.name }}
                <span v-if="!cat.active" class="ml-3 text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded">Nonaktif</span>
              </h3>
              <p class="text-sm text-white/50 mt-1">{{ cat.description || 'Tidak ada deskripsi' }}</p>
            </div>
            
            <div class="flex items-center space-x-2">
              <button class="px-3 py-1.5 text-xs font-medium text-white/70 bg-white/5 border border-white/10 rounded hover:bg-white/10 transition">
                Kelola Sub-kategori ({{ cat.subCount || 0 }})
              </button>
              <button class="p-1.5 text-white/50 hover:text-primary transition bg-white/5 rounded">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
              <button @click="deleteCat(cat.id)" class="p-1.5 text-white/50 hover:text-red-400 transition bg-white/5 rounded">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Modal Add (Simulated) -->
    <div v-if="showAddModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div class="glass w-full max-w-md p-6 border border-white/20 shadow-2xl animate-slideUp">
        <h3 class="text-xl font-bold text-white mb-4">Tambah Unit Layanan</h3>
        
        <form @submit.prevent="saveNewCategory" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-white/70 mb-1">Nama Unit/Kategori</label>
            <input v-model="form.name" type="text" required class="w-full bg-surface border border-white/10 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary/50" />
          </div>
          <div>
            <label class="block text-sm font-medium text-white/70 mb-1">Deskripsi (Opsional)</label>
            <textarea v-model="form.description" rows="3" class="w-full bg-surface border border-white/10 rounded-lg px-3 py-2 text-white focus:ring-2 focus:ring-primary/50"></textarea>
          </div>
          
          <div class="flex justify-end space-x-3 pt-4 border-t border-white/10">
            <button type="button" @click="showAddModal = false" class="px-4 py-2 rounded-lg text-white/70 hover:bg-white/10 transition">Batal</button>
            <button type="submit" :disabled="submitting" class="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-primary/30 transition disabled:opacity-50 flex items-center">
              <svg v-if="submitting" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Simpan
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useCategoryStore } from '@/stores/category';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton.vue';

const categoryStore = useCategoryStore();
const loading = ref(true);
const showAddModal = ref(false);
const submitting = ref(false);

const form = ref({ name: '', description: '' });

const categories = computed(() => categoryStore.categories);

onMounted(async () => {
  await categoryStore.fetchCategories();
  loading.value = false;
});

const saveNewCategory = async () => {
  submitting.value = true;
  const res = await categoryStore.addCategory(form.value);
  submitting.value = false;
  
  if (res.success) {
    showAddModal.value = false;
    form.value = { name: '', description: '' };
    await categoryStore.fetchCategories();
  } else {
    alert('Gagal menambah unit: ' + res.error);
  }
};

const deleteCat = async (id) => {
  if (!confirm('Hapus kategori ini?')) return;
  const res = await categoryStore.deleteCategory(id);
  if (res.success) await categoryStore.fetchCategories();
  else alert('Gagal menghapus: ' + res.error);
};
</script>
