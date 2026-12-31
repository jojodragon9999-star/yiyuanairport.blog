"""Loopback-only preview. Serve files under dist without directory listings."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote, unquote, urlsplit
import sys

ROOT = Path('dist').resolve()

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kw):
        super().__init__(*args, directory=str(ROOT), **kw)

    def log_message(self, *args):
        pass

    def end_headers(self):
        self.send_header("X-Robots-Tag", "noindex, nofollow")
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def missing(self):
        data = (ROOT / '404.html').read_bytes()
        self.send_response(404)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        if self.command == 'GET':
            self.wfile.write(data)
        return None

    def list_directory(self, path):
        return self.missing()

    def send_head(self):
        request = urlsplit(self.path)
        decoded = unquote(request.path)
        if any(s.startswith('.') for s in decoded.split('/')) or '\x00' in decoded or '\\' in decoded:
            return self.missing()
        path = (ROOT / decoded.lstrip('/')).resolve()
        if not path.is_relative_to(ROOT) or not path.exists():
            return self.missing()
        if path.is_dir():
            path = (path / 'index.html').resolve()
        if not path.is_relative_to(ROOT) or not path.is_file():
            return self.missing()
        target = '/' + path.relative_to(ROOT).as_posix()
        if path.name == 'index.html':
            target = target[:-10]
        canonical = quote(target, safe="/-._~")
        if request.path != canonical:
            self.send_response(301)
            self.send_header('Location', canonical + ('?' + request.query if request.query else ''))
            self.send_header('Content-Length', '0')
            self.end_headers()
            return None
        return super().send_head()

def server(port=0):
    return ThreadingHTTPServer(('127.0.0.1', port), Handler)

if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv)>1 else 4321
    if 'noindex' not in (ROOT / "index.html").read_text():
        raise ValueError("Expected private site")
    print(f"http://127.0.0.1:{port}/",flush=True)
    server(port).serve_forever()
