# Four Temples geography improvement plan

**Status** — Proposed work, 30 December 2026. The current map and atlas are the baseline. Each stage should leave both usable on its own.

Start with the local inconsistencies players can see. Then build the physical geography needed to judge climate and food production. Use those findings to review trade, and test the maritime routes again once the coastal detail is in place.

## What stays fixed

Follow [the canon decisions](data/decisions.md). Keep the 2.5 km scale, cardinal temple positions, temple ownership and chronology, Hallowmere’s round form, the nearly circular Glass Sea, the cold outer sea and the Underfire. Preserve the contested strip and its agreed yields. Keep detailed army simulation out of scope.

Treat proposed explanations, capital sites, trade paths and seasonal closures as proposals. Keep a short list of changes that would affect ownership, resources or political leverage for separate review. A terrain adjustment should never silently change game balance.

## Stage 1 — Correct the map and atlas

**Goal** — Make the geography agree with the briefings at world and country scales. No elevation model is needed for these repairs.

### 1A. Record the baseline and add tests

- [ ] Save the current capital and temple coordinates, province bonuses, route times and affected close-ups for comparison. Use `data/map-v2.json` for current measurements. The older geography report and raw-map checks describe an earlier map.
- [ ] Add a cross-country geography check alongside `tools/check-sheet.js`. Measure distances to line segments and shoreline polygons. Report the feature, intended connection, nearest point and gap in kilometres. Check both source geometry and the paths drawn by the atlas, which smooths local rivers.
- [ ] Run the new checks before editing. Record each failure so the same cases can be tested afterwards.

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

## Stage 2 — Establish elevation and drainage

**Depends on Stage 1.** Build a reproducible elevation layer using the existing coast, ranges, peaks, glaciers, passes, lakes and rivers as constraints. Start with relative heights. Avoid assigning precise mountain elevations without a reason.

- [ ] Pilot the model in Hallowmere and the Glass Sea basin. Place ridgelines and saddles, give each lake a level surface and trace each river to its destination. Resolve conflicts by adjusting the local landform or course.
- [ ] Give Hallowmere’s capital a sheltered inhabited valley or shelf and a reliable water source. Distinguish settlement, summer grazing and permanent ice. Trace the supply road from Porthaven and the outflow of each glacier.
- [ ] Extend the model across the continent. Inspect the Kingswall passes, Shieldback divide, Parna Falls, the White Floor salt basin and the Tarsin’s route towards the fens.
- [ ] Produce a relief view, watershed boundaries and a list of uphill reaches, unexplained sinks and roads crossing ridges outside credible passes. Document intentional magical effects and closed basins.

**Complete when** every main river has a continuous downhill or level course to a known destination, the Glass Sea drains through the Glasswater, and each strategic pass has a credible approach from both sides.

## Stage 3 — Refine climate and vegetation

**Depends on Stage 2.** Use elevation, exposure to westerly winds, distance from water and Underfire influence to explain the existing climate. Keep local variation where the country sheets support it.

- [ ] Map the wet western slopes and dry eastern slopes. Check the northern grain belt, Hallowmere’s snowline and the contrast between the warm southern land and cold outer waters.
- [ ] Trace a profile from Brannoch across the Shieldback into Qareth. Show where scrub becomes desert and where the Tarsin sustains a fertile corridor. Distinguish the White Floor’s closed drainage from the river system.
- [ ] Map freshwater, brackish marsh and tidal flats in Mirevale. Identify which areas receive river discharge, which flood with the tide, and where households obtain drinking water.
- [ ] Update terrain, climate descriptions and affected settlement notes together. Record any changes to route times caused by new terrain.

**Complete when** each major climate boundary has a physical or established magical explanation, and the world map, regional sheets and seasonal descriptions agree.

## Stage 4 — Reconcile farming, settlements and resources

**Depends on Stage 3.** Compare province production with usable farmland, growing season, soil, irrigation, grazing, fisheries and access to markets. Treat game yields as abstractions.

- [ ] Start with Avastria East, Southeast and East 2. All three produce 30 food despite differing grassland coverage. Check whether fertile valleys, intensity of farming or other food sources explain the figures.
- [ ] Check Velmont’s export surplus, Aurenne’s failing harvests, Brannoch’s irrigation, Qareth’s imported bread and Hallowmere’s dependence on winter stores against their mapped resources.
- [ ] Review towns flagged by the sheet validator for distance from water. Look for wells, springs, cisterns, markets or other explanations before moving settlements.
- [ ] Produce a province comparison with existing yield, supporting geography, proposed correction and impact on neighbouring countries. Separate description changes from proposed balance changes.

**Complete when** the principal food surpluses and shortages have credible explanations, all flagged towns have been reviewed, and agreed strip yields remain intact.

## Stage 5 — Test trade and economic dependencies

**Depends on Stage 4.** Review the 18 itineraries in `data/routes.json` using the rebuilt network. Distinguish relationships established by briefings from proposed paths.

- [ ] Start with Velmont to Kessmark, currently about 1,993 km and 80 wagon days. Identify durable cargoes, livestock stages, supply stops, brokers and storage. Explain the wartime detour and who profits along the way.
- [ ] Check the timing of Hallowmere’s winter stores, Aurenne’s grain imports, Qareth’s bread supply and Brannoch’s access to Swordhaven. Test alternatives if a pass or harbour closes.
- [ ] For each route record cargo, origin, destination, transport mode, travel time, seasonal limits, tolls and credible alternatives. Distinguish travel time from time spent waiting or transferring cargo.
- [ ] List any routes that undermine a stated political dependency. Determine whether the alternative is viable, prohibitively costly or intended as a source of tension.

**Complete when** every major dependency has a credible supply chain and each disputed route has a documented explanation or proposed revision. Carry maritime assumptions into Stage 6.

## Stage 6 — Detail the coasts and verify the whole map

**Depends on Stage 5.** Add coastal detail where it changes navigation or explains political control. Use broad depth classes and hazards unless exact soundings serve a purpose.

- [ ] **Saltgate.** Mark the deep-water passage, shallows, anchorage and patrol reach. Explain how tolls are enforced across a 14 km strait.
- [ ] **Mirevale and Qareth.** Mark shifting bars and pilot channels. Compare the channel route with the open southern approach to Qareth. Identify which ships and destinations benefit from Mirevaler pilots.
- [ ] **Brannoch and Aurenne.** Show why the Sunken Sea cliffs lack a usable commercial harbour and why the road to Swordhaven remains valuable.
- [ ] **Garrow and the outer islands.** Preserve the possible but hazardous Western Temple landing. Show exposed shores, sheltered anchorages, cold currents and seasonal ice.
- [ ] Recalculate sea lanes and repeat the Stage 5 trade checks. Review the final political, terrain, climate and trade views together. Refresh the geography report from the current data and label historical measurements clearly.

**Complete when** all intended ports connect to navigable water, routes avoid land and account for marked hazards, and each major maritime toll or dependency has a credible explanation. Repeat the Stage 1 checks and record any unresolved design choices separately from confirmed canon.
