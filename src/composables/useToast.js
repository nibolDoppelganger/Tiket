import { reactive } from 'vue'

const toastState = reactive({
  toasts: []
})

let toastIdCounter = 0

function showToast(type, message, duration = 5000) {
  const id = ++toastIdCounter

  toastState.toasts.push({
    id,
    type,
    message,
    duration,
    createdAt: Date.now()
  })

  if (duration > 0) {
    setTimeout(() => {
      removeToast(id)
    }, duration)
  }

  return id
}

function removeToast(id) {
  const index = toastState.toasts.findIndex((t) => t.id === id)
  if (index > -1) {
    toastState.toasts.splice(index, 1)
  }
}

export { toastState, showToast, removeToast }
