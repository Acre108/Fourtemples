# Four Temples settlement plan

**Status:** agreed 30 December 2026. All four steps are done. The new places are listed as proposed in `data/decisions.md`. This adds the next layer down: more towns, villages and castles in every kingdom.

## The rule

The world map shows cities, capitals, temples, major harbours and larger features. Every other settlement below a city, and every castle, appears only on the kingdom maps (rulings 56 and 57).

## Where we start

- The kingdom sheets hold 213 named settlements for 103 provinces: towns, villages, harbours, mines, forts and holy places. The unclaimed isles have seven more.
- No sheet has a castle. Seventeen places are forts, which are garrison posts.
- Coverage is thin in the big realms. In Avastria the average point is 96 km from a named settlement, and the emptiest is 348 km away. In Calderon those figures are 36 km and 85 km.
- The world map showed no towns or villages, but it did show 16 harbours once you zoomed in. Ten are major and stay. Six are minor and appear only at the end of a chosen journey.

## What each kind means

| Kind | What it is | Where it goes |
|---|---|---|
| Town | A market serving the country around it | River crossings, road junctions, harbours, and the line between two kinds of country |
| Village | A farming, fishing, herding or woodland community | Near water, on land that can feed it |
| Castle | The fortified seat of a lord, bishop, governor or great family | Commanding a crossing, valley, harbour or border road, with a village or town close by |
| Fort | A garrison post with no lord. The existing 17 stay as they are | No new ones planned |

Named places are the ones worth knowing. Hamlets exist everywhere and stay unnamed.

## How many

Targets follow the land. A province that produces 20 food or more gets four villages, 10 to 19 gets three, less than that gets two, and ice, peaks, glacier, desert and salt pan get one. Provinces producing 10 or more also get a new town. Castles follow borders, crossings and how each realm is ruled.

| Kingdom | Provinces | Now | New towns | New villages | New castles | Total |
|---|---|---|---|---|---|---|
| Aurenne | 6 | 13 | 4 | 17 | 5 | 39 |
| Brannoch | 4 | 10 | 3 | 14 | 3 | 30 |
| Calderon | 4 | 8 | 3 | 14 | 3 | 28 |
| Velmont | 6 | 14 | 2 | 15 | 5 | 36 |
| Porthaven | 4 | 9 | 3 | 14 | 3 | 29 |
| Carrick | 5 | 11 | 4 | 17 | 4 | 36 |
| Garrow | 6 | 14 | 4 | 18 | 5 | 41 |
| Ironford | 1 | 4 | 0 | 2 | 1 | 7 |
| Saltgate | 1 | 4 | 1 | 3 | 1 | 9 |
| Hallowmere | 7 | 15 | 0 | 10 | 3 | 28 |
| Holt of Varn | 5 | 11 | 1 | 12 | 4 | 28 |
| Kessmark | 5 | 9 | 1 | 12 | 3 | 25 |
| Avastria | 15 | 18 | 6 | 39 | 8 | 71 |
| The Fell Commune | 2 | 6 | 2 | 6 | 1 | 15 |
| Dunmere | 6 | 14 | 2 | 16 | 5 | 37 |
| Ashpeak | 1 | 5 | 0 | 2 | 1 | 8 |
| Saffrane | 5 | 11 | 3 | 14 | 4 | 32 |
| Oriel | 6 | 12 | 1 | 13 | 5 | 31 |
| Qareth | 9 | 17 | 3 | 20 | 7 | 47 |
| Mirevale | 5 | 8 | 5 | 16 | 2 | 31 |
| **Total** | **103** | **213** | **48** | **274** | **73** | **608** |

The unclaimed isles get nothing, because no kingdom holds them. Targets can bend by a place or two where the ground says so.

## Castles suit the realm

| Realm | What a castle means there |
|---|---|
| Garrow, Carrick | Lords' seats. Houses Thorne and Ashby are named in the briefings |
| Aurenne, Brannoch | Temple lords' halls in Aurenne, plain march castles along Brannoch's border |
| Velmont, Calderon, Porthaven | Fortified houses of the great families, built around storehouses, vaults and toll gates |
| Saffrane, Oriel, Qareth | Old Veyrish citadels. Some are grand and underpaid |
| Dunmere, Ashpeak | Pay-castles and toll castles, where the strongroom matters most |
| Holt of Varn, Kessmark | Bohgarian keeps. Kessmark's three belong to Revel, Quillon and Brisk |
| Avastria, the Fell Commune | Seized noble castles, now used as barracks, granaries, schools or ruins |
| Hallowmere | Fortified abbeys and road-wardens' towers |
| Mirevale | Two only: moated houses on firm ground. The fen does most of the defending |
| Ironford, Saltgate | One each |

