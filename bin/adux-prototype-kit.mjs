#!/usr/bin/env node
// adux-prototype-kit init — 极薄安装脚本，零依赖
import { cpSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const KIT_ROOT = resolve(__dirname, "..");

const ASSETS = [
  "SKILL.md",
  "registry.json",
  "templates",
  "scripts",
  "examples",
  "README.md",
];

const TARGET_SKILL_DIR = ".claude/skills/adux-prototype-kit";

function parseArgs(argv) {
  const args = { command: null, target: ".", force: false, update: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === "init") args.command = "init";
    else if (a === "--force") args.force = true;
    else if (a === "--update") args.update = true;
    else if (a === "--target" && i + 1 < argv.length) args.target = argv[++i];
    else if (a === "-h" || a === "--help") args.help = true;
  }
  return args;
}

function printUsage() {
  console.log(`
adux-prototype-kit — Ant Design 高保真原型生成约束包

用法:
  npx adux-prototype-kit init [--target <dir>] [--force] [--update]

命令:
  init       将 kit 资产复制到目标项目的 .claude/skills/adux-prototype-kit/

选项:
  --target   目标项目目录（默认: 当前目录）
  --force    覆盖已存在的 kit 目录
  --update   只覆盖 kit 资产文件，不删除业务生成文件
  -h, --help 显示帮助

示例:
  npx adux-prototype-kit init
  npx adux-prototype-kit init --target ~/my-project --force
`);
}

function copyAssets(targetDir, force, update) {
  const dest = join(targetDir, TARGET_SKILL_DIR);

  if (existsSync(dest) && !force && !update) {
    console.error(`错误: ${TARGET_SKILL_DIR}/ 已存在。`);
    console.error("  如需覆盖，加 --force 参数");
    console.error("  如需更新 kit 资产，加 --update 参数");
    process.exit(1);
  }

  if (!existsSync(dest)) {
    mkdirSync(dest, { recursive: true });
  }

  for (const asset of ASSETS) {
    const src = join(KIT_ROOT, asset);
    const dst = join(dest, asset);
    if (!existsSync(src)) continue;
    cpSync(src, dst, { recursive: true, force: true });
  }

  return dest;
}

// ---- main ----
const args = parseArgs(process.argv);

if (args.help) {
  printUsage();
  process.exit(0);
}

const nodeMajor = parseInt(process.version.slice(1).split(".")[0], 10);
if (nodeMajor < 18) {
  console.error(`错误: 需要 Node.js >= 18，当前版本 ${process.version}`);
  process.exit(1);
}

if (!args.command) {
  printUsage();
  process.exit(0);
}

if (args.command !== "init") {
  console.error(`未知命令: ${args.command}`);
  printUsage();
  process.exit(1);
}

const targetDir = resolve(args.target);
if (!existsSync(targetDir)) {
  console.error(`错误: 目标目录不存在: ${targetDir}`);
  process.exit(1);
}

const dest = copyAssets(targetDir, args.force, args.update);

// 读取版本信息
let version = "unknown";
try {
  const pkg = JSON.parse(readFileSync(join(KIT_ROOT, "package.json"), "utf-8"));
  version = pkg.version;
} catch {
  // ignore
}

console.log(`✅ adux-prototype-kit v${version} 已安装到:`);
console.log(`   ${dest}`);
console.log(``);
console.log(`下一步:`);
console.log(`  1. 在 Claude Code 中输入需求，AI 会自动加载 SKILL.md`);
console.log(`  2. 参考 examples/ 下的 Golden Brief 进行验收:`);
console.log(`     node ${TARGET_SKILL_DIR}/scripts/validate.mjs --type list <生成的文件>`);
console.log(`     node ${TARGET_SKILL_DIR}/scripts/validate.mjs --type form <生成的文件>`);
console.log(`     node ${TARGET_SKILL_DIR}/scripts/validate.mjs --type detail <生成的文件>`);
