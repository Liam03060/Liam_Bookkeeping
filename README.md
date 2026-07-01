# 🐻 Liam记账

Windows 桌面个人记账应用 — 轻量、离线、隐私优先，治愈系 UI。

![技术栈](https://img.shields.io/badge/tech-Tauri%202%20%7C%20React%2019%20%7C%20Rust%201.96-brightgreen)
![平台](https://img.shields.io/badge/platform-Windows%2010%2F11-blue)
![许可](https://img.shields.io/badge/license-MIT-orange)

## ✨ 功能

- 📝 **记一笔** — 金额 + 2级分类 + 日期 + 备注
- 📋 **花销明细** — 分页列表、搜索、日期筛选、删除
- 📊 **月度汇总** — ECharts 饼图 + 统计卡片 + 分类明细表
- 📁 **导出** — CSV / Excel 导出
- 🏷️ **分类管理** — 自定义大类和小类
- 💾 **自动备份** — 关闭时自动备份数据库

## 🛠️ 环境要求

| 工具 | 最低版本 | 说明 |
|------|---------|------|
| Node.js | ≥18 | [下载](https://nodejs.org/) |
| pnpm | ≥9 | `npm install -g pnpm` |
| Rust | ≥1.77 | [rustup](https://rustup.rs/) |
| Windows | 10 (21H2+) / 11 | 需 WebView2（Win11 自带） |

## 🚀 快速开始

```bash
# 1. 克隆项目
git clone https://github.com/Liam03060/Liam_Bookkeeping.git
cd Liam_Bookkeeping

# 2. 安装前端依赖
pnpm install

# 3. 启动开发模式
pnpm tauri dev

# 4. 构建发布版（可选）
pnpm tauri build
```

> 💡 国内用户：项目已包含 `.cargo/config.toml` 配置了 rsproxy 镜像，Cargo 下载会自动走国内加速。

## 📁 项目结构

```
liam-ledger/
├── src/                          # React 前端
│   ├── components/               # UI 组件
│   │   ├── AddExpense.tsx        # 记一笔表单
│   │   ├── ExpenseList.tsx       # 花销明细
│   │   ├── MonthlySummary.tsx    # 月度汇总
│   │   ├── CategoryPicker.tsx    # 2级分类选择器
│   │   ├── CategoryManager.tsx   # 分类管理
│   │   └── Layout.tsx            # 侧边栏布局
│   ├── types/index.ts            # TypeScript 类型
│   ├── utils/format.ts           # 格式化工具
│   └── styles/global.css         # 全局样式
├── src-tauri/                    # Rust 后端
│   ├── src/
│   │   ├── main.rs               # 入口
│   │   ├── lib.rs                # 应用装配
│   │   ├── commands.rs           # 业务命令（CRUD）
│   │   ├── db.rs                 # 数据库初始化 + 种子
│   │   ├── models.rs             # 数据结构
│   │   └── export.rs             # CSV/Excel 导出
│   └── tauri.conf.json           # Tauri 配置
├── .cargo/config.toml            # Cargo 国内镜像
├── CLAUDE.md                     # 项目文档
├── DECISIONS.md                  # 技术决策日志
└── README.md
```

## 🗄️ 数据存储

所有数据存储在本地 SQLite 数据库：

- 数据库：`D:/liam-ledger/data/liam_ledger.db`
- 备份：`D:/liam-ledger/data/liam_ledger.db.backup`
- 导出：`D:/liam-ledger/exports/`

> 如需修改存储路径，编辑 `src-tauri/src/lib.rs` 中的 `app_data_dir`。

## 🎨 技术栈

| 层面 | 技术 |
|------|------|
| 桌面框架 | Tauri 2.x |
| 前端 | React 19 + TypeScript + Vite |
| UI 库 | Ant Design 6.x |
| 图表 | ECharts 6.x |
| 数据库 | SQLite (rusqlite) |
| 导出 | csv + rust_xlsxwriter |
| 包管理 | pnpm |

## 📄 许可

MIT License

如果喜欢可以给我一个star,谢谢~
If you like this app，pls give me a star~
