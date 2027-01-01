import { api } from 'src/boot/axios'

export const dashboardService = {
  getSummary: (params) => api.get('/dashboard', { params })
}

export const businessService = {
  get: () => api.get('/business'),
  update: (data) => api.put('/business', data),
  uploadLogo: (file) => {
    const fd = new FormData()
    fd.append('logo', file)
    return api.post('/business/logo', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
  },
  deleteLogo: () => api.delete('/business/logo'),
  getBranches: () => api.get('/branches'),
  createBranch: (data) => api.post('/branches', data),
  updateBranch: (id, data) => api.put(`/branches/${id}`, data),
  rotateBranchQr: (id, label) => api.post(`/branches/${id}/qr/rotate`, { label })
}

export const customerService = {
  list: (params) => api.get('/customers', { params }),
  create: (data) => api.post('/customers', data),
  detail: (customerId) => api.get(`/customers/${customerId}`),
  update: (customerId, data) => api.put(`/customers/${customerId}`, data),
  updateStatus: (customerId, data) => api.patch(`/customers/${customerId}/status`, data)
}

export const checkInService = {
  list: (params) => api.get('/check-ins', { params }),
  scanCustomer: (data) => api.post('/check-ins/scan-customer', data),
  checkOut: (id) => api.post(`/check-ins/${id}/check-out`)
}

export const sportService = {
  list: (params) => api.get('/sports', { params }),
  create: (data) => api.post('/sports', data),
  update: (id, data) => api.put(`/sports/${id}`, data),
  remove: (id) => api.delete(`/sports/${id}`)
}

export const serviceApi = {
  list: (params) => api.get('/services', { params }),
  create: (data) => api.post('/services', data),
  update: (id, data) => api.put(`/services/${id}`, data),
  remove: (id) => api.delete(`/services/${id}`)
}

export const resourceService = {
  list: (params) => api.get('/resources', { params }),
  create: (data) => api.post('/resources', data),
  update: (id, data) => api.put(`/resources/${id}`, data),
  remove: (id) => api.delete(`/resources/${id}`)
}

export const packageService = {
  list: (params) => api.get('/packages', { params }),
  create: (data) => api.post('/packages', data),
  update: (id, data) => api.put(`/packages/${id}`, data),
  remove: (id) => api.delete(`/packages/${id}`)
}

export const membershipService = {
  list: (params) => api.get('/memberships', { params }),
  create: (data) => api.post('/memberships', data),
  detail: (id) => api.get(`/memberships/${id}`),
  updateStatus: (id, data) => api.patch(`/memberships/${id}/status`, data),
  remove: (id) => api.delete(`/memberships/${id}`),
  useSession: (id, data) => api.post(`/memberships/${id}/use`, data)
}

export const bookingService = {
  list: (params) => api.get('/bookings', { params }),
  create: (data) => api.post('/bookings', data),
  updateStatus: (id, data) => api.patch(`/bookings/${id}/status`, data),
  checkAvailability: (params) => api.get('/bookings/availability', { params })
}

export const serviceUsageService = {
  list: (params) => api.get('/service-usages', { params }),
  create: (data) => api.post('/service-usages', data)
}

export const transactionService = {
  list: (params) => api.get('/transactions', { params }),
  create: (data) => api.post('/transactions', data),
  detail: (id) => api.get(`/transactions/${id}`),
  addPayment: (id, data) => api.post(`/transactions/${id}/payments`, data),
  refund: (id, data) => api.post(`/transactions/${id}/refund`, data)
}

export const productService = {
  list: (params) => api.get('/products', { params }),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  remove: (id) => api.delete(`/products/${id}`)
}

export const expenseService = {
  list: (params) => api.get('/expenses', { params }),
  create: (data) => api.post('/expenses', data),
  remove: (id) => api.delete(`/expenses/${id}`)
}

export const staffService = {
  list: () => api.get('/staff'),
  create: (data) => api.post('/staff', data),
  update: (id, data) => api.put(`/staff/${id}`, data),
  roles: () => api.get('/roles'),
  createRole: (data) => api.post('/roles', data),
  updateRole: (id, data) => api.put(`/roles/${id}`, data)
}

export const reportService = {
  get: (params) => api.get('/reports', { params })
}

export const customerPortalService = {
  getMyQr: () => api.get('/customer/qr'),
  regenerateQr: () => api.post('/customer/qr/regenerate'),
  scanBranch: (data) => api.post('/customer/check-in/scan-branch', data),
  checkIns: (params) => api.get('/customer/check-ins', { params }),
  businesses: () => api.get('/customer/businesses'),
  businessCatalog: (businessId) => api.get(`/customer/businesses/${businessId}/catalog`),
  createBooking: (data) => api.post('/customer/bookings', data),
  bookings: (params) => api.get('/customer/bookings', { params }),
  memberships: () => api.get('/customer/memberships'),
  serviceUsages: (params) => api.get('/customer/service-usages', { params }),
  transactions: (params) => api.get('/customer/transactions', { params }),
  notifications: () => api.get('/customer/notifications')
}

export const subscriptionBillingService = {
  getPlans: () => api.get('/subscription/plans'),
  preview: (data) => api.post('/subscription/preview', data),
  checkout: (data) => api.post('/subscription/checkout', data),
  getInvoice: (invoiceNumber) => api.get(`/subscription/invoices/${invoiceNumber}`),
  getTransactions: () => api.get('/subscription/transactions')
}
