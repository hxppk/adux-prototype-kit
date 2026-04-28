#!/usr/bin/env node
/**
 * adux-prototype-kit L4 验证脚本
 *
 * 定位：Generation Kit 的自检闸门，不是审查产品。
 * 用法：node scripts/validate.mjs <文件路径>
 * 通过：exit 0；失败：exit 1 并打印违规清单
 */

import { readFileSync } from "node:fs";
import { resolve, basename } from "node:path";

const file = process.argv[2];
if (!file) {
  console.error("用法: node scripts/validate.mjs <文件路径>");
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
const line = (n) => `L${n}`;

// ================================================================
// 1. import 白名单
// ================================================================
const ALLOWED_IMPORTS = [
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
  // 相对路径跳过
  if (pkg.startsWith(".") || pkg.startsWith("/")) continue;
  const topPkg = pkg.split("/")[0].startsWith("@")
    ? pkg.split("/").slice(0, 2).join("/")
    : pkg.split("/")[0];
  if (!ALLOWED_IMPORTS.includes(topPkg)) {
    errors.push({
      line: line(src.slice(0, m.index).split("\n").length),
      msg: `禁止导入 ${topPkg}（白名单: ${ALLOWED_IMPORTS.join(", ")})`,
    });
  }
}

// ================================================================
// 2. 禁用裸 HTML 布局标签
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
// 3. 禁用手写 SVG
// ================================================================
const svgRe = /<svg[\s/>]/g;
while ((m = svgRe.exec(src)) !== null) {
  const n = src.slice(0, m.index).split("\n").length;
  errors.push({ line: line(n), msg: "禁止手写 SVG — 使用 @ant-design/icons" });
}

// ================================================================
// 4. 禁用 window.confirm / window.alert
// ================================================================
const winRe = /window\.(confirm|alert|prompt)\s*\(/g;
while ((m = winRe.exec(src)) !== null) {
  const n = src.slice(0, m.index).split("\n").length;
  errors.push({ line: line(n), msg: `禁止 window.${m[1]}() — 使用 antd Popconfirm / Modal` });
}

// ================================================================
// 5. 硬编码颜色
// ================================================================
// 匹配 #xxx 或 #xxxxxx（不在注释或字符串模板中的）
const hexRe = /['"]?\s*#[0-9a-fA-F]{3,8}\s*['"]?/g;
while ((m = hexRe.exec(src)) !== null) {
  const ctx = src.slice(Math.max(0, m.index - 30), m.index + m[0].length + 10);
  // 跳过注释行和字符串中的颜色（如 Tag color="success" 中的合法值）
  if (/\/\/.*#[0-9a-fA-F]/.test(ctx)) continue;
  const n = src.slice(0, m.index).split("\n").length;
  errors.push({ line: line(n), msg: `硬编码颜色 ${m[0].trim()} — 使用 theme.useToken()` });
}

// rgb() / rgba() / hsl() / hsla()
const colorFnRe = /\b(rgba?|hsla?)\s*\(/g;
while ((m = colorFnRe.exec(src)) !== null) {
  const n = src.slice(0, m.index).split("\n").length;
  errors.push({ line: line(n), msg: `硬编码颜色 ${m[0]} — 使用 theme.useToken()` });
}

// ================================================================
// 6. 硬编码间距（style 中的裸 px 值）
// ================================================================
// 匹配 style={{ ... }} 中的数字 px
const styleRe = /style=\{\{([^}]+)\}\}/g;
while ((m = styleRe.exec(src)) !== null) {
  const block = m[1];
  // 匹配数字 + px（如 padding: 24, width: 240）
  const pxRe = /(\w+)\s*:\s*(\d+)/g;
  let pm;
  while ((pm = pxRe.exec(block)) !== null) {
    const prop = pm[1];
    const val = parseInt(pm[2], 10);
    // 白名单：允许 0、100（百分比场景）、以及特定布局值
    if (val === 0) continue;
    if (prop === "minHeight" && val === 100) continue; // 100vh
    if (prop === "width" && val === 100) continue; // 100%
    if (prop === "zIndex") continue;
    // 间距类属性如果是 8 的倍数，记录为警告（不阻断）
    const spacingProps = [
      "padding", "paddingTop", "paddingBottom", "paddingLeft", "paddingRight",
      "margin", "marginTop", "marginBottom", "marginLeft", "marginRight",
      "gap", "rowGap", "columnGap",
    ];
    if (spacingProps.includes(prop) && val % 8 === 0) continue; // 8px 网格值，放行
    const n = src.slice(0, m.index + pm.index).split("\n").length;
    errors.push({ line: line(n), msg: `硬编码 ${prop}: ${val} — 使用 token 或 LAYOUT 常量` });
  }
}

// ================================================================
// 7. 模板结构检查（按文件名推断）
// ================================================================
const name = basename(file, ".tsx");

if (name === "index") {
  // 根据文件路径推断模板类型
  const dir = resolve(file).split("/").slice(-2)[0];
  if (dir.includes("list")) {
    if (!src.includes("<Table")) {
      errors.push({ line: "结构", msg: "列表页模板必须包含 antd Table 组件" });
    }
  } else if (dir.includes("form")) {
    if (!src.includes("<Form")) {
      errors.push({ line: "结构", msg: "表单页模板必须包含 antd Form 组件" });
    }
  } else if (dir.includes("detail")) {
    if (!src.includes("<Descriptions")) {
      errors.push({ line: "结构", msg: "详情页模板必须包含 antd Descriptions 组件" });
    }
  }
}

// ================================================================
// 输出结果
// ================================================================
if (errors.length === 0) {
  console.log(`✅ ${basename(file)} 通过验证`);
  process.exit(0);
} else {
  console.error(`❌ ${basename(file)} 验证失败 (${errors.length} 处违规):\n`);
  for (const { line: ln, msg } of errors) {
    console.error(`  ${ln}: ${msg}`);
  }
  console.error("\n修复后重新运行验证。");
  process.exit(1);
}
