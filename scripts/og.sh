#!/bin/sh
# Genera assets/og.png (la imagen que aparece al compartir el enlace) desde scripts/og.html.
cd "$(dirname "$0")/.."
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --hide-scrollbars \
  --force-device-scale-factor=1 --window-size=1200,630 --virtual-time-budget=3000 \
  --allow-file-access-from-files --screenshot="$PWD/assets/og.png" "file://$PWD/scripts/og.html" 2>/dev/null
python3 -c "from PIL import Image; im=Image.open('assets/og.png'); print(im.size)"
