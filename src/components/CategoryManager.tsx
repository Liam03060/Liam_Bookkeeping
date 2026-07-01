import { useState, useEffect, useCallback } from 'react';
import {
  Card, Button, Modal, Input, Space, Popconfirm, Tag, App, Empty,
} from 'antd';
import {
  PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined,
} from '@ant-design/icons';
import { invoke } from '@tauri-apps/api/core';
import type { CategoryTreeNode } from '../types';

// 🏷️ 分类 emoji
const MAJOR_EMOJI: Record<string, string> = {
  '餐饮饮食': '🍜', '交通出行': '🚗', '购物消费': '🛍️',
  '住房居家': '🏠', '服饰美容': '👗', '医疗健康': '💊',
  '休闲娱乐': '🎮', '教育学习': '📚', '通讯联络': '📱',
  '人情往来': '🎁', '金融保险': '🏦', '其他支出': '📦',
};

type EditTarget =
  | { type: 'major'; major_code: string; old_name: string }
  | { type: 'sub'; major_code: string; sub_code: string; old_name: string };

export default function CategoryManager() {
  const { message } = App.useApp();
  const [categories, setCategories] = useState<CategoryTreeNode[]>([]);
  const [loading, setLoading] = useState(false);

  // 弹窗状态
  const [addMajorOpen, setAddMajorOpen] = useState(false);
  const [addMajorName, setAddMajorName] = useState('');
  const [addSubOpen, setAddSubOpen] = useState(false);
  const [addSubMajor, setAddSubMajor] = useState('');
  const [addSubName, setAddSubName] = useState('');
  const [editOpen, setEditOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<EditTarget | null>(null);
  const [editName, setEditName] = useState('');

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      setCategories(await invoke<CategoryTreeNode[]>('get_categories'));
    } catch (err) {
      message.error(`加载失败: ${err}`);
    } finally {
      setLoading(false);
    }
  }, [message]);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  // ─── 大类操作 ───
  const handleAddMajor = async () => {
    if (!addMajorName.trim()) return;
    try {
      await invoke('add_major_category', { majorName: addMajorName.trim() });
      message.success(`✅ 已添加「${addMajorName.trim()}」`);
      setAddMajorOpen(false);
      setAddMajorName('');
      fetchCategories();
    } catch (err) { message.error(`😢 ${err}`); }
  };

  const handleDeleteMajor = async (code: string) => {
    try {
      await invoke('delete_major_category', { majorCode: code });
      message.success('🗑️ 已删除');
      fetchCategories();
    } catch (err) { message.error(`😢 ${err}`); }
  };

  // ─── 小类操作 ───
  const openAddSub = (majorCode: string) => {
    setAddSubMajor(majorCode);
    setAddSubName('');
    setAddSubOpen(true);
  };

  const handleAddSub = async () => {
    if (!addSubName.trim()) return;
    try {
      await invoke('add_sub_category', {
        majorCode: addSubMajor,
        subName: addSubName.trim(),
      });
      message.success(`✅ 已添加「${addSubName.trim()}」`);
      setAddSubOpen(false);
      fetchCategories();
    } catch (err) { message.error(`😢 ${err}`); }
  };

  const handleDeleteSub = async (majorCode: string, subCode: string) => {
    try {
      await invoke('delete_sub_category', { majorCode, subCode });
      message.success('🗑️ 已删除');
      fetchCategories();
    } catch (err) { message.error(`😢 ${err}`); }
  };

  const openEdit = (target: EditTarget) => {
    setEditTarget(target);
    setEditName(target.old_name);
    setEditOpen(true);
  };

  const handleEdit = async () => {
    if (!editTarget || !editName.trim()) return;
    try {
      if (editTarget.type === 'major') {
        await invoke('rename_major_category', {
          majorCode: editTarget.major_code,
          newName: editName.trim(),
        });
      } else {
        await invoke('rename_sub_category', {
          majorCode: editTarget.major_code,
          subCode: editTarget.sub_code,
          newName: editName.trim(),
        });
      }
      message.success('✏️ 已重命名');
      setEditOpen(false);
      fetchCategories();
    } catch (err) { message.error(`😢 ${err}`); }
  };

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <Card
        title={<span style={{ fontSize: 18, fontWeight: 700, color: '#4A3728' }}>🏷️ 分类管理</span>}
        variant="outlined"
        style={{
          borderRadius: 24,
          boxShadow: '0 4px 24px rgba(139,115,85,0.08), 0 0 0 1px rgba(232,213,183,0.4)',
          border: 'none',
          background: '#FFFDF7',
        }}
        extra={
          <Space>
            <Button icon={<PlusOutlined />} onClick={() => { setAddMajorName(''); setAddMajorOpen(true); }} style={{ borderRadius: 12 }}>
              新增大类
            </Button>
            <Button icon={<ReloadOutlined />} onClick={fetchCategories} style={{ borderRadius: 12 }}>
              刷新
            </Button>
          </Space>
        }
        loading={loading}
      >
        {categories.length === 0 ? (
          <Empty description="暂无分类数据" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {categories.map((major) => (
              <div
                key={major.major_code}
                style={{
                  background: '#FFFAF2',
                  borderRadius: 16,
                  border: '2px solid #F0E2CE',
                  overflow: 'hidden',
                }}
              >
                {/* 大类标题行 */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    background: 'linear-gradient(90deg, #E8F5E8 0%, #F0F8E8 100%)',
                    borderBottom: '1px solid #F0E2CE',
                  }}
                >
                  <span style={{ fontWeight: 700, fontSize: 15, color: '#4A3728' }}>
                    {MAJOR_EMOJI[major.major_name] || '📌'} {major.major_name}
                    <Tag style={{ marginLeft: 8, background: '#FFF', border: '1px solid #A8D5A2', color: '#5B8C5A', borderRadius: 8 }}>
                      {major.subs.length} 项
                    </Tag>
                  </span>
                  <Space size="small">
                    <Button
                      type="text" size="small" icon={<PlusOutlined />}
                      onClick={() => openAddSub(major.major_code)}
                      style={{ color: '#6B9E6D' }}
                    >
                      加小类
                    </Button>
                    <Button
                      type="text" size="small" icon={<EditOutlined />}
                      onClick={() => openEdit({ type: 'major', major_code: major.major_code, old_name: major.major_name })}
                      style={{ color: '#8B7355' }}
                    />
                    <Popconfirm
                      title={`删除「${major.major_name}」及其所有小类？`}
                      onConfirm={() => handleDeleteMajor(major.major_code)}
                      okText="删除" cancelText="取消"
                    >
                      <Button type="text" size="small" danger icon={<DeleteOutlined />} />
                    </Popconfirm>
                  </Space>
                </div>

                {/* 小类列表 */}
                <div style={{ padding: '8px 16px 12px', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {major.subs.map((sub) => (
                    <div
                      key={sub.sub_code}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        background: '#FFF',
                        borderRadius: 10,
                        padding: '4px 12px',
                        border: '1px solid #E8D5B7',
                        fontSize: 13,
                      }}
                    >
                      <span style={{ color: '#4A3728' }}>{sub.sub_name}</span>
                      <Button
                        type="text" size="small"
                        icon={<EditOutlined style={{ fontSize: 11 }} />}
                        onClick={() =>
                          openEdit({
                            type: 'sub',
                            major_code: major.major_code,
                            sub_code: sub.sub_code,
                            old_name: sub.sub_name,
                          })
                        }
                        style={{ color: '#B8A088', padding: '0 2px', minWidth: 20 }}
                      />
                      <Popconfirm
                        title={`删除「${sub.sub_name}」？`}
                        onConfirm={() => handleDeleteSub(major.major_code, sub.sub_code)}
                        okText="删除" cancelText="取消"
                      >
                        <Button
                          type="text" size="small" danger
                          icon={<DeleteOutlined style={{ fontSize: 11 }} />}
                          style={{ padding: '0 2px', minWidth: 20 }}
                        />
                      </Popconfirm>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* ─── 弹窗：新增大类 ─── */}
      <Modal
        title="🌿 新增大类"
        open={addMajorOpen}
        onOk={handleAddMajor}
        onCancel={() => setAddMajorOpen(false)}
        okText="添加"
        cancelText="取消"
      >
        <Input
          placeholder="大类名称，如：宠物开销"
          value={addMajorName}
          onChange={(e) => setAddMajorName(e.target.value)}
          onPressEnter={handleAddMajor}
          style={{ borderRadius: 12 }}
          size="large"
          autoFocus
        />
      </Modal>

      {/* ─── 弹窗：新增小类 ─── */}
      <Modal
        title="🍃 新增小类"
        open={addSubOpen}
        onOk={handleAddSub}
        onCancel={() => setAddSubOpen(false)}
        okText="添加"
        cancelText="取消"
      >
        <Input
          placeholder="小类名称，如：猫粮"
          value={addSubName}
          onChange={(e) => setAddSubName(e.target.value)}
          onPressEnter={handleAddSub}
          style={{ borderRadius: 12 }}
          size="large"
          autoFocus
        />
      </Modal>

      {/* ─── 弹窗：重命名 ─── */}
      <Modal
        title="✏️ 重命名"
        open={editOpen}
        onOk={handleEdit}
        onCancel={() => setEditOpen(false)}
        okText="保存"
        cancelText="取消"
      >
        <Input
          placeholder="新名称"
          value={editName}
          onChange={(e) => setEditName(e.target.value)}
          onPressEnter={handleEdit}
          style={{ borderRadius: 12 }}
          size="large"
          autoFocus
        />
      </Modal>
    </div>
  );
}
