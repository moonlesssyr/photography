import json
from pathlib import Path

photos = []
for p in sorted(Path("photos").rglob("*")):
    if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp", ".avif"}:
        place = p.parent.name if p.parent.name != "photos" else "Unsorted"
        photos.append({
            "path": p.as_posix(),
            "title": p.stem,
            "category": place,
        })

Path("gallery.json").write_text(
    json.dumps(photos, ensure_ascii=False),
    encoding="utf-8",
)
