# How to write a country sheet

You are filling in one country of a fantasy atlas for the megagame Four Temples. The world map is fixed. You add the layer below it: towns, small rivers, named land, landmarks, coast and local roads. The aim is a map that is geographically sound and interesting to explore. Armies and tactics are out of scope.

## Steps
1. Run `node tools/sheet-facts.js <id>`. It lists everything already fixed, the provinces with what they produce, a terrain grid with coordinates, and target counts.
2. Read the briefing for your realm in `sources/briefings/` (if it has one), the shared timeline in `sources/briefings/00-shared-history.md`, and what neighbours' briefings say about your realm (search for its name). Read `data/decisions.md` for rulings, `data/landforms.json` for shared names and `data/languages.json` for languages.
3. Read `data/sheets/aur.json`. It is the finished example: copy its structure, length and tone.
4. Write `data/sheets/<id>.json`. This is the ONLY project file you may create or change. Do not touch any other file, and never run tools/build-map-v2.js.
5. Run `node tools/check-sheet.js <id>` and fix every FIX line. Then run it with `--shot` and look at `data/renders/sheets/<id>.png`. Fix crowding, big empty areas, rivers that look wrong and labels that pile up. Repeat until it looks good.

## Fields
- `tagline` (max 90 characters), `land` (420), `climate` (320), `living` (420).
- `capital`: `{"d"}`. Unclaimed isles: say there is none. `known`: optional descriptions for fixed places such as temples and passes, keyed by exact name.
- `ports`: every harbour listed by the facts tool needs a real name and a description. The current names are placeholders.
- `towns`: kinds town, village, castle, fort, port, shrine, mine. A castle may carry `fam`, a family from data/families.json, and `seat: 1` if it is that family's major seat. Villages show on the sheet only when zoomed in or switched on. Set `filled: 1` once the sheet meets SETTLEMENT-PLAN.md, then run `node tools/check-settlements.js`. data/sheets/car.json is the finished example for this layer.
- `rivers`: `pts` from source to mouth, 4 to 9 points. `areas`: kinds forest, hills, range, moor, marsh, plain, valley, sand, lava, ice, with `r`, a radius in units.
- `marks`: kinds peak, volcano, waterfall, gorge, spring, cave, ruin, bridge, light, battlefield, wonder, pass. `coast`: kinds bay, cape, island, strait, beach, lagoon.
- `roads`: pairs of names. The tool draws the route. Link most towns to the capital, a harbour or a world road. Skip places nobody would build a road to.
- Every `d` is at most 170 characters. Names are at most 26 characters and unique in the whole atlas.

## Geography that makes sense
- Rivers start in high or wet ground, run downhill and end in the sea, a lake or a bigger river. They never split, cross or climb a range. Tributaries usually join pointing downstream.
- Prevailing wind and rain come from the west. Eastern slopes and the land behind the Shieldback are dry. The far north is cold; the far south is warm because of fire under the ground.
- Towns need a reason: a river crossing, a harbour, a mine, a pass, a well, a market between two kinds of country. Match provinces: mine provinces have mines, grain provinces have mills and markets, fishing provinces have harbours.
- Spread things out. Leave wild country wild. Vary the kinds of landmark.

## Names and voice
- Names are grounded fantasy. Each one nods to local history or geography and follows the language spoken there. No jokes, puns or phrases as names. The note says what the place is and, where useful, what the name means.
- Serevani: church and season words in plain English (Lauds, Firstsheaf). Vale speech: plain English trade and landscape names (Scrivenford, Tamberford). Ordanic: old, stony, English or Welsh in feel (Wethern, Axeholt). Bohgarian: Slavic in feel (Belka, Vesovo). Veyrish: long and grand, Persian or Byzantine in feel (Vehanissar). Darethi: Veyrish worn short, often from pay, measures and offices (Sanjvar, Vaznar). Mirevaler: fen and boat words, with -hythe, -holm, -wick and lode (Smokehythe, Barley Lode). Summit speech: spare and devotional (Firstrest, Lowbell). Where a province has a minority language, let a few names show it. Do not use real place names or names already in the data.
- Plain, dry, specific British English with a little humour. One or two short sentences per entry, and each should give a player something to picture or use. No em dashes. Avoid "nestled", "ancient secrets", "whispers" and similar.
- Stay true to the briefings. Do not invent wars, rulers, treaties or changes of ownership, and do not decide open political questions. No organiser secrets: players will read this. Do not describe what lies inside a neighbour's land.

## Finish
Your final message goes to the coordinator, not to a reader. In under 150 words: confirm the check passes and that you looked at the picture, list any fixed fact on the world map that looks geographically wrong (with coordinates), and list any invention a neighbour's sheet would need to know about.
