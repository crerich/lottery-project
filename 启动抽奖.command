#!/bin/bash
# 星核之夜 NOVA Draw · macOS 快捷启动
cd "$(dirname "$0")" || exit 1

if ! command -v python3 >/dev/null 2>&1; then
  echo "未找到 Python 3。请直接双击 index.html 使用，或安装 Python 3 后重试。"
  read -r -p "按回车键退出…" _
  exit 1
fi

exec python3 serve.py
