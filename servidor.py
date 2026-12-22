"""Servidor de rede local do DBD Isométrico. Requer apenas Python 3.9+."""
import ipaddress
import json
import os
from pathlib import Path
import secrets
import socket
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = Path(__file__).resolve().parent
FILES = [
    "index.html", "src/game/game.js", "src/client/lobby.js",
    "src/client/styles/base.css", "src/client/styles/mobile.css",
    "src/client/styles/lobby.css", "src/client/python-room.js",
    "src/server/room.js", "src/server/worker.js", "vendor/qr/qrcode.js",
]
MIME = {".html": "text/html", ".js": "text/javascript", ".css": "text/css"}
TIMEOUT = 6


def local_addresses():
    try:
        entries = socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET)
    except OSError:
        entries = []
    ips = {ipaddress.ip_address(entry[4][0]) for entry in entries}
    return [str(ip) for ip in sorted(ips) if ip.is_private and not ip.is_loopback
            and not ip.is_link_local and not ip.is_unspecified]


class Relay:
    """Route inputs and frames. Only a loopback client can run the simulation."""

    def __init__(self, links):
        self.links = links
        self.lock = threading.Lock()
        self.reset()

    def reset(self):
        self.host = None
        self.last = 0
        self.players = {}
        self.events = []

    def drop(self, key):
        if self.players.pop(key, None) is not None:
            self.events.append({"key": key, "closed": True})

    def exchange(self, path, data, local):
        with self.lock:
            now = time.monotonic()
            if self.host and now - self.last > TIMEOUT:
                self.reset()
            for key, player in list(self.players.items()):
                if now - player["last"] > TIMEOUT:
                    self.drop(key)
            key = data.get("key")
            if key is not None and not isinstance(key, str):
                return 400, {}
            if path in ("/host", "/stop"):
                if not local:
                    return 403, {}
                if path == "/stop":
                    if self.host and key == self.host:
                        self.reset()
                    return 200, {}
                if not self.host and key is None:
                    self.host = secrets.token_urlsafe(24)
                if key is None:
                    if self.last:
                        return 409, {}
                    self.last = now
                    return 200, {"key": self.host, "links": self.links}
                if key != self.host:
                    return 410, {}
                self.last = now
                for item in data.get("out", []):
                    p = self.players.get(item["key"])
                    if p is None:
                        continue
                    if "close" in item:
                        p["close"] = item["close"]
                    elif item["data"]["type"] == "frame":
                        p["frame"] = item["data"]
                    else:
                        p["frame"] = None
                        p["queue"] = p["queue"][-15:] + [item["data"]]
                events, self.events = self.events, []
                return 200, {"events": events}

            if path == "/leave":
                self.drop(key)
                return 200, {}
            if not self.host:
                return 503, {}
            if key is None:
                if len(self.players) >= 12:
                    return 429, {}
                key = secrets.token_urlsafe(24)
                self.players[key] = {"last": now, "queue": [], "frame": None}
            p = self.players.get(key)
            if p is None:
                return 410, {}
            p["last"] = now
            if "close" in p:
                self.drop(key)
                return 200, {"close": p["close"]}
            messages = data.get("messages", [])
            if not isinstance(messages, list) or len(messages) > 16:
                return 400, {}
            if messages and len(self.events) < 256:
                self.events.append({"key": key, "messages": messages, "ping": data.get("ping")})
            queue, p["queue"] = p["queue"], []
            if p["frame"]:
                queue.append(p["frame"])
                p["frame"] = None
            return 200, {"key": key, "messages": queue}


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    disable_nagle_algorithm = True
    timeout = 10

    def log_message(self, *args):
        pass

    def reply(self, status, value, mime="application/json"):
        if not isinstance(value, bytes):
            value = json.dumps(value, separators=(",", ":")).encode()
        self.send_response(status)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Content-Length", str(len(value)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Frame-Options", "DENY")
        self.end_headers()
        self.wfile.write(value)

    def do_GET(self):
        path = self.path.split("?", 1)[0]
        if path in ("/", "/sala"):
            path = "/index.html"
        if self.headers.get("Host") not in self.server.hosts or path not in self.server.assets:
            return self.reply(404, {})
        self.reply(200, self.server.assets[path], MIME[Path(path).suffix])

    def do_POST(self):
        host = self.headers.get("Host")
        if (host not in self.server.hosts or self.headers.get("Origin") != "http://" + host
                or self.path not in ("/host", "/stop", "/play", "/leave")
                or self.headers.get_content_type() != "application/json"):
            self.close_connection = True
            return self.reply(403, {})
        local = ipaddress.ip_address(self.client_address[0]).is_loopback
        try:
            size = int(self.headers.get("Content-Length", -1))
            if not 0 < size <= (524288 if local and self.path == "/host" else 4096):
                self.close_connection = True
                return self.reply(413, {})
            data = json.loads(self.rfile.read(size))
            if not isinstance(data, dict):
                raise ValueError()
            result = self.server.relay.exchange(self.path, data, local)
        except (ValueError, TypeError, KeyError, RecursionError):
            return self.reply(400, {})
        self.reply(*result)


def main():
    port = int(os.environ.get("PORT", "8080"))
    ips = local_addresses()
    links = [f"http://{ip}:{port}/sala" for ip in ips or ["127.0.0.1"]]
    assets = {"/" + name: (ROOT / name).read_bytes() for name in FILES}
    marker = b'<script src="src/client/lobby.js"></script>'
    assets["/index.html"] = assets["/index.html"].replace(
        marker, b'<script src="vendor/qr/qrcode.js"></script>\n'
        b'<script src="src/client/python-room.js"></script>\n' + marker)
    with ThreadingHTTPServer(("0.0.0.0", port), Handler) as http:
        http.hosts = {f"{ip}:{port}" for ip in ["localhost", "127.0.0.1", *ips]}
        http.assets = assets
        http.relay = Relay(links)
        print(f"Computador http://localhost:{port}")
        if ips:
            print("Convites", " ou ".join(links))
        else:
            print("Sem IPv4 de rede privada detectado. Apenas teste local.")
        print("Entre em Multiplayer local no computador e mantenha a aba aberta. Ctrl+C encerra.", flush=True)
        try:
            http.serve_forever()
        except KeyboardInterrupt:
            print("\nSala encerrada.")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, OverflowError) as error:
        raise SystemExit(f"Não foi possível iniciar a sala. Confira a porta e os arquivos. {error}")

