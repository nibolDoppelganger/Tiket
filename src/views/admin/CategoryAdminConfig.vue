<template>
  <div class="space-y-6 animate-fadeIn">
    <div class="flex items-center justify-between">
      <h2 class="text-2xl font-bold text-white">Konfigurasi PIC Kategori</h2>
    </div>

    <div class="glass p-6">
      <p class="text-white/60 mb-6">Atur nomor WhatsApp admin penanggung jawab (PIC) untuk setiap unit layanan agar mendapatkan notifikasi otomatis saat ada tiket masuk.</p>
      
      <div v-if="loading" class="space-y-4">
        <LoadingSkeleton type="table" count="5" />
      </div>
      
      <div v-else class="space-y-4">
        <div v-for="cat in categories" :key="cat.id" class="border border-white/10 rounded-lg bg-surface overflow-hidden">
          <!-- Category Header -->
          <div class="px-4 py-3 bg-white/5 flex justify-between items-center cursor-pointer hover:bg-white/10 transition" @click="toggleExpanded(cat.id)">
            <div class="flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3 text-white/50 transition-transform" :class="expanded[cat.id] ? 'rotate-90' : ''" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
              <span class="font-medium text-white">{{ cat.name }}</span>
            </div>
            <div class="flex items-center">
              <span class="px-2 py-1 bg-white/10 rounded-md text-xs text-white/70">{{ getPICs(cat.id).length }} PIC</span>
            </div>
          </div>
          
          <!-- Expanded Content -->
          <div v-if="expanded[cat.id]" class="p-4 border-t border-white/10">
            <!-- PIC List -->
            <div v-if="getPICs(cat.id).length > 0" class="overflow-x-auto mb-4">
              <table class="w-full text-left text-sm">
                <thead>
                  <tr class="text-white/40 uppercase tracking-wider border-b border-white/5">
                    <th class="pb-2 font-medium">Nama PIC</th>
                    <th class="pb-2 font-medium">No. WhatsApp</th>
                    <th class="pb-2 font-medium">Notifikasi</th>
                    <th class="pb-2 font-medium text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-white/5">
                  <tr v-for="pic in getPICs(cat.id)" :key="pic.id" class="text-white/80">
                    <td class="py-3">{{ pic.pic_name }}</td>
                    <td class="py-3 font-mono text-xs">{{ pic.whatsapp_number }}</td>
                    <td class="py-3">
                      <div class="flex gap-2">
                        <span v-if="pic.notify_on_new_ticket" class="px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded text-[10px]">Tiket Baru</span>
                        <span v-if="pic.notify_on_response" class="px-2 py-0.5 bg-amber-500/20 text-amber-400 rounded text-[10px]">Respon Baru</span>
                      </div>
                    </td>
                    <td class="py-3 text-right">
                      <button @click="removePIC(pic.id)" class="text-red-400 hover:text-red-300 transition p-1">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div v-else class="text-white/40 text-sm mb-4 italic">Belum ada PIC untuk kategori ini.</div>
            
            <!-- Add PIC Form -->
            <form @submit.prevent="addPIC(cat.id)" class="bg-black/20 p-3 rounded-lg border border-white/5 flex flex-wrap gap-3 items-end">
              <div class="flex-1 min-w-[150px]">
                <label class="block text-xs text-white/50 mb-1">Nama PIC</label>
                <input v-model="newPIC[cat.id].name" type="text" required class="w-full bg-surface border border-white/10 rounded px-3 py-1.5 text-sm text-white focus:ring-1 focus:ring-primary/50" />
              </div>
              <div class="flex-1 min-w-[150px]">
                <label class="block text-xs text-white/50 mb-1">No. WA (08xx/628xx)</label>
                <input v-model="newPIC[cat.id].wa" type="text" required pattern="^(08|628)[0-9]{7,12}$" class="w-full bg-surface border border-white/10 rounded px-3 py-1.5 text-sm font-mono text-white focus:ring-1 focus:ring-primary/50" />
              </div>
              <div class="flex items-center space-x-4 pb-2">
                <label class="flex items-center text-xs text-white/70 cursor-pointer">
                  <input v-model="newPIC[cat.id].notifNew" type="checkbox" class="mr-1.5 rounded bg-surface border-white/20 text-primary focus:ring-primary" />
                  Tiket Baru
                </label>
                <label class="flex items-center text-xs text-white/70 cursor-pointer">
                  <input v-model="newPIC[cat.id].notifResp" type="checkbox" class="mr-1.5 rounded bg-surface border-white/20 text-primary focus:ring-primary" />
                  Respon Baru
                </label>
              </div>
              <button type="submit" :disabled="submitting" class="bg-primary hover:bg-primary/90 text-white px-4 py-1.5 rounded text-sm transition font-medium">
                Tambah PIC
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useCategoryStore } from '@/stores/category';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton.vue';

const categoryStore = useCategoryStore();
const loading = ref(true);
const submitting = ref(false);

const categories = ref([]);
const categoryAdmins = ref([]);
const expanded = ref({});
const newPIC = ref({});

onMounted(async () => {
  await fetchData();
});

const fetchData = async () => {
  loading.value = true;
  await categoryStore.fetchCategories();
  // Simplified for UI, ideally fetchCategoryAdmins per category or globally
  const res = await categoryStore.fetchCategoryAdmins('all'); 
  categories.value = categoryStore.categories;
  categoryAdmins.value = categoryStore.categoryAdmins;
  
  // Initialize form state per category
  categories.value.forEach(c => {
    if (!newPIC.value[c.id]) {
      newPIC.value[c.id] = { name: '', wa: '', notifNew: true, notifResp: false };
    }
  });
  
  loading.value = false;
};

const getPICs = (catId) => {
  return categoryAdmins.value.filter(a => a.category_id === catId);
};

const toggleExpanded = (id) => {
  expanded.value[id] = !expanded.value[id];
};

const addPIC = async (catId) => {
  submitting.value = true;
  const data = newPIC.value[catId];
  
  const res = await categoryStore.addCategoryAdmin({
    category_id: catId,
    pic_name: data.name,
    whatsapp_number: data.wa,
    notify_on_new_ticket: data.notifNew,
    notify_on_response: data.notifResp
  });
  
  if (res.success) {
    // Reset form
    newPIC.value[catId] = { name: '', wa: '', notifNew: true, notifResp: false };
    await fetchData(); // reload data
  } else {
    alert('Gagal menambah PIC: ' + res.error);
  }
  submitting.value = false;
};

const removePIC = async (picId) => {
  if (!confirm('Hapus PIC ini?')) return;
  
  const res = await categoryStore.removeCategoryAdmin(picId);
  if (res.success) {
    await fetchData();
  } else {
    alert('Gagal menghapus PIC.');
  }
};
</script>
