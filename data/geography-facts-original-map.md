# Historical: geography facts of the original map

**Out of date on purpose.** These figures describe the original map (data/map-raw.json), before version 2 moved rivers, capitals, borders and coasts. For current figures see geography-facts.md. Written by tools/analyse.js.

Coordinates: x grows east, y grows SOUTH, centre 500,500. 1 unit = 2.5 km. Compass top = north.

## Realms

| Realm | Area km2 | Detached pieces (km2 @ centre) | Climate mix |
|---|---|---|---|
| Avastria | 695,822 | 695,822 @ 458,220 | Cold heath 41%, Ice and tundra 30%, Boreal forest 22% |
| Holt of Varn | 128,114 | 128,114 @ 380,355 | Grassland 53%, Highlands 24%, Cold heath 22% |
| Kessmark | 80,096 | 80,096 @ 495,315 | Cold heath 49%, Grassland 38%, Highlands 13% |
| Dunmere | 175,383 | 175,383 @ 619,421 | Grassland 64%, Cold heath 25%, Highlands 11% |
| Saffrane | 145,421 | 145,421 @ 854,391 | Cold heath 28%, Grassland 27%, Temperate forest 27%, Boreal forest 10%, Highlands 8% |
| Oriel | 187,363 | 187,363 @ 805,532 | Grassland 82%, Fens 11% |
| Qareth | 334,651 | 334,651 @ 770,704 | Dry scrub 62%, Grassland 20%, Fens 9% |
| Brannoch | 98,145 | 98,145 @ 579,760 | Grassland 33%, Warm woodland 33%, Dry scrub 24%, Highlands 9% |
| Aurenne | 275,377 | 62,663 @ 197,778; 118,606 @ 464,839; 94,107 @ 626,885 | Warm woodland 63%, Grassland 23% |
| Calderon | 58,933 | 58,933 @ 524,655 | Dry scrub 35%, Warm woodland 33%, Grassland 24%, Highlands 8% |
| Velmont | 196,279 | 196,279 @ 301,689 | Grassland 58%, Dry scrub 29% |
| Porthaven | 61,419 | 61,419 @ 407,598 | Dry scrub 53%, Grassland 23%, Temperate forest 15%, Highlands 8% |
| Carrick | 109,479 | 109,479 @ 243,596 | Temperate forest 42%, Warm woodland 34%, Grassland 24% |
| Garrow | 208,969 | 208,969 @ 270,448 | Temperate forest 63%, Grassland 31% |
| Fell Commune | 51,092 | 51,092 @ 641,118 | Ice and tundra 100% |
| Ashpeak | 26,724 | 26,724 @ 717,383 | Grassland 54%, Cold heath 28%, Highlands 17% |
| Saltgate | 8,872 | 8,872 @ 292,806 | Highlands 58%, Warm woodland 42% |
| Hallowmere | 271,981 | 271,981 @ 485,508 | Highlands 71%, Peaks 29% |
| Mirevale | 58,079 | 594 @ 929,505; 165 @ 958,504; 3,313 @ 949,566; 54,007 @ 891,683 | Fens 100% |
| Ironford | 8,951 | 8,951 @ 160,379 | Temperate forest 91%, Boreal forest 9% |

Largest land outlines (km2, some are lakes/holes): 3,200,682 @ 589,527; 74,153 @ 86,512; 62,691 @ 197,778; 33,224 [hole = inland water] @ 697,447; 14,463 @ 93,379; 11,752 @ 145,535; 8,290 @ 408,918; 4,755 @ 118,660

## Inland waters

- 33,224 km2 @ 697,447
- 3,845 km2 @ 442,183
- 2,764 km2 @ 321,566
- 2,477 km2 @ 284,377
- 1,787 km2 @ 650,760
- 1,294 km2 @ 255,853
- 344 km2 @ 429,100
- 224 km2 @ 392,77
- 82 km2 @ 818,741

## Rivers

Given in stored point order; direction of flow is not stored. Distances in km.

