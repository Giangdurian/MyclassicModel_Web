import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Descriptions, Table, Spin, Button, Tag, Row, Col } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { getCustomer } from '../api/client'

export default function CustomerDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getCustomer(id)
        setData(res.data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [id])

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 100 }}><Spin size="large" /></div>
  if (!data) return <div>Customer not found</div>

  const statusColor = {
    Shipped: 'green', Resolved: 'cyan', Cancelled: 'red',
    'On Hold': 'orange', Disputed: 'volcano', 'In Process': 'blue',
  }

  // Build mini revenue chart from orders
  const revenueData = (data.orders || [])
    .filter(o => o.total)
    .map(o => ({
      date: o.orderDate,
      revenue: Number(o.total),
    }))
    .sort((a, b) => a.date.localeCompare(b.date))

  const orderColumns = [
    { title: 'Order #', dataIndex: 'orderNumber', key: 'orderNumber' },
    { title: 'Date', dataIndex: 'orderDate', key: 'orderDate' },
    { title: 'Status', dataIndex: 'status', key: 'status',
      render: (s) => <Tag color={statusColor[s] || 'default'}>{s}</Tag>
    },
    { title: 'Total', dataIndex: 'total', key: 'total',
      render: (v) => v ? `$${Number(v).toLocaleString()}` : '-', align: 'right'
    },
  ]

  const paymentColumns = [
    { title: 'Check #', dataIndex: 'checkNumber', key: 'checkNumber' },
    { title: 'Date', dataIndex: 'paymentDate', key: 'paymentDate' },
    { title: 'Amount', dataIndex: 'amount', key: 'amount',
      render: (v) => `$${Number(v).toLocaleString()}`, align: 'right'
    },
  ]

  return (
    <div>
      <Button
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/customers')}
        style={{ marginBottom: 16 }}
        type="text"
      >
        Back to Customers
      </Button>

      <div className="page-header">
        <h1>{data.customerName}</h1>
        <p>Customer #{data.customerNumber}</p>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <div className="chart-card">
            <h3>📋 Customer Information</h3>
            <Descriptions column={1} size="small" labelStyle={{ color: '#94a3b8' }} contentStyle={{ color: '#f1f5f9' }}>
              <Descriptions.Item label="Contact">{data.contactFirstName} {data.contactLastName}</Descriptions.Item>
              <Descriptions.Item label="Phone">{data.phone}</Descriptions.Item>
              <Descriptions.Item label="Address">{data.addressLine1}{data.addressLine2 ? `, ${data.addressLine2}` : ''}</Descriptions.Item>
              <Descriptions.Item label="City">{data.city}</Descriptions.Item>
              <Descriptions.Item label="Country">{data.country}</Descriptions.Item>
              <Descriptions.Item label="State">{data.state || '-'}</Descriptions.Item>
              <Descriptions.Item label="Postal Code">{data.postalCode || '-'}</Descriptions.Item>
              <Descriptions.Item label="Credit Limit">{data.creditLimit ? `$${Number(data.creditLimit).toLocaleString()}` : '-'}</Descriptions.Item>
              <Descriptions.Item label="Sales Rep">{data.salesRepName || '-'}</Descriptions.Item>
            </Descriptions>
          </div>
        </Col>
        <Col xs={24} lg={12}>
          <div className="chart-card">
            <h3>📈 Revenue Trend</h3>
            {revenueData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
                  <Tooltip
                    contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }}
                    labelStyle={{ color: '#94a3b8' }}
                    formatter={(v) => [`$${Number(v).toLocaleString()}`, 'Revenue']}
                  />
                  <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p style={{ color: '#64748b', textAlign: 'center', padding: 40 }}>No order data</p>
            )}
          </div>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={14}>
          <div className="chart-card">
            <h3>🛒 Orders ({data.orders?.length || 0})</h3>
            <Table
              columns={orderColumns}
              dataSource={data.orders}
              rowKey="orderNumber"
              size="small"
              pagination={{ pageSize: 5 }}
            />
          </div>
        </Col>
        <Col xs={24} lg={10}>
          <div className="chart-card">
            <h3>💳 Payments ({data.payments?.length || 0})</h3>
            <Table
              columns={paymentColumns}
              dataSource={data.payments}
              rowKey="checkNumber"
              size="small"
              pagination={{ pageSize: 5 }}
            />
          </div>
        </Col>
      </Row>
    </div>
  )
}
