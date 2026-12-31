"""An explicitly launched, single-user, time-limited test of the existing local weights.
No public endpoint, no paid inference API, and no docker operations on the other services.
"""

import argparse
import json
import os
import re
import shlex
import signal
import subprocess
import time
import webbrowser
from start import PAGE, create_server, reopen
from dialog import DialogError

# The private test host and the stopped source container are configured locally.
# Never take either from a browser request or store them in the repository.
SSH = [
    "ssh",
    "-T",
    "-o",
    "BatchMode=yes",
    "-o",
    "StrictHostKeyChecking=yes",
    "-o",
    "ForwardAgent=no",
    "-o",
    "ClearAllForwardings=yes",
    "-o",
    "ConnectTimeout=7",
]
RUN = r"""set -euo pipefail
name=mesh-dialog-auf-zeit
[ -z "$(docker ps -aq --filter name=^/mesh-dialog-auf-zeit$)" ]
[ -z "$(docker ps -q --filter label=project=mesh-temporary-synthetic)" ]
test "$(docker inspect -f '{{.State.Status}}' "$1")" = exited
test "$(docker inspect -f '{{.State.Health.Status}}' mesh-pilot-app-1)" = healthy
test "$(nvidia-smi --query-gpu=memory.free --format=csv,noheader,nounits -i 0)" -gt 17700
test "$(nvidia-smi --query-gpu=utilization.gpu --format=csv,noheader,nounits -i 0)" -lt 12
test "$(awk '/MemAvailable:/{print $2}' /proc/meminfo)" -gt 32000000
image=$(docker inspect -f '{{.Image}}' "$1")
test "$image" = "sha256:ffb2d59b1c059a5bd8d781320c9f5189de8293693b7d95da54befddaa54abf52"
cache=$(docker inspect -f '{{range .Mounts}}{{if eq .Destination "/root/.cache/huggingface"}}{{.Source}}{{end}}{{end}}' "$1")
p="$cache/hub/models--Qwen--Qwen3.5-9B"
rev=$(cat "$p/refs/main")
test "$rev" = "c202236235762e1c871ad0ccb60c8ee5ba337b9a"
test -f "$p/snapshots/$rev/model.safetensors-00004-of-00004.safetensors"
docker run -d --rm --pull=never --network none --name "$name" --label project=mesh-private-test --log-driver none --gpus device=0 --shm-size=2g --cpus=4 --memory=26g --pids-limit=512 --security-opt no-new-privileges --cap-drop=ALL --mount "type=bind,src=$p,dst=/mesh-model,readonly" -e HF_HUB_OFFLINE=1 -e TRANSFORMERS_OFFLINE=1 -e VLLM_NO_USAGE_STATS=1 -e DO_NOT_TRACK=1 -e VLLM_LOGGING_LEVEL=WARNING -e VLLM_WORKER_MULTIPROC_METHOD=spawn --entrypoint /usr/bin/timeout "$image" --signal=INT --kill-after=20s 900s vllm serve "/mesh-model/snapshots/$rev" --served-model-name mesh-qwen --host 127.0.0.1 --port 8000 --language-model-only --quantization fp8 --dtype bfloat16 --max-model-len 4096 --gpu-memory-utilization 0.63 --max-num-seqs 2 --max-num-batched-tokens 1024 --enforce-eager --no-enable-prefix-caching --disable-uvicorn-access-log"""
CHECK = """import http.client
connection=http.client.HTTPConnection('127.0.0.1',8000,timeout=2)
connection.request('GET','/health')
if connection.getresponse().status==200: print('ready')"""
RELAY = """import http.client,sys
data=sys.stdin.buffer.read(36000)
conn=http.client.HTTPConnection('127.0.0.1',8000,timeout=15)
conn.request('POST','/v1/chat/completions',data,{'Content-Type':'application/json'})
r=conn.getresponse()
if r.status==200: sys.stdout.buffer.write(r.read(65536))"""


def test_target(variable):
    value = os.environ.get(variable, "")
    if not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9_.-]{0,126}", value):
        raise DialogError(
            f"Lokale Testkonfiguration fehlt oder ist ungültig ({variable})."
        )
    return value


def ssh(command, body=b"", timeout=28):
    try:
        job = subprocess.run(
            SSH + [test_target("MESH_TEST_SSH_ALIAS"), command],
            input=body,
            capture_output=True,
            timeout=timeout,
            check=True,
        )
        return job.stdout.strip()
    except (OSError, subprocess.SubprocessError) as err:
        raise DialogError("SSH-Probe nicht verfügbar") from err


