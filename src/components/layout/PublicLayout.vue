<script setup>
import { useRouter } from 'vue-router';

const router = useRouter();

const navLinks = [
  { name: 'Ajukan Tiket', route: '/' },
  { name: 'Lacak Status', route: '/track' },
];
</script>

<template>
  <div class="min-h-screen relative overflow-hidden flex flex-col">
    <!-- Gradient background pattern -->
    <div class="fixed inset-0 -z-10">
      <div class="absolute inset-0 bg-background" />
      <div class="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div class="absolute bottom-0 right-1/4 w-80 h-80 bg-secondary/10 rounded-full blur-3xl" />
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-3xl" />
    </div>

    <!-- Header -->
    <header class="sticky top-0 z-20 glass border-x-0 border-t-0 rounded-none">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        <button @click="router.push('/')" class="flex items-center gap-3 group">
          <div class="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center group-hover:bg-primary/30 transition-colors">
            <svg class="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
            </svg>
          </div>
          <div>
            <h1 class="text-lg font-bold text-white leading-tight">Sistem Ticketing</h1>
            <p class="text-xs text-white/40">LAZ Al Azhar</p>
          </div>
        </button>

        <nav class="flex items-center gap-1">
          <router-link
            v-for="link in navLinks"
            :key="link.route"
            :to="link.route"
            class="px-3 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            active-class="!text-white !bg-primary/20"
          >
            {{ link.name }}
          </router-link>
        </nav>
      </div>
    </header>

    <!-- Content -->
    <main class="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-8">
      <slot />
    </main>

    <!-- Footer -->
    <footer class="border-t border-white/10 mt-auto">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 py-6 text-center">
        <p class="text-sm text-white/30">
          &copy; {{ new Date().getFullYear() }} LAZ Al Azhar. Sistem Ticketing v1.0
        </p>
      </div>
    </footer>
  </div>
</template>
