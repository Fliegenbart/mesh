"""Only serves the local prototype, with an optional, same-origin Ollama chat."""

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import argparse, pathlib, json, webbrowser, urllib.request, threading

APP = pathlib.Path(__file__).with_name("Mesh.html")
from brain import answer

MODEL = "qwen3-embedding:0.6b"
OLLAMA = "http://127.0.0.1:11434/api/"


class LocalOnly(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


client = urllib.request.build_opener(urllib.request.ProxyHandler({}), LocalOnly())
guard = threading.Lock()


def ollama(path, data=None):
    req = urllib.request.Request(
        OLLAMA + path,
        headers={"Content-Type": "application/json"},
        data=None if data is None else json.dumps(data).encode(),
    )
    with client.open(req, timeout=2 if data is None else 55) as r:
        return json.load(r)


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send(self, data, code=200):
        ispage = isinstance(data, bytes)
        body = data if ispage else json.dumps(data, ensure_ascii=False).encode()
        self.send_response(code)
        for k, v in [
            (
                "Content-Type",
                ("text/html" if ispage else "application/json") + "; charset=utf-8",
            ),
            ("Content-Length", str(len(body))),
            ("Cache-Control", "no-store"),
            ("X-Frame-Options", "DENY"),
            ("Referrer-Policy", "no-referrer"),
            ("X-Content-Type-Options", "nosniff"),
        ]:
            self.send_header(k, v)
        self.end_headers()
        try:
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass

    def do_GET(self):
        if self.headers.get("Host") != host:
            return self.send({}, 403)
        if self.path in ["/", "/Mesh.html"]:
            return self.send(APP.read_bytes())
        if self.path == "/ki/status":
            try:
                ok = any(m["name"] == MODEL for m in ollama("tags")["models"])
            except Exception:
                ok = False
            return self.send({"ready": ok})
        self.send({}, 404)

    def do_POST(self):
        if (
            self.headers.get("Host") != host
            or self.headers.get("Origin") != url
            or self.headers.get("X-Mesh") != "lokal"
            or self.path != "/ki/antwort"
            or self.headers.get_content_type() != "application/json"
        ):
            return self.send({}, 403)
        try:
            n = int(self.headers.get("Content-Length", "0"))
            if not 0 < n <= 60000:
                raise ValueError()
            turns = json.loads(self.rfile.read(n))["turns"]
            if not isinstance(turns, list) or not 1 <= len(turns) <= 9:
                raise ValueError()
            if (
                any(
                    not isinstance(m, dict)
                    or set(m) != {"role", "content"}
                    or m["role"] not in ["user", "assistant"]
                    or not isinstance(m["content"], str)
                    or not 1 <= len(m["content"]) <= 2200
                    for m in turns
                )
                or turns[-1]["role"] != "user"
            ):
                raise ValueError()
        except Exception:
            return self.send({}, 400)
        if not guard.acquire(False):
            return self.send({}, 429)
        try:
            self.send(answer(ollama, MODEL, turns))
        except Exception:
            self.send({}, 503)
        finally:
            guard.release()


if __name__ == "__main__":
    args = argparse.ArgumentParser()
    args.add_argument("--open", action="store_true")
    args.add_argument("--port", type=int, default=43893)
    opt = args.parse_args()
    host = "127.0.0.1:" + str(opt.port)
    url = "http://" + host
    if not APP.exists():
        raise SystemExit("Mesh.html fehlt. Bitte zuerst npm run build ausführen.")
    try:
        server = ThreadingHTTPServer(("127.0.0.1", opt.port), Handler)
    except OSError:
        if opt.open:
            try:
                with client.open(url + "/ki/status", timeout=4) as r:
                    if "ready" in json.load(r):
                        webbrowser.open(url)
                        raise SystemExit(0)
            except Exception:
                pass
        raise SystemExit(
            "Dieser Port ist bereits belegt. Falls Mesh schon läuft, öffne " + url
        )
    print("Mesh läuft lokal unter " + url + " · Ctrl+C zum Beenden", flush=True)
    if opt.open:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
