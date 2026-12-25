const routes = [
  {
    path: '/login',
    component: () => import('pages/auth/IndexPage.vue'),
    meta: { guestOnly: true }
  },
  {
    path: '/admin',
    component: () => import('layouts/MainLayout.vue'),
    meta: { requiresAuth: true, requiresStaff: true },
    children: [
      { path: '', redirect: '/admin/dashboard' },
      { path: 'dashboard', component: () => import('pages/dashboard/IndexPage.vue'), meta: { permission: 'dashboard.view' } },
      { path: 'check-in', component: () => import('pages/check-in/IndexPage.vue'), meta: { permission: 'checkins.view' } },
      { path: 'bookings', component: () => import('pages/bookings/IndexPage.vue'), meta: { permission: 'bookings.view' } },
      { path: 'transactions', component: () => import('pages/transactions/IndexPage.vue'), meta: { permission: 'transactions.view' } },
      { path: 'customers', component: () => import('pages/customers/IndexPage.vue'), meta: { permission: 'customers.view' } },
      { path: 'services', component: () => import('pages/services/IndexPage.vue'), meta: { permission: 'services.manage' } },
      { path: 'resources', component: () => import('pages/resources/IndexPage.vue'), meta: { permission: 'resources.manage' } },
      { path: 'products', component: () => import('pages/products/IndexPage.vue'), meta: { permission: 'products.manage' } },
      { path: 'memberships', component: () => import('pages/memberships/IndexPage.vue'), meta: { permission: 'memberships.manage' } },
      { path: 'reports', component: () => import('pages/reports/IndexPage.vue'), meta: { permission: 'reports.view' } },
      { path: 'staff', component: () => import('pages/staff/IndexPage.vue'), meta: { permission: 'staff.manage' } },
      { path: 'settings', component: () => import('pages/settings/IndexPage.vue') },
      { path: 'subscription', component: () => import('pages/subscription/IndexPage.vue') },
      { path: 'super-admin/businesses', component: () => import('pages/super-admin/BusinessesPage.vue'), meta: { requiresSuperAdmin: true } }
    ]
  },
  {
    path: '/app',
    component: () => import('layouts/CustomerLayout.vue'),
    meta: { requiresAuth: true, requiresCustomerOnly: true },
    children: [
      { path: '', component: () => import('pages/customer-app/IndexPage.vue') },
      { path: 'scan', component: () => import('pages/customer-app/ScanPage.vue') },
      { path: 'explore', component: () => import('pages/customer-app/ExplorePage.vue') },
      { path: 'history', component: () => import('pages/customer-app/HistoryPage.vue') }
    ]
  },
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/:catchAll(.*)*',
    component: () => import('pages/ErrorNotFound.vue')
  }
]

export default routes
