"""Validate the committed self-contained artifact, without executing the game."""
from html.parser import HTMLParser
from pathlib import Path
import subprocess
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

p = Artifact(); p.feed(Path('index.html').read_text())
required = {'title', 'start', 'hud', 'caption', 'choices', 'ending', 'replay', 'sound', 'full'}
if required - p.ids: raise ValueError('missing controls: ' + ', '.join(sorted(required - p.ids)))
if p.canvases != 1 or not p.scripts: raise ValueError('expected canvas and embedded JavaScript')
with tempfile.TemporaryDirectory() as tmp:
    for i, script in enumerate(p.scripts):
        target = Path(tmp) / (str(i) + '.mjs'); target.write_text(script)
        subprocess.run(['node', '--check', str(target)], check=True)
print('Artifact structure and embedded JavaScript syntax pass. Gameplay is a separate manual gate.')
