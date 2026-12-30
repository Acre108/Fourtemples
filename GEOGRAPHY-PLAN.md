# Four Temples geography improvement plan

**Status** — Agreed 30 December 2026. Stages 1 to 5 are done. The current map and atlas are the baseline. Each stage should leave both usable on its own.

Start with the local inconsistencies players can see, then the coasts, which shape the politics. Build the full elevation layer next, and use it to refine the climate. The food and trade reviews need only Stage 1, so they can run at any point after it and be confirmed at the end.

**Order** — Stage 1, coasts, elevation, climate, then food and trade together.

## What stays fixed

Follow [the canon decisions](data/decisions.md). Keep the 2.5 km scale, cardinal temple positions, temple ownership and chronology, Hallowmere’s round form, the nearly circular Glass Sea, the cold outer sea and the Underfire. Preserve the contested strip and its agreed yields. Keep detailed army simulation out of scope. Oriel’s capital stands at the Eastern Temple. Names are grounded fantasy in the style of the language each place speaks, with no joke names (see [the naming guide](data/sheets/BRIEF.md)).

Treat proposed explanations, capital sites, trade paths and seasonal closures as proposals. Keep a short list of changes that would affect ownership, resources or political leverage for separate review. A terrain adjustment should never silently change game balance.

## Stage 1 — Correct the map and atlas

**Done, 30 December 2026.** `node tools/check-geography.js` reported 117 problems before the work and none after it. Many faults were counted twice, once in the source data and once in the drawn atlas.

- All seven review findings are fixed.
- **Also fixed:** the Wethern and Mere Burn now leave their lakes, all tributaries end at their receiving rivers, river mouths reach the water, and every bridge and waterfall sits on its river with a road on each bank of every bridge.
- **Moved towns:** Ashford (30 km west), Hollinford and Lissenford now stand on their rivers. Scrivenford, which had no river, is now Scriveners’ Cross.
- **Prevention:** the sheet checker used to allow a bridge or waterfall up to 7.5 km from a river. It now allows about 1 km. Local roads now make for bridges.
- **Unchanged:** borders, terrain, province yields, and the time and length of all 18 trade itineraries.

**Goal** — Make the geography agree with the briefings at world and country scales. No elevation model is needed for these repairs.

### 1A. Record the baseline and add tests

- [x] Save the current capital and temple coordinates, province bonuses, route times and affected close-ups for comparison. Use `data/map-v2.json` for current measurements. The older geography report and raw-map checks describe an earlier map.
- [x] Add a cross-country geography check alongside `tools/check-sheet.js`. Measure distances to line segments and shoreline polygons. Report the feature, intended connection, nearest point and gap in kilometres. Check both source geometry and the paths drawn by the atlas, which smooths local rivers.
- [x] Run the new checks before editing. Record each failure so the same cases can be tested afterwards.

### 1B. Fix the seven review findings

| Priority | Work | Acceptance check |
|---|---|---|
| 1 | **Oriel.** In `tools/build-map-v2.js`, move the capital from (812,521) to the Eastern Temple at (810,500), removing the 53 km separation. Update the Ishmerath, roads and descriptions in `data/sheets/ori.json`. Remove any zero-length road between the two sites. | The city and temple share one geographic point. Both remain selectable in the map and atlas. Check the capital province, its bonus and the planner destination. Offset the labels if necessary. |
| 2 | **Glass Sea.** Connect the Glasswater’s first point near (664,477) to the lake shore, closing the roughly 5 km gap. Preserve the lake shape and the downstream join with the Selath. | Trace one continuous route from the Kessen through the lake and Glasswater to the Selath and sea. Check other named lake outlets for the same defect. |
| 3 | **Tributaries.** End each tributary at its first intersection with its receiving river. See the list below. Preserve these endpoints when smoothing the atlas paths. | No tributary crosses the receiving river and continues on the opposite bank. Inspect every other crossing flagged by the new check. |
| 4 | **Ostrel Bridge.** Move the bridge near (584,382) onto the Kessen in `data/sheets/dun.json`. Reroute its approaches. | The road crosses the river at the bridge, with an approach on each bank. |
| 5 | **Parna Falls.** Place the waterfall near (435,146) on the Belka in `data/sheets/ava.json`. Update the connecting paths. | The symbol sits on the river. Reserve a drop here in Stage 2. |
| 6 | **The Narrows.** The sea label sits about 175 km from the toll point. Keep the wider regional name if useful, but centre the close-up label on the 14 km throat near (345,821). | A player can identify the constriction, Compline and the toll route together. The label stays clear of the route marker. |
| 7 | **Cinder Ford.** Remove the provisional wording from the generated map notes. Use the confirmed location (243,361) on the upper Iron river as the reference for the battlefield and route marker. | Both views identify the same confirmed crossing. Check for stale wording in the generated HTML. |

**Tributary repairs** — These approximate intersections are search locations. Calculate the actual join from the river lines.

| Country sheet | Tributary | Receiving river | Near |
|---|---|---|---|
| Oriel | Perivane | Selath | (746,525) |
| Carrick | Rushlight Beck | Wethern | (236,623) |
| Avastria | Stolna | Strela | (745,246) |
| Avastria | Olovna | Vetra | (274,295) |

