# Moonless Photography

A static photography portfolio published with GitHub Pages.

## Public structure

- `index.html`: selected work
- `places.html`: archive grouped by place, plus optional By iPhone
- `about.html`: short biography, contact, and devices
- `photos/<Place>/`: original or web-ready photographs
- `featured.json`: paths shown on the homepage
- `iphone.json`: paths also shown in By iPhone

## Publishing

GitHub Actions publishes the site. Photo uploads do not trigger a deployment
one by one. The admin page updates `deploy-trigger.txt` once after a batch.

`build.py` creates `gallery.json`, `site-stats.json`, and `sitemap.xml`
for the deployed site.

## Admin

Open `/photography/admin/`.

Use a fine-grained GitHub token restricted to this repository with
Contents read/write permission. The token can be stored in the browser on a
trusted device. Never commit the token.

The admin supports:

- place-based batch uploads
- high-quality web output (up to 4000 px, JPEG 95%)
- original-file uploads
- per-photo upload status
- homepage selection
- By iPhone tagging
- deleting existing photographs

Original-file upload does not re-encode the browser-provided file and may
therefore retain EXIF metadata, including GPS data.

## Local preview

Run:

`python build.py && python -m http.server 8000`
