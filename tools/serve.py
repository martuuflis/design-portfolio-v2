"""Static server that mimics GitHub Pages: /foo serves foo.html."""
import http.server, os, sys

ROOT = sys.argv[1]
PORT = int(sys.argv[2])


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def translate_path(self, path):
        p = super().translate_path(path)
        if not os.path.exists(p) and os.path.exists(p + ".html"):
            return p + ".html"
        return p


http.server.ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
