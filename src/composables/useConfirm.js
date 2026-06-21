import { reactive } from 'vue';

const confirmState = reactive({
  visible: false,
  title: 'Konfirmasi',
  message: 'Apakah Anda yakin?',
  confirmText: 'Ya',
  cancelText: 'Batal',
  variant: 'danger',
  resolve: null,
});

/**
 * Show a confirm dialog and return a promise that resolves to true/false.
 * @param {Object} options
 * @param {string} options.title
 * @param {string} options.message
 * @param {string} options.confirmText
 * @param {string} options.cancelText
 * @param {string} options.variant - 'danger' | 'warning' | 'info'
 * @returns {Promise<boolean>}
 */
export function showConfirm({
  title = 'Konfirmasi',
  message = 'Apakah Anda yakin?',
  confirmText = 'Ya',
  cancelText = 'Batal',
  variant = 'danger',
} = {}) {
  return new Promise((resolve) => {
    confirmState.title = title;
    confirmState.message = message;
    confirmState.confirmText = confirmText;
    confirmState.cancelText = cancelText;
    confirmState.variant = variant;
    confirmState.resolve = resolve;
    confirmState.visible = true;
  });
}

export function useConfirm() {
  return {
    confirmState,
    showConfirm,
  };
}
