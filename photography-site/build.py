import json
from pathlib import Path
photos = []
for p in sorted(Path('photos').rglob('*')):
    if p.is_file() and p.suffix.lower() in {'.jpg', '.jpeg', '.png', '.webp', '.avif'}:
        photos.append(dict(path=p.as_posix(), title=p.stem.replace('-', ' ').replace('_', ' '), category=p.parent.name if p.parent.name != 'photos' else 'Unsorted'))
Path('gallery.json').write_text(json.dumps(photos, ensure_ascii=False), encoding='utf-8')
