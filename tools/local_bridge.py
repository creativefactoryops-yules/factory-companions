#!/usr/bin/env python3
"""Factory Companions local bridge (2.3.6) — makes Phone Ollama reachable from Android Chrome.

Why this exists
---------------
The app is served over HTTPS from GitHub Pages, while Ollama listens on http://localhost:11434.
In Chrome 142+ a request from a public HTTPS page to loopback is a *Local Network Access*
request: Chrome blocks it unless the user grants the "Local network access" permission, and
Ollama separately needs `OLLAMA_ORIGINS='*'` because the page is a cross-origin caller.

This bridge sidesteps all of it: it binds 127.0.0.1:8787 and serves

  /            the app, proxied from https://creativefactoryops-yules.github.io/factory-companions/
  /ollama/*    Ollama, proxied to http://127.0.0.1:11434/*  (streamed; same-origin for the page)
  /bridge-info JSON marker the page uses to recognise local mode

Open http://localhost:8787/ in Chrome. Page and Ollama now share one loopback origin — no
mixed content, no Local Network Access prompt, no CORS, and no OLLAMA_ORIGINS needed.

Run in Termux (zero dependencies, Python 3 stdlib only):

  curl -fsSL https://raw.githubusercontent.com/creativefactoryops-yules/factory-companions/main/tools/local_bridge.py | python3 -

Keep it running while you chat; Ctrl+C stops it. Env overrides: FC_BRIDGE_PORT (8787),
OLLAMA_HOST (http://127.0.0.1:11434), FC_APP_ORIGIN, FC_APP_BASE.
"""
import http.client
import json
import os
import ssl
import sys
import urllib.parse
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get("FC_BRIDGE_PORT", "8787"))
APP_ORIGIN = os.environ.get("FC_APP_ORIGIN", "https://creativefactoryops-yules.github.io").rstrip("/")
APP_BASE = os.environ.get("FC_APP_BASE", "/factory-companions").rstrip("/")


def _norm_ollama(v):
    v = (v or "").strip().rstrip("/")
    if not v.startswith(("http://", "https://")):
        v = "http://" + v
    return v


OLLAMA_HOST = _norm_ollama(os.environ.get("OLLAMA_HOST", "http://127.0.0.1:11434"))
LOCAL_ORIGIN = "http://localhost:%d" % PORT
PAGE_URL = "http://localhost:%d/" % PORT

HOP_HEADERS = {
    "connection", "keep-alive", "proxy-authenticate", "proxy-authorization", "te",
    "trailer", "transfer-encoding", "upgrade", "content-encoding",
}


def _open(url, method="GET", headers=None, body=None, timeout=30):
    u = urllib.parse.urlsplit(url)
    if u.scheme == "https":
        conn = http.client.HTTPSConnection(u.hostname, u.port or 443, timeout=timeout,
                                           context=ssl.create_default_context())
    else:
        conn = http.client.HTTPConnection(u.hostname, u.port or 80, timeout=timeout)
    path = u.path or "/"
    if u.query:
        path += "?" + u.query
    conn.request(method, path, body=body, headers=headers or {})
    return conn, conn.getresponse()


def _ollama_status():
    try:
        conn, resp = _open(OLLAMA_HOST + "/api/tags", timeout=3)
        raw = resp.read(200000)
        conn.close()
        if resp.status != 200:
            return "answered HTTP %d" % resp.status
        data = json.loads(raw or b"{}")
        names = [str(m.get("name") or m.get("id") or "") for m in (data.get("models") or data.get("data") or [])]
        return "up (%d model%s%s)" % (len(names), "" if len(names) == 1 else "s",
                                      ": " + ", ".join(names[:6]) if names else "")
    except Exception as e:
        return "not reachable (%s: %s)" % (type(e).__name__, e)


