import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ConfigProvider, App as AntApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import App from './App';
import './styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          // 🌿 森林绿主色调
          colorPrimary: '#6B9E6D',
          colorSuccess: '#7EB57F',
          colorWarning: '#E8A850',
          colorError: '#E07B6C',
          colorInfo: '#7EB5C4',
          // 🧸 大圆角
          borderRadius: 12,
          borderRadiusLG: 18,
          borderRadiusSM: 8,
          // 🎨 字体
          fontSize: 14,
          fontFamily: `'Microsoft YaHei', 'PingFang SC', 'Segoe UI', sans-serif`,
          // 🎀 暖色调
          colorBgContainer: '#FFFAF2',
          colorBgLayout: '#F5F0E8',
          colorBorder: '#E8D5B7',
          colorBorderSecondary: '#F0E2CE',
          colorText: '#4A3728',
          colorTextSecondary: '#8B7355',
          colorTextTertiary: '#B8A088',
          colorBgElevated: '#FFFDF7',
          // 🌤️ 阴影
          boxShadow: '0 2px 12px rgba(139, 115, 85, 0.08)',
          boxShadowSecondary: '0 4px 20px rgba(139, 115, 85, 0.06)',
          // 📏 控件高度
          controlHeight: 40,
          controlHeightLG: 52,
          // 📝 输入框
          lineWidth: 1,
          lineWidthBold: 2,
        },
        components: {
          Card: {
            borderRadiusLG: 20,
            paddingLG: 28,
          },
          Button: {
            borderRadius: 12,
            borderRadiusLG: 16,
            controlHeight: 40,
            controlHeightLG: 52,
            fontWeight: 600,
          },
          Input: {
            borderRadius: 12,
            borderRadiusLG: 16,
            controlHeight: 44,
            controlHeightLG: 52,
          },
          InputNumber: {
            borderRadius: 12,
            borderRadiusLG: 16,
            controlHeight: 44,
            controlHeightLG: 52,
          },
          Select: {
            borderRadius: 12,
            borderRadiusLG: 16,
            controlHeight: 44,
          },
          DatePicker: {
            borderRadius: 12,
            borderRadiusLG: 16,
            controlHeight: 44,
          },
          Table: {
            borderRadius: 16,
            headerBg: '#F5F0E8',
            headerColor: '#4A3728',
            rowHoverBg: '#FFF8EE',
          },
          Menu: {
            itemBorderRadius: 10,
            itemHeight: 44,
          },
          Tag: {
            borderRadiusSM: 8,
          },
        },
      }}
    >
      <AntApp>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  </StrictMode>
);
