# National Mall · Washington, D.C.

Walk from the Potomac to Capitol Hill, look down the Mall from 500 feet up, or take the horse on the outside ring of the Smithsonian carousel. This browser tour has one continuous outdoor landscape and 96 selectable viewpoints, including public-room exhibits at the White House, the Lincoln Memorial and the U.S. Capitol.

[**Download National-Mall-Offline.html**](https://github.com/tbenitz/White-House-And-National-Mall/raw/refs/heads/main/dist/National-Mall-Offline.html) · [Accuracy report](ACCURACY.md) · [Complete list of places](inventory/destinations.csv)

![View from the western end of the Reflecting Pool in the application](preview/reflecting-pool.jpg)

## Open on a Chromebook

Save the [single HTML file](dist/National-Mall-Offline.html) using GitHub’s **Download raw file** button and open it in Chrome from Files. The 7.4 MiB file includes its maps, models, fonts, photographs and renderer. Exploration works offline with WebGL 2. Source links require a connection.

Start on **Balanced**. For a slower GPU, choose **Low** under Settings and leave adaptive resolution on. If reflections matter most, turn water reflections back on at Low while keeping shadows off. The larger photography settings can use considerably more memory.

## Take the tour

- Open **Places** and start **Aerial tour** for a flight across the landmarks. Press **Space** to end the flight.
- Search for **Memorial steps** and walk up to Lincoln. Visit the museum entrance beside the steps to explore the undercroft.
- Choose **Interiors** to enter the Blue Room, Capitol Rotunda or one of the other room exhibits. Select the location name to open its notes. Twelve views also have a reference photograph.
- At **Monument elevator**, press **Space** for the observation floor. At the **Smithsonian National Carousel**, take a seat and open the ride controls to change speed or switch to a chariot.
- Click the clock to try April blossoms at the Tidal Basin, a rainy walk through the Mall or an evening at the Reflecting Pool. Sound starts muted.

| Action | Control |
| --- | --- |
| Move and look | WASD, drag or arrow keys |
| Move faster or zoom | Shift or scroll |
| Walk / fly | F |
| Rise / descend in flight | E / Q |
| Use a prompt, ride or sit | Space |
| Search places / open map | L / M |
| Photography / hide interface | P / H |
| Help / return | ? / Esc |

Click anywhere on the map to fly above it. On touchscreens use the left stick to move and swipe the scene to look around. Photography saves a PNG without the interface. The maximum selectable width is 3,840 pixels.

| Lincoln Memorial | Capitol Rotunda |
| --- | --- |
| ![Lincoln chamber](preview/lincoln.jpg) | ![Capitol Rotunda](preview/rotunda.jpg) |
| **Blue Room** | **Smithsonian carousel** |
| ![Blue Room](preview/blue-room.jpg) | ![Carousel](preview/carousel.jpg) |

## References

This is an interpretive reconstruction. The main geographic reference is December 2026. The White House preserves its earlier wings and historic furnishings. Some exhibit doors link separately built rooms. The surrounding streets follow mapped geometry, and most ordinary buildings use simplified façades and estimated heights. These scenes are unsuitable for navigation or building measurements.

| Record | Contents |
| --- | --- |
| [Accuracy and data sources](ACCURACY.md) | Terrain, the central axis, federal buildings, water, data licenses and remaining limitations |
| [Lincoln Memorial](LINCOLN.md) | Marble chamber, sculpture, inscriptions, museum, undercroft and exhibits |
| [President’s Park](PRESIDENT.md) | White House, public rooms, gardens and the separate Oval Office exhibit |
| [U.S. Capitol](CAPITOL.md) | Capitol, historic chambers and Visitor Center |
| [Museums and galleries](MUSEUMS.md) | Smithsonian buildings, sculpture gardens, National Gallery and Botanic Garden |
| [Memorials](MEMORIALS.md) | West Potomac Park, the Tidal Basin and the Grant Memorial |
| [Carousel](CAROUSEL.md) | Restored ride, figures, mechanics and audio |
| [Viewpoint inventory](inventory/destinations.csv) | Camera anchors, bearings, notes and links by document name |
| [District inventory](inventory/district.csv) | 4,749 footprint records, bounds, height estimates and evidence |

Geographic data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). The [derived district database](assets/district.gz) is available under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). See the accuracy report and landmark notes for imagery and asset credits.

## Host on GitHub Pages

The static entry point is [index.html](index.html). In the repository’s **Settings → Pages**, the branch source is **main** and the directory is **/ (root)**. No build step or API key is required. Keep the relative file paths intact. Direct links can end in a stop ID such as `#l-chamber`, `#wBlue` or `#cRotunda`.

The hosted version defaults to WebGL 2. **Settings → Try WebGPU** requests the experimental renderer on compatible secure origins. Use `?renderer=gl` to return to WebGL. See the [offline guide](OFFLINE.md) to rebuild the standalone edition after source changes.

## Develop and verify

Serve the repository root locally with `python3 -m http.server 8417` and open [the local site](http://127.0.0.1:8417/). Opening the modular entry point directly from disk can prevent module and worker loading. For tests, use a second terminal at the same root with Node.js 20 or newer.

```sh
npm install
npx playwright install chromium
INVENTORY=stops.json npm test
python3 tools/inventory.py stops.json
npm run offline
node test/offline.cjs
```

Set `CHROME_PATH` to an existing Chromium executable to use that browser. The first test uses the local server. The offline test opens the built HTML with networking disabled. The tests check behavior and rendering, without using frame rate as a pass criterion.

The [world assembly](src/world.js) joins the [district worker](src/worker.js), [geometry tools](src/kit.js), individual landmark modules and the rendering system. [Navigation and capture](src/main.js) and the [interface](src/ui.js) share the same viewpoint registry. The [BOB sources](models/) generate two reusable assets. See [rebuilding geographic data and models](ACCURACY.md#rebuilding-geographic-data-and-models) for the import workflow.
