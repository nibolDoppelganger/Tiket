import { defineStore } from 'pinia';
import { ref } from 'vue';
import * as api from '@/services/api';

export const useCategoryStore = defineStore('category', () => {
  // ─── State ───────────────────────────────────────────────────────────────────
  const categories = ref([]);
  const subCategories = ref([]);
  const categoryAdmins = ref([]);
  const loading = ref(false);

  // ─── Actions ─────────────────────────────────────────────────────────────────

  async function fetchCategories() {
    loading.value = true;
    try {
      const result = await api.getCategories();
      if (result.success) {
        categories.value = result.data || [];
      } else {
        console.error('[CategoryStore] fetchCategories error:', result.error);
      }
    } catch (err) {
      console.error('[CategoryStore] fetchCategories exception:', err);
    } finally {
      loading.value = false;
    }
  }

  async function fetchSubCategories(categoryId) {
    loading.value = true;
    try {
      const result = await api.getSubCategories(categoryId);
      if (result.success) {
        subCategories.value = result.data || [];
      } else {
        console.error(
          '[CategoryStore] fetchSubCategories error:',
          result.error
        );
      }
    } catch (err) {
      console.error('[CategoryStore] fetchSubCategories exception:', err);
    } finally {
      loading.value = false;
    }
  }

  async function addCategory(categoryData) {
    loading.value = true;
    try {
      const result = await api.createCategory(categoryData);
      if (result.success) {
        if (result.data) {
          categories.value.push(result.data);
        }
        return { success: true, data: result.data };
      }
      return { success: false, error: result.error };
    } catch (err) {
      console.error('[CategoryStore] addCategory exception:', err);
      return { success: false, error: err.message };
    } finally {
      loading.value = false;
    }
  }

  async function updateCategory(categoryId, categoryData) {
    loading.value = true;
    try {
      const result = await api.updateCategory(categoryId, categoryData);
      if (result.success) {
        const idx = categories.value.findIndex((c) => c.id === categoryId);
        if (idx !== -1) {
          categories.value[idx] = {
            ...categories.value[idx],
            ...categoryData,
            ...(result.data || {}),
          };
        }
        return { success: true, data: result.data };
      }
      return { success: false, error: result.error };
    } catch (err) {
      console.error('[CategoryStore] updateCategory exception:', err);
      return { success: false, error: err.message };
    } finally {
      loading.value = false;
    }
  }

  async function deleteCategory(categoryId) {
    loading.value = true;
    try {
      const result = await api.deleteCategory(categoryId);
      if (result.success) {
        categories.value = categories.value.filter((c) => c.id !== categoryId);
        return { success: true };
      }
      return { success: false, error: result.error };
    } catch (err) {
      console.error('[CategoryStore] deleteCategory exception:', err);
      return { success: false, error: err.message };
    } finally {
      loading.value = false;
    }
  }

  async function fetchCategoryAdmins(categoryId) {
    loading.value = true;
    try {
      const result = await api.getCategoryAdmins(categoryId);
      if (result.success) {
        categoryAdmins.value = result.data || [];
      } else {
        console.error(
          '[CategoryStore] fetchCategoryAdmins error:',
          result.error
        );
      }
    } catch (err) {
      console.error('[CategoryStore] fetchCategoryAdmins exception:', err);
    } finally {
      loading.value = false;
    }
  }

  async function addCategoryAdmin(categoryId, adminData) {
    loading.value = true;
    try {
      const result = await api.addCategoryAdmin(categoryId, adminData);
      if (result.success) {
        if (result.data) {
          categoryAdmins.value.push(result.data);
        }
        return { success: true, data: result.data };
      }
      return { success: false, error: result.error };
    } catch (err) {
      console.error('[CategoryStore] addCategoryAdmin exception:', err);
      return { success: false, error: err.message };
    } finally {
      loading.value = false;
    }
  }

  async function removeCategoryAdmin(adminId) {
    loading.value = true;
    try {
      const result = await api.removeCategoryAdmin(adminId);
      if (result.success) {
        categoryAdmins.value = categoryAdmins.value.filter(
          (a) => a.id !== adminId
        );
        return { success: true };
      }
      return { success: false, error: result.error };
    } catch (err) {
      console.error('[CategoryStore] removeCategoryAdmin exception:', err);
      return { success: false, error: err.message };
    } finally {
      loading.value = false;
    }
  }

  return {
    // State
    categories,
    subCategories,
    categoryAdmins,
    loading,
    // Actions
    fetchCategories,
    fetchSubCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    fetchCategoryAdmins,
    addCategoryAdmin,
    removeCategoryAdmin,
  };
});
