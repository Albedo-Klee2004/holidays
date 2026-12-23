# A little winter story

A lightweight, static Christmas experience built with plain HTML, CSS, and JavaScript modules. It works on GitHub Pages and needs no server, build step, database, or runtime dependency.

## Run locally

Because browsers restrict JavaScript modules opened directly as `file://`, serve the project folder with any static file server, then open its local URL. For example, with Python installed:

```sh
python -m http.server 8000
```

Open `http://localhost:8000/` for the public experience and `http://localhost:8000/owner/` for the owner studio.

## Customize and publish

1. Open `/owner/` and enter the casual default PIN `1225`.
2. Edit the messages, optional image/audio URLs, and motion settings. **Save changes** stores them only in this browser's LocalStorage.
3. Use **Preview** to check the public scenes with those saved settings.
4. Choose **Download publish file**. This creates a `published-config.js` file containing the current settings.
5. Replace the repository's `content/published-config.js` with that download and commit/push the change. GitHub Pages will then publish those settings for every visitor.

The public page reads the shipped `content/published-config.js` as its default. A valid customization in LocalStorage overrides it in that same browser, so clear the site's storage to check the deployed default. LocalStorage is private to the browser and device; it is not shared with visitors and is not a publishing mechanism.

Use **Export JSON** for a portable backup, or **Import JSON** to load one. **Restore defaults** removes this browser's saved content; it does not edit the shipped publishing file. Image and music URLs must be publicly reachable over HTTPS. Music is optional and only starts after a visitor turns it on.

## Owner PIN note

The PIN is a convenience gate only. It is client-side and is not secure authentication; do not put secrets or private information in the site.

## GitHub Pages

Publish the repository root as the Pages source (or deploy it with a static Pages workflow). The root `index.html` is the public site, and `owner/index.html` serves at `/owner/`. Keep the folders together so the relative asset paths continue to work.
