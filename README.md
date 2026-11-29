<div align="center">

# 🪐 StellarVisor Community

**Viewers made by people, for [StellarVisor](https://github.com/estebanarosemena/StellarVisor).**
Open *Viewers > Community* in StellarVisor to browse them, rate them and install them.

</div>

## What a community viewer is

StellarVisor comes with fourteen official viewers (Markdown, Word, PDF, books, e-mails and more). A community viewer
adds one more kind of file, or another way to look at one: a GPX route drawn on a map, any file as hexadecimal
bytes, a tracker module, a subtitle file...

Each viewer is **one self-contained HTML file** plus a small manifest. StellarVisor runs it in a sandboxed frame of
its own: it gets the file you open with it and nothing else. It cannot read your disk, reach the internet, open
other pages or talk to StellarVisor. Before it installs one, StellarVisor checks every file against the SHA-256 in
`catalog.json`.

## Stars, ratings and comments

Every viewer has an issue in this repository (labelled `viewer`). Its 👍 reactions are the viewer's stars in
StellarVisor, and its comments are the viewer's comments. *Rate and comment on GitHub* in the app opens it.

## Make your own viewer

1. Make a folder `viewers/<id>/` (lowercase letters, digits and `-`) with:
   - `viewer.html`: the whole viewer, with its CSS and JavaScript inline. No external scripts, styles, fonts or
     network requests (they would be blocked).
   - `manifest.json`:

     ```json
     {
       "id": "gpx",
       "name": "GPX tracks",
       "version": "1.0.0",
       "author": "Your name",
       "license": "MIT",
       "description": "One sentence: what it shows.",
       "extensions": ["gpx"],
       "i18n": { "es": { "name": "Rutas GPX", "description": "..." } }
     }
     ```

     `extensions` are the files it reads (StellarVisor opens them with it when no official viewer does), or `"*"` for a
     viewer that can show any file (offered in the right-click menu). `i18n` is optional: a name and description per
     language (es, pt, it, fr, zh, ja, ru).
   - `icon.svg` or `icon.png` (optional).
2. In `viewer.html`, say you are ready, then wait for the file:

   ```js
   addEventListener('message', e => {
     if (e.source !== parent || !e.data || e.data.type !== 'open') return;
     const { name, bytes, lang, paper, mode } = e.data;   // bytes is an ArrayBuffer
     // paper is 'paper', 'sepia' or 'night'; mode is 'light' or 'dark'; lang is en, es, pt, it, fr, zh, ja or ru
     show(name, new Uint8Array(bytes));
   });
   parent.postMessage({ type: 'ready' }, '*');
   ```

   Draw on a white sheet by default (`paper`), dark only when `paper` is `night`. The two viewers in `viewers/` are
   complete examples.
3. Run `node tools/catalog.mjs` (it checks your viewer and writes `catalog.json`) and open a pull request with your
   folder and the new `catalog.json`. Once it is merged, an issue is opened for your viewer and its number goes in
   your manifest as `"issue"`.

## Rules

- One self-contained file, no network, no tracking, no ads, nothing obfuscated.
- It shows the file; it does not pretend to edit or save (it has no way to write).
- A clear name and an honest description, in sentence case.

## License

The tools and the example viewers are MIT; each viewer states its own license in its manifest.
