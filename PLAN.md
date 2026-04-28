# adux-prototype-kit — Phase 1 计划

## 产品定位

面向 PM / 设计师的 Ant Design 高保真原型生成约束包。

**一句话**：安装后，PM/设计师在 Claude Code 中描述需求，AI 基于模板和约束自动产出符合 Ant Design 规范的高保真原型。

**不做什么**：不审查已有项目、不读 PRD 自动拆需求、不做运行时 lint 平台、不绑定 Claude Code plugin 生态。

---

## 交付物

一个扁平目录，5 类文件：

```
adux-prototype-kit/
├── SKILL.md                  # 入口指令（<500行）
├── templates/
│   ├── list-page/index.tsx   # 列表页模板
│   ├── form-page/index.tsx   # 表单页模板
│   └── detail-page/index.tsx # 详情页模板
├── registry.json             # 组件白名单 + Design Token 清单
├── scripts/
│   └── validate.mjs          # L4 验证脚本（AI 生成后自证合规）
├── examples/
│   ├── brief-list.md         # Golden Brief：用户管理列表页
│   ├── brief-form.md         # Golden Brief：新建用户表单
│   └── brief-detail.md       # Golden Brief：用户详情页
├── README.md                 # 安装与使用说明
├── CHANGELOG.md              # 版本记录
└── package.json              # 仅 metadata，无运行时依赖
```

**没有 monorepo、没有 CLI、没有 runtime、不发布 npm public。**

---

## 安装方式

### MVP（Phase 1 当前）

手动复制：

```bash
# 把 kit 内容复制到项目
cp -r adux-prototype-kit/SKILL.md <项目>/.claude/skills/adux-frontend/
cp -r adux-prototype-kit/templates <项目>/packages/generator/
cp adux-prototype-kit/registry.json <项目>/packages/generator/
cp -r adux-prototype-kit/scripts <项目>/packages/generator/
```

### 可分发版（Phase 1 后续）

薄封装，一个 `npx` 命令复制文件：

```bash
npx @adux/prototype-kit init
```

只做文件复制，不安装任何依赖。

---

## 设计师迭代流程

SKILL.md / registry.json / templates/ 是**设计资产源码**，走 Git PR：

1. 设计师改 SKILL.md 的指令规则、registry.json 的组件白名单、templates/ 的模板结构
2. 跑 3 个 golden briefs，让 Claude Code 各生成一次页面
3. 人工验收截图 + 代码质量
4. semver 发版 + 更新 CHANGELOG
5. 使用方按版本升级 kit

**不另起 DSL、不建配置中心、不做模板平台。就用 Markdown + TSX + JSON。**

---

## L4 验证脚本

**定位**：Generation Kit 的自检闸门，不是审查产品。

**谁跑**：AI 在生成/修改 .tsx 后自动运行，设计师不碰。

**检查范围**（只做 kit invariants）：

| 检查项 | 方法 | 说明 |
|--------|------|------|
| import 白名单 | 解析 import 语句 | 只允许 antd / @ant-design/icons / react / react-router-dom / dayjs |
| 组件白名单 | 解析 `import { ... } from 'antd'` | 逐项比对 registry.json 的 components 清单 |
| 图标白名单 | 解析 `import { ... } from '@ant-design/icons'` | 比对 registry.json 的 icons.common 清单 |
| 禁用原生标签 | 正则扫描 | 禁止 `<button>` `<input>` `<select>` `<textarea>` 裸 HTML |
| 禁用手写 SVG | 正则扫描 | 禁止 `<svg>` 标签和 SVG import |
| 禁用 window.confirm/alert | 正则扫描 | 必须用 antd message/Modal/Popconfirm |
| 硬编码颜色 | 正则扫描 | 禁止 `#xxx` / `rgb()` / `hsl()`（token 除外） |
| 硬编码间距 | 解析 style 属性 | 禁止裸 px 值（布局级例外如 minHeight: 100vh，8px 网格值放行） |
| 模板结构检查 | 按 --type 参数 / @adux-template 注释 | 列表页必须有 Table、表单页必须有 Form+Form.Item、详情页必须有 Descriptions |

**不检查**：业务美学、PRD 完整性、截图质量、交互合理性。

**集成方式**：SKILL.md 最后一条强制规则：

```markdown
## 验证步骤
每次生成或修改 .tsx 文件后，运行：
npx tsx scripts/validate.mjs <文件路径>
未通过（exit code ≠ 0）则修复后重新验证。
```

---

## 与 ADUX 旧仓的关系

```
adux-prototype-kit (新 repo)    ADUX (旧 monorepo)
─────────────────────────       ──────────────────
Phase 1: 生成约束包             暂缓
  - SKILL.md                    - 现有代码保留不动
  - templates/                  - generator/templates 标记 experimental
  - registry.json
  - scripts/validate.mjs

Phase 2: (未来)                 Phase 2: 审查流程
  同一份 registry.json          从 prototype-kit 读取 registry/templates
  同一份 templates/             转成审查规则，检查已有项目/PRD
                                避免两套规范漂移
```

**关键原则**：一套规范，两阶段用。Phase 1 收窄生成空间，Phase 2 用同一份规则做审查兜底。

---

## 里程碑

| 阶段 | 产出 | 验收标准 |
|------|------|---------|
| M1: 模板收敛 | 3 套模板 + registry.json + SKILL.md | 模板自身通过 validate |
| M2: 验证脚本 | validate.mjs | 能拦截所有已知反模式 |
| M3: Golden Briefs | 3 个示例需求 | Claude Code 基于 kit 生成可用原型 |
| M4: README + CHANGELOG | 安装说明 + 版本记录 | PM/设计师可按文档自行安装使用 |
| M5: 内部试用 | 1-2 个真实项目跑通 | 设计师能独立迭代模板 |

---

## 技术决策

| 决策 | 选择 | 理由 |
|------|------|------|
| 项目形态 | 扁平目录，非 monorepo | 交付物极薄，不需要 workspace |
| 验证脚本 | `.mjs`（ESM JavaScript） | 零依赖，`node` 直接跑，不需要 tsx |
| package.json | 仅 metadata | 无运行时依赖，不做 npm publish |
| 模板数量 | 3 套（list/form/detail） | 覆盖 80% 后台原型场景 |
| 组件库 | antd 5.x | PM 团队已有使用基础 |
| 样式方案 | antd Design Token | 与 antd 5 原生集成，不引入 Tailwind |
