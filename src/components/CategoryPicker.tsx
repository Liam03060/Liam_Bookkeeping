import { useState, useEffect } from 'react';
import { Select, Space } from 'antd';
import { invoke } from '@tauri-apps/api/core';
import type { CategoryTreeNode } from '../types';

interface Props {
  value?: { major_cat: string; sub_cat: string };
  onChange?: (value: { major_cat: string; sub_cat: string }) => void;
}

// 🏷️ 分类 emoji 映射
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

export default function CategoryPicker({ value, onChange }: Props) {
  const [categories, setCategories] = useState<CategoryTreeNode[]>([]);
  const [major, setMajor] = useState<string>(value?.major_cat || '');
  const [sub, setSub] = useState<string>(value?.sub_cat || '');

  useEffect(() => {
    invoke<CategoryTreeNode[]>('get_categories')
      .then(setCategories)
      .catch(console.error);
  }, []);

  const subs =
    categories.find((c) => c.major_name === major)?.subs || [];

  const handleMajorChange = (majorName: string) => {
    setMajor(majorName);
    setSub('');
    onChange?.({ major_cat: majorName, sub_cat: '' });
  };

  const handleSubChange = (subName: string) => {
    setSub(subName);
    onChange?.({ major_cat: major, sub_cat: subName });
  };

  return (
    <Space.Compact style={{ width: '100%' }}>
      <Select
        placeholder="先选大类～"
        value={major || undefined}
        onChange={handleMajorChange}
        options={categories.map((c) => ({
          label: `${MAJOR_EMOJI[c.major_name] || '📌'} ${c.major_name}`,
          value: c.major_name,
        }))}
        style={{ width: '50%', borderRadius: 16 }}
        allowClear
        showSearch
        variant="filled"
        size="large"
      />
      <Select
        placeholder="再选小类～"
        value={sub || undefined}
        onChange={handleSubChange}
        options={subs.map((s) => ({
          label: `· ${s.sub_name}`,
          value: s.sub_name,
        }))}
        style={{ width: '50%', borderRadius: 16 }}
        allowClear
        showSearch
        disabled={!major}
        variant="filled"
        size="large"
      />
    </Space.Compact>
  );
}
