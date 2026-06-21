<template>
  <div class="space-y-6 animate-fadeIn">
    <div class="flex items-center justify-between">
      <h2 class="text-2xl font-bold text-white">Pengaturan Formulir</h2>
      <button
        @click="openAddField"
        class="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg font-medium shadow-lg shadow-primary/30 transition flex items-center text-sm"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        Tambah Field
      </button>
    </div>

    <!-- Category Filter -->
    <div class="glass p-4">
      <label class="block text-xs font-medium text-white/50 mb-2">Filter Berdasarkan Kategori</label>
      <select
        v-model="selectedCategoryId"
        @change="fetchFields"
        class="w-full md:w-72 bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
      >
        <option value="" class="bg-[hsl(210,20%,14%)]">Semua Kategori</option>
        <option v-for="cat in categories" :key="cat.id" :value="cat.id" class="bg-[hsl(210,20%,14%)]">{{ cat.name }}</option>
      </select>
    </div>

    <!-- Fields List -->
    <div class="glass overflow-hidden">
      <div v-if="loading" class="p-6">
        <LoadingSkeleton type="table" count="5" />
      </div>

      <div v-else-if="fields.length === 0" class="p-12 text-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="w-12 h-12 mx-auto text-white/20 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <p class="text-white/40 text-sm">Belum ada field formulir</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left">
          <thead class="bg-white/5 border-b border-white/10">
            <tr class="text-white/50 text-xs uppercase tracking-wider">
              <th class="px-6 py-3 font-medium">Label</th>
              <th class="px-6 py-3 font-medium">Nama Field</th>
              <th class="px-6 py-3 font-medium">Tipe</th>
              <th class="px-6 py-3 font-medium">Wajib</th>
              <th class="px-6 py-3 font-medium">Urutan</th>
              <th class="px-6 py-3 font-medium text-right">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/5 text-sm">
            <tr v-for="field in fields" :key="field.id" class="hover:bg-white/5 transition-colors">
              <td class="px-6 py-3 text-white font-medium">{{ field.label }}</td>
              <td class="px-6 py-3 text-white/60 font-mono text-xs">{{ field.fieldName }}</td>
              <td class="px-6 py-3">
                <span class="px-2 py-0.5 bg-white/10 text-white/70 rounded text-xs">{{ field.fieldType }}</span>
              </td>
              <td class="px-6 py-3">
                <span v-if="field.required" class="text-emerald-400 text-xs">Ya</span>
                <span v-else class="text-white/30 text-xs">Tidak</span>
              </td>
              <td class="px-6 py-3 text-white/50 text-xs">{{ field.order }}</td>
              <td class="px-6 py-3 text-right">
                <button @click="openEditField(field)" class="text-blue-400 hover:text-blue-300 p-1 mr-2">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                </button>
                <button @click="handleDeleteField(field.id)" class="text-red-400 hover:text-red-300 p-1">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Add/Edit Field Modal -->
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
          <div class="relative bg-[hsl(210,20%,14%)] border border-white/10 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-fadeIn">
            <!-- Header -->
            <div class="flex items-center justify-between px-6 py-4 border-b border-white/10 sticky top-0 bg-[hsl(210,20%,14%)] z-10">
              <h3 class="text-lg font-semibold text-white">{{ isEdit ? 'Edit Field' : 'Tambah Field' }}</h3>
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
                  required
                  class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
                >
                  <option value="" disabled class="bg-[hsl(210,20%,14%)]">Pilih Kategori</option>
                  <option v-for="cat in categories" :key="cat.id" :value="cat.id" class="bg-[hsl(210,20%,14%)]">{{ cat.name }}</option>
                </select>
              </div>

              <!-- Label -->
              <div>
                <label class="block text-xs font-medium text-white/50 mb-1.5">Label Field *</label>
                <input
                  v-model="form.label"
                  type="text"
                  required
                  class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
                  placeholder="Contoh: Nama Lengkap"
                />
              </div>

              <!-- Field Name (auto-generated from label) -->
              <div>
                <label class="block text-xs font-medium text-white/50 mb-1.5">Nama Field (snake_case) *</label>
                <input
                  v-model="form.fieldName"
                  type="text"
                  required
                  class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white font-mono placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
                  placeholder="nama_lengkap"
                />
              </div>

              <!-- Field Type -->
              <div>
                <label class="block text-xs font-medium text-white/50 mb-1.5">Tipe Field *</label>
                <select
                  v-model="form.fieldType"
                  class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
                >
                  <option v-for="t in fieldTypes" :key="t.value" :value="t.value" class="bg-[hsl(210,20%,14%)]">{{ t.label }}</option>
                </select>
              </div>

              <!-- Options (for select, radio, checkbox, multi_checkbox) -->
              <div v-if="['select', 'radio', 'checkbox', 'multi_checkbox'].includes(form.fieldType)">
                <label class="block text-xs font-medium text-white/50 mb-1.5">Opsi (satu per baris)</label>
                <textarea
                  v-model="form.optionsRaw"
                  rows="4"
                  class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition font-mono"
                  placeholder="Opsi 1&#10;Opsi 2&#10;Opsi 3"
                ></textarea>
              </div>

              <!-- Placeholder -->
              <div>
                <label class="block text-xs font-medium text-white/50 mb-1.5">Placeholder</label>
                <input
                  v-model="form.placeholder"
                  type="text"
                  class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
                  placeholder="Teks petunjuk..."
                />
              </div>

              <!-- Required + Order -->
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-xs font-medium text-white/50 mb-1.5">Wajib Diisi</label>
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input
                      v-model="form.required"
                      type="checkbox"
                      class="w-4 h-4 rounded border-white/20 bg-white/5 text-primary focus:ring-primary/50 transition"
                    />
                    <span class="text-sm text-white/70">Wajib</span>
                  </label>
                </div>
                <div>
                  <label class="block text-xs font-medium text-white/50 mb-1.5">Urutan</label>
                  <input
                    v-model.number="form.order"
                    type="number"
                    min="0"
                    class="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition"
                  />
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
import { ref, reactive, onMounted, watch } from 'vue';
import { getAllFormFields, saveFormFields, deleteFormField, getCategories } from '@/services/api';
import LoadingSkeleton from '@/components/ui/LoadingSkeleton.vue';

