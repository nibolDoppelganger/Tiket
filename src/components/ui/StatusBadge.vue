<template>
  <span
    :class="[
      'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border',
      colorClasses
    ]"
  >
    <span :class="['w-1.5 h-1.5 rounded-full', dotClass]"></span>
    {{ status }}
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: {
    type: String,
    required: true
  }
})

const statusMap = {
  'Open': {
    badge: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    dot: 'bg-blue-400'
  },
  'On Proses': {
    badge: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
    dot: 'bg-amber-400'
  },
  'Pending': {
    badge: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    dot: 'bg-orange-400'
  },
  'Solved': {
    badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
    dot: 'bg-emerald-400'
  },
  'Reject': {
    badge: 'bg-red-500/20 text-red-400 border-red-500/30',
    dot: 'bg-red-400'
  }
}

const colorClasses = computed(() => {
  return statusMap[props.status]?.badge || 'bg-gray-500/20 text-gray-400 border-gray-500/30'
})

const dotClass = computed(() => {
  return statusMap[props.status]?.dot || 'bg-gray-400'
})
</script>
