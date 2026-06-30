import axios from 'axios'

const api = axios.create({
  baseURL: 'http://localhost:8000/api',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  timeout: 10000 // 10 second timeout
})

// Simple cache for GET requests
const cache = new Map()
const CACHE_DURATION = 30000 // 30 seconds cache

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  
  // Cache GET requests
  if (config.method === 'get') {
    const cacheKey = `${config.url}-${JSON.stringify(config.params || {})}`
    const cached = cache.get(cacheKey)
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      config.adapter = () => Promise.resolve({
        data: cached.data,
        status: 200,
        statusText: 'OK',
        headers: {},
        config
      })
    }
  }
  
  return config
})

// Cache successful GET responses
api.interceptors.response.use(
  (response) => {
    if (response.config.method === 'get') {
      const cacheKey = `${response.config.url}-${JSON.stringify(response.config.params || {})}`
      cache.set(cacheKey, {
        data: response.data,
        timestamp: Date.now()
      })
    }
    return response
  },
  (error) => {
    return Promise.reject(error)
  }
)

export default api
