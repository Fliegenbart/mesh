ARG BASE=python:3.13-slim
FROM ${BASE}
USER root
ARG PREINSTALLED=0
ENV HOME=/tmp PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app/pilot
COPY pilot/requirements.txt ./
RUN if [ "$PREINSTALLED" = 1 ]; then python -m pip check; else pip install --no-cache-dir -r requirements.txt; fi && mkdir -p /data && chown 10001:10001 /data
COPY static/icons.js static/common.js static/language.js static/style.css static/stream.css static/mark.svg static/faden.webp static/klein.webp /app/static/
COPY pilot/build/dialog_core.py pilot/teamwork.py pilot/conversation.py ./
COPY pilot/pilot.py pilot/circle.py pilot/pilot.js pilot/pilot.css pilot/themes.js pilot/index.html pilot/impressum.html pilot/datenschutz.html ./
COPY pilot/dist/ ./dist/
USER 10001:10001
CMD ["sh","-ec","python pilot.py init && exec gunicorn --bind 0.0.0.0:8000 --workers 2 --threads 4 --timeout 30 --graceful-timeout 7 --umask 077 pilot:app"]
