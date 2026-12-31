#!/bin/bash
# NOVA Draw · 星核之夜 —— Vue 版 macOS 快捷启动（构建后使用 Vite preview）
cd "$(dirname "$0")" || exit 1

if ! command -v npm >/dev/null 2>&1; then
  echo "未找到 npm。请先安装 Node.js 20.19+（推荐 22 LTS 或更新版本），再重新打开本文件。"
  read -r -p "按回车键退出…" _
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "首次使用：正在安装依赖（需要网络）…"
  if ! npm install --no-audit --no-fund; then
    echo "依赖安装失败，请检查网络后重试。"
    read -r -p "按回车键退出…" _
    exit 1
  fi
fi

echo "正在构建 Vue 应用…"
if ! npm run build; then
  echo "构建失败，请查看上方的 Vite 日志。"
  read -r -p "按回车键退出…" _
  exit 1
fi

echo "启动本地预览服务并打开浏览器…（默认 http://127.0.0.1:5173）"
echo "请保持当前终端窗口开启；按 Ctrl+C 可停止服务。"
exec npm run preview -- --host 127.0.0.1 --open