Every existing family gets one castle marked as its major seat, and may hold others. Castles without a family are described by their office or purpose (ruling 58).

| Realm | Families needing a major seat |
|---|---|
| Aurenne, Brannoch | Aurel; Brannagh |
| Calderon, Velmont, Porthaven | Ferrant; Morrow; Lisle |
| Carrick | Carrick at Caddowgarth, Ashby at Ashlaw (done) |
| Garrow | Garrow, Thorne |
| Hallowmere | Pell |
| Holt of Varn, Kessmark | Varn; Revel, Quillon and Brisk |
| Dunmere, Saffrane, Oriel, Qareth, Mirevale | Ostrel; Amaranth; Solenne; Tarsis; Corvane |

The southern playtest put castles in eight provinces: Aurenne, Aurenne East, Brannoch, Calderon, Velmont, Porthaven, Qareth and Saltgate. Each gets one here too. The list is in `data/families.json`, and the checks enforce it.

## Rules every new place must pass

- **Water:** within 10 km of a river, lake or spring, or on land with enough rain for wells.
- **Food:** a farming village needs wheat rain, a river to water it, or pasture. Any other village needs a stated living, such as fish, timber, ore, salt or tolls.
- **Height:** no village on a peak or glacier. Mountain villages keep to valleys and shelves.
- **Spacing:** villages at least 7.5 km from any other marker. Towns keep the wider spacing the sheets use now.
- **Roads:** every town and castle joins the road network. A village may stand on a path of its own.
- **Harbours:** a coastal village has a beach or jetty for small boats. It is not a trading harbour, so the sea lanes don't change.
- **Names:** grounded, unique across the atlas, at most 26 characters, in the language of the province. Border provinces may use the minority language.
- **Descriptions:** at most 170 characters, giving the reason the place is there. No new wars, rulers or treaties.
- **Nothing else moves:** borders, yields, trade routes and journey times stay as they are.

## Steps

### Step 1. Prepare both maps

- [x] Add the castle as its own kind, with a symbol that can't be mistaken for a fort.
- [x] Show towns and castles when a kingdom opens. Bring in villages as the reader zooms, with a button to show them all.
- [x] Keep every place findable by search at any zoom.
- [x] Keep the ten major harbours on the world map and take off the six minor ones. The journey planner still lists them all.
- [x] Add the rules above to the checks, including one that fails if a place below a city reaches the world map.

**Done when** the present 220 places draw correctly on the sheets, and only major harbours, and the ends of a chosen journey, show on the world map.

### Step 2. Try it on Carrick

- [x] Fill Carrick to its target. It has farmland, forest, a contested province and named noble houses, so it tests most of the rules.
- [x] Check how it reads at three zoom levels and on a phone.
- [x] **Stop for your review** of density, castle style and tone before the rest is written.

### Step 3. Fill the other kingdoms

Each batch is checked, looked at sheet by sheet, and put online before the next one starts.

- [x] South: Aurenne, Brannoch, Calderon, Velmont, Saltgate
- [x] West and centre: Garrow, Ironford, Porthaven, Hallowmere
- [x] North: Holt of Varn, Kessmark, Avastria, the Fell Commune
- [x] East: Dunmere, Ashpeak, Saffrane, Oriel, Qareth, Mirevale

### Step 4. Review across borders

- [x] Look at each border from both sides: facing castles, shared rivers, and names that drift between languages.
- [x] Measure the gaps again. Any large empty area left should be empty for a stated reason, such as ice, desert or high mountain.
- [x] Confirm that borders, yields, trade routes and journey times are unchanged.
- [x] List the new places as proposed, ready for you to confirm.

**Done, 30 December 2026.** 375 places were added to the 19 remaining kingdoms: 69 castles, 44 towns and 262 villages.

- **Borders:** no place stands within 7.5 km of one across a border. Eight pairs of castles or forts face each other within 50 km.
- **Gaps:** in Avastria the average distance to a settlement fell from 96 km to 49 km, and the emptiest point from 348 km to 150 km. That point is deep forest. The next emptiest, in Hallowmere, is among the peaks.
- **Unchanged:** borders, yields, all 18 trade routes and journey times.

## Decisions

- **Harbours:** major ones stay on the world map (ruling 57).
- **Families:** each existing family has a major seat, and other castles need no family (ruling 58).
- **Density:** approved with Carrick (ruling 60).
