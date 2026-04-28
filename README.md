# adux-prototype-kit

Ant Design 高保真原型生成约束包。

安装后，PM / 设计师在 Claude Code 中描述需求，AI 基于模板和约束自动产出符合 Ant Design 规范的高保真原型。

## 安装

在你的项目根目录执行：

```bash
# Git-first：直接从仓库拉取（无需 npm 发布）
npx --yes adux-prototype-kit@github:hxppk/adux-prototype-kit#v0.1.0-alpha.0 init
```

将 kit 资产复制到 `<项目>/.claude/skills/adux-prototype-kit/`，包含：
- `SKILL.md` — AI 入口指令
- `templates/` — 页面模板（list/form/detail）
- `registry.json` — 组件白名单 + Design Token 清单
- `scripts/validate.mjs` — L4 验证脚本
- `examples/` — Golden Briefs（验收用例）
- `README.md` — 本文档

### 选项

```bash
# 指定目标目录
npx --yes adux-prototype-kit@github:hxppk/adux-prototype-kit#v0.1.0-alpha.0 init --target ~/my-project

# 覆盖已存在的 kit 目录
npx --yes adux-prototype-kit@github:hxppk/adux-prototype-kit#v0.1.0-alpha.0 init --force

# 仅更新 kit 资产（不删除业务生成文件）
npx --yes adux-prototype-kit@github:hxppk/adux-prototype-kit#v0.1.0-alpha.0 init --update
```

## 使用

### 给 PM / 设计师

在 Claude Code 中说：

```
帮我做一个用户管理列表页
```

AI 会：
1. 读取 `templates/list-page/index.tsx` 模板
2. 只修改 `/* AI 填写区 */` 中的业务逻辑
3. 运行验证脚本自证合规
4. 输出可用的页面代码

### 给开发者 / 设计师（迭代模板）

模板、SKILL.md、registry.json 是设计资产源码，走 Git PR：

1. 修改 SKILL.md 的规则、registry.json 的白名单、templates/ 的模板
2. 用 `examples/` 下的 3 个 golden briefs 跑一遍生成
3. 人工验收截图 + 代码
4. 跑验证脚本（每个文件单独跑）：
   ```bash
   node scripts/validate.mjs templates/list-page/index.tsx
   node scripts/validate.mjs templates/form-page/index.tsx
   node scripts/validate.mjs templates/detail-page/index.tsx
   ```
5. semver 发版 + 更新 CHANGELOG

## 验证脚本

检查 AI 生成的代码是否符合约束：

```bash
node scripts/validate.mjs <文件路径>
# 或指定模板类型
node scripts/validate.mjs --type list|form|detail <文件路径>
```

检查项：import 白名单、禁用原生标签、禁用 SVG、禁用 window.confirm/alert、硬编码颜色、硬编码间距、模板结构。

## 目录结构

```
SKILL.md              ← 入口指令
templates/            ← 页面模板（list/form/detail）
registry.json         ← 组件白名单 + Design Token 清单
scripts/validate.mjs  ← L4 验证脚本
examples/             ← Golden Briefs（验收用例）
bin/                  ← CLI 安装脚本
PLAN.md               ← Phase 1 计划
CHANGELOG.md          ← 版本记录
package.json          ← 包元数据 + bin 入口
```

## 版本

当前：`v0.1.0-alpha.0`
