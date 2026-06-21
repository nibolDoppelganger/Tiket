<template>
  <div class="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl min-h-[300px] flex items-center justify-center p-8">
    <div class="text-center max-w-sm mx-auto">
      <!-- Icon -->
      <div class="mx-auto mb-6 w-20 h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
        <!-- Inbox Icon -->
        <svg v-if="icon === 'inbox'" class="w-10 h-10 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859M12 3v8.25m0 0l-3-3m3 3l3-3" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 13.5V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18v-4.5" />
        </svg>

        <!-- Search Icon -->
        <svg v-else-if="icon === 'search'" class="w-10 h-10 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>

        <!-- Ticket Icon -->
        <svg v-else-if="icon === 'ticket'" class="w-10 h-10 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
        </svg>

        <!-- Filter Icon -->
        <svg v-else-if="icon === 'filter'" class="w-10 h-10 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L10.5 21v-6.568a2.25 2.25 0 00-.659-1.591L4.409 7.409A2.25 2.25 0 013.75 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
        </svg>

        <!-- Default fallback (inbox) -->
        <svg v-else class="w-10 h-10 text-white/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859M12 3v8.25m0 0l-3-3m3 3l3-3" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 13.5V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18v-4.5" />
        </svg>
      </div>

      <!-- Title -->
      <h3 class="text-lg font-semibold text-on-surface mb-2">{{ title }}</h3>

      <!-- Description -->
      <p class="text-sm text-on-surface/50 mb-6 leading-relaxed">{{ description }}</p>

      <!-- Optional Action Button -->
      <button
        v-if="actionText"
        @click="$emit('action')"
        class="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary hover:bg-primary/80 text-on-primary text-sm font-medium transition-all duration-200 hover:shadow-lg hover:shadow-primary/25"
      >
        <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        {{ actionText }}
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: 'Tidak ada data'
  },
  description: {
    type: String,
    default: 'Belum ada item untuk ditampilkan'
  },
  actionText: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: 'inbox'
  }
})

defineEmits(['action'])
</script>