const loading = ref(true);
const fields = ref([]);
const categories = ref([]);
const selectedCategoryId = ref('');
const showModal = ref(false);
const isEdit = ref(false);
const editingId = ref(null);
const saving = ref(false);

const fieldTypes = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'textarea', label: 'Textarea' },
  { value: 'select', label: 'Dropdown (Select)' },
  { value: 'radio', label: 'Radio Button' },
  { value: 'checkbox', label: 'Checkbox' },
  { value: 'multi_checkbox', label: 'Multi Checkbox' },
  { value: 'date', label: 'Date Picker' },
  { value: 'time', label: 'Time Picker' },
  { value: 'info', label: 'Info / Separator' },
];

const defaultForm = {
  categoryId: '',
  label: '',
  fieldName: '',
  fieldType: 'text',
  optionsRaw: '',
  placeholder: '',
  required: false,
  order: 0,
};

const form = reactive({ ...defaultForm });

const fetchCategories = async () => {
  const res = await getCategories();
  if (res.success) {
    categories.value = res.data || [];
  }
};

const fetchFields = async () => {
  loading.value = true;
  const res = await getAllFormFields();
  if (res.success) {
    let allFields = res.data || [];
    if (selectedCategoryId.value) {
      allFields = allFields.filter(f => f.categoryId === selectedCategoryId.value);
    }
    fields.value = allFields.sort((a, b) => (a.order || 0) - (b.order || 0));
  } else {
    fields.value = [];
  }
  loading.value = false;
};

function openAddField() {
  isEdit.value = false;
  editingId.value = null;
  Object.assign(form, { ...defaultForm });
  showModal.value = true;
}

function openEditField(field) {
  isEdit.value = true;
  editingId.value = field.id;
  const options = field.options || [];
  Object.assign(form, {
    categoryId: field.categoryId || '',
    label: field.label || '',
    fieldName: field.fieldName || '',
    fieldType: field.fieldType || 'text',
    optionsRaw: options.join('\n'),
    placeholder: field.placeholder || '',
    required: !!field.required,
    order: field.order || 0,
  });
  showModal.value = true;
}

function closeModal() {
  showModal.value = false;
}

const handleSubmit = async () => {
  saving.value = true;
  try {
    const options = ['select', 'radio', 'checkbox', 'multi_checkbox'].includes(form.fieldType)
      ? form.optionsRaw.split('\n').map(s => s.trim()).filter(Boolean)
      : [];

    const fieldData = {
      label: form.label,
      fieldName: form.fieldName,
      fieldType: form.fieldType,
      options,
      placeholder: form.placeholder,
      required: form.required,
      order: form.order,
    };

    const categoryId = form.categoryId;
    const existingFields = fields.value.filter(f => f.categoryId === categoryId && f.id !== editingId.value);
    const updatedFields = [...existingFields];

    if (isEdit.value) {
      const idx = updatedFields.findIndex(f => f.id === editingId.value);
      if (idx !== -1) updatedFields[idx] = { ...updatedFields[idx], ...fieldData };
      else updatedFields.push({ id: editingId.value, ...fieldData });
    } else {
      updatedFields.push({ id: `new_${Date.now()}`, ...fieldData });
    }

    const res = await saveFormFields(categoryId, updatedFields);
    if (res.success) {
      closeModal();
      await fetchFields();
    } else {
      alert(res.error || 'Gagal menyimpan field');
    }
  } finally {
    saving.value = false;
  }
};

const handleDeleteField = async (id) => {
  if (!confirm('Hapus field ini?')) return;
  const res = await deleteFormField(id);
  if (res.success) fetchFields();
  else alert(res.error || 'Gagal menghapus field');
};

onMounted(() => {
  fetchCategories();
  fetchFields();
});
</script>
