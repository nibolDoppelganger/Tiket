<template>
  <div class="space-y-6 animate-fadeIn">
    <div class="flex items-center justify-between">
      <h2 class="text-2xl font-bold text-white">Manajemen Admin</h2>
      <button @click="openAdd" class="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-primary/30 transition flex items-center text-sm">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
        </svg>
        Tambah Admin
      </button>
    </div>

    <div class="glass overflow-hidden">
      <div v-if="loading" class="p-6">
        <LoadingSkeleton type="table" count="5" />
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left">
          <thead class="bg-white/5 border-b border-white/10">
            <tr class="text-white/50 text-xs uppercase tracking-wider">
              <th class="px-6 py-4 font-medium">Username</th>
              <th class="px-6 py-4 font-medium">Nama Display</th>
              <th class="px-6 py-4 font-medium">Role</th>
              <th class="px-6 py-4 font-medium">Kategori Assigned</th>
              <th class="px-6 py-4 font-medium text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5 text-sm">
            <tr v-for="admin in admins" :key="admin.id" class="hover:bg-white/5 transition-colors">
              <td class="px-6 py-4 text-white font-medium">{{ admin.username }}</td>
              <td class="px-6 py-4 text-white/80">{{ admin.displayName }}</td>
              <td class="px-6 py-4">
                <span v-if="admin.role === 'SuperAdmin'" class="px-2.5 py-1 rounded-full text-xs font-medium bg-purple-500/20 text-purple-400 border border-purple-500/30">SuperAdmin</span>
                <span v-else class="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400 border border-blue-500/30">AdminKategori</span>
              </td>
              <td class="px-6 py-4">
                <div class="flex flex-wrap gap-1">
                  <span v-if="admin.role === 'SuperAdmin'" class="text-white/40 text-xs italic">Akses Semua Kategori</span>
                  <span v-else-if="!admin.assignedCategories || admin.assignedCategories.length === 0" class="text-white/40 text-xs italic">Belum ada</span>
                  <span v-else v-for="cat in admin.assignedCategories" :key="cat" class="px-2 py-0.5 bg-white/10 text-white/70 rounded text-[10px] whitespace-nowrap">{{ cat }}</span>
                </div>
              </td>
              <td class="px-6 py-4 text-right">
                <button @click="openEdit(admin)" class="text-blue-400 hover:text-blue-300 p-1 mr-2">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                </button>
                <button @click="handleDelete(admin.id)" class="text-red-400 hover:text-red-300 p-1">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add/Edit Admin Modal -->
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
              <h3 class="text-lg font-semibold text-white">{{ isEdit ? 'Edit Admin' : 'Tambah Admin' }}</h3>
              <button @click="closeModal" class="text-white/40 hover:text-white transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <!-- Form -->
            <form @submit.prevent="handleSubmit" class="p-6 space-y-4">
              <!-- Username -->
              <div>
                <label class="block text-xs font-medium text-white/50 mb-1.5">Username *</label>
                <input
                  v-model="form.username"
                  type="text"
                  required
                  :disabled="isEdit"
                  class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition disabled:opacity-50"
                  placeholder="Masukkan username"
                />
              </div>

              <!-- Display Name -->
              <div>
                <label class="block text-xs font-medium text-white/50 mb-1.5">Nama Display *</label>
                <input
                  v-model="form.displayName"
                  type="text"
                  required
                  class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
                  placeholder="Masukkan nama display"
                />
              </div>

              <!-- Password (only for add or when editing) -->
              <div>
                <label class="block text-xs font-medium text-white/50 mb-1.5">
                  Password {{ isEdit ? '(kosongkan jika tidak ingin mengubah)' : '*' }}
                </label>
                <input
                  v-model="form.password"
                  :type="showPassword ? 'text' : 'password'"
                  :required="!isEdit"
                  class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
                  placeholder="Masukkan password"
                />
              </div>

              <!-- Role -->
              <div>
                <label class="block text-xs font-medium text-white/50 mb-1.5">Role *</label>
                <select
                  v-model="form.role"
                  class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
                >
                  <option value="SuperAdmin" class="bg-[hsl(210,20%,14%)]">SuperAdmin</option>
                  <option value="AdminKategori" class="bg-[hsl(210,20%,14%)]">Admin Kategori</option>
                </select>
              </div>

              <!-- Assigned Categories (only for AdminKategori) -->
              <div v-if="form.role === 'AdminKategori'">
                <label class="block text-xs font-medium text-white/50 mb-1.5">Kategori yang Diampu</label>
                <div class="space-y-2 max-h-40 overflow-y-auto pr-1">
                  <label
                    v-for="cat in availableCategories"
                    :key="cat.id"
                    class="flex items-center gap-2 cursor-pointer group"
                  >
                    <input
                      type="checkbox"
                      :value="cat.id"
                      v-model="form.assignedCategories"
                      class="w-4 h-4 rounded border-white/20 bg-white/5 text-primary focus:ring-primary/50 transition"
                    />
                    <span class="text-sm text-white/70 group-hover:text-white transition-colors">{{ cat.name }}</span>
                  </label>
                  <p v-if="availableCategories.length === 0" class="text-xs text-white/30 italic">Belum ada kategori</p>
                </div>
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
                  {{ saving ? 'Menyimpan...' : (isEdit ? 'Simpan Perubahan' : 'Tambah Admin') }}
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
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { apiCall, getCategories } from '@/services/api';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton.vue';

