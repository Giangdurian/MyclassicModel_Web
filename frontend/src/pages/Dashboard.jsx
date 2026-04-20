import { useState, useEffect } from 'react'
import { Row, Col, Spin } from 'antd'
import {
  DollarOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
  AppstoreOutlined,
} from '@ant-design/icons'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend,
} from 'recharts'
import { getDashboard, getRevenueByTime, getRevenueByCustomer, getRevenueByProduct, getOrdersByStatus } from '../api/client'

const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#f97316']

const formatCurrency = (val) => {
  if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`
  if (val >= 1000) return `$${(val / 1000).toFixed(1)}K`
  return `$${val}`
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'rgba(15,23,42,0.95)', border: '1px solid #334155',
      borderRadius: 8, padding: '10px 14px', fontSize: 13
    }}>
      <p style={{ color: '#94a3b8', marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, margin: 0 }}>
          {p.name}: {typeof p.value === 'number' ? formatCurrency(p.value) : p.value}
        </p>
      ))}
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [revenueTime, setRevenueTime] = useState([])
  const [topCustomers, setTopCustomers] = useState([])
  const [productRevenue, setProductRevenue] = useState([])
  const [orderStatus, setOrderStatus] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [dashRes, timeRes, custRes, prodRes, statusRes] = await Promise.all([
          getDashboard(),
          getRevenueByTime({ group_by: 'month' }),
          getRevenueByCustomer({ top_n: 10 }),
          getRevenueByProduct({}),
          getOrdersByStatus(),
        ])
        setStats(dashRes.data)
        setRevenueTime(timeRes.data.map(d => ({ ...d, revenue: Number(d.revenue) })))
        setTopCustomers(custRes.data.map(d => ({ ...d, revenue: Number(d.revenue) })))
        setProductRevenue(prodRes.data.map(d => ({ ...d, revenue: Number(d.revenue) })))
        setOrderStatus(statusRes.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [])

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 100 }}><Spin size="large" /></div>
  }

  const kpis = [
    { key: 'revenue', label: 'Total Revenue', value: formatCurrency(Number(stats?.totalRevenue || 0)), icon: <DollarOutlined />, className: 'revenue' },
    { key: 'orders', label: 'Total Orders', value: stats?.totalOrders?.toLocaleString(), icon: <ShoppingCartOutlined />, className: 'orders' },
    { key: 'customers', label: 'Total Customers', value: stats?.totalCustomers?.toLocaleString(), icon: <TeamOutlined />, className: 'customers' },
    { key: 'products', label: 'Total Products', value: stats?.totalProducts?.toLocaleString(), icon: <AppstoreOutlined />, className: 'products' },
  ]

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Overview of ClassicModels business performance</p>
      </div>

      {/* KPI Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        {kpis.map(kpi => (
          <Col xs={24} sm={12} lg={6} key={kpi.key}>
            <div className={`kpi-card ${kpi.className}`} id={`kpi-${kpi.key}`}>
              <div className="kpi-icon">{kpi.icon}</div>
              <div className="kpi-value">{kpi.value}</div>
              <div className="kpi-label">{kpi.label}</div>
            </div>
          </Col>
        ))}
      </Row>

      {/* Charts Row 1 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} lg={16}>
          <div className="chart-card" id="chart-revenue-time">
            <h3>📈 Revenue Trend (Monthly)</h3>
            <ResponsiveContainer width="100%" height={320}>
              <AreaChart data={revenueTime}>
                <defs>
                  <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="period" stroke="#64748b" fontSize={11} angle={-45} textAnchor="end" height={60} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={formatCurrency} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" fill="url(#gradRevenue)" strokeWidth={2} name="Revenue" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Col>
        <Col xs={24} lg={8}>
          <div className="chart-card" id="chart-order-status">
            <h3>📊 Orders by Status</h3>
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie data={orderStatus} cx="50%" cy="45%" outerRadius={100} innerRadius={55} dataKey="count" nameKey="status" label={({ status, percent }) => `${status} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                  {orderStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Col>
      </Row>

      {/* Charts Row 2 */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <div className="chart-card" id="chart-top-customers">
            <h3>👥 Top 10 Customers by Revenue</h3>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={topCustomers} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis type="number" stroke="#64748b" fontSize={11} tickFormatter={formatCurrency} />
                <YAxis type="category" dataKey="customerName" stroke="#64748b" fontSize={10} width={140} tick={{ fill: '#94a3b8' }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenue" name="Revenue" radius={[0, 4, 4, 0]}>
                  {topCustomers.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Col>
        <Col xs={24} lg={12}>
          <div className="chart-card" id="chart-product-lines">
            <h3>🏷️ Revenue by Product Line</h3>
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie data={productRevenue} cx="50%" cy="50%" outerRadius={120} dataKey="revenue" nameKey="productLine" label={({ productLine, percent }) => `${productLine} ${(percent * 100).toFixed(0)}%`} fontSize={11}>
                  {productRevenue.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Col>
      </Row>
    </div>
  )
}