class Probe:
    def __init__(self):
        self.cid = None
        self.until = 0
        self.ready = False

    def start(self):
        if self.cid:
            raise DialogError("Probe läuft bereits")
        start = time.monotonic()
        source = test_target("MESH_TEST_MODEL_CONTAINER")
        command = shlex.join(["bash", "-c", RUN, "mesh-probe", source])
        out = ssh(command, timeout=35)
        if not re.fullmatch(b"[a-f0-9]{64}", out):
            raise DialogError("Keine eindeutige Testinstanz")
        self.cid = out.decode("ascii")
        self.until = start + 885
        print(
            "Das Modell startet ohne Netzwerk. Das kann zwei bis drei Minuten dauern.",
            flush=True,
        )
        # One bounded readiness loop on the host. Output contains no request or model content.
        check = "docker exec " + self.cid + " python3 -c " + shlex.quote(CHECK)
        script = (
            "for i in $(seq 1 50); do docker ps -q --no-trunc --filter id="
            + self.cid
            + " | grep -Fxq "
            + self.cid
            + " || exit 2; "
            + check
            + " 2>/dev/null && exit 0; sleep 4; done; exit 1"
        )
        if ssh("bash -c " + shlex.quote(script), timeout=260) != b"ready":
            raise DialogError("Die Probe ist nicht bereit")
        self.ready = True

    def active(self):
        return bool(self.ready and self.cid and time.monotonic() < self.until)

    def exchange(self, body):
        if not self.active() or len(body) > 35000:
            raise DialogError("Probe abgelaufen")
        # Only the constant client is in the command. The model input travels on stdin.
        response = ssh(
            "docker exec -i " + self.cid + " python3 -c " + shlex.quote(RELAY), body
        )
        if not response or not self.active():
            raise DialogError("Keine Antwort")
        return json.loads(response)

    def close(self):
        self.ready = False
        if not self.cid:
            return
        cid = self.cid
        command = (
            """set -eu
id="""
            + cid
            + """
if docker ps -q --no-trunc --filter id="$id" | grep -Fxq "$id"; then
  test "$(docker inspect -f '{{.Name}}' "$id")" = /mesh-dialog-auf-zeit
  test "$(docker inspect -f '{{.Config.Labels.project}}' "$id")" = mesh-private-test
  docker stop -t 18 "$id" >/dev/null
fi"""
        )
        try:
            ssh(command, timeout=31)
            print("Die GPU-Probe ist beendet.", flush=True)
        except DialogError:
            print(
                "Abschaltung über SSH nicht bestätigt. Der Timer im Container begrenzt die Laufzeit unabhängig davon.",
                flush=True,
            )
        self.cid = None


def main():
    parser = argparse.ArgumentParser(
        description="Persönliche Mesh-Modellprobe. Maximal 15 Minuten ab Containerstart."
    )
    parser.add_argument(
        "--start",
        action="store_true",
        help="Temporären, GPU-begrenzten Container auf dem eigenen Server starten.",
    )
    parser.add_argument("--open", action="store_true", help="Im Browser anzeigen.")
    args = parser.parse_args()
    if not args.start:
        parser.print_help()
        return
    if not PAGE.is_file():
        raise SystemExit("Das HTML fehlt. Im Quellordner node build.mjs ausführen.")
    probe = Probe()

    def finish(*args):
        raise KeyboardInterrupt

    signal.signal(signal.SIGTERM, finish)
    signal.signal(signal.SIGHUP, finish)
    try:
        with create_server(43895, "hetzner", bridge=probe) as server:
            print(
                "Prüfe SSH-Zugang, Modellstand und freien Grafikspeicher. Es wird kein Dienst umgeschaltet.",
                flush=True,
            )
            probe.start()
            url = "http://127.0.0.1:43895/"
            print("Mesh · Qwen auf Hetzner ist bereit. " + url, flush=True)
            print(
                "Bitte nur mit erfundenen Testdaten. Zum vorzeitigen Beenden Ctrl+C drücken.",
                flush=True,
            )
            if args.open:
                webbrowser.open(url)
            server.timeout = 1
            while probe.active():
                server.handle_request()
    except KeyboardInterrupt:
        print("Probe wird beendet.", flush=True)
    except DialogError as error:
        raise SystemExit(
            str(error)
            + ". Prüfe SSH, vorhandenes Modell und GPU-Kapazität. Die lokale Werkstatt bleibt nutzbar."
        ) from None
    except OSError:
        if args.open and reopen(43895, "hetzner"):
            return
        raise SystemExit("Der lokale Port ist belegt oder nicht erreichbar.") from None
    finally:
        probe.close()


if __name__ == "__main__":
    main()