const loading = ref(true);
const admins = ref([]);
const showModal = ref(false);
const isEdit = ref(false);
const editingId = ref(null);
const saving = ref(false);
const showPassword = ref(false);
const availableCategories = ref([]);

const form = reactive({
  username: '',
  displayName: '',
  password: '',
  role: 'AdminKategori',
  assignedCategories: [],
});

const fetchAdmins = async () => {
  loading.value = true;
  const res = await apiCall('getAdmins');
  if (res.success) {
    admins.value = res.data || [];
  }
  loading.value = false;
};

const fetchCategories = async () => {
  const res = await getCategories();
  if (res.success) {
    availableCategories.value = res.data || [];
  }
};

function openAdd() {
  isEdit.value = false;
  editingId.value = null;
  Object.assign(form, {
    username: '',
    displayName: '',
    password: '',
    role: 'AdminKategori',
    assignedCategories: [],
  });
  showPassword.value = true;
  showModal.value = true;
}

function openEdit(admin) {
  isEdit.value = true;
  editingId.value = admin.id;
  Object.assign(form, {
    username: admin.username || '',
    displayName: admin.displayName || '',
    password: '',
    role: admin.role || 'AdminKategori',
    assignedCategories: [...(admin.assignedCategories || [])],
  });
  showPassword.value = false;
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
}

const handleSubmit = async () => {
  saving.value = true;
  try {
    const payload = {
      username: form.username,
      displayName: form.displayName,
      role: form.role,
      assignedCategories: form.role === 'SuperAdmin' ? [] : form.assignedCategories,
    };
    if (form.password) {
      payload.password = form.password;
    }

    let res;
    if (isEdit.value) {
      res = await apiCall('updateAdmin', { adminId: editingId.value, ...payload });
    } else {
      res = await apiCall('createAdmin', payload);
    }

    if (res.success) {
      closeModal();
      await fetchAdmins();
    } else {
      alert(res.error || 'Gagal menyimpan admin');
    }
  } finally {
    saving.value = false;
  }
};

const handleDelete = async (id) => {
  if (!confirm('Hapus admin ini?')) return;
  const res = await apiCall('deleteAdmin', { id });
  if (res.success) fetchAdmins();
  else alert(res.error || 'Gagal menghapus admin.');
};

watch(showModal, (val) => {
  if (val && availableCategories.value.length === 0) {
    fetchCategories();
  }
});

onMounted(() => {
  fetchAdmins();
  fetchCategories();
});
</script>
