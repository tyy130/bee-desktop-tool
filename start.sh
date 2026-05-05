#!/usr/bin/env bash
set -euo pipefail

cd /home/tyler/Projects/bee-desktop-tool

if ! ss -ltn 2>/dev/null | grep -q ':4927 '; then
  nohup npm start > /tmp/bee-desktop-tool.log 2>&1 &
  sleep 1
fi

xdg-open http://127.0.0.1:4927 >/dev/null 2>&1 &
