<template>
  <div>
    <!-- Table Skeleton -->
    <div v-if="type === 'table'" class="space-y-3">
      <!-- Table header -->
      <div class="flex items-center gap-4 px-4 py-3">
        <div class="h-3 w-16 rounded bg-white/10 animate-pulse"></div>
        <div class="h-3 w-24 rounded bg-white/10 animate-pulse"></div>
        <div class="h-3 w-20 rounded bg-white/10 animate-pulse"></div>
        <div class="h-3 w-16 rounded bg-white/10 animate-pulse hidden sm:block"></div>
        <div class="h-3 w-20 rounded bg-white/10 animate-pulse hidden md:block"></div>
      </div>
      <!-- Table rows -->
      <div
        v-for="i in count"
        :key="'table-' + i"
        class="flex items-center gap-4 px-4 py-4 border-t border-white/5"
      >
        <div class="h-3 w-8 rounded bg-white/10 animate-pulse"></div>
        <div class="flex-1 space-y-2">
          <div class="h-3 rounded bg-white/10 animate-pulse" :style="{ width: randomWidth(60, 90) }"></div>
          <div class="h-2 rounded bg-white/10 animate-pulse" :style="{ width: randomWidth(40, 70) }"></div>
        </div>
        <div class="h-6 w-16 rounded-full bg-white/10 animate-pulse"></div>
        <div class="h-3 w-20 rounded bg-white/10 animate-pulse hidden sm:block"></div>
        <div class="h-8 w-8 rounded bg-white/10 animate-pulse hidden md:block"></div>
      </div>
    </div>

    <!-- Card Skeleton -->
    <div v-else-if="type === 'card'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="i in count"
        :key="'card-' + i"
        class="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5 space-y-4"
      >
        <!-- Card header -->
        <div class="flex items-center gap-3">
          <div class="h-10 w-10 rounded-full bg-white/10 animate-pulse"></div>
          <div class="flex-1 space-y-2">
            <div class="h-3 rounded bg-white/10 animate-pulse" :style="{ width: randomWidth(50, 80) }"></div>
            <div class="h-2 rounded bg-white/10 animate-pulse" :style="{ width: randomWidth(30, 50) }"></div>
          </div>
        </div>
        <!-- Card body -->
        <div class="space-y-2">
          <div class="h-2 rounded bg-white/10 animate-pulse w-full"></div>
          <div class="h-2 rounded bg-white/10 animate-pulse" :style="{ width: randomWidth(70, 95) }"></div>
          <div class="h-2 rounded bg-white/10 animate-pulse" :style="{ width: randomWidth(50, 75) }"></div>
        </div>
        <!-- Card footer -->
        <div class="flex items-center justify-between pt-2 border-t border-white/5">
          <div class="h-5 w-16 rounded-full bg-white/10 animate-pulse"></div>
          <div class="h-3 w-20 rounded bg-white/10 animate-pulse"></div>
        </div>
      </div>
    </div>

    <!-- Text Skeleton -->
    <div v-else-if="type === 'text'" class="space-y-3">
      <div
        v-for="i in count"
        :key="'text-' + i"
        class="h-3 rounded bg-white/10 animate-pulse"
        :style="{ width: textLineWidth(i) }"
      ></div>
    </div>

    <!-- Stat Skeleton -->
    <div v-else-if="type === 'stat'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div
        v-for="i in count"
        :key="'stat-' + i"
        class="bg-white/5 backdrop-blur-xl border border-white/10 rounded-xl p-5"
      >
        <div class="flex items-center gap-4">
          <!-- Icon circle -->
          <div class="h-12 w-12 rounded-full bg-white/10 animate-pulse flex-shrink-0"></div>
          <div class="flex-1 space-y-2">
            <!-- Number -->
            <div class="h-6 w-16 rounded bg-white/10 animate-pulse"></div>
            <!-- Label -->
            <div class="h-2 w-20 rounded bg-white/10 animate-pulse"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  type: {
    type: String,
    default: 'text',
    validator: (val) => ['table', 'card', 'text', 'stat'].includes(val)
  },
  count: {
    type: Number,
    default: 3
  }
})

function randomWidth(min, max) {
  const value = Math.floor(Math.random() * (max - min + 1)) + min
  return `${value}%`
}

function textLineWidth(index) {
  const widths = ['100%', '92%', '78%', '85%', '65%', '95%', '70%', '88%', '60%', '75%']
  return widths[(index - 1) % widths.length]
}
</script>
