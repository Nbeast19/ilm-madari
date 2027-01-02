"""Run python3 build-page.py after editing the page, its scripts or its styles."""
from pathlib import Path
from hashlib import sha256
import re

root=Path(__file__).resolve().parent
def read(name):
    return (root/name).read_text(encoding='utf-8')

def inline(m):
    name=m.group(1)
    tag='style' if name.endswith('.css') else 'script'
    code=read(name)
    if '</'+tag in code.lower():
        raise ValueError(name)
    return '<'+tag+'>/* '+name+' */\n'+code+'\n</'+tag+'>'

page=re.sub(r'<!-- inline ([\w./-]+) -->',inline,read('index.source.html'))
(root/'index.html').write_text(page,encoding='utf-8')
checks=root/'mac/checksums.sha256'
files=set(line.split('  ',1)[1] for line in checks.read_text().splitlines())
files.update(('index.source.html','graph-load.js','build-page.py'))
checks.write_text(''.join(sha256((root/f).read_bytes()).hexdigest()+'  '+f+'\n' for f in sorted(files)))

