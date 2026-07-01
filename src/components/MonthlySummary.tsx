import { useState, useEffect, useCallback } from 'react';
import { Card, DatePicker, Statistic, Row, Col, Table, App } from 'antd';
import { invoke } from '@tauri-apps/api/core';
import dayjs from 'dayjs';
import ReactECharts from 'echarts-for-react';
import { formatRMB } from '../utils/format';
import type { MonthlySummary as MonthlySummaryType } from '../types';

// 🌈 治愈系配色（森林调色板）
const PIE_COLORS = [
  '#7EB57F', '#A8D5A2', '#E8A850', '#E07B6C', '#7EB5C4',
  '#C4A882', '#8FA870', '#D4A96A', '#B8A088', '#9EC4A0',
  '#D4B896', '#A0C8C0',
];

export default function MonthlySummary() {
  const { message } = App.useApp();
  const [month, setMonth] = useState(dayjs());
  const [data, setData] = useState<MonthlySummaryType[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    try {
      const result = await invoke<MonthlySummaryType[]>('get_monthly_summary', {
        year: month.year(),
        month: month.month() + 1,
      });
      setData(result);
    } catch (err) {
      message.error(`😢 加载汇总失败: ${err}`);
    } finally {
      setLoading(false);
    }
  }, [month, message]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const totalAmount = data.reduce((sum, item) => sum + item.total_amount, 0);
  const totalCount = data.reduce((sum, item) => sum + item.count, 0);

  const pieOption = {
    title: {
      text: `${month.format('YYYY年M月')} 支出分布`,
      left: 'center',
      textStyle: { fontSize: 16, color: '#4A3728', fontWeight: 600 },
    },
    tooltip: {
      trigger: 'item' as const,
      formatter: (params: { name: string; value: number; percent: number }) =>
        `🍩 ${params.name}<br/>💰 ${formatRMB(params.value)} (${params.percent.toFixed(1)}%)`,
      backgroundColor: '#FFFDF7',
      borderColor: '#E8D5B7',
      textStyle: { color: '#4A3728' },
    },
    color: PIE_COLORS,
    legend: {
      orient: 'vertical' as const,
      left: 'left',
      top: 'middle',
      textStyle: { color: '#8B7355' },
    },
    series: [
      {
        type: 'pie',
        radius: ['42%', '72%'],
        center: ['55%', '55%'],
        avoidLabelOverlap: false,
        padAngle: 2,
        itemStyle: {
          borderRadius: 8,
          borderColor: '#FFFDF7',
          borderWidth: 3,
        },
        label: {
          show: true,
          formatter: '{b}\n{d}%',
          color: '#8B7355',
          fontSize: 12,
        },
        emphasis: {
          label: { show: true, fontSize: 18, fontWeight: 'bold' },
          scaleSize: 12,
        },
        data: data.map((item) => ({
          name: item.major_cat,
          value: item.total_amount,
        })),
      },
    ],
  };

  const columns = [
    {
      title: '🏷️ 分类',
      dataIndex: 'major_cat',
      key: 'major_cat',
      width: 120,
    },
    {
      title: '📊 笔数',
      dataIndex: 'count',
      key: 'count',
      width: 80,
      align: 'center' as const,
    },
    {
      title: '💰 金额',
      dataIndex: 'total_amount',
      key: 'total_amount',
      width: 140,
      render: (v: number) => (
        <span style={{ fontWeight: 700, color: '#E07B6C' }}>
          {formatRMB(v)}
        </span>
      ),
    },
    {
      title: '📈 占比',
      dataIndex: 'percentage',
      key: 'percentage',
      render: (v: number) => {
        const pct = v.toFixed(1);
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                flex: 1,
                height: 10,
                background: '#F5F0E8',
                borderRadius: 5,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${pct}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #A8D5A2, #6B9E6D)',
                  borderRadius: 5,
                  transition: 'width 0.4s ease',
                }}
              />
            </div>
            <span style={{ minWidth: 48, textAlign: 'right', fontWeight: 600, color: '#4A3728' }}>
              {pct}%
            </span>
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <Card
        title={<span style={{ fontSize: 18, fontWeight: 700, color: '#4A3728' }}>📊 月度汇总</span>}
        variant="outlined"
        style={{
          borderRadius: 24,
          boxShadow: '0 4px 24px rgba(139,115,85,0.08), 0 0 0 1px rgba(232,213,183,0.4)',
          border: 'none',
          background: '#FFFDF7',
        }}
        extra={
          <DatePicker
            picker="month"
            value={month}
            onChange={(d) => setMonth(d || dayjs())}
            format="YYYY年M月"
            allowClear={false}
            style={{ borderRadius: 12 }}
            variant="filled"
          />
        }
        loading={loading}
      >
        <Row gutter={16} style={{ marginBottom: 28 }}>
          <Col span={8}>
            <div
              style={{
                background: 'linear-gradient(135deg, #FFF5F0 0%, #FFF0E8 100%)',
                borderRadius: 20,
                padding: '20px 24px',
                border: '1px solid #F0D8C0',
              }}
            >
              <Statistic
                title={<span style={{ color: '#8B7355', fontSize: 13 }}>💰 总支出</span>}
                value={totalAmount}
                precision={2}
                prefix="¥"
                styles={{ content: { color: '#E07B6C', fontWeight: 700 } }}
              />
            </div>
          </Col>
          <Col span={8}>
            <div
              style={{
                background: 'linear-gradient(135deg, #F0F8F0 0%, #E8F5E8 100%)',
                borderRadius: 20,
                padding: '20px 24px',
                border: '1px solid #C8E0C4',
              }}
            >
              <Statistic
                title={<span style={{ color: '#8B7355', fontSize: 13 }}>📊 笔数</span>}
                value={totalCount}
                suffix="笔"
              />
            </div>
          </Col>
          <Col span={8}>
            <div
              style={{
                background: 'linear-gradient(135deg, #F5F8F0 0%, #F0F5E8 100%)',
                borderRadius: 20,
                padding: '20px 24px',
                border: '1px solid #D0DCC0',
              }}
            >
              <Statistic
                title={<span style={{ color: '#8B7355', fontSize: 13 }}>📅 日均</span>}
                value={month.daysInMonth() > 0 ? totalAmount / month.daysInMonth() : 0}
                precision={2}
                prefix="¥"
              />
            </div>
          </Col>
        </Row>

        {data.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#B8A088', padding: 60 }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🍃</div>
            <div style={{ fontSize: 16 }}>这个月还没有记录哦～</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>去「记一笔」开始吧</div>
          </div>
        ) : (
          <>
            <ReactECharts option={pieOption} style={{ height: 380 }} />
            <Table
              columns={columns}
              dataSource={data}
              rowKey="major_cat"
              pagination={false}
              size="middle"
              style={{ marginTop: 24 }}
            />
          </>
        )}
      </Card>
    </div>
  );
}
