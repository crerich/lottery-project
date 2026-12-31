#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""星核之夜 NOVA Draw · 本地启动器

双击“启动抽奖.command”，或在终端执行：
    python3 serve.py

脚本只监听本机 127.0.0.1，不会上传任何数据，也不依赖外网。
"""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
import sys
import threading
import webbrowser

HOST = "127.0.0.1"
START_PORT = 8765
MAX_TRIES = 30
ROOT = os.path.dirname(os.path.abspath(__file__))


class QuietHandler(SimpleHTTPRequestHandler):
    """让终端保持干净，同时关闭静态资源缓存，避免更新后加载旧文件。"""

    def log_message(self, format_string, *args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()


class LocalServer(ThreadingHTTPServer):
    allow_reuse_address = True
    daemon_threads = True


def make_server():
    handler = partial(QuietHandler, directory=ROOT)
    for port in range(START_PORT, START_PORT + MAX_TRIES):
        try:
            return port, LocalServer((HOST, port), handler)
        except OSError:
            continue
    raise OSError("没有找到可用的本地端口")


def main():
    try:
        port, httpd = make_server()
    except OSError as error:
        print("启动失败：%s" % error)
        print("请关闭占用端口的程序后重试，或直接双击 index.html 使用。")
        try:
            input("按回车键退出…")
        except (EOFError, KeyboardInterrupt):
            pass
        return 1

    url = "http://%s:%d/index.html" % (HOST, port)
    print("")
    print("  NOVA Draw · 星核之夜")
    print("  --------------------------------")
    print("  抽奖页面：%s" % url)
    print("  保持这个窗口开启；关闭窗口或按 Ctrl+C 可停止服务。")
    print("  如果浏览器没有自动打开，请手动复制上面的地址。")
    print("")
    threading.Timer(0.7, lambda: webbrowser.open(url)).start()

    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止本地服务。")
    finally:
        httpd.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
