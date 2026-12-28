# Single-file edition

Open the generated **National-Mall-Offline.html** in Chrome. On ChromeOS, save it in Downloads and open it from Files. Chrome needs WebGL 2. No server, installation, network connection or separate asset folder is required to explore. The attribution and reference links lead to external sites.

The standalone edition uses WebGL 2. The hosted version can also use WebGPU. The map, models, imagery, lighting data, fonts and synthesis code travel inside the HTML. Terrain and building work still runs in a Web Worker. The worker reads its compressed map directly from the file, so it can run with origin storage disabled. The page decodes artwork as the visitor approaches each location.

## Build from source

Use Node.js 20 or later with npm on a development machine. Run these commands from the repository root.

```sh
npm install
npm run offline
```

The result is `dist/National-Mall-Offline.html`. The build uses the repository’s Three.js copy and the esbuild development dependency. To choose a different destination, pass the HTML path after a double dash.

```sh
npm run offline -- ../National-Mall-Offline.html
```

Build again after changing terrain, artwork, fonts, CSS or JavaScript. The script reads the same application entry point as GitHub Pages and transforms it in memory. Keep the original source tree to make future changes.

## Check a build

Disconnect the browser from the network before opening the file. Under Settings, the renderer should read **WebGL 2 · Offline**. Visit the Lincoln Memorial chamber, Blue Room and Capitol Rotunda to check the embedded sculpture and artwork. Visit the carousel and turn sound on to check the local animations and audio. Opening the single file directly avoids preview panes that may block scripts or WebGL.
