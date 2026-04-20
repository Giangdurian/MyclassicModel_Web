import { useState } from 'react'
import { Layout, Menu } from 'antd'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  DashboardOutlined,
  TeamOutlined,
  ShoppingCartOutlined,
  AppstoreOutlined,
  BarChartOutlined,
  TableOutlined,
  ThunderboltOutlined,
} from '@ant-design/icons'
import ChatWidget from '../Chatbot/ChatWidget'

const { Sider, Content, Header } = Layout

const menuItems = [
  { key: '/', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: '/customers', icon: <TeamOutlined />, label: 'Customers' },
  { key: '/orders', icon: <ShoppingCartOutlined />, label: 'Orders' },
  { key: '/products', icon: <AppstoreOutlined />, label: 'Products' },
  { key: '/statistics', icon: <BarChartOutlined />, label: 'Statistics' },
  { key: '/pivot', icon: <TableOutlined />, label: 'Pivot Analysis' },
]

export default function MainLayout({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <Layout className="app-layout" style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={240}
        theme="dark"
        style={{
          overflow: 'auto',
          height: '100vh',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
        }}
      >
        <div className="sidebar-logo">
          <ThunderboltOutlined className="logo-icon" />
          {!collapsed && <h2>ClassicModels</h2>}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ borderRight: 0, marginTop: 8 }}
        />
      </Sider>
      <Layout style={{ marginLeft: collapsed ? 80 : 240, transition: 'margin-left 0.2s' }}>
        <Header style={{ height: 64 }}>
          <span style={{ fontSize: 15, fontWeight: 500, color: '#f1f5f9' }}>
            Analytics Dashboard
          </span>
          <span style={{ fontSize: 12, color: '#94a3b8' }}>
            ClassicModels Database
          </span>
        </Header>
        <Content>
          {children}
        </Content>
      </Layout>
      <ChatWidget />
    </Layout>
  )
}
