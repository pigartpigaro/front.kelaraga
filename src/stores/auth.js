import { defineStore } from 'pinia'
import { api } from 'src/boot/axios'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('kr_token') || null,
    user: JSON.parse(localStorage.getItem('kr_user') || 'null'),
    loading: false
  }),

  getters: {
    isAuthenticated: (state) => Boolean(state.token),
    staffBusinesses: (state) => state.user?.staff_businesses || [],
    customerBusinesses: (state) => state.user?.customer_businesses || [],
    customerProfile: (state) => state.user?.customer || null,
    hasStaffAccess: (state) => (state.user?.staff_businesses?.length || 0) > 0 || Boolean(state.user?.is_super_admin)
  },

  actions: {
    setSession(token, user) {
      this.token = token
      this.user = user
      localStorage.setItem('kr_token', token)
      localStorage.setItem('kr_user', JSON.stringify(user))
    },

    clearSession() {
      this.token = null
      this.user = null
      localStorage.removeItem('kr_token')
      localStorage.removeItem('kr_user')
      localStorage.removeItem('kr_business_id')
      localStorage.removeItem('kr_branch_id')
    },

    async login(credentials) {
      this.loading = true
      try {
        const { data } = await api.post('/auth/login', credentials)
        this.setSession(data.data.token, data.data.user)
        return data.data
      } finally {
        this.loading = false
      }
    },

    async register(payload) {
      this.loading = true
      try {
        const { data } = await api.post('/auth/register', payload)
        this.setSession(data.data.token, data.data.user)
        return data.data
      } finally {
        this.loading = false
      }
    },

    async fetchMe() {
      if (!this.token) return null
      const { data } = await api.get('/auth/me')
      this.user = data.data
      localStorage.setItem('kr_user', JSON.stringify(this.user))
      return this.user
    },

    async logout() {
      try {
        if (this.token) {
          await api.post('/auth/logout')
        }
      } catch {
        // ignore network error on logout
      } finally {
        this.clearSession()
      }
    }
  }
})