### R1 (296 km)
- Start: 466.1,364.2 Kessmark, Grassland, coast 427 km, nearest mountain symbol 88 km
- End: 450.1,265.2 Kessmark, Highlands, coast 176 km, nearest mountain symbol 31 km
- Passes: Grassland/Kessmark > Cold heath/Kessmark > Cold heath/Holt of Varn > Cold heath/Kessmark > Highlands/Kessmark

### R2 (341 km)
- Start: 532.7,369 unclaimed land, Grassland, coast 350 km, nearest mountain symbol 20 km
- End: 550.9,260.4 Avastria, Highlands, coast 301 km, nearest mountain symbol 5 km
- Passes: Grassland/unclaimed land > Grassland/Kessmark > Grassland/Dunmere > Grassland/Kessmark > Grassland/Dunmere > Grassland/Kessmark > Cold heath/Kessmark > Cold heath/Dunmere > Cold heath/Kessmark > Highlands/Kessmark > Highlands/Avastria

### R3 (778 km)
- Start: 624.3,513.1 Dunmere, Grassland, coast 139 km, nearest mountain symbol 65 km
- End: 886.9,574.8 WATER, -, coast 3 km, nearest mountain symbol 547 km
- Passes: Grassland/Dunmere > Grassland/Oriel > Fens/Oriel > -/WATER

### R4 (720 km)
- Start: 546.8,615.9 Calderon, Grassland, coast 208 km, nearest mountain symbol 35 km
- End: 626.4,853.9 WATER, -, coast 6 km, nearest mountain symbol 145 km
- Passes: Grassland/Calderon > Dry scrub/Calderon > Grassland/Calderon > Warm woodland/Calderon > Warm woodland/Brannoch > Grassland/Brannoch > Dry scrub/Brannoch > Grassland/Qareth > -/WATER

### R5 (743 km)
- Start: 391.7,562.5 Porthaven, Temperate forest, coast 149 km, nearest mountain symbol 77 km
- End: 182.1,697 Carrick, Warm woodland, coast 1 km, nearest mountain symbol 201 km
- Passes: Temperate forest/Porthaven > Grassland/Porthaven > Grassland/Velmont > Grassland/Carrick > Grassland/Velmont > Grassland/Carrick > Grassland/Velmont > Grassland/Carrick > Grassland/Velmont > Warm woodland/Carrick > Warm woodland/Velmont > Warm woodland/Carrick

### R6 (576 km)
- Start: 380.7,512.5 Hallowmere, Highlands, coast 169 km, nearest mountain symbol 59 km
- End: 181.9,545.5 WATER, -, coast 9 km, nearest mountain symbol 479 km
- Passes: Highlands/Hallowmere > Grassland/Garrow > Temperate forest/Garrow > Temperate forest/Carrick > Temperate forest/Garrow > Temperate forest/Carrick > Temperate forest/Garrow > Temperate forest/Carrick > -/WATER

### R7 (357 km)
- Start: 658.9,584.5 Qareth, Grassland, coast 263 km, nearest mountain symbol 196 km
- End: 762.4,645.4 Qareth, Dry scrub, coast 207 km, nearest mountain symbol 388 km
- Passes: Grassland/Qareth > Dry scrub/Qareth

### R8 (360 km)
- Start: 270.5,367.5 Garrow, Highlands, coast 12 km, nearest mountain symbol 17 km
- End: 142.8,384.6 WATER, -, coast 6 km, nearest mountain symbol 288 km
- Passes: Highlands/Garrow > Temperate forest/Garrow > Temperate forest/Avastria > Temperate forest/Ironford > -/WATER

## Temples and marked places

- N temple 500,190: Avastria, Boreal forest
- E temple 810,500: Oriel, Grassland
- S temple 500,810: Aurenne, Grassland
- W temple 190,500: Garrow, Temperate forest
- F temple 500,500: Hallowmere, Peaks
- Sunken Sea 455.3,710.3: WATER
- Glass Sea 697.1,443.5: WATER
- The Narrows 395.4,772.6: WATER
- East March 773.4,301.3: Avastria
- West March 175.1,327.2: Avastria

