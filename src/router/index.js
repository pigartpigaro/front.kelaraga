import { defineRouter } from '#q-app'
import {
  createRouter,
  createMemoryHistory,
  createWebHistory,
  createWebHashHistory
} from 'vue-router'
import routes from './routes'
import { useAuthStore } from 'src/stores/auth'
import { useBusinessStore } from 'src/stores/business'
import { notify } from 'src/utils/notify'

export default defineRouter(function () {
  const createHistory = import.meta.env.SERVER
    ? createMemoryHistory
    : import.meta.env.VUE_ROUTER_MODE === 'history'
      ? createWebHistory
      : createWebHashHistory

  const Router = createRouter({
    scrollBehavior: () => ({ left: 0, top: 0 }),
    routes,
    history: createHistory(import.meta.env.VUE_ROUTER_BASE)
  })

  Router.beforeEach((to) => {
    const auth = useAuthStore()
    const business = useBusinessStore()

    if (to.meta.requiresAuth && !auth.isAuthenticated) {
      return '/login'
    }

    if (to.meta.guestOnly && auth.isAuthenticated) {
      if (auth.hasStaffAccess) {
        business.initFromAuth()
        return '/admin/dashboard'
      }
      return '/app'
    }

    if (to.meta.requiresStaff && !auth.hasStaffAccess) {
      return '/app'
    }

    if (to.meta.requiresCustomerOnly && auth.hasStaffAccess && !auth.user?.is_super_admin) {
      business.initFromAuth()
      return '/admin/dashboard'
    }

    if (to.meta.requiresStaff && auth.hasStaffAccess && !business.selectedBusinessId) {
      business.initFromAuth()
    }

    if (to.meta.requiresSuperAdmin && !auth.user?.is_super_admin) {
      notify.warning('Halaman ini hanya dapat diakses oleh Super Admin.')
      return '/admin/dashboard'
    }

    if (
      to.meta.requiresStaff &&
      auth.hasStaffAccess &&
      !auth.user?.is_super_admin &&
      !business.isCurrentBusinessAccessible &&
      to.path !== '/admin/subscription'
    ) {
      return '/admin/subscription'
    }

    if (to.meta.permission && !business.hasPermission(to.meta.permission)) {
      const fallbackRoutes = [
        { path: '/admin/dashboard', perm: 'dashboard.view' },
        { path: '/admin/check-in', perm: 'checkins.view' },
        { path: '/admin/bookings', perm: 'bookings.view' },
        { path: '/admin/transactions', perm: 'transactions.view' },
        { path: '/admin/customers', perm: 'customers.view' },
        { path: '/admin/services', perm: 'services.manage' },
        { path: '/admin/resources', perm: 'resources.manage' },
        { path: '/admin/products', perm: 'products.manage' },
        { path: '/admin/memberships', perm: 'memberships.manage' },
        { path: '/admin/reports', perm: 'reports.view' },
        { path: '/admin/staff', perm: 'staff.manage' },
        { path: '/admin/settings', perm: null }
      ]
      const target = fallbackRoutes.find((r) => business.hasPermission(r.perm))?.path || '/admin/settings'
      if (to.path !== '/admin/dashboard') {
        notify.warning('Anda tidak memiliki hak akses untuk membuka menu tersebut.')
      }
      if (to.path !== target) {
        return target
      }
    }
  })

  return Router
})
