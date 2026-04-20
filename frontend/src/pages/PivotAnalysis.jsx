import { useState, useEffect } from 'react'
import { Spin, DatePicker, Row, Col, Typography } from 'antd'
import { InfoCircleOutlined } from '@ant-design/icons'
import PivotTableUI from 'react-pivottable/PivotTableUI'
import 'react-pivottable/pivottable.css'
import TableRenderers from 'react-pivottable/TableRenderers'
import { getPivotData } from '../api/client'

const { RangePicker } = DatePicker
const { Text } = Typography

export default function PivotAnalysis() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState(null)

  // react-pivottable requires keeping full state in one object
  const [pivotState, setPivotState] = useState({
    rows: ['productLine'],
    cols: ['orderYear'],
    aggregatorName: 'Sum',
    vals: ['totalPrice'],
    rendererName: 'Table',
  })

  useEffect(() => {
    fetchData()
  }, [dateRange])

  const fetchData = async () => {
    setLoading(true)
    try {
      const params = {}
      if (dateRange && dateRange[0] && dateRange[1]) {
        params.date_from = dateRange[0].format('YYYY-MM-DD')
        params.date_to = dateRange[1].format('YYYY-MM-DD')
      }
      const res = await getPivotData(params)
      setData(res.data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <h1>Pivot Analysis</h1>
        <p>Interactive pivot table — drag and drop dimensions to analyze data</p>
      </div>

      {/* Guide */}
      <div className="chart-card" style={{ marginBottom: 16, padding: '16px 20px' }}>
        <Row gutter={16} align="middle">
          <Col>
            <InfoCircleOutlined style={{ fontSize: 20, color: '#6366f1' }} />
          </Col>
          <Col flex="1">
            <Text style={{ color: '#94a3b8', fontSize: 13 }}>
              <strong style={{ color: '#f1f5f9' }}>Hướng dẫn:</strong>{' '}
              Kéo thả các <span style={{ color: '#6366f1' }}>tag tím</span> vào vùng hàng (bên trái bảng) hoặc cột (phía trên bảng) để phân tích.
              Chọn <strong>phép tính</strong> (Sum, Count, Average...) và <strong>trường giá trị</strong> (totalPrice, quantityOrdered...) ở góc trên.
            </Text>
          </Col>
        </Row>
      </div>

      <div className="filters-bar">
        <RangePicker
          onChange={setDateRange}
          style={{ width: 280 }}
          id="pivot-date-range"
        />
        <span style={{ color: '#64748b', fontSize: 13, marginLeft: 'auto' }}>
          {data.length} records loaded
        </span>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 100 }}>
          <Spin size="large" />
        </div>
      ) : (
        <div className="pivot-container" id="pivot-table">
          <PivotTableUI
            data={data}
            onChange={(s) => {
              // Strip data from state to avoid circular reference
              const { data: _, ...rest } = s
              setPivotState(rest)
            }}
            renderers={TableRenderers}
            {...pivotState}
          />
        </div>
      )}
    </div>
  )
}
