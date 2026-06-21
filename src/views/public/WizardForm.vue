<template>
  <div class="max-w-4xl mx-auto space-y-8 animate-fadeIn">
    <!-- Header -->
    <div class="text-center mb-8">
      <h1 class="text-3xl font-bold text-white mb-2">Ajukan Tiket Layanan</h1>
      <p class="text-white/60">Sistem Ticketing Terpusat LAZ Al Azhar</p>
    </div>

    <!-- Progress Indicator -->
    <div class="glass p-4 md:p-6 mb-8 relative hidden md:block">
      <div class="absolute top-1/2 left-8 right-8 h-1 bg-white/10 -translate-y-1/2 z-0 rounded"></div>
      <div class="absolute top-1/2 left-8 h-1 bg-primary -translate-y-1/2 z-0 rounded transition-all duration-500" :style="{ width: `${(currentStep / (steps.length - 1)) * 100}%` }"></div>
      
      <div class="relative z-10 flex justify-between">
        <div v-for="(step, idx) in steps" :key="idx" class="flex flex-col items-center group">
          <div 
            class="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300"
            :class="idx <= currentStep ? 'bg-primary text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]' : 'bg-surface border-2 border-white/20 text-white/40 group-hover:border-white/40'"
          >
            <svg v-if="idx < currentStep" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
            </svg>
            <span v-else>{{ idx + 1 }}</span>
          </div>
          <span class="mt-3 text-xs font-medium transition-colors" :class="idx <= currentStep ? 'text-white' : 'text-white/40'">{{ step.title }}</span>
        </div>
      </div>
    </div>
    
    <!-- Mobile Progress -->
    <div class="md:hidden glass p-4 mb-6 flex justify-between items-center text-sm font-medium">
      <span class="text-white/70">Langkah {{ currentStep + 1 }} dari {{ steps.length }}</span>
      <span class="text-primary">{{ steps[currentStep].title }}</span>
    </div>

    <!-- Step Content Container -->
    <div class="relative overflow-hidden min-h-[400px]">
      <transition :name="transitionName" mode="out-in">
        <component 
          :is="currentStepComponent" 
          :form-data="formData" 
          @next="handleNext" 
          @prev="handlePrev"
          @submit="handleSubmit"
        />
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, shallowRef } from 'vue';
import { useTicketStore } from '@/stores/ticket';
import StepOne from './wizard/StepOne.vue';
import StepTwo from './wizard/StepTwo.vue';
import StepThree from './wizard/StepThree.vue';
import StepFour from './wizard/StepFour.vue';
import StepFive from './wizard/StepFive.vue';

const ticketStore = useTicketStore();

const steps = [
  { title: 'Data Diri', component: shallowRef(StepOne) },
  { title: 'Kategori', component: shallowRef(StepTwo) },
  { title: 'Detail Masalah', component: shallowRef(StepThree) },
  { title: 'Lampiran', component: shallowRef(StepFour) },
  { title: 'Review & Kirim', component: shallowRef(StepFive) }
];

const currentStep = ref(0);
const transitionName = ref('slide-left');

// Shared State Data
const formData = ref({
  // Step 1
  requesterName: '',
  requesterEmail: '',
  requesterPhone: '',
  requesterUnit: '',
  // Step 2
  category: '',
  subCategory: '',
  // Step 3
  subject: '',
  description: '',
  customFields: {},
  // Step 4
  attachments: []
});

const currentStepComponent = computed(() => {
  return steps[currentStep.value].component.value;
});

const handleNext = (stepData) => {
  if (stepData) {
    Object.assign(formData.value, stepData);
  }
  if (currentStep.value < steps.length - 1) {
    transitionName.value = 'slide-left';
    currentStep.value++;
  }
};

const handlePrev = (stepData) => {
  if (stepData) {
    Object.assign(formData.value, stepData);
  }
  if (currentStep.value > 0) {
    transitionName.value = 'slide-right';
    currentStep.value--;
  }
};

const handleSubmit = async (ticketData) => {
  // Final submission handled inside StepFive, but could be passed up here.
};
</script>

<style scoped>
.slide-left-enter-active,
.slide-left-leave-active,
.slide-right-enter-active,
.slide-right-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-left-enter-from {
  opacity: 0;
  transform: translateX(30px);
}
.slide-left-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

.slide-right-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}
.slide-right-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style>
