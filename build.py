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

stories_file = Path("stories.json")
stories = json.loads(stories_file.read_text(encoding="utf-8")) if stories_file.exists() else []

urls = [
    "",
    "places.html",
    "stories.html",
    "better-world.html",
    "phone.html",
    "collaborate.html",
    "about.html",
]
urls.extend(
    "place.html?place=" + __import__("urllib.parse").parse.quote(place)
    for place in places
)
urls.extend(
    "stories/%s.html" % story["slug"]
    for story in stories
    if story.get("slug")
)
sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
]
for path in urls:
    sitemap.append("  <url><loc>%s</loc></url>" % escape(BASE + path))
sitemap.append("</urlset>")
Path("sitemap.xml").write_text("\n".join(sitemap) + "\n", encoding="utf-8")

image_sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
    'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
]
for place in places:
    page_url = BASE + "place.html?place=" + __import__("urllib.parse").parse.quote(place)
    image_sitemap.append("  <url>")
    image_sitemap.append("    <loc>%s</loc>" % escape(page_url))
    for photo in photos:
        if photo["category"] != place:
            continue
        image_url = BASE + "/".join(
            __import__("urllib.parse").parse.quote(part)
            for part in photo["path"].split("/")
        )
        image_sitemap.append("    <image:image>")
        image_sitemap.append("      <image:loc>%s</image:loc>" % escape(image_url))
        image_sitemap.append(
            "      <image:title>%s</image:title>"
            % escape("Photograph from " + place + " by Moonless")
        )
        image_sitemap.append("    </image:image>")
    image_sitemap.append("  </url>")
image_sitemap.append("</urlset>")
Path("image-sitemap.xml").write_text(
    "\n".join(image_sitemap) + "\n",
    encoding="utf-8",
)

def story_page(story):
    title = story.get("title", "Story")
    desc = story.get("description", "")
    year = story.get("year", "")
    place = story.get("place", "")
    media = story.get("media", [])
    blocks = []
    for item in media:
        if item.get("type") == "image" and item.get("path"):
            src = "../" + "/".join(
                __import__("urllib.parse").parse.quote(part)
                for part in item["path"].split("/")
            )
            blocks.append(
                '<figure><img src="%s" alt="%s" loading="lazy"></figure>'
                % (src, escape(title))
            )
        elif item.get("type") == "embed" and item.get("url"):
            url = item["url"]
            blocks.append(
                '<div class="video-frame"><iframe src="%s" '
                'title="%s" allow="accelerometer; autoplay; clipboard-write; '
                'encrypted-media; gyroscope; picture-in-picture; web-share" '
                'allowfullscreen></iframe></div>'
                % (escape(url), escape(title))
            )
    return """<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} — Moonless Photography</title>
<meta name="description" content="{desc}">
<link rel="stylesheet" href="../site.css"><link rel="icon" href="../favicon.svg" type="image/svg+xml">
</head><body>
<header class="site-header"><a class="brand" href="../">Moonless</a>
<div class="nav-wrap"><nav class="site-nav"><a href="../">Work</a><a href="../places.html">Places</a><a href="../stories.html">Stories</a><a href="../about.html">About</a><a class="nav-secondary" href="../collaborate.html">Collaborate</a></nav></div></header>
<main class="page-main"><div class="story-meta">{meta}</div><h1 class="page-title">{title}</h1>
<p class="story-desc">{desc}</p><div class="story-media">{media}</div></main>
<footer class="site-footer"><span>© Moonless. All photographs reserved.</span></footer></body></html>""".format(
        title=escape(title), desc=escape(desc),
        meta=escape(" · ".join(x for x in [year, place] if x)),
        media="".join(blocks),
    )

stories_dir = Path("stories")
stories_dir.mkdir(exist_ok=True)
for old in stories_dir.glob("*.html"):
    old.unlink()
for story in stories:
    slug = story.get("slug")
    if slug:
        (stories_dir / (slug + ".html")).write_text(story_page(story), encoding="utf-8")
