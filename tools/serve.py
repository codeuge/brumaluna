# python3 tools/serve.py -> http://127.0.0.1:8791 (il browser ricontrolla sempre se i file sono cambiati)
import functools, http.server, os
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def log_message(self, *a): pass
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
http.server.ThreadingHTTPServer(('127.0.0.1', 8791), functools.partial(H, directory=root)).serve_forever()