### 1C. Rebuild and inspect

Edit the source data and builders. Leave `sources/world-map-original.html` and `data/map-raw.json` untouched. Run from the project root in this order.

```powershell
node tools/build-map-v2.js
node tools/check-sheet.js all
node tools/build-atlas.js
```

Run the new geography check after the rebuild. Inspect the affected locations in [the world map](maps/four-temples-map-v2.html) and [the atlas](maps/four-temples-atlas.html) at normal and maximum useful zoom. Check marker selection, route planning and overlapping labels.

**Complete when** all seven findings are accounted for, all 21 sheets pass, all 18 existing trade itineraries still resolve, and every changed route or resource total has an explanation. Retain the checks for later stages.

## Stage 2 — Detail the coasts

**Done, 30 December 2026.** The data is in `data/coasts.json`, drawn on every country sheet and under “Shoals and ice” on the world map. All of it is proposed.

- **Saltgate:** shoals off Aurenne’s shore leave one deep passage, close under the fort at Compline, which moved about 9 km on to the point.
- **Qareth and Mirevale:** a sandbar closes Qareth’s bay to big ships. From Swordhaven the direct way over the bar is about 1,750 km. The way round Mirevale and down the channels is about 3,380 km, and ice closes it in winter.
- **Brannoch:** cliffs, fallen rock and an onshore wind. A harbour there would pay Saltgate’s toll as well, and Swordhaven does not.
- **Garrow and the isles:** the cold current, a surf shore, anchorages and the winter ice limit.
- **Unchanged:** land, borders, yields and terrain. No trade route or journey changed by as much as a day.
- **Checks:** `tools/check-geography.js` now also tests that lanes avoid land, shoals and rocks, that year-round lanes stay out of the winter ice, that every harbour reaches the sea lanes, and that no big ship can slip round the bar.

**Depends on Stage 1 only.** Add coastal detail where it changes navigation or explains political control. Use broad depth classes and hazards unless exact soundings serve a purpose.

- [x] **Saltgate.** Mark the deep-water passage, shallows and anchorage. Explain how tolls are enforced across a 14 km strait.
- [x] **Mirevale and Qareth.** Mark shifting bars and pilot channels. Compare the channel route with the open southern approach to Qareth. Identify which ships and destinations benefit from Mirevaler pilots.
- [x] **Brannoch and Aurenne.** Show why the Sunken Sea cliffs lack a usable commercial harbour and why the road to Swordhaven remains valuable.
- [x] **Garrow and the outer islands.** Preserve the possible but hazardous Western Temple landing. Show exposed shores, sheltered anchorages, cold currents and seasonal ice.
- [x] Recalculate sea lanes and confirm that the trade itineraries still resolve.

**Complete when** all intended ports connect to navigable water, routes avoid land and account for marked hazards, and each major maritime toll or dependency has a credible explanation.

## Stage 3 — Establish elevation and drainage

**Done, 30 December 2026.** The settings are in `data/elevation.json` and the model in `tools/elevation.js`. The world map has an Elevation view with watersheds, both pages have hill shading, and the atlas gives a height for each town and landmark. All of it is proposed. `node tools/check-elevation.js --list` repeats the checks.

- **Main finding:** the Glass Sea must stand above the Selath where the Glasswater joins it, and the Kessen above the Glass Sea. So Holt, Kessmark and northern Dunmere are a high plain. This also helps explain their cold heath.
- **Rivers:** all 165 run downhill or level to the sea, a lake or another river. There are no uphill reaches.
- **Closed basins:** the White Floor, the Kettle’s crater lake and one small tundra pool in the north, near (392,76). Nothing else is unexplained.
- **Gorges:** five rivers cut through high ground: the Iron river, Ash Beck, Barfane, Medna and Ladle Beck.
- **Roads:** nine passes. Eleven more places where main roads cross high ground are now low gaps, listed in the data file.
- **Hallowmere:** the capital has a sheltered shelf, the Lee, and its own stream, the Almswater.
- **Limits:** where the first draft left small hollows, the model raised valley floors by up to about 7 points out of 100. Heights are a guide to shape, not a survey.
- **Unchanged:** coast, borders, terrain, yields and every travel time.

**Depends on Stage 1.** This is the full elevation layer for the whole continent. Build a reproducible elevation layer using the existing coast, ranges, peaks, glaciers, passes, lakes and rivers as constraints. Start with relative heights. Avoid assigning precise mountain elevations without a reason.

- [x] Pilot the model in Hallowmere and the Glass Sea basin. Place ridgelines and saddles, give each lake a level surface and trace each river to its destination. Resolve conflicts by adjusting the local landform or course.
- [x] Give Hallowmere’s capital a sheltered inhabited valley or shelf and a reliable water source. Distinguish settlement, summer grazing and permanent ice. Trace the supply road from Porthaven and the outflow of each glacier.
- [x] Extend the model across the continent. Inspect the Kingswall passes, Shieldback divide, Parna Falls, the White Floor salt basin and the Tarsin’s route towards the fens.
- [x] Produce a relief view, watershed boundaries and a list of uphill reaches, unexplained sinks and roads crossing ridges outside credible passes. Document intentional magical effects and closed basins.

