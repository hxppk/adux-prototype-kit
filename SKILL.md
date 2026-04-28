---
name: adux-prototype-kit
description: Ant Design 高保真原型生成约束包 — PM/设计师在 Claude Code 中描述需求，AI 基于模板产出符合规范的原型
type: skill
trigger: 生成页面、前端组件、antd、UI界面、列表页、表单页、详情页、后台管理、原型、高保真
---

# adux-prototype-kit

## 核心原则

不从零生成代码。所有页面必须基于 `templates/` 中的模板。

**工作流程：**
1. 先 Read 对应模板文件，理解结构
2. 只修改模板中标记为 `/* AI 填写区 */` 的占位区
3. 禁止修改布局骨架、组件嵌套关系、token 使用方式
4. 生成后必须运行验证脚本

---

## 模板索引

| 模板 | 路径 | 适用场景 |
|------|------|---------|
| 列表页 | `templates/list-page/index.tsx` | 后台 CRUD 列表、数据管理、搜索结果 |
| 表单页 | `templates/form-page/index.tsx` | 新建/编辑表单、配置页 |
| 详情页 | `templates/detail-page/index.tsx` | 单条数据详情、用户资料、订单详情 |

### 选型规则

- 结构化多列数据 + 排序/筛选 → 列表页模板（Table）
- 简单条目列表 → List 组件（不套 Table）
- 新建/编辑 → 表单页模板（Form）
- 查看详情 → 详情页模板（Descriptions）
- 固定键值对展示 → Descriptions（不是禁用态的 Form）

---

## AI_SLOT 规则

每个模板用 `/* AI_SLOT_XXX */` 标记了可修改范围。**只改 slot 内的代码，不改骨架。**

| 模板 | Slot 标记 | AI 可改内容 | AI 不可改内容 |
|------|----------|------------|-------------|
| 列表页 | `AI_SLOT_CONFIG` | 页面标题、DataType、LAYOUT 常量、API_BASE | Layout 骨架、token 用法 |
| 列表页 | `AI_SLOT_API` | fetchData / handleDelete 实现 | load 函数、分页逻辑 |
| 列表页 | `AI_SLOT_COLUMNS` | Table columns 定义 | Table 组件本身、pagination |
| 列表页 | `AI_SLOT_SEARCH` | SearchForm 字段和逻辑 | SearchForm 在页面中的位置 |
| 表单页 | `AI_SLOT_CONFIG` | 页面标题、FormValues、initialValues、LAYOUT、API | Layout 骨架、Form 包裹方式 |
| 表单页 | `AI_SLOT_FIELDS` | Form.Item 列表（字段+rules+组件） | Form 的 layout/labelCol/wrapperCol |
| 详情页 | `AI_SLOT_CONFIG` | 页面标题、DataType、API_BASE | Layout 骨架、token 用法 |
| 详情页 | `AI_SLOT_ITEMS` | Descriptions.Item 列表 | Descriptions 的 bordered/column 配置 |

**原则**：改 slot（业务数据 + 字段 + API），不改骨架（布局 + 组件嵌套 + token）。

---

## 强制规则

### 组件使用
1. **只能使用** `registry.json` 中声明的 antd 组件
2. **禁止手写**替代 antd 的组件（按钮、弹窗、表单、表格等）
3. **禁止混用** Arco Design、Material Design、Element、Tailwind 等其他 UI 库
4. **图标必须**从 `@ant-design/icons` 引入，禁止手写 SVG

### 样式约束
1. 所有颜色/间距/圆角/阴影必须通过 `theme.useToken()` 获取
2. **禁止硬编码** `#xxx`、`rgb()`、`hsl()`、裸 `px` 值
3. **禁止**在组件内写 `style={{ color: '...' }}`（token 无法表达的场景除外）
4. **禁止**使用 `!important`
5. **禁止**使用 CSS-in-JS 库（styled-components、emotion 等）

### 布局约束
1. 页面根容器必须使用 antd `Layout`
2. 间距控制必须使用 `Space` / `Flex`
3. 栅格布局使用 `Row` / `Col`
4. **禁止**用 `div` + `className` 模拟布局组件

### 表单约束
1. 所有表单必须用 `Form` + `Form.Item` 包裹
2. 校验必须用 `rules` 属性，禁止手写校验逻辑
3. 表单值管理用 `form.setFieldsValue` / `form.getFieldValue`，禁止 `useState` 手动同步

### 反馈约束
1. 操作成功/失败 → `message.success` / `message.error`
2. 需要用户确认 → `Popconfirm`（轻量）/ `Modal.confirm`（重量）
3. 加载中 → `Spin`
4. 流程完成/空状态 → `Result`
5. **禁止**手写弹窗、toast、loading 遮罩

---

## 反模式（Anti-patterns）

以下模式严格禁止：

| ❌ 错误模式 | ✅ 正确做法 |
|------------|-----------|
| `<button>` 替代 `<Button>` | 使用 antd Button |
| `div + className` 模拟 Card | 使用 Card 组件 |
| 多个 `message` 连续弹出 | 合并为 `notification` |
| `window.confirm()` | 使用 `Popconfirm` / `Modal.confirm` |
| Table 中手动 `map` 渲染行 | 使用 `columns` 配置 |
| `dangerouslySetInnerHTML` | 使用 `Typography.Paragraph` |
| `style={{ color: '#1677ff' }}` | 使用 `token.colorPrimary` |
| `style={{ padding: 23 }}` | 使用 `token.paddingLG` |
| `div + flex` 做页面布局 | 使用 antd `Flex` / `Space` |
| 禁用态 Form 当详情页 | 使用 `Descriptions` |

---

## 验证步骤

每次生成或修改 `.tsx` 文件后，运行：

```bash
node scripts/validate.mjs <文件路径>
# 或指定模板类型（当文件不在 templates/ 目录下时）
node scripts/validate.mjs --type list|form|detail <文件路径>
```

未通过（exit code ≠ 0）则修复后重新验证。**不要跳过验证。**

---

## 输出前自检

提交任何 UI 代码前，逐条确认：

- [ ] 代码基于 `templates/` 中的模板，而非从零编写
- [ ] 所有组件名在 `registry.json` 中存在
- [ ] 所有 props 在组件的 TypeScript 类型定义中存在
- [ ] 没有硬编码 `#xxx` / `rgb()` / `hsl()` 颜色值
- [ ] 没有硬编码 `px` / `rem` 尺寸值（间距用 8px 网格 token）
- [ ] 没有内联 `style={{ color: '...' }}`（除动画等 token 无法表达的场景）
- [ ] 没有 `div + flex` 替代 `Layout` / `Space` / `Flex`
- [ ] 没有手写 modal / toast / loading
- [ ] 表单使用了 `Form` + `Form.Item` + `rules`
- [ ] 列表使用了 `Table` 组件（不是 `div + map`）
- [ ] 图标使用了 `@ant-design/icons`
- [ ] 验证脚本通过（`node scripts/validate.mjs` exit code = 0）
