import { DoubleLeftOutlined, DoubleRightOutlined, LogoutOutlined, MenuOutlined } from '@ant-design/icons'
import { App, Avatar, Button, Drawer, Grid, Layout, Menu, Tooltip } from 'antd'
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useLogout } from '../features/auth/api'
import { ROLES } from '../lib/roles'
import { activeRoute, menuFor } from '../routes'
import Brand from './Brand'

const COLLAPSED_KEY = 'simklinik.sider-collapsed'

function UserCard({ user, collapsed }) {
  const avatar = <Avatar size={38} className="user-avatar">{user.fullName[0].toUpperCase()}</Avatar>
  if (collapsed) return <Tooltip title={`${user.fullName} (${ROLES[user.role].label})`} placement="right">{avatar}</Tooltip>
  return (
    <div className="user-card">
      {avatar}
      <div className="user-card-text">
        <span>{ROLES[user.role].label}</span>
        <strong>{user.fullName}</strong>
      </div>
    </div>
  )
}

export default function AppLayout({ user, children }) {
  const isDesktop = Grid.useBreakpoint().lg
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED_KEY) === '1')
  const { message } = App.useApp()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const logout = useLogout()
  const narrow = isDesktop && collapsed
  const active = activeRoute(user, pathname)

  const toggle = () => {
    localStorage.setItem(COLLAPSED_KEY, collapsed ? '0' : '1')
    setCollapsed(!collapsed)
  }

  const navigation = (
    <div className="sider-inner">
      <Brand compact={narrow} />
      <Menu
        mode="inline"
        inlineCollapsed={narrow}
        selectedKeys={[active?.path]}
        defaultOpenKeys={narrow || !active?.parent ? [] : [active.parent]}
        items={menuFor(user)}
        onClick={({ key }) => {
          navigate(key)
          setDrawerOpen(false)
        }}
        className="sider-menu"
      />
      <div className="sider-footer">
        <UserCard user={user} collapsed={narrow} />
        <Button
          type="text"
          className="sider-button"
          icon={<LogoutOutlined />}
          onClick={() => logout.mutate(undefined, { onError: (error) => message.error(error.message) })}
        >
          {!narrow && 'Keluar'}
        </Button>
        {isDesktop && (
          <Button className="sider-button sider-toggle" icon={collapsed ? <DoubleRightOutlined /> : <DoubleLeftOutlined />} onClick={toggle}>
            {!narrow && 'Ringkas'}
          </Button>
        )}
      </div>
    </div>
  )

  return (
    <Layout className="app-shell">
      {isDesktop ? (
        <Layout.Sider width={260} collapsedWidth={96} collapsed={collapsed} trigger={null} className="app-sider glass-dark">
          {navigation}
        </Layout.Sider>
      ) : (
        <Drawer
          rootClassName="app-drawer"
          placement="left"
          size={290}
          closable={false}
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          styles={{ body: { padding: 0 } }}
        >
          {navigation}
        </Drawer>
      )}
      <Layout>
        {!isDesktop && (
          <Layout.Header className="app-header glass">
            <Button type="text" icon={<MenuOutlined />} aria-label="Buka menu" onClick={() => setDrawerOpen(true)} />
            <Brand dark />
            <Avatar size={34} className="user-avatar">{user.fullName[0].toUpperCase()}</Avatar>
          </Layout.Header>
        )}
        <Layout.Content className="app-content">
          <div className="content-panel glass">{children}</div>
        </Layout.Content>
      </Layout>
    </Layout>
  )
}