**Complete when** every main river has a continuous downhill or level course to a known destination, the Glass Sea drains through the Glasswater, and each strategic pass has a credible approach from both sides.

## Stage 4 — Refine climate and vegetation

**Depends on Stage 3.** Use elevation, exposure to westerly winds, distance from water and Underfire influence to explain the existing climate. Keep local variation where the country sheets support it.

- [x] Map the wet western slopes and dry eastern slopes. Check the northern grain belt, Hallowmere’s snowline and the contrast between the warm southern land and cold outer waters.
- [x] Trace a profile from Brannoch across the Shieldback into Qareth. Show where scrub becomes desert and where the Tarsin sustains a fertile corridor. Distinguish the White Floor’s closed drainage from the river system.
- [x] Map freshwater, brackish marsh and tidal flats in Mirevale. Identify which areas receive river discharge, which flood with the tide, and where households obtain drinking water.
- [x] Update terrain, climate descriptions and affected settlement notes together. Record any changes to route times caused by new terrain.

**Complete when** each major climate boundary has a physical or established magical explanation, and the world map, regional sheets and seasonal descriptions agree.

**Done, 30 December 2026.** Rain and frost-free months are worked out from the elevation model by `tools/climate.js`; `tools/check-climate.js` compares them with the terrain and the country sheets (29 tests). The causes of each boundary are in `data/climate.json` and shown on the world map, with a cross-section from Brannoch to Mirevale. New terrain: salt marsh along tidal fens, a lower snowline on Hallowmere's west and a higher one on its east, and an unbroken green strip along the Tarsin. No route time changed by more than 0.6 days, and borders and yields are unchanged.

## Stage 5A — Reconcile farming, settlements and resources

**Can start after Stage 1.** Run it together with Stage 5B, then confirm the results against Stage 4. Compare province production with usable farmland, growing season, soil, irrigation, grazing, fisheries and access to markets. Treat game yields as abstractions.

- [x] Start with Avastria East, Southeast and East 2. All three produce 30 food despite differing grassland coverage. Check whether fertile valleys, intensity of farming or other food sources explain the figures.
- [x] Check Velmont’s export surplus, Aurenne’s failing harvests, Brannoch’s irrigation, Qareth’s imported bread and Hallowmere’s dependence on winter stores against their mapped resources.
- [x] Review towns flagged by the sheet validator for distance from water. Look for wells, springs, cisterns, markets or other explanations before moving settlements.
- [x] Produce a province comparison with existing yield, supporting geography, proposed correction and impact on neighbouring countries. Separate description changes from proposed balance changes.

**Complete when** the principal food surpluses and shortages have credible explanations, all flagged towns have been reviewed, and agreed strip yields remain intact.

**Done, 30 December 2026.** `tools/food.js` measures farmland, grazing, woods and shore in each province, and `data/economy.json` gives the reasons. Main findings: the three Avastrian grain provinces reach the same yield by different means (little land but well watered, or wide land that rests every other year); realms grow similar totals, and buy food because of the seasons in which they have none. All flagged towns now say where their water comes from. No yield was changed. One balance change is proposed in `data/decisions.md` (Aurenne East).

## Stage 5B — Test trade and economic dependencies

**Can start after Stage 1,** alongside Stage 5A. Detailed logistics are out of scope: put the relationships named in the briefings first. Review the 18 itineraries in `data/routes.json` using the rebuilt network. Distinguish relationships established by briefings from proposed paths.

- [x] Start with Velmont to Kessmark, currently about 1,993 km and 80 wagon days. Identify durable cargoes, livestock stages, supply stops, brokers and storage. Explain the wartime detour and who profits along the way.
- [x] Check the timing of Hallowmere’s winter stores, Aurenne’s grain imports, Qareth’s bread supply and Brannoch’s access to Swordhaven.
- [x] For each route record cargo, origin, destination, transport mode, travel time, seasonal limits and tolls. Distinguish travel time from time spent waiting or transferring cargo.
- [x] List any routes that undermine a stated political dependency. Determine whether the alternative is viable, prohibitively costly or intended as a source of tension.

**Complete when** every major dependency has a credible supply chain and each disputed route has a documented explanation or proposed revision.

**Done, 30 December 2026.** Each of the 18 routes in `data/routes.json` has its cargo, season, waiting time and tolls, separate from its travel time. Ten dependencies are tested against their alternatives in `data/economy.json`, and each has a verdict. Main findings: Velmont's way round the war to Kessmark is no slower than the old road through Ordan; Aurenne has other sellers of food, but none with any in spring; light goods can avoid Saltgate by going overland to Swordhaven. `tools/check-economy.js` repeats the comparisons.

## Final review

- [ ] Review the political, terrain, climate and trade views together, and repeat every Stage 1 check.
- [ ] Refresh the geography report from the current data and label historical measurements clearly.
- [ ] Record any unresolved design choices separately from confirmed canon.