## Provinces

| Province | Centre | Climate at centre | Type | Coast km |
|---|---|---|---|---|
| Avastria (capital) | 691,211 | Cold heath | mine | 182 |
| Avastria West March 2 | 185,235 | Ice and tundra | forest | 50 |
| Avastria North 3 | 385,137 | Ice and tundra | fishing | 96 |
| Avastria Southwest | 315,273 | Cold heath | mine | 229 |
| Avastria East | 505,211 | Cold heath | breadbasket | 140 |
| Avastria East March 2 | 785,273 | Cold heath | mine | 104 |
| Avastria North 2 | 547,143 | Ice and tundra | forest | 158 |
| Avastria Northwest | 323,203 | Boreal forest | forest | 81 |
| Avastria West March | 209,325 | Boreal forest | forest | 106 |
| Avastria East March | 751,177 | Ice and tundra | fishing | 63 |
| Avastria Southeast | 705,285 | Cold heath | breadbasket | 283 |
| Avastria East 2 | 607,231 | Cold heath | breadbasket | 339 |
| Avastria West 2 | 251,249 | Boreal forest | forest | 75 |
| Avastria North | 469,125 | Ice and tundra | hunting | 110 |
| Avastria West | 397,221 | Cold heath | mine | 116 |
| Holt of Varn (capital) | 375,347 | Grassland | pasture | 208 |
| Holt of Varn West | 289,347 | Highlands | mine | 46 |
| Holt of Varn Northeast | 409,299 | Cold heath | pasture | 271 |
| Holt of Varn Southeast | 423,379 | Grassland | grain | 319 |
| Kessmark (capital) | 511,313 | Cold heath | pasture | 336 |
| Kessmark South | 489,355 | Grassland | grain | 415 |
| Kessmark Northwest | 461,299 | Cold heath | pasture | 264 |
| Kessmark Northeast | 535,279 | Cold heath | pasture | 302 |
| Dunmere (capital) | 621,371 | Grassland | pasture | 161 |
| Dunmere Southwest | 605,581 | Grassland | grain | 303 |
| Dunmere Southeast | 629,435 | Highlands | mine | 68 |
| Dunmere Northwest | 595,307 | Cold heath | mine | 321 |
| Dunmere Northeast | 679,345 | Cold heath | mine | 149 |
| Dunmere Far Southeast | 629,537 | Grassland | grain | 177 |
| Saffrane (capital) | 793,415 | Grassland | mine | 146 |
| Saffrane Northeast | 893,335 | Cold heath | fishing | 52 |
| Saffrane South | 865,455 | Temperate forest | grain | 79 |
| Saffrane Northwest | 815,345 | Cold heath | pasture | 77 |
| Saffrane East | 861,389 | Cold heath | fishing | 41 |
| Oriel (capital) | 767,513 | Grassland | pasture | 146 |
| Oriel East | 887,523 | Fens | fishing | 60 |
| Oriel Northwest | 683,509 | Grassland | forest | 65 |
| Oriel South | 807,567 | Grassland | pasture | 169 |
| Oriel Southwest | 735,569 | Grassland | pasture | 226 |
| Oriel Northeast | 821,511 | Grassland | pasture | 198 |
| Qareth (capital) | 715,689 | Dry scrub | mine | 215 |
| Qareth Far Northeast | 907,615 | Fens | hunting | 48 |
| Qareth Southwest | 647,815 | Highlands | mine | 78 |
| Qareth West | 629,687 | Dry scrub | mine | 165 |
| Qareth Southeast | 791,719 | Dry scrub | fishing | 75 |
| Qareth North | 769,631 | Dry scrub | pasture | 194 |
| Qareth Northwest | 669,629 | Dry scrub | pasture | 307 |
| Qareth Northeast | 821,667 | Dry scrub | hunting | 59 |
| Qareth South | 703,771 | Dry scrub | mine | 103 |
| Brannoch (capital) | 563,763 | Grassland | grain | 165 |
| Brannoch South | 581,809 | Dry scrub | grain | 134 |
| Brannoch Northwest | 553,719 | Warm woodland | grain | 115 |
| Brannoch East | 613,755 | Grassland | mine | 68 |
| Aurenne (capital) | 421,817 | Warm woodland | forest | 101 |
| Aurenne Far East | 735,847 | Warm woodland | fishing | 66 |
| Aurenne Northwest | 151,735 | Temperate forest | forest | 68 |
| Aurenne Southeast | 635,897 | Grassland | fishing | 70 |
| Aurenne West | 277,845 | Warm woodland | fishing | 37 |
| Aurenne East | 499,835 | Grassland | grain | 98 |
| Calderon (capital) | 527,653 | Grassland | grain | 108 |
| Calderon West | 481,639 | Dry scrub | grain | 63 |
| Calderon Northeast | 561,623 | Grassland | mine | 221 |
| Calderon South | 521,695 | Warm woodland | grain | 37 |
| Velmont (capital) | 305,699 | Grassland | pasture | 201 |
| Velmont Northeast | 341,639 | Dry scrub | pasture | 162 |
| Velmont West | 239,713 | Warm woodland | forest | 83 |
| Velmont East | 373,721 | Grassland | fishing | 90 |
| Velmont Northwest | 257,649 | Grassland | grain | 211 |
| Velmont South | 321,769 | Dry scrub | mine | 89 |
| Porthaven (capital) | 407,627 | Dry scrub | grain | 94 |
| Porthaven Northwest | 363,547 | Grassland | grain | 84 |
| Porthaven East | 439,591 | Highlands | mine | 157 |
| Porthaven West | 379,589 | Dry scrub | grain | 127 |
| Carrick (capital) | 195,595 | Warm woodland | hunting | 68 |
| Carrick Far Northeast | 309,591 | Grassland | grain | 41 |
| Carrick Southwest | 181,655 | Warm woodland | grain | 72 |
| Carrick Northeast | 259,585 | Temperate forest | grain | 132 |
| Garrow (capital) | 261,455 | Temperate forest | hunting | 177 |
| Garrow Northeast | 325,429 | Grassland | mine | 140 |
| Garrow West | 193,443 | Temperate forest | hunting | 89 |
| Garrow Southeast | 333,497 | Grassland | grain | 142 |
| Garrow Southwest | 217,517 | Temperate forest | forest | 89 |
| Garrow North | 245,395 | Temperate forest | grain | 79 |
| Fell Commune (capital) | 647,125 | Ice and tundra | hunting | 105 |
| Fell Commune Northwest | 611,85 | Ice and tundra | fishing | 49 |
| Ashpeak (capital) | 723,379 | Grassland | mine | 76 |
| Saltgate (capital) | 303,813 | Warm woodland | fishing | 36 |
| Hallowmere (capital) | 505,501 | Peaks | mine | 396 |
| Hallowmere West | 401,479 | Highlands | mine | 264 |
| Hallowmere Northeast | 545,431 | Highlands | mine | 278 |
| Hallowmere South | 529,573 | Highlands | mine | 264 |
| Hallowmere East | 575,505 | Highlands | mine | 233 |
| Hallowmere Northwest | 467,437 | Highlands | pasture | 453 |
| Hallowmere Southwest | 449,537 | Peaks | pasture | 293 |
| Mirevale (capital) | 895,679 | Fens | grain | 71 |
| Mirevale Far Northeast | 949,553 | Fens | fishing | 24 |
| Mirevale Southwest | 867,729 | Fens | hunting | 40 |
| Mirevale Northeast | 939,611 | Fens | fishing | 23 |
| Ironford (capital) | 161,377 | Temperate forest | mine | 39 |
| Holt of Varn Northwest | 335,321 | Highlands | pasture | 157 |
| Kessmark North | 495,265 | Highlands | mine | 212 |
| Mirevale Far Southwest | 829,755 | Fens | fishing | 39 |
