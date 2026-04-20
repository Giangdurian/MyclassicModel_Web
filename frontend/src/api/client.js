import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Customers
export const getCustomers = (params) => api.get('/customers/', { params })
export const getCustomer = (id) => api.get(`/customers/${id}`)
export const getCountries = () => api.get('/customers/countries')

// Orders
export const getOrders = (params) => api.get('/orders/', { params })
export const getOrder = (id) => api.get(`/orders/${id}`)
export const getOrderStatuses = () => api.get('/orders/statuses')

// Products
export const getProducts = (params) => api.get('/products/', { params })
export const getProductLines = () => api.get('/products/lines')

// Statistics
export const getDashboard = () => api.get('/statistics/dashboard')
export const getRevenueByTime = (params) => api.get('/statistics/revenue-by-time', { params })
export const getRevenueByCustomer = (params) => api.get('/statistics/revenue-by-customer', { params })
export const getRevenueByProduct = (params) => api.get('/statistics/revenue-by-product', { params })
export const getRevenueByCountry = (params) => api.get('/statistics/revenue-by-country', { params })
export const getOrdersByStatus = () => api.get('/statistics/orders-by-status')
export const getPivotData = (params) => api.get('/statistics/pivot-data', { params })

// Chatbot
export const askChatbot = (question) => api.post('/chatbot/ask', { question })

export default api
