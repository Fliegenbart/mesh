#!/bin/zsh
set -eu
cd "${0:A:h}"
echo 'Nur im vertrauten WLAN mit Testdaten. Gästezugriff über unverschlüsseltes HTTP.'
echo 'Die private Ansicht bleibt auf diesem Mac. Zum Beenden Ctrl+C drücken.'
addr=$(/usr/sbin/ipconfig getifaddr en0 || /usr/sbin/ipconfig getifaddr en1)
exec /usr/bin/python3 server.py --port 43880 --lan "$addr" --open
