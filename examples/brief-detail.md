# Golden Brief: 用户详情页

## 需求

为"用户管理"模块制作用户详情展示页。

## 功能点
- 展示用户所有信息（ID、姓名、邮箱、角色、状态、描述、创建人、创建时间、更新时间）
- 加载中状态显示 Spin
- 编辑按钮跳转表单页
- 返回按钮返回列表页

## 数据字段

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | string | 用户 ID |
| name | string | 姓名 |
| email | string | 邮箱 |
| role | "admin" \| "editor" \| "viewer" | 角色 |
| status | "active" \| "inactive" | 状态 |
| description | string | 描述 |
| createdBy | string | 创建人 |
| createdAt | string | 创建时间 (YYYY-MM-DD HH:mm:ss) |
| updatedAt | string | 更新时间 (YYYY-MM-DD HH:mm:ss) |

## 期望

基于 `templates/detail-page/index.tsx` 模板生成。只修改 AI_SLOT_CONFIG（DataType、API）和 AI_SLOT_ITEMS（Descriptions.Item 列表），不修改布局骨架。

## 验收
- [ ] 通过 `node scripts/validate.mjs --type detail <输出文件>`
- [ ] 所有字段都有 Descriptions.Item
- [ ] 加载中显示 Spin
