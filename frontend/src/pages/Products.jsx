import { useState, useEffect } from 'react'
import { Table, Input, Select, Tag } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { getProducts, getProductLines } from '../api/client'

export default function Products() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [search, setSearch] = useState('')
  const [productLine, setProductLine] = useState(null)
  const [productLines, setProductLines] = useState([])
  const [sortField, setSortField] = useState('productName')
  const [sortOrder, setSortOrder] = useState('asc')

  useEffect(() => {
    getProductLines().then(res => setProductLines(res.data))
  }, [])

  useEffect(() => {
    fetchProducts()
  }, [page, pageSize, search, productLine, sortField, sortOrder])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const res = await getProducts({
        page, page_size: pageSize, search: search || undefined,
        product_line: productLine || undefined,
        sort_by: sortField, sort_order: sortOrder,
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

  const lineColors = {
    'Classic Cars': 'blue', 'Vintage Cars': 'purple', 'Motorcycles': 'red',
    'Trucks and Buses': 'orange', 'Planes': 'cyan', 'Ships': 'green', 'Trains': 'gold',
  }

  const columns = [
    { title: 'Code', dataIndex: 'productCode', key: 'productCode', width: 100 },
    { title: 'Product Name', dataIndex: 'productName', key: 'productName', sorter: true,
      render: (text) => <span style={{ color: '#6366f1', fontWeight: 500 }}>{text}</span>
    },
    { title: 'Product Line', dataIndex: 'productLine', key: 'productLine', width: 140,
      render: (v) => <Tag color={lineColors[v] || 'default'}>{v}</Tag>
    },
    { title: 'Scale', dataIndex: 'productScale', key: 'productScale', width: 80 },
    { title: 'Vendor', dataIndex: 'productVendor', key: 'productVendor' },
    { title: 'In Stock', dataIndex: 'quantityInStock', key: 'quantityInStock', width: 90, sorter: true,
      align: 'right',
      render: (v) => (
        <span style={{ color: v < 1000 ? '#ef4444' : v < 3000 ? '#f59e0b' : '#10b981' }}>
          {v.toLocaleString()}
        </span>
      ),
    },
    { title: 'Buy Price', dataIndex: 'buyPrice', key: 'buyPrice', width: 100, sorter: true,
      render: (v) => `$${Number(v).toFixed(2)}`, align: 'right'
    },
    { title: 'MSRP', dataIndex: 'MSRP', key: 'MSRP', width: 90, sorter: true,
      render: (v) => `$${Number(v).toFixed(2)}`, align: 'right'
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
        <h1>Products</h1>
        <p>Browse product catalog</p>
      </div>

      <div className="filters-bar">
        <Input
          prefix={<SearchOutlined style={{ color: '#64748b' }} />}
          placeholder="Search by name, code, vendor..."
          allowClear
          onChange={(e) => handleSearch(e.target.value)}
          style={{ width: 300 }}
          id="product-search"
        />
        <Select
          placeholder="Product Line"
          allowClear
          onChange={(val) => { setProductLine(val); setPage(1) }}
          style={{ width: 200 }}
          options={productLines.map(p => ({ value: p, label: p }))}
          id="product-line-filter"
        />
        <span style={{ color: '#64748b', fontSize: 13, marginLeft: 'auto' }}>
          {total} products found
        </span>
      </div>

      <Table
        columns={columns}
        dataSource={data}
        rowKey="productCode"
        loading={loading}
        pagination={{
          current: page, pageSize, total,
          showSizeChanger: true,
          showTotal: (t) => `Total ${t} records`,
        }}
        onChange={handleTableChange}
        size="middle"
        id="products-table"
      />
    </div>
  )
}
