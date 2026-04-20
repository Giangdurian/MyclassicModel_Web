import { Routes, Route } from 'react-router-dom'
import MainLayout from './components/Layout/MainLayout'
import Dashboard from './pages/Dashboard'
import Customers from './pages/Customers'
import CustomerDetail from './pages/CustomerDetail'
import Orders from './pages/Orders'
import Products from './pages/Products'
import Statistics from './pages/Statistics'
import PivotAnalysis from './pages/PivotAnalysis'

function App() {
  return (
    <MainLayout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/customers/:id" element={<CustomerDetail />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/products" element={<Products />} />
        <Route path="/statistics" element={<Statistics />} />
        <Route path="/pivot" element={<PivotAnalysis />} />
      </Routes>
    </MainLayout>
  )
}

export default App
