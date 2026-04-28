#!/usr/bin/env node
/**
 * adux-prototype-kit L4 验证脚本
 *
 * 定位：Generation Kit 的自检闸门，不是审查产品。
 * 用法：
 *   node scripts/validate.mjs <文件路径>
 *   node scripts/validate.mjs --type list|form|detail <文件路径>
 *
 * 通过：exit 0；失败：exit 1 并打印违规清单
 */

import { readFileSync, existsSync } from "node:fs";
import { resolve, basename, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// 解析参数
const args = process.argv.slice(2);
let typeArg;
let file;
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--type" && args[i + 1]) {
    typeArg = args[++i];
  } else if (!file) {
    file = args[i];
  }
}

if (!file) {
  console.error("用法: node scripts/validate.mjs [--type list|form|detail] <文件路径>");
  process.exit(1);
}

const path = resolve(file);
let src;
try {
  src = readFileSync(path, "utf-8");
} catch {
  console.error(`文件不存在: ${path}`);
  process.exit(1);
}

const errors = [];
const warnings = [];
const line = (n) => `L${n}`;

// 加载 registry.json（kit 根目录）
const __dirname = dirname(fileURLToPath(import.meta.url));
const kitRoot = resolve(__dirname, "..");
const registryPath = resolve(kitRoot, "registry.json");
let registry;
try {
  registry = JSON.parse(readFileSync(registryPath, "utf-8"));
} catch {
  warnings.push(`无法加载 registry.json (${registryPath})，跳过组件白名单检查`);
}

// ================================================================
// 1. 包级 import 白名单
// ================================================================
const ALLOWED_PACKAGES = [
  "antd",
  "@ant-design/icons",
  "react",
  "react-dom",
  "react-router-dom",
  "dayjs",
];

const importRe = /(?:import|from)\s+['"]([^'"]+)['"]/g;
let m;
while ((m = importRe.exec(src)) !== null) {
  const pkg = m[1];
  if (pkg.startsWith(".") || pkg.startsWith("/")) continue;
  const topPkg = pkg.split("/")[0].startsWith("@")
    ? pkg.split("/").slice(0, 2).join("/")
    : pkg.split("/")[0];
  if (!ALLOWED_PACKAGES.includes(topPkg)) {
    const n = src.slice(0, m.index).split("\n").length;
    errors.push({ line: line(n), msg: `禁止导入 ${topPkg}（白名单: ${ALLOWED_PACKAGES.join(", ")})` });
  }
}

// ================================================================
// 2. 组件白名单（消费 registry.json）
// ================================================================
if (registry?.components) {
  const allowedComponents = Object.keys(registry.components);

  // 解析 import { X, Y } from 'antd'
  const antdImportRe = /import\s+\{([^}]+)\}\s*(?:type\s+)?from\s+['"]antd['"]/g;
  while ((m = antdImportRe.exec(src)) !== null) {
    const imports = m[1].split(",").map((s) => s.trim().split(/\s+as\s+/)[0]);
    for (const name of imports) {
      // 跳过类型导入（type X）
      if (!name || name.startsWith("type ")) continue;
      // 子组件如 Form.Item 不需要单独注册，检查父组件即可
      const baseName = name.split(".")[0];
      if (!allowedComponents.includes(baseName) && !allowedComponents.includes(name)) {
        const n = src.slice(0, m.index).split("\n").length;
        errors.push({ line: line(n), msg: `组件 ${name} 不在 registry.json 白名单中（可用: ${allowedComponents.slice(0, 10).join(", ")}...）` });
      }
    }
  }

  // 解析 import { X } from '@ant-design/icons'
  if (registry.icons?.common) {
    const allowedIcons = registry.icons.common;
    const iconImportRe = /import\s+\{([^}]+)\}\s*from\s+['"]@ant-design\/icons['"]/g;
    while ((m = iconImportRe.exec(src)) !== null) {
      const imports = m[1].split(",").map((s) => s.trim().split(/\s+as\s+/)[0]);
      for (const name of imports) {
        if (!name) continue;
        if (!allowedIcons.includes(name)) {
          const n = src.slice(0, m.index).split("\n").length;
          warnings.push(`${line(n)}: 图标 ${name} 不在 registry.json 常用图标清单中`);
        }
      }
    }
  }
}

// ================================================================
// 3. 禁用裸 HTML 布局标签
// ================================================================
const BANNED_TAGS = [
  { re: /<button[\s/>]/g, hint: "改用 antd Button" },
  { re: /<input[\s/>]/g, hint: "改用 antd Input" },
  { re: /<select[\s/>]/g, hint: "改用 antd Select" },
  { re: /<textarea[\s/>]/g, hint: "改用 antd Input.TextArea" },
];

for (const { re, hint } of BANNED_TAGS) {
  while ((m = re.exec(src)) !== null) {
    const n = src.slice(0, m.index).split("\n").length;
    errors.push({ line: line(n), msg: `禁止裸 HTML ${m[0].trim()} — ${hint}` });
  }
}

// ================================================================
// 4. 禁用手写 SVG
// ================================================================
const svgRe = /<svg[\s/>]/g;
while ((m = svgRe.exec(src)) !== null) {
  const n = src.slice(0, m.index).split("\n").length;
  errors.push({ line: line(n), msg: "禁止手写 SVG — 使用 @ant-design/icons" });
}

