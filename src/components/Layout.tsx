import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout as AntLayout, Menu } from 'antd';
import {
  PlusCircleOutlined,
  UnorderedListOutlined,
  PieChartOutlined,
  TagsOutlined,
} from '@ant-design/icons';

const { Sider, Content } = AntLayout;

const menuItems = [
  {
    key: '/add',
    icon: <PlusCircleOutlined />,
    label: '🧸 记一笔',
  },
  {
    key: '/list',
    icon: <UnorderedListOutlined />,
    label: '📋 花销明细',
  },
  {
    key: '/summary',
    icon: <PieChartOutlined />,
    label: '📊 月度汇总',
  },
  {
    type: 'divider',
  },
  {
    key: '/categories',
    icon: <TagsOutlined />,
    label: '🏷️ 分类管理',
  },
];

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  const selectedKey = menuItems
    .filter((item) => 'key' in item)
    .find((item) => location.pathname.startsWith((item as { key: string }).key))
    ?.key as string || '/add';

  return (
    <AntLayout style={{ height: '100vh' }}>
      <Sider
        width={200}
        style={{
          background: 'linear-gradient(180deg, #FFFDF7 0%, #FFF8EE 100%)',
          borderRight: '2px solid #F0E2CE',
        }}
      >
        {/* 🏠 Logo */}
        <div
          style={{
            height: 72,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: '2px solid #F0E2CE',
            background: 'linear-gradient(135deg, #E8F5E8 0%, #F0F8E8 100%)',
          }}
        >
          <h1
            style={{
              fontSize: 20,
              fontWeight: 700,
              color: '#5B8C5A',
              margin: 0,
              letterSpacing: 1,
            }}
          >
            🐻 Liam记账
          </h1>
        </div>

        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems as any}
          onClick={({ key }) => navigate(key)}
          style={{
            background: 'transparent',
            borderInlineEnd: 'none',
            marginTop: 12,
            padding: '0 8px',
            fontSize: 15,
          }}
        />
      </Sider>

      <Content
        style={{
          padding: 28,
          overflow: 'auto',
          background: '#F5F0E8',
        }}
      >
        <Outlet />
      </Content>
    </AntLayout>
  );
}
