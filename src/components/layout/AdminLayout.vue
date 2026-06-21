<script setup>
import { ref } from 'vue';
import Navbar from './Navbar.vue';
import Sidebar from './Sidebar.vue';

const sidebarCollapsed = ref(false);
const mobileSidebarOpen = ref(false);

function toggleSidebar() {
  if (window.innerWidth < 1024) {
    mobileSidebarOpen.value = !mobileSidebarOpen.value;
  } else {
    sidebarCollapsed.value = !sidebarCollapsed.value;
  }
}

function closeMobileSidebar() {
  mobileSidebarOpen.value = false;
}
</script>

<template>
  <div class="min-h-screen bg-background flex">
    <!-- Mobile overlay -->
    <transition name="overlay">
      <div
        v-if="mobileSidebarOpen"
        class="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
        @click="closeMobileSidebar"
      />
    </transition>

    <!-- Sidebar -->
    <aside
      :class="[
        'fixed top-0 left-0 h-full z-50 transition-all duration-300 ease-in-out',
        'lg:relative lg:z-auto',
        mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        sidebarCollapsed ? 'lg:w-20' : 'lg:w-64',
        'w-64'
      ]"
    >
      <Sidebar
        :collapsed="sidebarCollapsed"
        @toggle="toggleSidebar"
        @navigate="closeMobileSidebar"
      />
    </aside>

    <!-- Main area -->
    <div class="flex-1 flex flex-col min-w-0">
      <Navbar @toggle-sidebar="toggleSidebar" />

      <main class="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">
        <slot />
      </main>
    </div>
  </div>
</template>

<style scoped>
.overlay-enter-active,
.overlay-leave-active {
  transition: opacity 0.3s ease;
}
.overlay-enter-from,
.overlay-leave-to {
  opacity: 0;
}
</style>
