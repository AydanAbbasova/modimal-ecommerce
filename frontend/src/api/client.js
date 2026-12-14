import axios from 'axios'

const api = axios.create({
  timeout: 20000,
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
})

export default api
