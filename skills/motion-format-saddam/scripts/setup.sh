#!/usr/bin/env bash
# Pasang semua kebutuhan skill motion-format-saddam (macOS / Linux).
# Pakai: bash setup.sh
set -euo pipefail
ok(){ printf "  \033[32m✓\033[0m %s\n" "$1"; }
miss(){ printf "  \033[33m•\033[0m %s belum ada, memasang...\n" "$1"; }

OS="$(uname -s)"
echo "== Cek kebutuhan motion-format-saddam ($OS) =="

# Python 3
if command -v python3 >/dev/null; then ok "python3 $(python3 -V 2>&1 | cut -d' ' -f2)"; else
  miss python3
  if [ "$OS" = Darwin ]; then brew install python; else sudo apt-get update && sudo apt-get install -y python3 python3-pip; fi
fi

# ffmpeg
if command -v ffmpeg >/dev/null; then ok "ffmpeg"; else
  miss ffmpeg
  if [ "$OS" = Darwin ]; then
    command -v brew >/dev/null || { echo "Homebrew belum ada. Pasang dulu dari https://brew.sh lalu jalankan ulang."; exit 1; }
    brew install ffmpeg
  else sudo apt-get update && sudo apt-get install -y ffmpeg; fi
fi

# Paket Python
PIP="python3 -m pip install --user -q"
python3 -m pip --version >/dev/null 2>&1 || python3 -m ensurepip --user >/dev/null 2>&1 || true
for pkg in edge-tts playwright numpy; do
  if python3 -c "import ${pkg//-/_}" 2>/dev/null; then ok "$pkg"; else miss "$pkg"; $PIP "$pkg" 2>/dev/null || $PIP --break-system-packages "$pkg"; fi
done

# Node.js (untuk peta asli, opsional)
if command -v node >/dev/null; then ok "node $(node -v)"; else echo "  • node belum ada (hanya perlu untuk peta). macOS: brew install node · Linux: sudo apt-get install -y nodejs npm"; fi

# Font CJK untuk subtitle Mandarin/Jepang/Korea (Linux saja; macOS sudah punya)
if [ "$OS" != Darwin ]; then
  if fc-list 2>/dev/null | grep -qi "Noto Sans CJK"; then ok "font CJK"; else miss "font CJK"; sudo apt-get install -y fonts-noto-cjk || true; fi
fi

# Chromium untuk Playwright
if python3 - <<'PY' 2>/dev/null
from playwright.sync_api import sync_playwright
with sync_playwright() as p: p.chromium.launch().close()
PY
then ok "chromium (playwright)"; else miss "chromium"; python3 -m playwright install chromium; fi

# Tes suara (butuh internet)
if python3 -m edge_tts --text "tes" --voice id-ID-ArdiNeural --write-media /tmp/_mf_tts.mp3 >/dev/null 2>&1 && [ -s /tmp/_mf_tts.mp3 ]; then
  ok "edge-tts tersambung ke server suara"
else
  echo "  ! edge-tts terpasang, tapi server suara tidak terjangkau. Video tetap bisa dibuat tanpa VO."
fi
echo "== Siap dipakai =="
