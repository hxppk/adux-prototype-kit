# Golden Brief: 新建用户表单

## 需求

为"用户管理"模块制作新建/编辑用户的表单页。

## 功能点
- 表单字段：姓名（必填）、邮箱（必填+邮箱格式校验）、角色（必选）、密码（新建时必填）、描述（选填）、状态（默认启用）
- 提交后返回列表页并提示成功
- 取消按钮返回列表页
- 编辑模式：根据 ID 加载数据回填表单

## 数据字段

| 字段名 | 类型 | 校验 | 说明 |
|--------|------|------|------|
| id | string | — | 用户 ID（编辑模式传入） |
| name | string | 必填、≤50字符 | 姓名 |
| email | string | 必填、邮箱格式 | 邮箱 |
| role | "admin" \| "editor" \| "viewer" | 必选 | 角色 |
| password | string | 新建时必填、≥6字符 | 密码 |
| description | string | 选填 | 描述 |
| status | "active" \| "inactive" | 默认 active | 状态 |

## 期望

基于 `templates/form-page/index.tsx` 模板生成。只修改 AI_SLOT_CONFIG（FormValues、initialValues、API）和 AI_SLOT_FIELDS（Form.Item 列表+rules），不修改布局骨架。

## 验收
- [ ] 通过 `node scripts/validate.mjs --type form <输出文件>`
- [ ] 所有字段都有校验规则
- [ ] 提交后 message.success + 返回列表页
