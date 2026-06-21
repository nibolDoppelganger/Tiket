<script setup>
import { useRoute, useRouter } from 'vue-router';

const props = defineProps({
  collapsed: { type: Boolean, default: false },
});

const emit = defineEmits(['toggle', 'navigate']);

const route = useRoute();
const router = useRouter();

const navItems = [
  {
    name: 'Dashboard',
    route: '/admin',
    icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />',
  },
  {
    name: 'Daftar Tiket',
    route: '/admin/tickets',
    icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />',
  },
  {
    name: 'Unit Layanan',
    route: '/admin/units',
    icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />',
  },
  {
    name: 'Manajemen Admin',
    route: '/admin/admins',
    icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />',
  },
  {
    name: 'Kategori Admin',
    route: '/admin/categories',
    icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />',
  },
  {
    name: 'Pengaturan Form',
    route: '/admin/form-fields',
    icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />',
  },
  {
    name: 'SLA',
    route: '/admin/sla',
    icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />',
  },
  {
    name: 'Konfigurasi',
    route: '/admin/config',
    icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />',
  },
  {
    name: 'Export',
    route: '/admin/export',
    icon: '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />',
  },
];

function isActive(itemRoute) {
  if (itemRoute === '/admin') {
    return route.path === '/admin';
  }
  return route.path.startsWith(itemRoute);
}

function navigateTo(itemRoute) {
  router.push(itemRoute);
  emit('navigate');
}
</script>

<template>
  <nav class="h-full bg-surface border-r border-white/10 flex flex-col overflow-y-auto">
    <!-- Logo -->
    <div class="p-4 border-b border-white/10 flex items-center gap-3" :class="{ 'justify-center': collapsed }">
      <div class="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center flex-shrink-0">
        <svg class="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
            d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
        </svg>
      </div>
      <div v-if="!collapsed" class="min-w-0">
        <h1 class="text-lg font-bold text-white leading-tight">Ticketing</h1>
        <p class="text-xs text-white/40 truncate">LAZ Al Azhar</p>
      </div>
    </div>

    <!-- Nav links -->
    <div class="flex-1 p-3 space-y-1">
      <button
        v-for="item in navItems"
        :key="item.route"
        @click="navigateTo(item.route)"
        :class="[
          'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
          isActive(item.route)
            ? 'bg-primary text-white shadow-lg shadow-primary/25'
            : 'text-white/60 hover:text-white hover:bg-white/5',
          collapsed ? 'justify-center' : '',
        ]"
        :title="collapsed ? item.name : undefined"
      >
        <!-- eslint-disable-next-line vue/no-v-html -->
        <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" v-html="item.icon" />
        <span v-if="!collapsed" class="truncate">{{ item.name }}</span>
      </button>
    </div>

    <!-- Admin category badges -->
    <div v-if="!collapsed" class="px-3 pb-3">
      <div class="glass p-3">
        <p class="text-xs font-semibold text-white/50 uppercase tracking-wider mb-2">Kategori</p>
        <div class="flex flex-wrap gap-1.5">
          <span class="px-2 py-0.5 rounded-full bg-primary/20 text-primary text-xs font-medium">IT</span>
          <span class="px-2 py-0.5 rounded-full bg-secondary/20 text-secondary text-xs font-medium">SDM</span>
          <span class="px-2 py-0.5 rounded-full bg-accent/20 text-accent text-xs font-medium">Umum</span>
          <span class="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-medium">Keuangan</span>
        </div>
      </div>
    </div>

    <!-- Bottom collapse toggle (desktop) -->
    <div class="hidden lg:block p-3 border-t border-white/10">
      <button
        @click="$emit('toggle')"
        class="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-white/40 hover:text-white hover:bg-white/5 text-sm transition-colors"
      >
        <svg
          class="w-5 h-5 transition-transform duration-300"
          :class="{ 'rotate-180': collapsed }"
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
        </svg>
        <span v-if="!collapsed" class="text-xs">Tutup Sidebar</span>
      </button>
    </div>
  </nav>
</template>
