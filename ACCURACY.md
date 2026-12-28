# Reconstruction accuracy and sources

**Reference date · 28 December 2026.** The landscape uses a late-December map extract. The undercroft and carousel interpret their 2026 visitor configurations. The White House is a deliberate historical exception, with the earlier East Wing and a mixture of public-tour furnishings. Temporary fencing, renovations, traffic and current closures are outside the model. Changing the date in the lighting controls changes the season and sun, leaving the architecture in place.

The most reliable elements are the relative positions of the major landmarks, the water outlines, the street pattern, and selected published building dimensions. The largest uncertainties are the details of ordinary buildings and sculpture, the arrangement of exhibits and furnishings, and terrain around bridges and stairs. No field survey, photogrammetric registration or independent measurement of positional error has been performed.

## Reading the inventory

The [viewpoint CSV](inventory/destinations.csv) identifies 96 viewpoints and their source documents. Coordinates describe the visitor's arrival point, which can be some distance from the subject. Bearings run clockwise from north. Positive pitch looks up. Separate interior sets can share outdoor coordinates. Each landmark document gives model dimensions or scale, materials, visual references and remaining differences.

- [Lincoln Memorial, sculpture, inscriptions and museum](LINCOLN.md)
- [White House, grounds and room exhibits](PRESIDENT.md)
- [U.S. Capitol, historic rooms and Visitor Center](CAPITOL.md)
- [Smithsonian, galleries, gardens and conservatory](MUSEUMS.md)
- [West Potomac Park, Tidal Basin memorials and Grant Memorial](MEMORIALS.md)
- [Smithsonian National Carousel](CAROUSEL.md)

The following tables cover the remaining views. High confidence refers to a documented measurement or mapped outline. Moderate confidence means recognizable features follow published views with inferred proportions. Low confidence means detail or placement is illustrative. Dimensions in the tables refer to the model.

## The central axis

