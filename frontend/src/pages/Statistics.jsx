import { useState, useEffect } from 'react'
import { Row, Col, Select, DatePicker, Spin } from 'antd'
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import {
  getRevenueByTime, getRevenueByCustomer, getRevenueByProduct,
  getRevenueByCountry, getOrdersByStatus,
} from '../api/client'

const { RangePicker } = DatePicker
const COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#f97316', '#ec4899', '#14b8a6', '#a855f7']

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
          {p.name}: {typeof p.value === 'number' ? (p.value > 100 ? formatCurrency(p.value) : p.value) : p.value}
        </p>
      ))}
    </div>
  )
}

export default function Statistics() {
  const [groupBy, setGroupBy] = useState('month')
  const [dateRange, setDateRange] = useState(null)
  const [loading, setLoading] = useState(true)
  const [revenueTime, setRevenueTime] = useState([])
  const [topCustomers, setTopCustomers] = useState([])
  const [productRevenue, setProductRevenue] = useState([])
  const [countryRevenue, setCountryRevenue] = useState([])
  const [orderStatus, setOrderStatus] = useState([])

  const getDateParams = () => {
    const params = {}
    if (dateRange && dateRange[0] && dateRange[1]) {
      params.date_from = dateRange[0].format('YYYY-MM-DD')
      params.date_to = dateRange[1].format('YYYY-MM-DD')
    }
    return params
  }

  useEffect(() => {
    fetchAll()
  }, [groupBy, dateRange])

  const fetchAll = async () => {
    setLoading(true)
    try {
      const dp = getDateParams()
      const [timeRes, custRes, prodRes, countryRes, statusRes] = await Promise.all([
        getRevenueByTime({ group_by: groupBy, ...dp }),
        getRevenueByCustomer({ top_n: 10, ...dp }),
        getRevenueByProduct(dp),
        getRevenueByCountry(dp),
        getOrdersByStatus(),
      ])
      setRevenueTime(timeRes.data.map(d => ({ ...d, revenue: Number(d.revenue) })))
      setTopCustomers(custRes.data.map(d => ({ ...d, revenue: Number(d.revenue) })))
      setProductRevenue(prodRes.data.map(d => ({ ...d, revenue: Number(d.revenue) })))
      setCountryRevenue(countryRes.data.map(d => ({ ...d, revenue: Number(d.revenue) })))
      setOrderStatus(statusRes.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 100 }}><Spin size="large" /></div>

  return (
    <div>
      <div className="page-header">
        <h1>Statistics</h1>
        <p>Interactive analytics with charts — filter by time period and grouping</p>
      </div>

      <div className="filters-bar">
        <Select
          value={groupBy}
          onChange={setGroupBy}
          style={{ width: 150 }}
          options={[
            { value: 'month', label: 'Group by Month' },
            { value: 'quarter', label: 'Group by Quarter' },
            { value: 'year', label: 'Group by Year' },
          ]}
          id="stats-group-by"
        />
        <RangePicker
          onChange={setDateRange}
          style={{ width: 280 }}
          id="stats-date-range"
        />
      </div>

      {/* Revenue by Time */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col span={24}>
          <div className="chart-card" id="stats-revenue-time">
            <h3>📈 Revenue by Time ({groupBy})</h3>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={revenueTime}>
                <defs>
                  <linearGradient id="grad1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="period" stroke="#64748b" fontSize={11} angle={-45} textAnchor="end" height={60} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={formatCurrency} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" stroke="#6366f1" fill="url(#grad1)" strokeWidth={2} name="Revenue" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Col>
      </Row>

      {/* Revenue by Customer + Product Line */}
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} lg={12}>
          <div className="chart-card" id="stats-revenue-customer">
            <h3>👥 Revenue by Customer (Top 10)</h3>
            <ResponsiveContainer width="100%" height={380}>
              <BarChart data={topCustomers} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis type="number" stroke="#64748b" fontSize={11} tickFormatter={formatCurrency} />
                <YAxis type="category" dataKey="customerName" stroke="#64748b" fontSize={10} width={140} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenue" name="Revenue" radius={[0, 4, 4, 0]}>
                  {topCustomers.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Col>
        <Col xs={24} lg={12}>
          <div className="chart-card" id="stats-revenue-product">
            <h3>🏷️ Revenue by Product Line</h3>
            <ResponsiveContainer width="100%" height={380}>
              <PieChart>
                <Pie data={productRevenue} cx="50%" cy="50%" outerRadius={130} innerRadius={60} dataKey="revenue" nameKey="productLine" label={({ productLine, percent }) => `${productLine} ${(percent * 100).toFixed(0)}%`} fontSize={11}>
                  {productRevenue.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Col>
      </Row>

      {/* Revenue by Country + Order Status */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={14}>
          <div className="chart-card" id="stats-revenue-country">
            <h3>🌍 Revenue by Country</h3>
            <ResponsiveContainer width="100%" height={380}>
              <BarChart data={countryRevenue} margin={{ bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="country" stroke="#64748b" fontSize={10} angle={-45} textAnchor="end" />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={formatCurrency} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="revenue" name="Revenue" radius={[4, 4, 0, 0]}>
                  {countryRevenue.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Col>
        <Col xs={24} lg={10}>
          <div className="chart-card" id="stats-orders-status">
            <h3>📊 Orders by Status</h3>
            <ResponsiveContainer width="100%" height={380}>
              <PieChart>
                <Pie data={orderStatus} cx="50%" cy="50%" outerRadius={120} innerRadius={50} dataKey="count" nameKey="status" label={({ status, percent }) => `${status} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={12}>
                  {orderStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Col>
      </Row>
    </div>
  )
}
