import { useState } from 'react';
import { Card, Form, InputNumber, DatePicker, Input, Button, App } from 'antd';
import { invoke } from '@tauri-apps/api/core';
import dayjs from 'dayjs';
import CategoryPicker from './CategoryPicker';
import type { Expense } from '../types';

export default function AddExpense() {
  const { message } = App.useApp();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState({ major_cat: '', sub_cat: '' });

  const handleSubmit = async (values: {
    amount: number;
    expense_date: dayjs.Dayjs;
    note?: string;
  }) => {
    if (!category.major_cat || !category.sub_cat) {
      message.warning('🧸 请选择分类哦～');
      return;
    }

    setLoading(true);
    try {
      const result = await invoke<Expense>('add_expense', {
        amount: values.amount,
        majorCat: category.major_cat,
        subCat: category.sub_cat,
        expenseDate: values.expense_date.format('YYYY-MM-DD'),
        note: values.note || '',
      });

      message.success(
        `✅ 记账成功！${result.major_cat} · ${result.sub_cat}  ¥${result.amount.toFixed(2)}`
      );

      form.resetFields();
      form.setFieldsValue({ expense_date: dayjs() });
      setCategory({ major_cat: '', sub_cat: '' });
    } catch (err) {
      message.error(`😢 记账失败: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 640, margin: '0 auto' }}>
      {/* 🧸 顶部插画区 */}
      <div style={{ textAlign: 'center', marginBottom: 20 }}>
        <div
          style={{
            fontSize: 56,
            lineHeight: 1.2,
            filter: 'drop-shadow(0 4px 8px rgba(139,115,85,0.15))',
          }}
        >
          🐻‍❄️
        </div>
        <div
          style={{
            fontSize: 16,
            color: '#8B7355',
            fontWeight: 500,
            marginTop: 4,
          }}
        >
          今天又省下了一笔小钱钱～
        </div>
      </div>

      {/* 📝 记账卡片 */}
      <Card
        variant="outlined"
        style={{
          borderRadius: 24,
          boxShadow: '0 4px 24px rgba(139,115,85,0.08), 0 0 0 1px rgba(232,213,183,0.4)',
          border: 'none',
          background: '#FFFDF7',
        }}
        styles={{ body: { padding: '32px 28px 20px' } }}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{ expense_date: dayjs() }}
          size="large"
        >
          {/* 💰 金额 */}
          <Form.Item
            label={<span style={{ fontSize: 15, fontWeight: 600, color: '#4A3728' }}>💰 花了多少？</span>}
            name="amount"
            rules={[
              { required: true, message: '请输入金额哦～' },
              { type: 'number', min: 0.01, message: '金额要大于 0 才行～' },
            ]}
          >
            <InputNumber
              prefix={<span style={{ color: '#6B9E6D', fontWeight: 600, fontSize: 22 }}>¥</span>}
              placeholder="0.00"
              style={{
                width: '100%',
                borderRadius: 16,
                fontSize: 28,
                fontWeight: 700,
                height: 60,
                color: '#4A3728',
              }}
              precision={2}
              size="large"
              autoFocus
              variant="filled"
            />
          </Form.Item>

          {/* 🏷️ 分类 */}
          <Form.Item
            label={<span style={{ fontSize: 15, fontWeight: 600, color: '#4A3728' }}>🏷️ 这是什么消费？</span>}
            required
          >
            <CategoryPicker value={category} onChange={setCategory} />
          </Form.Item>

          {/* 📅 日期 */}
          <Form.Item
            label={<span style={{ fontSize: 15, fontWeight: 600, color: '#4A3728' }}>📅 哪天花的？</span>}
            name="expense_date"
            rules={[{ required: true, message: '请选择日期～' }]}
          >
            <DatePicker
              style={{ width: '100%', borderRadius: 16, height: 52 }}
              format="YYYY-MM-DD"
              variant="filled"
            />
          </Form.Item>

          {/* 📝 备注 */}
          <Form.Item
            label={<span style={{ fontSize: 15, fontWeight: 600, color: '#4A3728' }}>📝 写点什么？</span>}
            name="note"
          >
            <Input.TextArea
              placeholder="比如：和室友AA火锅 🍲"
              rows={2}
              maxLength={200}
              showCount
              style={{ borderRadius: 16 }}
            />
          </Form.Item>

          {/* ✨ 保存按钮 */}
          <Form.Item style={{ marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              size="large"
              block
              className="btn-healing"
              style={{
                height: 54,
                fontSize: 18,
                fontWeight: 700,
                borderRadius: 18,
                background: loading
                  ? undefined
                  : 'linear-gradient(135deg, #7EB57F 0%, #6B9E6D 50%, #5B8C5A 100%)',
                border: 'none',
                boxShadow: '0 6px 20px rgba(107, 158, 109, 0.3)',
                letterSpacing: 2,
              }}
            >
              ✨ 记 下 这 笔 ✨
            </Button>
          </Form.Item>
        </Form>
      </Card>

      {/* 🍃 底部小字 */}
      <div style={{ textAlign: 'center', marginTop: 16, color: '#B8A088', fontSize: 13 }}>
        🍃 每笔小钱都值得被温柔记录
      </div>
    </div>
  );
}
