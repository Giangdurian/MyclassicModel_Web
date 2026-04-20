import { useState, useEffect } from 'react'
import { Table, Input, Select, Tag, DatePicker, Modal, Descriptions, Space } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { getOrders, getOrder, getOrderStatuses } from '../api/client'

const { RangePicker } = DatePicker

export default function Orders() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState(null)
  const [dateRange, setDateRange] = useState(null)
  const [statuses, setStatuses] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [modalLoading, setModalLoading] = useState(false)

  useEffect(() => {
    getOrderStatuses().then(res => setStatuses(res.data))
  }, [])

  useEffect(() => {
    fetchOrders()
  }, [page, pageSize, search, status, dateRange])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const params = {
        page, page_size: pageSize,
        search: search || undefined,
        status: status || undefined,
      }
      if (dateRange && dateRange[0] && dateRange[1]) {
        params.date_from = dateRange[0].format('YYYY-MM-DD')
        params.date_to = dateRange[1].format('YYYY-MM-DD')
      }
      const res = await getOrders(params)
      setData(res.data.items)
      setTotal(res.data.total)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const showDetail = async (orderNumber) => {
    setModalOpen(true)
    setModalLoading(true)
    try {
      const res = await getOrder(orderNumber)
      setSelectedOrder(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setModalLoading(false)
    }
  }

  const statusColor = {
    Shipped: 'green', Resolved: 'cyan', Cancelled: 'red',
    'On Hold': 'orange', Disputed: 'volcano', 'In Process': 'blue',
  }

  const columns = [
    { title: 'Order #', dataIndex: 'orderNumber', key: 'orderNumber', width: 100 },
    { title: 'Date', dataIndex: 'orderDate', key: 'orderDate', width: 110 },
    { title: 'Customer', dataIndex: 'customerName', key: 'customerName',
      render: (text) => <span style={{ color: '#6366f1', fontWeight: 500 }}>{text}</span>
    },
    { title: 'Status', dataIndex: 'status', key: 'status', width: 110,
      render: (s) => <Tag color={statusColor[s] || 'default'}>{s}</Tag>
    },
    { title: 'Shipped', dataIndex: 'shippedDate', key: 'shippedDate', width: 110,
      render: (v) => v || '-'
    },
    { title: 'Total', dataIndex: 'orderTotal', key: 'orderTotal', width: 120,
      render: (v) => v ? `$${Number(v).toLocaleString()}` : '-', align: 'right'
    },
  ]

  const detailColumns = [
    { title: 'Product', dataIndex: 'productName', key: 'productName' },
    { title: 'Code', dataIndex: 'productCode', key: 'productCode', width: 100 },
    { title: 'Qty', dataIndex: 'quantityOrdered', key: 'quantityOrdered', width: 60, align: 'center' },
    { title: 'Price', dataIndex: 'priceEach', key: 'priceEach', width: 90,
      render: (v) => `$${Number(v).toFixed(2)}`, align: 'right'
    },
    { title: 'Line Total', dataIndex: 'lineTotal', key: 'lineTotal', width: 110,
      render: (v) => `$${Number(v).toLocaleString()}`, align: 'right'
    },
  ]

  let searchTimeout
  const handleSearch = (value) => {
    clearTimeout(searchTimeout)
    searchTimeout = setTimeout(() => {
      setSearch(value)
      setPage(1)
    }, 400)
  }

  return (
    <div>
      <div className="page-header">
        <h1>Orders</h1>
        <p>Search and filter sales orders</p>
      </div>

      <div className="filters-bar">
        <Input
          prefix={<SearchOutlined style={{ color: '#64748b' }} />}
          placeholder="Search by customer name..."
          allowClear
          onChange={(e) => handleSearch(e.target.value)}
          style={{ width: 280 }}
          id="order-search"
        />
        <Select
          placeholder="Status"
          allowClear
          onChange={(val) => { setStatus(val); setPage(1) }}
          style={{ width: 150 }}
          options={statuses.map(s => ({ value: s, label: s }))}
          id="order-status-filter"
        />
        <RangePicker
          onChange={(dates) => { setDateRange(dates); setPage(1) }}
          style={{ width: 260 }}
          id="order-date-filter"
        />
        <span style={{ color: '#64748b', fontSize: 13, marginLeft: 'auto' }}>
          {total} orders found
        </span>
      </div>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="orderNumber"
        loading={loading}
        pagination={{
          current: page, pageSize, total,
          showSizeChanger: true,
          showTotal: (t) => `Total ${t} records`,
        }}
        onChange={(p) => { setPage(p.current); setPageSize(p.pageSize) }}
        onRow={(record) => ({
          onClick: () => showDetail(record.orderNumber),
        })}
        size="middle"
        id="orders-table"
      />

      <Modal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        title={`Order #${selectedOrder?.orderNumber || ''}`}
        footer={null}
        width={700}
        loading={modalLoading}
      >
        {selectedOrder && (
          <>
            <Descriptions column={2} size="small" style={{ marginBottom: 16 }}
              labelStyle={{ color: '#94a3b8' }} contentStyle={{ color: '#f1f5f9' }}
            >
              <Descriptions.Item label="Customer">{selectedOrder.customerName}</Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={statusColor[selectedOrder.status]}>{selectedOrder.status}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Order Date">{selectedOrder.orderDate}</Descriptions.Item>
              <Descriptions.Item label="Shipped">{selectedOrder.shippedDate || 'Not shipped'}</Descriptions.Item>
              <Descriptions.Item label="Total" span={2}>
                <span style={{ fontWeight: 700, color: '#10b981', fontSize: 16 }}>
                  ${Number(selectedOrder.orderTotal).toLocaleString()}
                </span>
              </Descriptions.Item>
              {selectedOrder.comments && (
                <Descriptions.Item label="Comments" span={2}>{selectedOrder.comments}</Descriptions.Item>
              )}
            </Descriptions>
            <Table
              columns={detailColumns}
              dataSource={selectedOrder.details}
              rowKey="productCode"
              size="small"
              pagination={false}
            />
          </>
        )}
      </Modal>
    </div>
  )
}
