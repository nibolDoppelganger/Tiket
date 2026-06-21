<template>
  <div class="space-y-6 animate-fadeIn">
    <div class="flex items-center justify-between">
      <h2 class="text-2xl font-bold text-white">Pengaturan SLA</h2>
    </div>

    <!-- SLA Info -->
    <div class="glass p-4">
      <p class="text-sm text-white/60">
        Atur target waktu penyelesaian (dalam jam) untuk setiap kategori tiket. SLA akan digunakan untuk menghitung estimasi waktu penyelesaian dan pelacakan keterlambatan.
      </p>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="glass p-6">
      <LoadingSkeleton type="table" count="5" />
    </div>

    <!-- SLA Table -->
    <div v-else class="glass overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-left">
          <thead class="bg-white/5 border-b border-white/10">
            <tr class="text-white/50 text-xs uppercase tracking-wider">
              <th class="px-6 py-4 font-medium">Kategori</th>
              <th class="px-6 py-4 font-medium">Sub-Kategori</th>
              <th class="px-6 py-4 font-medium">Target SLA (jam)</th>
              <th class="px-6 py-4 font-medium">Status</th>
              <th class="px-6 py-4 font-medium text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5 text-sm">
            <tr v-for="item in slaList" :key="item.id" class="hover:bg-white/5 transition-colors">
              <td class="px-6 py-3 text-white font-medium">{{ item.categoryName }}</td>
              <td class="px-6 py-3 text-white/60">{{ item.subCategoryName || '-' }}</td>
              <td class="px-6 py-3">
                <span class="text-white font-mono">{{ item.targetHours }}</span>
                <span class="text-white/40 text-xs ml-1">jam</span>
              </td>
              <td class="px-6 py-3">
                <span v-if="item.active" class="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded text-xs">Aktif</span>
                <span v-else class="px-2 py-0.5 bg-white/10 text-white/40 rounded text-xs">Nonaktif</span>
              </td>
              <td class="px-6 py-3 text-right">
                <button @click="openEdit(item)" class="text-blue-400 hover:text-blue-300 p-1">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                </button>
              </td>
            </tr>
            <tr v-if="slaList.length === 0">
              <td colspan="5" class="px-6 py-12 text-center text-white/30">
                Belum ada pengaturan SLA. Kategori yang ada akan muncul secara otomatis.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add/Edit SLA Modal -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center p-4" @click.self="closeModal">
          <div class="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
          <div class="relative bg-[hsl(210,20%,14%)] border border-white/10 rounded-2xl shadow-2xl w-full max-w-md animate-fadeIn">
            <!-- Header -->
            <div class="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h3 class="text-lg font-semibold text-white">{{ isEdit ? 'Edit SLA' : 'Tambah SLA' }}</h3>
              <button @click="closeModal" class="text-white/40 hover:text-white transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- Form -->
            <form @submit.prevent="handleSubmit" class="p-6 space-y-4">
              <!-- Category -->
              <div>
                <label class="block text-xs font-medium text-white/50 mb-1.5">Kategori *</label>
                <select
                  v-model="form.categoryId"
                  @change="onCategoryChange"
                  required
                  class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
                >
                  <option value="" disabled class="bg-[hsl(210,20%,14%)]">Pilih Kategori</option>
                  <option v-for="cat in categories" :key="cat.id" :value="cat.id" class="bg-[hsl(210,20%,14%)]">{{ cat.name }}</option>
                </select>
              </div>

              <!-- Sub-Category -->
              <div>
                <label class="block text-xs font-medium text-white/50 mb-1.5">Sub-Kategori (opsional)</label>
                <select
                  v-model="form.subCategoryId"
                  class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
                >
                  <option value="" class="bg-[hsl(210,20%,14%)]">Semua Sub-Kategori</option>
                  <option v-for="sub in subCategories" :key="sub.id" :value="sub.id" class="bg-[hsl(210,20%,14%)]">{{ sub.name }}</option>
                </select>
              </div>

              <!-- Target Hours -->
              <div>
                <label class="block text-xs font-medium text-white/50 mb-1.5">Target Waktu (jam) *</label>
                <input
                  v-model.number="form.targetHours"
                  type="number"
                  min="1"
                  required
                  class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
                  placeholder="Contoh: 48"
                />
                <p class="text-xs text-white/30 mt-1">Estimasi waktu penyelesaian tiket</p>
              </div>

              <!-- Active -->
              <div>
                <label class="flex items-center gap-2 cursor-pointer">
                  <input
                    v-model="form.active"
                    type="checkbox"
                    class="w-4 h-4 rounded border-white/20 bg-white/5 text-primary focus:ring-primary/50 transition"
                  />
                  <span class="text-sm text-white/70">Aktifkan SLA ini</span>
                </label>
              </div>

              <!-- Actions -->
              <div class="flex gap-3 pt-2">
                <button
                  type="button"
                  @click="closeModal"
                  class="flex-1 px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white/70 border border-white/10 rounded-lg text-sm font-medium transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  :disabled="saving"
                  class="flex-1 px-4 py-2.5 bg-primary hover:bg-primary/90 text-white rounded-lg text-sm font-medium shadow-lg shadow-primary/30 transition disabled:opacity-50"
                >
                  {{ saving ? 'Menyimpan...' : (isEdit ? 'Simpan' : 'Tambah') }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { apiCall, getCategories, getSubCategories } from '@/services/api';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton.vue';

const loading = ref(true);
const slaList = ref([]);
const categories = ref([]);
const subCategories = ref([]);
const showModal = ref(false);
const isEdit = ref(false);
const editingId = ref(null);
const saving = ref(false);

const form = reactive({
  categoryId: '',
  subCategoryId: '',
  targetHours: 48,
  active: true,
});

const fetchSLA = async () => {
  loading.value = true;
  const res = await apiCall('getSLASettings');
  if (res.success) {
    slaList.value = (res.data || []).map(item => ({
      id: item.id,
      categoryId: item.categoryId,
      categoryName: item.categoryName || '',
      subCategoryId: item.subCategoryId || '',
      subCategoryName: item.subCategoryName || '',
      targetHours: item.targetHours || 48,
      active: item.active !== false,
    }));
  } else {
    slaList.value = [];
  }
  loading.value = false;
};

const fetchCategories = async () => {
  const res = await getCategories();
  if (res.success) {
    categories.value = res.data || [];
  }
};

const onCategoryChange = async () => {
  form.subCategoryId = '';
  subCategories.value = [];
  if (form.categoryId) {
    const res = await getSubCategories(form.categoryId);
    if (res.success) {
      subCategories.value = res.data || [];
    }
  }
};

function openAdd() {
  isEdit.value = false;
  editingId.value = null;
  Object.assign(form, {
    categoryId: '',
    subCategoryId: '',
    targetHours: 48,
    active: true,
  });
  showModal.value = true;
}

function openEdit(item) {
  isEdit.value = true;
  editingId.value = item.id;
  Object.assign(form, {
    categoryId: item.categoryId || '',
    subCategoryId: item.subCategoryId || '',
    targetHours: item.targetHours || 48,
    active: item.active !== false,
  });
  if (item.categoryId) {
    onCategoryChange();
  }
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
}

const handleSubmit = async () => {
  saving.value = true;
  try {
    const payload = {
      id: editingId.value,
      categoryId: form.categoryId,
      subCategoryId: form.subCategoryId || null,
      targetHours: form.targetHours,
      active: form.active,
    };

    const res = await apiCall('updateSLASettings', payload);
    if (res.success) {
      closeModal();
      await fetchSLA();
    } else {
      alert(res.error || 'Gagal menyimpan SLA');
    }
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  fetchSLA();
  fetchCategories();
});

defineExpose({ openAdd });
</script>
