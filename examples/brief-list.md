# Golden Brief: 用户管理列表页

## 需求

为后台管理系统制作"用户管理"模块的列表页。

## 功能点
- 展示用户列表（姓名、邮箱、角色、状态、创建时间）
- 支持按姓名搜索
- 支持按角色筛选（管理员、编辑、普通用户）
- 支持按状态筛选（启用、停用）
- 支持按创建时间范围筛选
- 分页，每页 20 条
- 操作列：编辑（跳转表单页）、删除（二次确认）
- 顶部"新建"按钮

## 数据字段

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | string | 用户 ID |
| name | string | 姓名 |
| email | string | 邮箱 |
| role | "admin" \| "editor" \| "viewer" | 角色 |
| status | "active" \| "inactive" | 状态 |
| createdAt | string | 创建时间 (YYYY-MM-DD HH:mm:ss) |

## 期望

基于 `templates/list-page/index.tsx` 模板生成。只修改 DataType、columns、SearchForm 字段、API 调用，不修改布局骨架。
