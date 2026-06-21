import { createRouter, createWebHashHistory } from 'vue-router';

const routes = [
  // ── Public routes ──
  {
    path: '/',
    name: 'WizardForm',
    component: () => import('@/views/public/WizardForm.vue'),
    meta: { layout: 'public' },
  },
  {
    path: '/track',
    name: 'StatusTracker',
    component: () => import('@/views/public/StatusTracker.vue'),
    meta: { layout: 'public' },
  },
  {
    path: '/track/:id',
    name: 'StatusTrackerDetail',
    component: () => import('@/views/public/StatusTracker.vue'),
    meta: { layout: 'public' },
  },

  // ── Standalone routes (no layout) ──
  {
    path: '/lobby',
    name: 'LobbyDisplay',
    component: () => import('@/views/LobbyDisplay.vue'),
    meta: { layout: 'none' },
  },
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: () => import('@/views/admin/AdminLogin.vue'),
    meta: { layout: 'none' },
  },

  // ── Admin routes ──
  {
    path: '/admin',
    name: 'AdminDashboard',
    component: () => import('@/views/admin/AdminDashboard.vue'),
    meta: { layout: 'admin', requiresAuth: true },
  },
  {
    path: '/admin/tickets',
    name: 'TicketList',
    component: () => import('@/views/admin/TicketList.vue'),
    meta: { layout: 'admin', requiresAuth: true },
  },
  {
    path: '/admin/tickets/:id',
    name: 'TicketDetail',
    component: () => import('@/views/admin/TicketDetailModal.vue'),
    meta: { layout: 'admin', requiresAuth: true },
  },
  {
    path: '/admin/units',
    name: 'UnitManagement',
    component: () => import('@/views/admin/UnitManagement.vue'),
    meta: { layout: 'admin', requiresAuth: true },
  },
  {
    path: '/admin/admins',
    name: 'AdminManagement',
    component: () => import('@/views/admin/AdminManagement.vue'),
    meta: { layout: 'admin', requiresAuth: true },
  },
  {
    path: '/admin/config',
    name: 'AppConfig',
    component: () => import('@/views/admin/AppConfig.vue'),
    meta: { layout: 'admin', requiresAuth: true },
  },
  {
    path: '/admin/export',
    name: 'ExportData',
    component: () => import('@/views/admin/ExportData.vue'),
    meta: { layout: 'admin', requiresAuth: true },
  },
  {
    path: '/admin/categories',
    name: 'CategoryAdminConfig',
    component: () => import('@/views/admin/CategoryAdminConfig.vue'),
    meta: { layout: 'admin', requiresAuth: true },
  },
  {
    path: '/admin/form-fields',
    name: 'FormFields',
    component: () => import('@/views/admin/FormFields.vue'),
    meta: { layout: 'admin', requiresAuth: true },
  },
  {
    path: '/admin/sla',
    name: 'SLASettings',
    component: () => import('@/views/admin/SLASettings.vue'),
    meta: { layout: 'admin', requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    return { top: 0 };
  },
});

// Navigation guard — redirect unauthenticated users
router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth) {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      return next({ name: 'AdminLogin', query: { redirect: to.fullPath } });
    }
  }
  next();
});

export default router;
