"""Static server that mimics GitHub Pages: /foo serves foo.html.
Also exposes POST /admin-push to bake localStorage edits into source files and push to GitHub.

Usage:
    python3 tools/serve.py <root> <port>
"""
import http.server, json, os, re, subprocess, sys

ROOT = sys.argv[1]
PORT = int(sys.argv[2])


# ── Content baking ────────────────────────────────────────────────────────────

def _read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()

def _write(path, text):
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)


def bake_index(content):
    """Update data-editable element inner content in index.html."""
    path = os.path.join(ROOT, "index.html")
    doc = _read(path)
    for key, val in content.items():
        # Match:  data-editable="KEY" ... >ANYTHING<
        pat = r'(data-editable="' + re.escape(key) + r'"[^>]*>)[^<]*(<)'
        doc = re.sub(pat, lambda m: m.group(1) + val + m.group(2), doc)
    _write(path, doc)


def bake_hero_js(content):
    """Update _t('key', 'fallback') calls in assets/hero.js."""
    path = os.path.join(ROOT, "assets", "hero.js")
    doc = _read(path)
    curtain_keys = ["curtain_phrase", "curtain_w1", "curtain_w2", "curtain_w3"]
    for key in curtain_keys:
        if key not in content:
            continue
        val = content[key].replace("'", "\\'")
        pat = r"(_t\('" + re.escape(key) + r"',\s*')[^']*(')"
        doc = re.sub(pat, lambda m, v=val: m.group(1) + v + m.group(2), doc)
    _write(path, doc)


def bake_admin_defaults(content):
    """Update the DEFAULTS object values in admin.html."""
    path = os.path.join(ROOT, "admin.html")
    doc = _read(path)
    for key, val in content.items():
        escaped = val.replace("\\", "\\\\").replace("'", "\\'")
        # keys in DEFAULTS are unquoted:  tagline:  'value'
        pat = r"(\b" + re.escape(key) + r":\s*')[^']*(')"
        doc = re.sub(pat, lambda m, v=escaped: m.group(1) + v + m.group(2), doc)
    _write(path, doc)


def bake_proj_defaults(proj):
    """Update PROJ_DEFAULTS in both admin.html and assets/proj-editable.js."""
    for path in [
        os.path.join(ROOT, "admin.html"),
        os.path.join(ROOT, "assets", "proj-editable.js"),
    ]:
        doc = _read(path)
        # Build new block content
        lines = ["  var PROJ_DEFAULTS = {"]
        slugs = list(proj.keys())
        for i, slug in enumerate(slugs):
            d = proj[slug]
            comma = "" if i == len(slugs) - 1 else ","
            lines.append(f"    '{slug}': {{")
            lines.append(f"      title: \"{d.get('title','')}\",")
            lines.append(f"      desc:  \"{d.get('desc','')}\",")
            lines.append(f"      role:  \"{d.get('role','')}\"")
            lines.append("    }" + comma)
        lines.append("  };")
        new_block = "\n".join(lines)
        # Replace between markers (handle both var and const/let)
        doc = re.sub(
            r"/\* PROJ_DEFAULTS_START \*/.*?/\* PROJ_DEFAULTS_END \*/",
            "/* PROJ_DEFAULTS_START */\n" + new_block + "\n  /* PROJ_DEFAULTS_END */",
            doc,
            flags=re.DOTALL,
        )
        _write(path, doc)


def run_version_assets():
    script = os.path.join(ROOT, "tools", "version_assets.py")
    subprocess.run([sys.executable, "-I", script], check=True, cwd=ROOT)


def git_push(message="Content update from admin"):
    subprocess.run(["git", "add", "."], check=True, cwd=ROOT)
    subprocess.run(
        ["git", "commit", "-m", message, "--allow-empty"],
        check=True, cwd=ROOT,
    )
    subprocess.run(["git", "push"], check=True, cwd=ROOT)


def push_content(data):
    content = data.get("content", {})
    proj    = data.get("proj", {})

    if content:
        bake_index(content)
        bake_hero_js(content)
        bake_admin_defaults(content)

    if proj:
        bake_proj_defaults(proj)

    run_version_assets()
    git_push()


# ── HTTP handler ──────────────────────────────────────────────────────────────

class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def translate_path(self, path):
        p = super().translate_path(path)
        if not os.path.exists(p) and os.path.exists(p + ".html"):
            return p + ".html"
        return p

    def _cors(self):
        self.send_header("Access-Control-Allow-Origin", "http://127.0.0.1:" + str(PORT))
        self.send_header("Access-Control-Allow-Methods", "POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def do_OPTIONS(self):
        if self.path == "/admin-push":
            self.send_response(204)
            self._cors()
            self.end_headers()
        else:
            self.send_error(404)

    def do_POST(self):
        if self.path != "/admin-push":
            self.send_error(404)
            return
        length = int(self.headers.get("Content-Length", 0))
        body   = self.rfile.read(length)
        try:
            data = json.loads(body)
            push_content(data)
            resp = json.dumps({"ok": True}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self._cors()
            self.end_headers()
            self.wfile.write(resp)
        except Exception as exc:
            resp = json.dumps({"ok": False, "error": str(exc)}).encode()
            self.send_response(500)
            self.send_header("Content-Type", "application/json")
            self._cors()
            self.end_headers()
            self.wfile.write(resp)

    def log_message(self, fmt, *args):
        # Suppress noisy GET logs; show POST results
        if self.command in ("POST", "OPTIONS"):
            super().log_message(fmt, *args)


http.server.ThreadingHTTPServer(("127.0.0.1", PORT), H).serve_forever()
