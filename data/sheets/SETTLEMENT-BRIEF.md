# How to add towns, villages and castles to a kingdom sheet

You are adding the next layer to finished kingdom sheets in a fantasy atlas for the megagame Four Temples. Carrick (data/sheets/car.json) is approved: match its density, tone and structure. The aim is a sound and interesting map. Armies and tactics are out of scope.

## Read first
1. SETTLEMENT-PLAN.md, for the rules and what a castle means in your realms.
2. data/sheets/BRIEF.md, sections "Geography that makes sense" and "Names and voice". They all apply.
3. data/decisions.md, data/sheets/car.json, your realm's briefing in sources/briefings/ and 00-shared-history.md.
4. Your realm's current sheet, so new places fit with what is there.

## For each realm
1. Run `node tools/site.js <id>` for targets, families, provinces and the emptiest places.
2. Choose sites and test them with `node tools/site.js <id> x,y x,y …`. Look at the terrain grid from `node tools/sheet-facts.js <id>`.
3. Add the places to the END of `towns`, and add roads. Aim for the targets exactly; go one or two over or under on towns and villages only for a reason. Castles must meet the target.
4. Set `"filled": 1`.
5. Run `node tools/check-sheet.js <id>` and `node tools/check-settlements.js <id>`. Fix every problem.
6. Run `node tools/check-sheet.js <id> --shot` and look at data/renders/sheets/<id>.png, which shows villages. Fix crowding, big unexplained empty areas and odd roads. The command also prints any road that could not be drawn.
7. When all your realms are done, run `node tools/check-sheet.js all` to catch names used elsewhere. Other agents are working at the same time, so a problem in a realm that isn't yours is theirs. If a name clashes with another realm, change yours.

## Rules
- Change ONLY your own realms' files in data/sheets. No other project file. Do not run build-map-v2.js, build-atlas.js on its own, or git. Put scratch files in your temp folder. Write files with a small node script and JSON.stringify(s,null,1), UTF-8.
- Do not move, rename or remove anything that exists. You may reword `capital.d` if it calls the capital the seat of a house whose castle is now elsewhere. Report anything existing that looks wrong.
- Castle: `{"n","k":"castle","p":[x,y],"d"}`. For a family's major seat add `"fam"` spelled exactly as in data/families.json and `"seat":1`. A ruling house's seat usually stands within about 25 units of the capital. Other castles belong to an office or purpose. Don't invent noble families, and don't give every castle to a family.
- Give each castle something to command: a crossing, valley, harbour or border road, with a town or village within 20 units.
- Spread places over all provinces. Rich farmland gets more. Leave ice, high peaks and desert nearly empty.
- Every town and castle needs a road in `roads`, unless it is on a main road. Link about half the villages. A road may not run through another realm or over water.
- Descriptions: 60 to 170 characters, plain British English, dry and specific. Say why the place is there. Vary how they open and what they are about: not every one needs a joke, and avoid repeating a pattern such as "X, and nobody Y". No em dashes. No new wars, rulers, treaties, tolls or trading harbours. No secrets: players will read this.
- Names: grounded, unique in the whole atlas, at most 26 characters, in the province's language. Don't build many names on the same ending. Border provinces may use the minority language.
- Describe the present year. Check the briefings before you say who holds or did what.

## Finish
Reply to the coordinator in under 200 words per realm: counts added, castles with their family or office, confirmation that both checks pass and that you looked at the picture, any existing fact that looks wrong with coordinates, and any invention a neighbour or the project owner should know about.
