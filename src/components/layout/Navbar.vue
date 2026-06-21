<script setup>
import { ref } from 'vue';

defineEmits(['toggle-sidebar']);

const showUserMenu = ref(false);
const notificationCount = ref(3);

function toggleUserMenu() {
  showUserMenu.value = !showUserMenu.value;
}

function closeUserMenu() {
  showUserMenu.value = false;
}

function handleLogout() {
  localStorage.removeItem('auth_token');
  window.location.href = '/admin/login';
}
</script>

<template>
  <header class="sticky top-0 z-30 glass border-t-0 border-x-0 rounded-none px-4 md:px-6 py-3">
    <div class="flex items-center gap-4">
      <!-- Mobile hamburger -->
      <button
        class="lg:hidden p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
        @click="$emit('toggle-sidebar')"
        aria-label="Toggle sidebar"
      >
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <!-- App name (mobile only) -->
      <div class="lg:hidden font-semibold text-white">
        <span class="text-primary">Tik</span>eting
      </div>

      <!-- Search -->
      <div class="hidden md:flex flex-1 max-w-md">
        <div class="relative w-full">
          <svg
            class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40"
            fill="none" stroke="currentColor" viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Cari tiket, unit, atau admin..."
            class="w-full pl-10 pr-4 py-2 glass text-sm text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          />
        </div>
      </div>

      <div class="flex-1 md:flex-none" />

      <!-- Right side -->
      <div class="flex items-center gap-3">
        <!-- Notification bell -->
        <button class="relative p-2 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <span
            v-if="notificationCount > 0"
            class="absolute -top-0.5 -right-0.5 w-5 h-5 bg-secondary text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulseGlow"
          >
            {{ notificationCount }}
          </span>
        </button>

        <!-- User dropdown -->
        <div class="relative" @mouseleave="closeUserMenu">
          <button
            class="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-white/10 transition-colors"
            @click="toggleUserMenu"
          >
            <div class="w-8 h-8 rounded-full bg-primary/30 border border-primary/50 flex items-center justify-center">
              <span class="text-sm font-semibold text-primary">A</span>
            </div>
            <span class="hidden sm:block text-sm font-medium text-white/80">Admin</span>
            <svg
              class="hidden sm:block w-4 h-4 text-white/50 transition-transform"
              :class="{ 'rotate-180': showUserMenu }"
              fill="none" stroke="currentColor" viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <transition name="dropdown">
            <div
              v-if="showUserMenu"
              class="absolute right-0 top-full mt-2 w-48 glass p-1 shadow-xl shadow-black/30"
            >
              <div class="px-3 py-2 border-b border-white/10">
                <p class="text-sm font-medium text-white">Administrator</p>
                <p class="text-xs text-white/50">admin@lazalazhar.org</p>
              </div>
              <button
                class="w-full text-left px-3 py-2 text-sm text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-colors flex items-center gap-2 mt-1"
                @click="handleLogout"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Keluar
              </button>
            </div>
          </transition>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.95);
}
</style>
