#!/usr/bin/env bash
set -euo pipefail
if ! xdpyinfo -display "$DISPLAY" >/dev/null 2>&1; then
  rm -f /tmp/.X99-lock /tmp/.X11-unix/X99
fi
Xvfb "$DISPLAY" -screen 0 1440x900x24 -nolisten tcp &
for attempt in $(seq 1 50); do
  if xdpyinfo -display "$DISPLAY" >/dev/null 2>&1; then break; fi
  sleep 0.2
done
xdpyinfo -display "$DISPLAY" >/dev/null
openbox &
x11vnc -display "$DISPLAY" -localhost -nopw -forever -shared -rfbport 5900 &
websockify --web /usr/share/novnc 6080 localhost:5900 &
mkdir -p /home/node/.ssh
chmod 700 /home/node/.ssh
if [[ ! -f /home/node/.ssh/lab_ed25519 ]]; then
  ssh-keygen -q -t ed25519 -N '' -f /home/node/.ssh/lab_ed25519
fi
# Chromium's sandbox cannot reliably initialize within a default Linux container.
# Only this isolated demonstration launcher supplies the flag.
exec npm start -- --no-sandbox --disable-gpu