| Location | Modeled form and evidence | Limits |
| --- | --- | --- |
| Lincoln Reflecting Pool | Mapped outline 990979896, approximately 618 m long with a 49 m principal width and wider end. Stone coping, light paths and tree lines. See the [NPS site plans](https://www.nps.gov/nama/planyourvisit/upload/20241129_LINC-Event-Operations-Guidelines-FINAL-2.pdf). | High outline confidence. The water has a single level. Edge joints, underwater surfaces and drainage are simplified. |
| World War II Memorial and Rainbow Pool | Approximately 94 × 156 m oval stone plaza, 42 × 70 m basin, 56 pillars with bronze wreaths, two 13 m pavilions and animated jets. The Freedom Wall carries 4,048 small gold marks. See the [NPS memorial description](https://www.nps.gov/places/national-world-war-ii-memorial.htm) and [Wall of Stars](https://www.nps.gov/places/000/world-war-ii-memorial-wall-of-stars.htm). | High count confidence, moderate plaza, low carving detail. Pillar names, cast reliefs, star profiles, ramps, vaults and changes in grade are incomplete. |
| Washington Monument | [NPS monument](https://www.nps.gov/wamo/index.htm). Square tapered marble shaft approximately 169.3 m tall and 16.83 m wide at the base. The stone color changes at 45.72 m. Fifty flags move around the plaza. | High overall scale, moderate upper proportions. Stone joints repeat. The tip and pyramidion profile are approximate. |
| Elevator and observation level | [NPS visitor information](https://www.nps.gov/wamo/planyourvisit/physical-mobility.htm). An animated lift reaches an 8.9 m square walkable gallery at about 152.4 m. Eight cut openings reveal the actual scene. | High observation height, low cabin and finish detail. Travel time is shortened. The lift, controls, displays and floor arrangement are illustrative. |
| National Mall lawns | [NPS landscape description](https://www.nps.gov/places/000/national-mall.htm). Eight turf panels approximately 52 m across with gravel paths, transverse streets and rows of elms. | Moderate panel boundaries. Lengths are individually set to fit crossings. The paving and lawn use a surface mask. Grass blades, wear and planting beds are simplified. |
| Capitol Reflecting Pool | Irregular outline 24238580 spans approximately 110 × 231 m. The [Grant Memorial](MEMORIALS.md) is on the eastern side. | High plan confidence, moderate terrain. Coping, sculpture and steps are simplified. |
| Constitution Gardens, Tidal Basin and Potomac | Mapped lake 359559 spans 315 × 132 m. Tidal Basin 26755238 spans roughly 997 × 955 m. The Potomac shoreline follows clipped relation 1858408. See the [Signers island and adjacent memorials](MEMORIALS.md). | High shoreline confidence within the cropped district. Water level, river currents, distant shores, bridges, seawalls and tree species are approximate or omitted. |

## Federal buildings and surrounding blocks

The [district inventory](inventory/district.csv) contains each imported footprint’s numeric OpenStreetMap ID, name when present, bounding rectangle, height and basis for the height. An ID can have multiple polygon parts. The numbers describe the **wider district**, including areas beyond the two-block band. Landmark generators replace selected footprints. The count does not establish that every property in the band has been individually checked.

Of 4,749 records, the background worker skips six near custom models. Of the remaining 4,743, **165** use a numeric height tag, **938** use the floor count multiplied by 3.7 m, and **3,640** use footprint area. Numeric tags assume metres and have no independent unit audit. Small features, underground structures, selected construction outlines and incomplete or invalid features may be absent. Roofs are generally flat. Repeating windows, brick colors, masonry, floor divisions and roof finishes are inferred. Individual commercial façades and rowhouses have low visual confidence.

[District architecture](src/district.js) adds the following exterior details to the mapped buildings. Measurements here describe the added frontispieces. Original drawings for every façade, side and roof were unavailable in this build.

| Subject | Approximate added geometry | Confidence |
| --- | --- | --- |
| Supreme Court | 40 m west-facing stone portico, eight columns, steps, inscription and pediment | Moderate silhouette, low carvings |
| [Thomas Jefferson Building](https://www.aoc.gov/explore-capitol-campus/buildings-grounds/library-of-congress/thomas-jefferson-building) | 42 m entrance block, columns, drum, weathered copper dome and finial | Moderate outline, low ornament. Other Library buildings use the background treatment. |
| National Archives | 74 m stone front, eight shafts, pediment, stairs and inscription | Moderate orientation, low sculpture and column details |
| Agriculture | 42 m entrance composition facing the Mall, pediment and stairs | Moderate placement, low façade detail |
| [Herbert Hoover Commerce Building](https://www.gsa.gov/real-estate/explore-historic-buildings/find-a-historic-federal-building/herbert-hoover-building-commerce-washington-dc) | 78 m limestone entrance treatment with repeated columns | Moderate massing, low fenestration detail |
| Justice and Federal Triangle | 64 m and 91 m entrance compositions on mapped blocks | Moderate street relationships, low portico and roof fidelity |

## Geographic method

- **Map data** © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Source [Geofabrik District of Columbia](https://download.geofabrik.de/north-america/us/district-of-columbia.html), snapshot timestamp 2026-12-27T21:21:36Z. The derived [district database](assets/district.gz), [surface raster](assets/surfaces.png) and [footprint export](inventory/district.csv) are supplied under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The database is gzip-compressed JSON.
- **Coordinate frame** uses metres east, up and south, with an approximate origin at 38.889484° N, 77.035279° W. For coordinates in decimal degrees, use `east = 86753 × (longitude + 77.035279)` and `south = 111015 × (38.889484 − latitude)`. The [importer](tools/osm.py) contains the exact expressions.
- **Terrain** comes from [Mapzen Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/), including USGS elevation data. See [source attribution](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). The compiler samples twelve Terrarium tiles to an 8 m grid over 5,120 × 2,880 m. It smooths the data and grades major foundations and pools. Street grades, retaining walls and paths may differ from field conditions.
- **Streets** include 2,302 selected wider road polylines and additional roads, footways and crossings in the 8,192 × 4,608 surface raster. Widths are estimated by class when tags are absent. Signage, traffic controls, kiosks, utility covers and markings combine mapped and illustrative placements. The approach flattens grade separations.
- **Planting and furniture** use 7,676 mapped tree locations supplemented with rows along the Mall and pool. The scene registers 8,848 tree candidates before display filtering, 2,975 mapped prop records, 794 seat positions and 14 fountain emitters. These are software counts. The models reuse seasonal foliage, trunks, shade patches and common fixtures. The exact species, ages, individual details and placement of each item are unverified.

## Appearance and performance

The WebGL 2 renderer uses environment lighting, ACES tone mapping, textured materials, antialiasing, a moving directional shadow map, local contact shading and atmospheric fog. The higher settings add depth-based shading and a small glow pass. Photography has optional depth of field. A reflected camera tracks a nearby water level and shares one render target among surfaces. Reflections on other elevations can diverge. Fountains use animated particles and some smaller basins have tinted surfaces.

Time, month and nine weather choices change lighting, visibility, foliage and precipitation. Wetness and snow use visual shading. They do not simulate accumulation, runoff or individual rain impacts. The scene lacks full cascaded shadows, screen-space reflections, volumetric scattering, full global illumination, unique material maps for every asset and photographic fidelity. Audio uses synthesized layers with proximity and interior changes.

A worker prepares 255 m building cells. The renderer adds them progressively and uses distance, frustum visibility, instancing, shared geometry, deferred detail groups and adaptive resolution. The compressed geographic database can be cached in OPFS or IndexedDB. The whole base dataset and many landmark shells remain in memory. This build has no KTX2 pipeline, full occlusion system or strict GPU memory budget. Distant scenery can appear as it comes into range. Tour doors sometimes switch room sets, especially in the Capitol. Collisions cover major boundaries, with possible gaps around decorative objects, stairs and transitions.

## Reference images and credits

Select a location title to see available comparison imagery. The viewer leaves the scene visible alongside the reference. Framing and lens position can differ.

| Views | Photograph credit and source |
| --- | --- |
| Blue Room and Entrance Hall | Samantha Appleton, 2009, [White House tour archive](https://obamawhitehouse.archives.gov/node/135913/) |
| East Room, Library and China Room | Chuck Kennedy, 2010, same archive |
| Green Room and Vermeil Room | Joyce Boghosian, 2009, and Lawrence Jackson, 2010, same archive |
| Capitol exterior, Rotunda, Old Senate Chamber and National Statuary Hall | Architect of the Capitol. [Image terms](https://www.aoc.gov/image-terms) and [subject links](CAPITOL.md) |
| Lincoln chamber | Carol M. Highsmith, [Library of Congress, Prints and Photographs Division](https://www.loc.gov/item/2010630879/) |

The landmark notes identify the interior artwork and Lincoln life mask sources. Inclusion of reference material implies no endorsement. The environment and texture inputs are CC0 from Poly Haven, including Greg Zaal’s [Kloofendal 48d Partly Cloudy Pure Sky](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky), [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock), [Gravel Floor 03](https://polyhaven.com/a/gravel_floor_03) and [Concrete Wall 007](https://polyhaven.com/a/concrete_wall_007). The project redistributes [Three.js](vendor/THREE-LICENSE) and the [Newsreader](vendor/newsreader-LICENSE) and [DM Sans](vendor/dm-sans-LICENSE) fonts with their licenses.

## Rebuilding geographic data and models

The checked-in assets are ready to run. For a new map extract, put the Geofabrik file at `dc.osm.pbf` and clear the locally generated `dc.pkl` cache when changing extracts. Use only a cache generated locally by the importer. Save zoom 14 Terrarium PNG tiles from `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/14/{x}/{y}.png` for x from 4685 through 4688 and y from 6267 through 6269 as `tileset/{x}-{y}.png`. Run at repository root in a Python environment with osmium, Shapely, Pillow, NumPy and SciPy.

```sh
python3 tools/district.py
python3 tools/canopy.py
```

Refresh the cache key in [the worker](src/worker.js) after changing the map. Recheck landmark exclusions and run the inventory and offline build commands in the [README](README.md). A new extract can change features and counts.

[BOB](https://github.com/Bndrwe/bob) 1.3.2 produced the obelisk with cut observation windows and the reusable lantern. Other architectural models are parametric JavaScript in [src](src/). To rebuild the BOB assets with its CLI, use the following commands.

```sh
for model in monument lantern
do
  bob eval --scene --out "$model.glb" "models/$model.pipe"
  gzip -9nc "$model.glb" > "assets/$model.glb.gz"
done
```

## Verification record

The [browser test](test/verify.cjs) rendered the initial frame with Chromium WebGL 2, then stepped the simulation without additional GPU draws. All 96 unique arrivals were outside collision barriers and within 0.8 m of the local walking surface. All 45 registered actions had destinations or a ride action. The test exercised movement, flight, menus, the aerial tour, a moving carousel seat, the observation lift trigger and finite instancing matrices. This checks arrival logic. It does not prove every route between those points is clear.

The [standalone test](test/offline.cjs) opened the built HTML with network access disabled, loaded both fonts, displayed the Blue Room comparison and drew the Lincoln chamber, carousel, Rotunda and Entrance Hall. It verified a downloaded 1,920 × 1,120 PNG. [Screenshots](preview/) show the rendered application. The software WebGPU adapter lost its device in testing. The hosted build defaults to WebGL 2, with WebGPU optional and recovery to WebGL on failure. Performance on an actual 8 GB Chromebook remains unmeasured.
