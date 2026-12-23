"""Validate the self-contained artifact(s), without executing the game.

Checks index.html (the playable reference) and, if present, dist/index.html (the build output).
Pass paths as arguments to check other files.
"""
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess
import sys
import tempfile

class Artifact(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids = set(); self.scripts = []; self.script = None; self.canvases = 0
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            if a['id'] in self.ids: raise ValueError('duplicate id: ' + a['id'])
            self.ids.add(a['id'])
        if tag == 'canvas': self.canvases += 1
        if tag == 'script':
            if a.get('src'): raise ValueError('external script: self-contained artifact expected')
            self.script = []
    def handle_data(self, data):
        if self.script is not None: self.script.append(data)
    def handle_endtag(self, tag):
        if tag == 'script' and self.script is not None:
            self.scripts.append(''.join(self.script)); self.script = None

def check(path):
    text = Path(path).read_text()
    p = Artifact(); p.feed(text)
    required = {'title', 'start', 'hud', 'caption', 'choices', 'ending', 'replay', 'sound', 'full'}
    if required - p.ids: raise ValueError(path + ': missing controls: ' + ', '.join(sorted(required - p.ids)))
    if p.canvases != 1 or not p.scripts: raise ValueError(path + ': expected canvas and embedded JavaScript')
    if re.search(r'<link[^>]+rel=["\']?stylesheet', text) or re.search(r'url\((?!data:)["\']?(?:https?:)?//', text):
        raise ValueError(path + ': external stylesheet or font: self-contained artifact expected')
    if 'SIL OPEN FONT LICENSE' not in text or 'The MIT License' not in text:
        raise ValueError(path + ': font (OFL) or three.js (MIT) licence notice missing')
    with tempfile.TemporaryDirectory() as tmp:
        for i, script in enumerate(p.scripts):
            target = Path(tmp) / (str(i) + '.mjs'); target.write_text(script)
            subprocess.run(['node', '--check', str(target)], check=True)
    print(path + ': structure, licence notices and embedded JavaScript syntax pass.')

paths = sys.argv[1:] or ['index.html'] + (['dist/index.html'] if Path('dist/index.html').exists() else [])
for path in paths:
    check(path)
print('Gameplay is a separate gate: npm run playthrough.')
