import api from './axios'

interface User {
  id: number
  name: string
  email: string
  is_active: number
}

interface AuthResponse {
  token: string
  user: User
}

const authService = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post('/login', { email, password })
    if (response.data.token) {
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
    }
    return response.data
  },

  register: async (name: string, email: string, password: string, password_confirmation: string): Promise<AuthResponse> => {
    const response = await api.post('/register', { name, email, password, password_confirmation })
    if (response.data.token) {
      localStorage.setItem('token', response.data.token)
      localStorage.setItem('user', JSON.stringify(response.data.user))
    }
    return response.data
  },

  logout: async (): Promise<void> => {
    try {
      await api.post('/logout')
    } finally {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
  },

  getUser: (): User | null => {
    const user = localStorage.getItem('user')
    return user ? JSON.parse(user) : null
  },

  getToken: (): string | null => {
    return localStorage.getItem('token')
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('token')
  },

  isAdmin: (): boolean => {
    const user = authService.getUser()
    return user && user.is_active === 1
  },

  isCustomer: (): boolean => {
    const user = authService.getUser()
    return user && user.is_active === 0
  }
}

export default authService
