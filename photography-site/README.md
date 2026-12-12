# Through My Lens

Copy all files, including `.github`, to the root of your local photography repository. Commit and push to main. In Settings > Pages, select GitHub Actions as Source. Run Publish photography from Actions if needed.

Desktop: place web-ready JPEG/PNG/WebP photos in photos/Travel, photos/Nature, etc., commit and push. The workflow indexes them automatically. Remove GPS metadata before upload.

Browser: open /photography/admin/ and enter a fine-grained token restricted to this repo, Contents read/write. Use a short expiration. Uploads are compressed and re-encoded as JPEG. Never commit or share the token. This is token-based upload, not OAuth login. The upload page is public, but GitHub enforces write permissions. Revoke tokens when no longer needed.

Local preview: python build.py && python -m http.server 8000
