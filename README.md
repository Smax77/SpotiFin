# SpotiFin

A fast, Spotify-style music web app for iPhone. The music comes from 8spine modules that run in the browser.

## What is in this folder

- `index.html` – the app shell (HTML + CSS in one file)
- `js/engine.js` – 8spine module engine: decodes `8SM1` files, loads modules, calls `searchTracks`, `getTrackStreamUrl`, `getAlbum`
- `js/player.js` – queue, shuffle, repeat and audio control
- `js/store.js` – local storage for likes, playlists, history, modules, stats and the bridge URL
- `js/app.js` – screens and UI
- `modules/ash-baby.8spine` – Ash Baby v3.8.4 (built in, default source; Apple Music search + Tidal audio)
- `modules/youtube-music-direct.8spine` – YouTube Music Direct v5.3 (built in; needs the network bridge)
- `worker/cors-bridge.js` – small network bridge for Cloudflare Workers (optional, read below)
- `.github/workflows/deploy.yml` – GitHub Pages deploy on push to `main`

## Run locally

Serve the folder with any static web server, for example:

```sh
python -m http.server 8080
```

Then open `http://localhost:8080/`. Use HTTPS or `localhost`: the browser needs Web Crypto to decode `8SM1` modules.

## Host on GitHub Pages

1. Push this folder to a GitHub repository (branch `main`).
2. In the repository: Settings → Pages → Build and deployment → Source: GitHub Actions.
3. The workflow deploys the site on each push to `main`.

## Music sources

The app is an 8spine host. It loads modules and calls the standard 8spine methods
(`searchTracks`, `getTrackStreamUrl`, `getAlbum`). Switch modules, or add more from a URL
or a file, in **Library → Music source**.

### Best module is picked automatically

- Each module has a score: how often it works, plus its audio labels (Hi-Res, Lossless, ...).
- **Search**: the active module is tried first. If it fails or finds nothing, the next best
  module is tried. The result list shows which module answered.
- **Playback**: the module that gave the track is tried first. If it cannot make a stream,
  SpotiFin searches the song on the other modules (best first), checks the title and artist
  match, and plays the best match. Now Playing shows the module that made the stream.
- Score counts are saved on the device (`moduleStats` in local storage).

### Search results

Search results show three shelves built from the module answer: **Albums**, **Artists**
and **Songs**. Tap an album to open it (tracks from `getAlbum`, or from the search results
if the module has no album list). Tap an artist to see that artist's songs in the results.

### YouTube Music Direct module

- Search and playback resolution call `music.youtube.com`. That API does not send CORS
  headers, so the browser blocks direct calls from a GitHub Pages site.
- Fix: deploy the network bridge in `worker/cors-bridge.js` and paste its URL in
  **Library → Music source → Network bridge**. Without a bridge, the app searches with
  Ash Baby instead.

Deploy the bridge (free, about 2 minutes):

1. Go to <https://dash.cloudflare.com/> → Workers & Pages → Create → Worker.
2. Replace the code with the content of `worker/cors-bridge.js`, then click Deploy.
3. Copy the Worker URL (for example `https://spotifin-bridge.you.workers.dev`).
4. Open SpotiFin → Library → Music source → Network bridge, paste the URL and tap Save.

The bridge only forwards requests to YouTube hosts (see `ALLOWED_HOSTS`). Any HTTPS
server or serverless host can run the same logic.

### Other modules

The app can load any 8spine module. A module works in the browser only if its music API
allows browser requests (CORS), or if its hosts are added to the bridge allowlist.

The Liver module was removed from the app: its music API (Octave) has shut down and
returns HTTP 410.
