import { useState, useEffect, useCallback } from 'react';
import { Card, Table, Input, DatePicker, Button, Space, Popconfirm, Tag, App } from 'antd';
import {
  SearchOutlined,
  DeleteOutlined,
  ReloadOutlined,
  FileExcelOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { invoke } from '@tauri-apps/api/core';
import dayjs from 'dayjs';
import { formatRMB, formatDate } from '../utils/format';
import type { Expense, PaginatedExpenses, ExpenseQuery } from '../types';

const { RangePicker } = DatePicker;

// 🏷️ 分类 emoji
const MAJOR_EMOJI: Record<string, string> = {
  '餐饮饮食': '🍜',
  '交通出行': '🚗',
  '购物消费': '🛍️',
  '住房居家': '🏠',
  '服饰美容': '👗',
  '医疗健康': '💊',
  '休闲娱乐': '🎮',
  '教育学习': '📚',
  '通讯联络': '📱',
  '人情往来': '🎁',
  '金融保险': '🏦',
  '其他支出': '📦',
};

export default function ExpenseList() {
  const { message } = App.useApp();
  const [data, setData] = useState<PaginatedExpenses | null>(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs | null, dayjs.Dayjs | null] | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [exporting, setExporting] = useState(false);

  const handleExport = async (format: 'csv' | 'xlsx') => {
    setExporting(true);
    try {
      const allQuery: ExpenseQuery = {
        page: 1,
        page_size: 999999,
        search: search || undefined,
        date_from: dateRange?.[0]?.format('YYYY-MM-DD'),
        date_to: dateRange?.[1]?.format('YYYY-MM-DD'),
      };
      const allData = await invoke<PaginatedExpenses>('get_expenses', { query: allQuery });
      if (allData.expenses.length === 0) {
        message.warning('📭 没有数据可导出哦～');
        return;
      }
      const cmd = format === 'csv' ? 'export_csv' : 'export_xlsx';
      const filePath = await invoke<string>(cmd, { expenses: allData.expenses });
      message.success(`📁 已导出 ${allData.expenses.length} 条记录到: ${filePath}`);
    } catch (err) {
      message.error(`😢 导出失败: ${err}`);
    } finally {
      setExporting(false);
    }
  };

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const query: ExpenseQuery = {
        page,
        page_size: pageSize,
        search: search || undefined,
        date_from: dateRange?.[0]?.format('YYYY-MM-DD'),
        date_to: dateRange?.[1]?.format('YYYY-MM-DD'),
      };
      const result = await invoke<PaginatedExpenses>('get_expenses', { query });
      setData(result);
    } catch (err) {
      message.error(`😢 加载失败: ${err}`);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, search, dateRange]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const handleDelete = async (id: number) => {
    try {
      await invoke('delete_expense', { id });
      message.success('🗑️ 已删除');
      fetchExpenses();
    } catch (err) {
      message.error(`删除失败: ${err}`);
    }
  };

  const columns = [
    {
      title: '💰 金额',
      dataIndex: 'amount',
      key: 'amount',
      width: 120,
      render: (v: number) => (
        <span style={{ fontWeight: 700, color: '#E07B6C', fontSize: 16 }}>
          {formatRMB(v)}
        </span>
      ),
    },
    {
      title: '🏷️ 一级分类',
      dataIndex: 'major_cat',
      key: 'major_cat',
      width: 130,
      render: (v: string) => (
        <Tag style={{ background: '#E8F5E8', border: '1px solid #A8D5A2', color: '#5B8C5A', borderRadius: 8, padding: '2px 10px' }}>
          {MAJOR_EMOJI[v] || ''} {v}
        </Tag>
      ),
    },
    {
      title: '二级分类',
      dataIndex: 'sub_cat',
      key: 'sub_cat',
      width: 120,
    },
    {
      title: '📅 日期',
      dataIndex: 'expense_date',
      key: 'expense_date',
      width: 140,
      render: (v: string) => formatDate(v),
    },
    {
      title: '📝 备注',
      dataIndex: 'note',
      key: 'note',
      ellipsis: true,
      render: (v: string) => v || <span style={{ color: '#ccc' }}>—</span>,
    },
    {
      title: '',
      key: 'action',
      width: 60,
      render: (_: unknown, record: Expense) => (
        <Popconfirm
          title="确定删除这笔记录吗？"
          onConfirm={() => handleDelete(record.id)}
          okText="删除"
          cancelText="取消"
        >
          <Button type="text" danger icon={<DeleteOutlined />} size="small" />
        </Popconfirm>
      ),
    },
  ];

  return (
    <Card
      title={<span style={{ fontSize: 18, fontWeight: 700, color: '#4A3728' }}>📋 花销明细</span>}
      variant="outlined"
      style={{
        borderRadius: 24,
        boxShadow: '0 4px 24px rgba(139,115,85,0.08), 0 0 0 1px rgba(232,213,183,0.4)',
        border: 'none',
        background: '#FFFDF7',
      }}
      extra={
        <Space>
          <Button
            icon={<FileTextOutlined />}
            onClick={() => handleExport('csv')}
            loading={exporting}
            disabled={!data || data.total === 0}
            style={{ borderRadius: 12 }}
          >
            CSV
          </Button>
          <Button
            icon={<FileExcelOutlined />}
            onClick={() => handleExport('xlsx')}
            loading={exporting}
            disabled={!data || data.total === 0}
            style={{ borderRadius: 12 }}
          >
            Excel
          </Button>
          <Button icon={<ReloadOutlined />} onClick={fetchExpenses} style={{ borderRadius: 12 }}>
            刷新
          </Button>
        </Space>
      }
    >
      <Space style={{ marginBottom: 16 }} wrap>
        <Input
          placeholder="🔍 搜索备注/分类..."
          prefix={<SearchOutlined style={{ color: '#B8A088' }} />}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          style={{ width: 220, borderRadius: 12 }}
          allowClear
          variant="filled"
        />
        <RangePicker
          value={dateRange as any}
          onChange={(dates) => {
            setDateRange(dates as [dayjs.Dayjs | null, dayjs.Dayjs | null] | null);
            setPage(1);
          }}
          format="YYYY-MM-DD"
          placeholder={['开始日期', '结束日期']}
          style={{ borderRadius: 12 }}
          variant="filled"
        />
      </Space>

      {data && (
        <div style={{ marginBottom: 12, color: '#8B7355', fontSize: 14 }}>
          🧾 共 <b style={{ color: '#4A3728' }}>{data.total}</b> 条记录
          {data.total > 0 && (
            <span style={{ marginLeft: 16, fontWeight: 700, color: '#E07B6C', fontSize: 16 }}>
              💰 合计: {formatRMB(data.expenses.reduce((sum, e) => sum + e.amount, 0))}
            </span>
          )}
        </div>
      )}

      <Table
        columns={columns}
        dataSource={data?.expenses || []}
        rowKey="id"
        loading={loading}
        pagination={{
          current: page,
          pageSize,
          total: data?.total || 0,
          showSizeChanger: true,
          showTotal: (total) => `共 ${total} 条`,
          onChange: (p, ps) => { setPage(p); setPageSize(ps); },
        }}
        size="middle"
      />
    </Card>
  );
}
