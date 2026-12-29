#!/bin/zsh
set -eu
cd "${0:A:h}"
if /usr/bin/curl -fs --max-time 1 'http://127.0.0.1:43870/' | grep -q '<title>Mesh · Fragen</title>'; then
  exec /usr/bin/open 'http://127.0.0.1:43870/'
fi
exec /usr/bin/python3 server.py --open
