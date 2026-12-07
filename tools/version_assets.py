"""Refresh the ?v=<content hash> on the hand-written assets linked from the pages.

Run after editing any assets/{footer,process,stack,testimonials,intro,projects}.{css,js}
so visitors get the new file instead of a cached old one:

    python3 -I tools/version_assets.py
"""
import glob, hashlib, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAT = re.compile(r'(assets/(?:background|cursor|footer|hero|process|stack|testimonials|intro|projects|proj-editable)\.(?:css|js))(?:\?v=\w+)?"')


def add(m):
    path = os.path.join(ROOT, m.group(1))
    if not os.path.exists(path):
        return m.group(0)
    v = hashlib.sha1(open(path, "rb").read()).hexdigest()[:8]
    return m.group(1) + "?v=" + v + '"'


for page in sorted(glob.glob(os.path.join(ROOT, "*.html"))):
    doc = open(page, encoding="utf-8").read()
    new = PAT.sub(add, doc)
    if new != doc:
        open(page, "w", encoding="utf-8").write(new)
        print("updated", os.path.basename(page))
