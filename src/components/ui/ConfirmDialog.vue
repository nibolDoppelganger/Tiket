<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="modelValue" class="fixed inset-0 z-50 flex items-center justify-center p-4" @click.self="cancel">
        <div class="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
        <div class="relative bg-[hsl(210,20%,14%)] border border-white/10 rounded-2xl shadow-2xl w-full max-w-sm animate-fadeIn">
          <div class="p-6 text-center">
            <!-- Icon -->
            <div
              :class="[
                'w-14 h-14 rounded-full mx-auto mb-4 flex items-center justify-center',
                variantStyles[variant].bg
              ]"
            >
              <svg v-if="variant === 'danger'" xmlns="http://www.w3.org/2000/svg" class="w-7 h-7 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
              <svg v-else-if="variant === 'warning'" xmlns="http://www.w3.org/2000/svg" class="w-7 h-7 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" class="w-7 h-7 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
              </svg>
            </div>

            <h3 class="text-lg font-semibold text-white mb-2">{{ title }}</h3>
            <p class="text-sm text-white/60 leading-relaxed">{{ message }}</p>
          </div>

          <div class="flex gap-3 px-6 pb-6">
            <button
              v-if="showCancel"
              @click="cancel"
              class="flex-1 px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white/70 border border-white/10 rounded-lg text-sm font-medium transition"
            >
              {{ cancelText }}
            </button>
            <button
              @click="confirm"
              :class="[
                'flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition',
                variantStyles[variant].btn
              ]"
            >
              {{ confirmText }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: 'Konfirmasi' },
  message: { type: String, default: 'Apakah Anda yakin?' },
  confirmText: { type: String, default: 'Ya' },
  cancelText: { type: String, default: 'Batal' },
  showCancel: { type: Boolean, default: true },
  variant: { type: String, default: 'danger' },
});

const emit = defineEmits(['update:modelValue', 'confirm', 'cancel']);

const variantStyles = {
  danger: {
    bg: 'bg-red-500/20',
    btn: 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20',
  },
  warning: {
    bg: 'bg-amber-500/20',
    btn: 'bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/20',
  },
  info: {
    bg: 'bg-blue-500/20',
    btn: 'bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/30',
  },
};

function confirm() {
  emit('confirm');
  emit('update:modelValue', false);
}

function cancel() {
  emit('cancel');
  emit('update:modelValue', false);
}
</script>
