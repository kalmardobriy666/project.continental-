import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(),
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0, behavior: 'smooth' }
  },
  routes: [
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/HomeView.vue'),
    },
    {
      path: '/events',
      name: 'events',
      component: () => import('@/views/EventsView.vue'),
    },
    {
      path: '/events/:slug',
      name: 'event-detail',
      component: () => import('@/views/EventDetailView.vue'),
      props: true,
    },
    {
      path: '/events/:slug/register',
      name: 'register',
      component: () => import('@/views/RegisterView.vue'),
      props: true,
    },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/LoginView.vue'),
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: () => import('@/views/ForgotPasswordView.vue'),
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('@/views/AboutView.vue'),
    },
    {
      path: '/contacts',
      name: 'contacts',
      component: () => import('@/views/ContactsView.vue'),
    },

    {
      path: '/cabinet',
      name: 'cabinet',
      component: () => import('@/views/CaptainView.vue'),
      meta: { requiresAuth: true, role: 'captain' },
    },
    {
      path: '/cabinet/settings',
      name: 'cabinet-settings',
      component: () => import('@/views/CaptainSettingsView.vue'),
      meta: { requiresAuth: true, role: 'captain' },
    },

    {
      path: '/admin',
      name: 'admin',
      component: () => import('@/views/admin/AdminDashboardView.vue'),
      meta: { requiresAuth: true, role: 'admin' },
    },
    {
      path: '/admin/teams',
      name: 'admin-teams',
      component: () => import('@/views/admin/AdminTeamsView.vue'),
      meta: { requiresAuth: true, role: 'admin' },
    },
    {
      path: '/admin/codes',
      name: 'admin-codes',
      component: () => import('@/views/admin/AdminCodesView.vue'),
      meta: { requiresAuth: true, role: 'admin' },
    },
    {
      path: '/admin/events/create',
      name: 'admin-create-event',
      component: () => import('@/views/admin/AdminCreateEventView.vue'),
      meta: { requiresAuth: true, role: 'admin' },
    },
    {
      path: '/admin/events/:id/edit',
      name: 'admin-edit-event',
      component: () => import('@/views/admin/AdminEditEventView.vue'),
      meta: { requiresAuth: true, role: 'admin' },
      props: true,
    },
    {
      path: '/admin/admins',
      name: 'admin-users',
      component: () => import('@/views/admin/AdminUsersView.vue'),
      meta: { requiresAuth: true, role: 'admin' },
    },
    {
      path: '/admin/settings',
      name: 'admin-settings',
      component: () => import('@/views/admin/AdminSettingsView.vue'),
      meta: { requiresAuth: true, role: 'admin' },
    },

    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
    },
  ],
})

router.beforeEach((to, from, next) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth) {
    if (!auth.isAuthenticated) {
      next({ name: 'login', query: { redirect: to.fullPath } })
      return
    }

    const requiredRole = to.meta.role as string
    if (requiredRole && auth.role !== requiredRole) {
      if (auth.isAdmin) {
        next({ name: 'admin' })
      } else {
        next({ name: 'cabinet' })
      }
      return
    }
  }

  next()
})

export default router
