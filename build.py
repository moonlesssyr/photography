import json
from pathlib import Path
from xml.sax.saxutils import escape

ROOT = Path(".")
BASE = "https://moonlesssyr.github.io/photography/"
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".avif"}

photos = []
for p in sorted(Path("photos").rglob("*")):
    if p.is_file() and p.suffix.lower() in EXTS:
        place = p.parent.name if p.parent.name != "photos" else "Unsorted"
        photos.append({
            "path": p.as_posix(),
            "title": p.stem,
            "category": place,
        })

Path("gallery.json").write_text(
    json.dumps(photos, ensure_ascii=False, indent=2) + "\n",
    encoding="utf-8",
)

places = sorted({p["category"] for p in photos})
Path("site-stats.json").write_text(
    json.dumps(
        {"photographs": len(photos), "places": len(places)},
        ensure_ascii=False,
        indent=2,
    ) + "\n",
    encoding="utf-8",
)

urls = ["", "places.html", "about.html"]
sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
]
for path in urls:
    sitemap.append("  <url><loc>%s</loc></url>" % escape(BASE + path))
sitemap.append("</urlset>")
Path("sitemap.xml").write_text("\n".join(sitemap) + "\n", encoding="utf-8")