// ================================================================
// 5. 禁用 window.confirm / window.alert
// ================================================================
const winRe = /window\.(confirm|alert|prompt)\s*\(/g;
while ((m = winRe.exec(src)) !== null) {
  const n = src.slice(0, m.index).split("\n").length;
  errors.push({ line: line(n), msg: `禁止 window.${m[1]}() — 使用 antd Popconfirm / Modal` });
}

// ================================================================
// 6. 硬编码颜色
// ================================================================
const hexRe = /['"]?\s*#[0-9a-fA-F]{3,8}\s*['"]?/g;
while ((m = hexRe.exec(src)) !== null) {
  const ctx = src.slice(Math.max(0, m.index - 30), m.index + m[0].length + 10);
  if (/\/\/.*#[0-9a-fA-F]/.test(ctx)) continue;
  const n = src.slice(0, m.index).split("\n").length;
  errors.push({ line: line(n), msg: `硬编码颜色 ${m[0].trim()} — 使用 theme.useToken()` });
}

const colorFnRe = /\b(rgba?|hsla?)\s*\(/g;
while ((m = colorFnRe.exec(src)) !== null) {
  const n = src.slice(0, m.index).split("\n").length;
  errors.push({ line: line(n), msg: `硬编码颜色 ${m[0]} — 使用 theme.useToken()` });
}

// ================================================================
// 7. 硬编码间距（style 中的裸 px 值）
// ================================================================
const styleRe = /style=\{\{([^}]+)\}\}/g;
while ((m = styleRe.exec(src)) !== null) {
  const block = m[1];
  const pxRe = /(\w+)\s*:\s*(\d+)/g;
  let pm;
  while ((pm = pxRe.exec(block)) !== null) {
    const prop = pm[1];
    const val = parseInt(pm[2], 10);
    if (val === 0) continue;
    if (prop === "minHeight" && val === 100) continue;
    if (prop === "width" && val === 100) continue;
    if (prop === "zIndex") continue;
    const spacingProps = [
      "padding", "paddingTop", "paddingBottom", "paddingLeft", "paddingRight",
      "margin", "marginTop", "marginBottom", "marginLeft", "marginRight",
      "gap", "rowGap", "columnGap",
    ];
    if (spacingProps.includes(prop) && val % 8 === 0) continue;
    const n = src.slice(0, m.index + pm.index).split("\n").length;
    errors.push({ line: line(n), msg: `硬编码 ${prop}: ${val} — 使用 token 或 LAYOUT 常量` });
  }
}

// ================================================================
// 8. 模板结构检查（支持 --type 参数 + @adux-template 注释）
// ================================================================
// 优先使用 --type 参数，其次用文件内注释标记，最后用目录名推断
let templateType = typeArg;

if (!templateType) {
  // 查找 @adux-template: list-page | form-page | detail-page 注释
  const templateComment = src.match(/\/\*\*\s*@adux-template:\s*(list|form|detail)/);
  if (templateComment) {
    templateType = templateComment[1];
  }
}

if (!templateType) {
  // 按目录名推断
  const dir = resolve(file).split("/").slice(-2)[0];
  if (dir.includes("list")) templateType = "list";
  else if (dir.includes("form")) templateType = "form";
  else if (dir.includes("detail")) templateType = "detail";
}

if (templateType === "list") {
  if (!src.includes("<Table")) {
    errors.push({ line: "结构", msg: "列表页必须包含 antd Table 组件" });
  }
  if (!src.includes("theme.useToken")) {
    errors.push({ line: "结构", msg: "列表页必须通过 theme.useToken() 获取设计令牌" });
  }
} else if (templateType === "form") {
  if (!src.includes("<Form")) {
    errors.push({ line: "结构", msg: "表单页必须包含 antd Form 组件" });
  }
  if (!src.includes("Form.Item")) {
    errors.push({ line: "结构", msg: "表单页必须包含 Form.Item" });
  }
  if (!src.includes("theme.useToken")) {
    errors.push({ line: "结构", msg: "表单页必须通过 theme.useToken() 获取设计令牌" });
  }
} else if (templateType === "detail") {
  if (!src.includes("<Descriptions")) {
    errors.push({ line: "结构", msg: "详情页必须包含 antd Descriptions 组件" });
  }
  if (!src.includes("theme.useToken")) {
    errors.push({ line: "结构", msg: "详情页必须通过 theme.useToken() 获取设计令牌" });
  }
}

// ================================================================
// 输出结果
// ================================================================
for (const { line: ln, msg } of warnings) {
  console.warn(`⚠️  ${ln}: ${msg}`);
}

if (errors.length === 0) {
  console.log(`✅ ${basename(file)} 通过验证${warnings.length ? ` (${warnings.length} 警告)` : ""}`);
  process.exit(0);
} else {
  console.error(`❌ ${basename(file)} 验证失败 (${errors.length} 处违规${warnings.length ? `, ${warnings.length} 警告` : ""}):\n`);
  for (const { line: ln, msg } of errors) {
    console.error(`  ${ln}: ${msg}`);
  }
  for (const { line: ln, msg } of warnings) {
    console.error(`  ⚠️  ${ln}: ${msg}`);
  }
  console.error("\n修复后重新运行验证。");
  process.exit(1);
}
