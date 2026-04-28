# adux-prototype-kit

Ant Design 高保真原型生成约束包。

安装后，PM / 设计师在 Claude Code 中描述需求，AI 基于模板和约束自动产出符合 Ant Design 规范的高保真原型。

## 安装

### 方式一：直接复制（推荐 MVP）

```bash
# 在你的项目中创建目录
mkdir -p <项目>/.claude/skills/adux-prototype-kit
mkdir -p <项目>/packages/generator

# 复制 kit 文件
cp SKILL.md <项目>/.claude/skills/adux-prototype-kit/
cp -r templates/ <项目>/packages/generator/
cp registry.json <项目>/packages/generator/
cp -r scripts/ <项目>/packages/generator/
```

### 方式二：npx（后续）

```bash
npx @adux/prototype-kit init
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
```

检查项：import 白名单、禁用原生标签、禁用 SVG、禁用 window.confirm/alert、硬编码颜色、硬编码间距、模板结构。

## 目录结构

```
SKILL.md              ← 入口指令
templates/            ← 页面模板（list/form/detail）
registry.json         ← 组件白名单 + Design Token 清单
scripts/validate.mjs  ← L4 验证脚本
examples/             ← Golden Briefs（验收用例）
PLAN.md               ← Phase 1 计划
CHANGELOG.md          ← 版本记录
```

## 版本

当前：`0.1.0-alpha.0`
