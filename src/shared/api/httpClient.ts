import axios from 'axios'

import { clearStoredToken, getStoredToken } from '@/features/auth/hooks/useAuth'

const LOGIN_PATH = '/login'

function redirectToLogin(): void {
  if (window.location.pathname === LOGIN_PATH) {
    return
  }

  clearStoredToken()
  window.location.replace(LOGIN_PATH)
}

export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10_000,
})

httpClient.interceptors.request.use((config) => {
  const token = getStoredToken()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 403 && getStoredToken()) {
      redirectToLogin()
    }

    return Promise.reject(error)
  },
)
