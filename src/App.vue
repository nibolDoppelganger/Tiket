<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import AdminLayout from '@/components/layout/AdminLayout.vue';
import PublicLayout from '@/components/layout/PublicLayout.vue';
import ToastContainer from '@/components/ui/ToastContainer.vue';
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue';
import { useConfirm } from '@/composables/useConfirm';

const route = useRoute();
const { confirmState } = useConfirm();

const layoutComponent = computed(() => {
  const layout = route.meta.layout;
  if (layout === 'admin') return AdminLayout;
  if (layout === 'public') return PublicLayout;
  return null;
});
</script>

<template>
  <component :is="layoutComponent" v-if="layoutComponent">
    <router-view v-slot="{ Component }">
      <transition name="fade" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </component>

  <router-view v-else v-slot="{ Component }">
    <transition name="fade" mode="out-in">
      <component :is="Component" />
    </transition>
  </router-view>

  <!-- Global Toast Notifications -->
  <ToastContainer />

  <!-- Global Confirm Dialog -->
  <ConfirmDialog
    v-model="confirmState.visible"
    :title="confirmState.title"
    :message="confirmState.message"
    :confirm-text="confirmState.confirmText"
    :cancel-text="confirmState.cancelText"
    :variant="confirmState.variant"
    @confirm="confirmState.resolve?.(true)"
    @cancel="confirmState.resolve?.(false)"
  />
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
