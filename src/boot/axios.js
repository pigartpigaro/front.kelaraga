import { defineBoot } from '#q-app'
import { QSelect } from 'quasar'
import axios from 'axios'
import { notify, notifyErrorOnce } from 'src/utils/notify'
import { label } from 'src/utils/labels'

if (QSelect?.props?.behavior) {
  QSelect.props.behavior.default = 'menu'
}

const api = axios.create({
  baseURL: import.meta.env.QCLI_API_URL || (import.meta.env.DEV ? '/api' : 'https://kaliraga.flyenv-test-fzdpet7v.test/api'),
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Accept-Language': 'id',
    'Content-Type': 'application/json'
  }
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kr_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  const businessId = localStorage.getItem('kr_business_id')
  if (businessId) {
    config.headers['X-Business-Id'] = businessId
  }

  const branchId = localStorage.getItem('kr_branch_id')
  if (branchId) {
    config.headers['X-Branch-Id'] = branchId
  }

  return config
})

// Notifikasi error global (Bahasa Indonesia, atas tengah) untuk seluruh permintaan API
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const isLoginCall = String(error.config?.url || '').includes('/auth/login')

    if (status === 401 && !isLoginCall) {
      const hadSession = Boolean(localStorage.getItem('kr_token'))
        ;['kr_token', 'kr_user', 'kr_business_id', 'kr_branch_id'].forEach((k) => localStorage.removeItem(k))
      if (hadSession) {
        notify.warning('Sesi Anda telah berakhir. Silakan login kembali.')
        if (window.location.pathname !== '/login') {
          window.location.assign('/login')
        }
        error.notified = true
        return Promise.reject(error)
      }
    }

    notifyErrorOnce(error)
    return Promise.reject(error)
  }
)

export default defineBoot(({ app }) => {
  app.config.globalProperties.$axios = axios
  app.config.globalProperties.$api = api
  app.config.globalProperties.$notify = notify
  app.config.globalProperties.$label = label
})

export { api }
