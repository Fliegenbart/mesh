"""Local-only Mesh workshop. No pilot sessions, files, company endpoint or remote fallback."""

import argparse
import http.client
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import threading
import webbrowser
from dialog import predict, DialogError, focus

HERE = Path(__file__).resolve().parent
PAGE = (
    HERE / "Mesh-Werkstatt.html"
    if (HERE / "Mesh-Werkstatt.html").is_file()
    else HERE / "dist" / "Mesh-Werkstatt.html"
)
ENGINES = {
    "ollama": (11434, "/api/tags", "qwen3-vl:2b-instruct"),
    "vllm": (8000, "/v1/models", "mesh-qwen"),
}
gate = threading.BoundedSemaphore(2)


def available(engine):
    if engine not in ENGINES:
        return False
    port, path, model = ENGINES[engine]
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=2)
    try:
        conn.request("GET", path)
        resp = conn.getresponse()
        if resp.status != 200:
            return False
        obj = json.loads(resp.read(262144))
        return any(
            isinstance(i, dict)
            and (i.get("name") if engine == "ollama" else i.get("id")) == model
            for i in obj["models" if engine == "ollama" else "data"]
        )
    except (OSError, ValueError, TypeError, KeyError, http.client.HTTPException):
        return False
    finally:
        conn.close()


class Handler(BaseHTTPRequestHandler):
    server_version = "Mesh-Werkstatt"
    sys_version = ""

    def log_message(self, *a):
        pass

    def setup(self):
        super().setup()
        self.connection.settimeout(8)

    def send_body(self, data, status=200):
        html = isinstance(data, bytes)
        body = data if html else json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header(
            "Content-Type",
            ("text/html" if html else "application/json") + "; charset=utf-8",
        )
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Mesh-Local", self.server.engine)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header(
            "Permissions-Policy", "camera=(), microphone=(), geolocation=()"
        )
        self.send_header(
            "Content-Security-Policy",
            "frame-ancestors 'none'; object-src 'none'; base-uri 'none'",
        )
        self.end_headers()
        self.wfile.write(body)

    def acceptable(self, write=False):
        host = "127.0.0.1:" + str(self.server.server_address[1])
        if self.headers.get("Host") != host:
            return False
        if (
            self.headers.get("Sec-Fetch-Site", "same-origin") == "cross-site"
            and self.path != "/"
        ):
            return False
        return not write or (
            self.headers.get("Origin") == "http://" + host
            and self.headers.get("X-Mesh-Werkstatt") == "gespraech"
            and self.headers.get_content_type() == "application/json"
            and not self.headers.get("Transfer-Encoding")
            and len(self.headers.get_all("Content-Length", [])) == 1
        )

    def do_GET(self):
        if not self.acceptable():
            return self.send_body({}, 403)
        if self.path == "/":
            return self.send_body(PAGE.read_bytes())
        engine = self.server.engine
        if self.path == "/api/modell":
            if engine == "hetzner":
                return self.send_body(
                    {"engine": engine if self.server.bridge.active() else "off"}
                )
            return self.send_body({"engine": engine if available(engine) else "off"})
        return self.send_body({}, 404)

    def do_POST(self):
        if not self.acceptable(True):
            return self.send_body({}, 403)
        if self.path != "/api/gespraech":
            return self.send_body({}, 404)
        length = self.headers.get("Content-Length", "")
        if (
            not length.isascii()
            or not length.isdigit()
            or len(length) > 5
            or not (1 <= int(length) <= 16000)
        ):
            return self.send_body({}, 413)
        try:
            data = json.loads(self.rfile.read(int(length)))
            if not isinstance(data, dict) or set(data) != {
                "engine",
                "turns",
                "kind",
                "consent",
            }:
                raise ValueError()
            engine = self.server.engine
            if data["consent"] is not True or data["engine"] != engine:
                return self.send_body({}, 403)
            if engine not in ENGINES and engine != "hetzner":
                return self.send_body({}, 503)
            if not gate.acquire(False):
                return self.send_body({}, 429)
            try:
                model = "vllm" if engine == "hetzner" else engine
                relay = self.server.bridge.exchange if engine == "hetzner" else None
                reply = predict(data["turns"], data["kind"], model, relay=relay)
                res = {"text": reply, "engine": engine}
                if data["kind"] == "ask":
                    res["focus"] = focus(data["turns"], reply, model, relay=relay)
            finally:
                gate.release()
            return self.send_body(res)
        except (ValueError, RecursionError, TypeError):
            return self.send_body({}, 400)
        except DialogError:
            return self.send_body({}, 503)


class Server(ThreadingHTTPServer):
    daemon_threads = True

    def handle_error(self, request, client_address):
        # A closed tab may break the response. Never dump a body or model error.
        pass


def create_server(port, engine, bridge=None):
    if engine not in ("off", "ollama", "vllm") and not (engine == "hetzner" and bridge):
        raise ValueError("Modell")
    srv = Server(("127.0.0.1", port), Handler)
    srv.engine = engine
    srv.bridge = bridge
    return srv


def reopen(port, engine):
    """Only reopen an existing instance of this local app with the requested engine."""
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=2)
    try:
        conn.request("GET", "/")
        result = conn.getresponse()
        if result.status != 200 or result.getheader("X-Mesh-Local") != engine:
            return False
        result.read(3500000)
    except (OSError, http.client.HTTPException):
        return False
    finally:
        conn.close()
    webbrowser.open("http://127.0.0.1:" + str(port) + "/")
    return True


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--engine", choices=("off", "ollama", "vllm"), default="ollama")
    parser.add_argument("--port", type=int, default=43894)
    parser.add_argument("--open", action="store_true")
    args = parser.parse_args()
    if not PAGE.is_file():
        raise SystemExit(
            "Das HTML fehlt. Im Quellordner bitte zuerst node build.mjs ausführen."
        )
    try:
        handle = create_server(args.port, args.engine)
    except OSError:
        if args.open and reopen(args.port, args.engine):
            raise SystemExit(0)
        raise SystemExit(
            "Port belegt. Bitte die bereits laufende Werkstatt öffnen oder einen anderen Port angeben."
        ) from None
    with handle as server:
        url = "http://127.0.0.1:" + str(server.server_port) + "/"
        print("Mesh · Werkstatt auf " + url + "   Ctrl+C zum Beenden.", flush=True)
        if args.open:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
