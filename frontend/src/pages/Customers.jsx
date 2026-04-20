import { useState, useEffect } from 'react'
import { Table, Input, Select, Tag, Space } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { getCustomers, getCountries } from '../api/client'

export default function Customers() {
  const navigate = useNavigate()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [search, setSearch] = useState('')
  const [country, setCountry] = useState(null)
  const [countries, setCountries] = useState([])
  const [sortField, setSortField] = useState('customerNumber')
  const [sortOrder, setSortOrder] = useState('asc')

  useEffect(() => {
    getCountries().then(res => setCountries(res.data))
  }, [])

  useEffect(() => {
    fetchCustomers()
  }, [page, pageSize, search, country, sortField, sortOrder])

  const fetchCustomers = async () => {
    setLoading(true)
    try {
      const res = await getCustomers({
        page, page_size: pageSize, search: search || undefined,
        country: country || undefined, sort_by: sortField, sort_order: sortOrder
      })
      setData(res.data.items)
      setTotal(res.data.total)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleTableChange = (pagination, _filters, sorter) => {
    setPage(pagination.current)
    setPageSize(pagination.pageSize)
    if (sorter.field) {
      setSortField(sorter.field)
      setSortOrder(sorter.order === 'descend' ? 'desc' : 'asc')
    }
  }

  const columns = [
    { title: 'ID', dataIndex: 'customerNumber', key: 'customerNumber', width: 80, sorter: true },
    { title: 'Customer Name', dataIndex: 'customerName', key: 'customerName', sorter: true,
      render: (text) => <span style={{ color: '#6366f1', fontWeight: 500 }}>{text}</span>
    },
    { title: 'Contact', key: 'contact',
      render: (_, r) => `${r.contactFirstName} ${r.contactLastName}`
    },
    { title: 'Phone', dataIndex: 'phone', key: 'phone' },
    { title: 'City', dataIndex: 'city', key: 'city' },
    { title: 'Country', dataIndex: 'country', key: 'country',
      render: (text) => <Tag color="blue">{text}</Tag>
    },
    { title: 'Credit Limit', dataIndex: 'creditLimit', key: 'creditLimit', sorter: true,
      render: (val) => val ? `$${Number(val).toLocaleString()}` : '-',
      align: 'right',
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
        <h1>Customers</h1>
        <p>Search and browse customer database</p>
      </div>

      <div className="filters-bar">
        <Input
          prefix={<SearchOutlined style={{ color: '#64748b' }} />}
          placeholder="Search by name, contact, phone..."
          allowClear
          onChange={(e) => handleSearch(e.target.value)}
          style={{ width: 300 }}
          id="customer-search"
        />
        <Select
          placeholder="Filter by country"
          allowClear
          onChange={(val) => { setCountry(val); setPage(1) }}
          style={{ width: 200 }}
          options={countries.map(c => ({ value: c, label: c }))}
          showSearch
          id="customer-country-filter"
        />
        <span style={{ color: '#64748b', fontSize: 13, marginLeft: 'auto' }}>
          {total} customers found
        </span>
      </div>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="customerNumber"
        loading={loading}
        pagination={{
          current: page,
          pageSize: pageSize,
          total: total,
          showSizeChanger: true,
          showTotal: (t) => `Total ${t} records`,
        }}
        onChange={handleTableChange}
        onRow={(record) => ({
          onClick: () => navigate(`/customers/${record.customerNumber}`),
        })}
        size="middle"
        id="customers-table"
      />
    </div>
  )
}