class Handler(BaseHTTPRequestHandler):
    # HTTP/1.0-style close per request: streaming responses need no chunk framing, and
    # localhost connections are cheap. (The browser still reuses its own connections to us
    # only when we send Content-Length; otherwise it opens a new one — fine.)
    protocol_version = "HTTP/1.0"
    server_version = "FCBridge/2.3.6"

    def log_message(self, fmt, *args):
        try:
            sys.stderr.write("[bridge] %s\n" % (fmt % args))
        except Exception:
            pass

    # ---- helpers ---------------------------------------------------------
    def _json(self, code, obj):
        data = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def _read_body(self):
        length = self.headers.get("Content-Length")
        if not length:
            return None
        try:
            n = int(length)
        except ValueError:
            return None
        if n <= 0:
            return b""
        return self.rfile.read(n)

    def _relay(self, conn, resp, extra_headers=None):
        """Stream an upstream response to the browser, chunk by chunk."""
        self.send_response(resp.status)
        passthrough = {"content-type", "content-length", "content-range", "accept-ranges",
                       "etag", "last-modified", "cache-control"}
        for k, v in resp.getheaders():
            if k.lower() in passthrough:
                self.send_header(k, v)
        for k, v in (extra_headers or {}).items():
            self.send_header(k, v)
        self.send_header("Connection", "close")
        self.end_headers()
        if self.command == "HEAD":
            return
        try:
            while True:
                chunk = resp.read1(8192)
                if not chunk:
                    break
                self.wfile.write(chunk)
                self.wfile.flush()
        except (BrokenPipeError, ConnectionResetError):
            pass  # browser cancelled (e.g. user stopped the reply)
        finally:
            try:
                conn.close()
            except Exception:
                pass

    # ---- routes ----------------------------------------------------------
    def _handle(self):
        parsed = urllib.parse.urlsplit(self.path)
        path, query = parsed.path or "/", parsed.query

        if path == "/bridge-info":
            self._json(200, {"bridge": True, "ollama": "/ollama", "app": APP_BASE, "port": PORT})
            return

        if path == "/ollama" or path.startswith("/ollama/"):
            rest = path[len("/ollama"):] or "/"
            target = OLLAMA_HOST + rest + ("?" + query if query else "")
            body = self._read_body() if self.command in ("POST", "PUT", "PATCH") else None
            hdrs = {"Accept": self.headers.get("Accept", "*/*"), "Connection": "close"}
            for h in ("Content-Type", "Authorization"):
                if self.headers.get(h):
                    hdrs[h] = self.headers.get(h)
            try:
                conn, resp = _open(target, method=self.command, headers=hdrs, body=body, timeout=600)
            except Exception as e:
                self._json(502, {"error": "bridge: Ollama not reachable at %s (%s: %s)" % (OLLAMA_HOST, type(e).__name__, e)})
                return
            self._relay(conn, resp, {"Cache-Control": "no-store",
                                     "Access-Control-Allow-Origin": "*",
                                     "Access-Control-Allow-Private-Network": "true"})
            return

        # everything else: the static app, proxied from the GitHub Pages origin
        rel = path
        if APP_BASE and rel.startswith(APP_BASE):
            rel = rel[len(APP_BASE):] or "/"
        if rel == "/":
            rel = "/index.html"
        target = APP_ORIGIN + APP_BASE + rel + ("?" + query if query else "")
        hdrs = {"Accept": self.headers.get("Accept", "*/*"), "Connection": "close",
                "User-Agent": self.headers.get("User-Agent", "FCBridge")}
        for h in ("Range", "If-None-Match", "If-Modified-Since"):
            if self.headers.get(h):
                hdrs[h] = self.headers.get(h)
        try:
            conn, resp = _open(target, method=self.command, headers=hdrs, timeout=60)
        except Exception as e:
            self._json(502, {"error": "bridge: app origin not reachable (%s: %s)" % (type(e).__name__, e),
                             "hint": "Check the phone's internet connection, then reload."})
            return
        self._relay(conn, resp)

    def do_GET(self):
        self._handle()

    def do_HEAD(self):
        self._handle()

    def do_POST(self):
        self._handle()

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, HEAD, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.end_headers()


def main():
    try:
        srv = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    except OSError as e:
        print("[bridge] cannot bind 127.0.0.1:%d — %s" % (PORT, e))
        print("[bridge] is another bridge already running? (open %s)" % PAGE_URL)
        sys.exit(1)
    srv.daemon_threads = True
    print("Factory Companions local bridge 2.3.6")
    print("  app     -> %s  (open %s in Chrome)" % (APP_ORIGIN + APP_BASE + "/", PAGE_URL))
    print("  ollama  -> %s  (proxied at /ollama)" % OLLAMA_HOST)
    print("  Ollama right now: %s" % _ollama_status())
    print("Keep this running while you chat. Ctrl+C stops it.", flush=True)
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\n[bridge] stopped")
    finally:
        srv.server_close()


if __name__ == "__main__":
    main()
