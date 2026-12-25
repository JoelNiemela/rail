# Real maps: sources and rules

How the Stockholm and Great Britain maps in `real-maps.js` were made.

All data retrieved 2026-12-23. Computed by script from that data.

## Rules used on every map

- Azimuthal equidistant projection on a sphere about the centre given; a point belongs to the hex whose centre is nearest.
- A hex is ~ when at least half its area is water. Rivers are drawn into the same raster as lines 3 pixels wide.
- River sides: each land hex stands for its largest connected piece of dry land (for a town hex, the piece under the town). Where the pieces of two neighbouring land hexes are not joined by dry land inside those two hexes, their shared side is a river side. This one rule covers rivers, narrow lakes and straits. A lone side touching neither another river side nor a ~ hex is dropped.
- Towns: largest figure first, skipping any closer than the spacing to one already chosen, and any on the outermost ring of hexes. A town in a ~ hex moves to the nearest neighbouring land hex. A town in high ground stays put and its hex is made plain, because the game needs that.
- Station numbers: one each, the rest by highest averages (figure / (numbers + 1)), at most 4; given out along a short route through all towns (nearest neighbour plus 2-opt). Starts: the 4 largest figures.

## stockholm

- **OpenStreetMap via Overpass API (stations, coastline, natural=water, waterway=river/canal, bridges; snapshot 2026-12-23)**: https://overpass-api.de/api/interpreter. Licence: ODbL 1.0. Attribution: © OpenStreetMap contributors, https://www.openstreetmap.org/copyright.
- **Fakta om SL och länet 2022, Region Stockholm, pp. 33-37: boardings per station, average winter weekday 2022**: https://web.archive.org/web/20250617113906/https://www.regionstockholm.se/4a2748/contentassets/d6c4da12e11843c0ab8249c297dfd8fe/fakta-om-sl-och-lanet-2022.pdf. Licence: no open licence stated in the text of the PDF; only the figures are used. Attribution: Source: Region Stockholm, Fakta om SL och länet 2022. The original URL now returns 404, so the Internet Archive copy was used. The figures are diagram labels, transcribed by reading the page images into a table. Metro labels add up to 912,800 against the printed total of about 912,000.
- **Terrain Tiles (Tilezen/Mapzen, Terrarium PNG)**: https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png. Licence: open, per-source attribution: https://github.com/tilezen/joerd/blob/master/docs/attribution.md. Attribution: Mapzen terrain tiles. Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers; global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration; GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey.

- High ground: local relief, i.e. 95th minus 5th percentile of land elevation inside the hex, at least 22 m (zoom 10 tiles). This is not mountain, only the hillier part of a low region.
- Only metro and train (commuter rail) stations, by boardings; trams and local railways are not counted. Boardings of stations within 350 m of each other are added together; the name and position are those of the busiest, or of the metro station if there is one. The 26 busiest that are at least 1.4 hexes apart and not on neighbouring hexes, then the 8 busiest others at least 3.5 hexes from every station, to reach the outer lines.
- Natural water areas with an outline under 1500 m are left out.

| Town | Source ID | Lat | Lon | Figure | Hex | Error km | Added together |
|---|---|---|---|---|---|---|---|
| Jakobsberg | osm:node/27594731 | 59.42387 | 17.83299 | 11400 | 44 | 0.316 | Jakobsberg (train, 11400, osm:node/27594731) |
| Sollentuna | osm:node/35690049 | 59.42839 | 17.94845 | 11000 | 55 | 0.331 | Sollentuna (train, 11000, osm:node/35690049) |
| Kista | osm:node/4225502343 | 59.40312 | 17.94242 | 12000 | 254 | 0.31 | Kista (metro, 12000, osm:node/4225502343) |
| Spånga | osm:node/27594767 | 59.38363 | 17.89818 | 7600 | 410 | 0.281 | Spånga (train, 7600, osm:node/27594767) |
| Vällingby | osm:node/4225502387 | 59.36393 | 17.87084 | 9500 | 568 | 0.034 | Vällingby (metro, 9500, osm:node/4225502387) |
| Brommaplan | osm:node/4225502315 | 59.33828 | 17.93969 | 9500 | 774 | 0.243 | Brommaplan (metro, 9500, osm:node/4225502315) |
| Alvik | osm:node/4225502307 | 59.33340 | 17.98228 | 14700 | 818 | 0.202 | Alvik (metro, 14700, osm:node/4225502307) |
| Sundbybergs centrum | osm:node/4225502379 | 59.36067 | 17.97245 | 21100 | 617 | 0.232 | Sundbyberg (train, 12900, osm:node/1357212248); Sundbybergs centrum (metro, 8200, osm:node/4225502379) |
| Solna centrum | osm:node/4225502373 | 59.35951 | 17.99782 | 9300 | 619 | 0.045 | Solna centrum (metro, 9300, osm:node/4225502373) |
| Solna | osm:node/254641422 | 59.36649 | 18.00963 | 16000 | 540 | 0.277 | Solna (train, 16000, osm:node/254641422) |
| Danderyds sjukhus | osm:node/4225502316 | 59.39095 | 18.04196 | 10500 | 383 | 0.312 | Danderyds sjukhus (metro, 10500, osm:node/4225502316) |
| Universitetet | osm:node/4225502386 | 59.36520 | 18.05460 | 7200 | 585 | 0.207 | Universitetet (metro, 7200, osm:node/4225502386) |
| Ropsten | osm:node/4225502360 | 59.35736 | 18.10240 | 13600 | 669 | 0.341 | Ropsten (metro, 13600, osm:node/4225502360) |
| Tekniska högskolan | osm:node/60746176 | 59.34579 | 18.07086 | 17200 | 746 | 0.187 | Tekniska högskolan (metro, 17200, osm:node/60746176) |
| Karlaplan | osm:node/4225502341 | 59.33975 | 18.09229 | 10300 | 788 | 0.192 | Karlaplan (metro, 10300, osm:node/4225502341) |
| Östermalmstorg | osm:node/4225503127 | 59.33548 | 18.07769 | 22900 | 827 | 0.101 | Östermalmstorg (metro, 22900, osm:node/4225503127) |
| T-Centralen | osm:node/4225502381 | 59.33189 | 18.06094 | 188900 | 865 | 0.215 | T-Centralen (metro, 134100, osm:node/4225502381); Stockholm City (train, 54800, osm:node/5333401834) |
| Odenplan | osm:node/4225502357 | 59.34299 | 18.04793 | 67300 | 744 | 0.209 | Stockholm Odenplan (train, 34800, osm:node/1014177735); Odenplan (metro, 32500, osm:node/4225502357) |
| Fridhemsplan | osm:node/4225502321 | 59.33295 | 18.03105 | 40200 | 862 | 0.306 | Fridhemsplan (metro, 40200, osm:node/4225502321) |
| Liljeholmen | osm:node/4225502346 | 59.31074 | 18.02313 | 23900 | 1021 | 0.229 | Liljeholmen (metro, 23900, osm:node/4225502346) |
| Hornstull | osm:node/4225502332 | 59.31642 | 18.03671 | 13100 | 983 | 0.101 | Hornstull (metro, 13100, osm:node/4225502332) |
| Slussen | osm:node/4225502371 | 59.31932 | 18.07220 | 67000 | 946 | 0.165 | Slussen (metro, 67000, osm:node/4225502371) |
| Skanstull | osm:node/4225502367 | 59.30870 | 18.07596 | 20100 | 1026 | 0.276 | Skanstull (metro, 20100, osm:node/4225502367) |
| Gullmarsplan | osm:node/4225502326 | 59.29953 | 18.08064 | 29200 | 1107 | 0.297 | Gullmarsplan (metro, 29200, osm:node/4225502326) |
| Årstaberg | osm:node/7124580794 | 59.29961 | 18.02808 | 12200 | 1102 | 0.215 | Årstaberg (train, 12200, osm:node/7124580794) |
| Älvsjö | osm:node/5758700209 | 59.27855 | 18.01109 | 16700 | 1301 | 0.215 | Älvsjö (train, 16700, osm:node/5758700209) |
| Högdalen | osm:node/2069718820 | 59.26376 | 18.04306 | 6600 | 1423 | 0.175 | Högdalen (metro, 6600, osm:node/2069718820) |
| Hökarängen | osm:node/4225502337 | 59.25732 | 18.08285 | 5300 | 1467 | 0.22 | Hökarängen (metro, 5300, osm:node/4225502337) |
| Farsta strand | osm:node/4225502319 | 59.23505 | 18.10207 | 8200 | 1669 | 0.287 | Farsta strand (train, 4600, osm:node/7882040920); Farsta strand (metro, 3600, osm:node/4225502319) |
| Huddinge | osm:node/312051 | 59.23624 | 17.97873 | 8400 | 1618 | 0.28 | Huddinge (train, 8400, osm:node/312051) |
| Flemingsberg | osm:node/7110863406 | 59.21860 | 17.94659 | 11600 | 1775 | 0.114 | Flemingsberg (train, 11600, osm:node/7110863406) |
| Alby | osm:node/4225502306 | 59.23931 | 17.84481 | 5900 | 1606 | 0.317 | Alby (metro, 5900, osm:node/4225502306) |
| Skärholmen | osm:node/2392009092 | 59.27692 | 17.90675 | 10100 | 1291 | 0.129 | Skärholmen (metro, 10100, osm:node/2392009092) |
| Fruängen | osm:node/4225502322 | 59.28647 | 17.96488 | 6700 | 1217 | 0.292 | Fruängen (metro, 6700, osm:node/4225502322) |

## great-britain

- **Natural Earth 1:10m: land, minor_islands, lakes, lakes_europe, rivers_lake_centerlines, rivers_europe, admin_0_countries**: https://github.com/nvkelso/natural-earth-vector/tree/master/geojson. Licence: public domain. Attribution: Made with Natural Earth (optional).
- **GeoNames cities5000**: https://download.geonames.org/export/dump/cities5000.zip. Licence: CC BY 4.0. Attribution: © GeoNames, https://www.geonames.org.
- **Terrain Tiles (Tilezen/Mapzen, Terrarium PNG)**: https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png. Licence: open, per-source attribution: https://github.com/tilezen/joerd/blob/master/docs/attribution.md. Attribution: Mapzen terrain tiles. Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers; global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration; GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey.

- High ground: mean land elevation at least 200 m (zoom 7 tiles).
- Populated places of class PPL, PPLA-PPLA4, PPLC in GB, not Northern Ireland. The 20 largest at spacing 2 hexes, then the largest others at least 4 hexes from every town, on hexes at least half land; that gave 9.
- Abroad: under 50% of the land in the hex is United Kingdom land; the island of Ireland (including Northern Ireland) and the Isle of Man count as abroad.

| Town | Source ID | Lat | Lon | Figure | Hex | Error km | Added together |
|---|---|---|---|---|---|---|---|
| Norwich | geonames:2641181 | 52.62783 | 1.29834 | 143135 | 866 | 12.337 |  |
| Southend-on-Sea | geonames:2637433 | 51.53782 | 0.71433 | 295310 | 1074 | 1.17 |  |
| London | geonames:2643743 | 51.50853 | -0.12574 | 8961989 | 1071 | 10.032 |  |
| Brighton | geonames:2654710 | 50.82838 | -0.13947 | 283870 | 1191 | 10.665 |  |
| Southampton | geonames:2637487 | 50.90395 | -1.40428 | 269781 | 1188 | 11.788 |  |
| Reading | geonames:2639577 | 51.45625 | -0.97113 | 318014 | 1099 | 10.299 |  |
| Milton Keynes | geonames:2642465 | 52.04172 | -0.75583 | 256385 | 980 | 5.337 |  |
| Leicester | geonames:2644668 | 52.63860 | -1.13169 | 368600 | 888 | 5.229 |  |
| Birmingham | geonames:2655603 | 52.48142 | -1.89983 | 1157603 | 916 | 9.912 |  |
| Stoke-on-Trent | geonames:2636841 | 53.00415 | -2.18538 | 258366 | 825 | 3.507 |  |
| Manchester | geonames:2643123 | 53.48095 | -2.23743 | 568996 | 735 | 8.685 |  |
| Sheffield | geonames:2638077 | 53.38297 | -1.46590 | 556500 | 767 | 7.758 |  |
| Leeds | geonames:2644688 | 53.79648 | -1.54785 | 536280 | 677 | 10.269 |  |
| Kingston upon Hull | geonames:2645425 | 53.74460 | -0.33525 | 314018 | 681 | 9.777 |  |
| Newcastle upon Tyne | geonames:2641673 | 54.97328 | -1.61396 | 300125 | 497 | 8.744 |  |
| Edinburgh | geonames:2650225 | 55.95206 | -3.19648 | 514990 | 313 | 7.108 |  |
| Aberdeen | geonames:2657832 | 57.14369 | -2.09814 | 198590 | 105 | 5.871 |  |
| Inverness | geonames:2646088 | 57.47908 | -4.22398 | 47790 | 40 | 11.327 |  |
| Fort William | geonames:2649169 | 56.81648 | -5.11208 | 15757 | 157 | 1.997 |  |
| Glasgow | geonames:2648579 | 55.86515 | -4.25763 | 626410 | 310 | 10.198 |  |
| Dumfries | geonames:2650798 | 55.06959 | -3.61139 | 46500 | 461 | 0.84 |  |
| Kendal | geonames:2645826 | 54.32681 | -2.74757 | 29147 | 583 | 10.348 |  |
| Liverpool | geonames:2644210 | 53.41058 | -2.97794 | 496770 | 733 | 10.699 |  |
| Holyhead | geonames:2646686 | 53.30621 | -4.63211 | 11431 | 758 | 4.346 |  |
| Newtown | geonames:2641523 | 52.51667 | -3.30000 | 11362 | 912 | 9.08 |  |
| Bristol | geonames:2654675 | 51.45523 | -2.59665 | 479024 | 1094 | 9.357 |  |
| Swansea | geonames:2636432 | 51.62079 | -3.94323 | 300352 | 1030 | 13.51 |  |
| Plymouth | geonames:2640194 | 50.37153 | -4.14305 | 260203 | 1270 | 13.942 |  |
| Hayle | geonames:2647258 | 50.18392 | -5.42137 | 8210 | 1295 | 6.877 |  |

# Large Stockholm

All data retrieved 2026-12-23; nothing new was downloaded for this map. Built by src/large.py (with lib.py, stations.py, hexgeo.py); every position is computed from the data, none is placed by hand.

## Datasets

- **OpenStreetMap via Overpass API (stations, coastline, natural=water, waterway=river/canal; box lat 59.10-59.70, lon 17.45-18.60; the extract already downloaded for the Stockholm map, snapshot 2026-12-23)**: https://overpass-api.de/api/interpreter. Licence: ODbL 1.0. Attribution: © OpenStreetMap contributors, https://www.openstreetmap.org/copyright.
- **Fakta om SL och länet 2022, Region Stockholm, pp. 33-37: boardings per station, average winter weekday 2022**: https://web.archive.org/web/20250617113906/https://www.regionstockholm.se/4a2748/contentassets/d6c4da12e11843c0ab8249c297dfd8fe/fakta-om-sl-och-lanet-2022.pdf. Licence: no open licence stated in the text of the PDF; only the figures are used. Attribution: Source: Region Stockholm, Fakta om SL och länet 2022. The original URL returns 404, so the Internet Archive copy was used. The figures are diagram labels, transcribed earlier by reading the page images into src/sl2022.tsv (copied unchanged from the Stockholm map).
- **Terrain Tiles (Tilezen/Mapzen, Terrarium PNG), zoom 10**: https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png. Licence: open, per-source attribution: https://github.com/tilezen/joerd/blob/master/docs/attribution.md. Attribution: Mapzen terrain tiles. Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers; global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration; GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey.

## Board

- 55 x 61 hexes (3355), 0.58 km between hex centres in a row, rows 0.5023 km apart; pointy-top hexes, odd rows shifted half a hex east.
- Azimuthal equidistant projection on a sphere about 59.33925, 18.05559; a point belongs to the hex whose centre is nearest. Hex 0 (north-west) centre [59.4745, 17.7757], last hex (south-east) centre [59.2034, 18.3281].
- Area wanted: every station between lat 59.212 and 59.468, lon 17.8 and 18.318; the board is that box plus a margin of 2 hexes.

## Rules and thresholds

- Water: OSM natural=water polygons, the sea side of OSM coastlines, and rivers/canals drawn 3 pixels wide, in a raster of 40 pixels per hex (14.5 m per pixel). A hex is ~ when at least half its area is water. (The extract leaves out natural water areas with an outline under 1500 m.)
- River sides: each land hex stands for its largest connected piece of dry land (for a station hex, the piece under the station). Where the pieces of two neighbouring land hexes are not joined by dry land inside those two hexes, their shared side is a river side. A lone side touching neither another river side nor a ~ hex is dropped.
- High ground: local relief, i.e. 95th minus 5th percentile of land elevation inside the hex (zoom 10 tiles, about 78 m per sample), at least **21 m**. The threshold is the whole metre whose share of land hexes is nearest 17.5%: 18.6% before, 17.9% after station hexes are made plain. This is not mountain, only the hillier part of a low region.
- Stations: every row of the SL boardings table (metro, commuter rail, Lidingöbanan, Roslagsbanan, Nockebybanan, Tvärbanan, Saltsjöbanan) joined to an OSM station node by name and by the OSM station class of that line. All 249 rows found a node.
- Interchanges: stations of different lines within 350 m of each other (or with the same name within 700 m) are one station; their boardings are added. Name and position are those of the metro station if there is one, otherwise of the busiest. Stations of the same line are never merged.
- Placing: busiest first. A station takes the hex it lies in; if a busier station already has that hex it is dropped. A station in a ~ hex moves to the nearest neighbouring land hex that is free. A station in high ground stays put and its hex is made plain, because the game needs that. No minimum spacing.
- Hex size: the grid was tried at 11 sizes, each at 36 shifts (sixths of a hex east and of a row north) against the water raster; see the table below. Chosen: the coarsest size with a shift at which no station is dropped and none is cut off from the main land.
- Numbers: one per station, 1001, 1002, ... along a short open route through all stations (nearest neighbour from 16 starts, each improved by 2-opt, shortest kept; north end first). Starts: the 4 largest boardings figures.

## Hex sizes tried

| km per hex | Board | Hexes | Dropped: fewest / median / most over 36 shifts | Shifts with none dropped | Shifts with a station cut off by water | Best shift without cut-off: dropped | moved off water |
|---|---|---|---|---|---|---|---|
| 0.75 | 44 x 48 | 2112 | 5 / 13 / 17 | 0 | 8 | Årstafältet, Trekanten, Alléparken, Nacka, Stocksund | Gamla stan, Ropsten, Gåshaga brygga, Torsvik/Millesgården |
| 0.7 | 47 x 52 | 2444 | 5 / 10 / 16 | 0 | 11 | Luma, Skärmarbrink, Årstadal, Bromma Blocks, Nockeby | Gamla stan, Gröndal, Alviks strand, Gåshaga brygga, Lillängen |
| 0.66 | 49 x 54 | 2646 | 4 / 8 / 11 | 0 | 11 | Hötorget, Sandsborg, Trekanten, Tattby | none |
| 0.62 | 52 x 58 | 3016 | 2 / 5 / 10 | 0 | 14 | Gamla stan, Enskede gård | Stora Essingen |
| 0.6 | 54 x 59 | 3186 | 2 / 4 / 8 | 0 | 14 | Hötorget, Mariatorget | Torsvik/Millesgården |
| 0.58 | 55 x 61 | 3355 | 0 / 4 / 7 | 1 | 17 | none | Stora Essingen, Gåshaga brygga, Ringvägen |
| 0.55 | 58 x 64 | 3712 | 1 / 3 / 6 | 0 | 25 | Gåshaga brygga | none |
| 0.52 | 61 x 68 | 4148 | 0 / 2 / 5 | 4 | 27 | Ålstens gård | Stora Essingen, Gåshaga brygga |
| 0.5 | 63 x 70 | 4410 | 0 / 1 / 4 | 11 | 27 | none | Gamla stan, Alviks strand, Saltsjöbaden, Gåshaga brygga |
| 0.45 | 70 x 78 | 5460 | 0 / 1 / 2 | 18 | 31 | none | Stora Essingen, Saltsjöbaden, Gåshaga brygga |
| 0.42 | 75 x 83 | 6225 | 0 / 0 / 1 | 31 | 33 | none | Gåshaga brygga |

## Result

- 197 stations. By main line: metro 100, commuter rail 18, Tvärbanan 20, Saltsjöbanan 16, Roslagsbanan 22, Lidingöbanan 12, Nockebybanan 9. Served by (an interchange counts for each of its lines): metro 100, commuter rail 22, Tvärbanan 28, Roslagsbanan 25, Lidingöbanan 13, Saltsjöbanan 17, Nockebybanan 9.
- Terrain: water 17.3%, plain 67.9%, high ground 14.8% of all hexes; high ground is 17.9% of land. 341 river sides (5 stray ones dropped); the farthest river side is 0.48 hex from real water.
- Position error (station to the centre of its hex): largest 0.477 km = 0.822 hex (Gåshaga brygga), mean 0.194 km. Stations moved off a water hex: Stora Essingen (64% water), Gåshaga brygga (81% water), Ringvägen (61% water).
- Starts: T-Centralen, Odenplan, Slussen, Gullmarsplan. Stations cut off by water: none. Dropped for sharing a hex: none.
- Station hexes made plain: Gullmarsplan, Alvik, Ropsten, Alby, Hallunda, Igelboda, Sickla kaj, Vårby gård, Huvudsta, Sickla udde, Norsborg, Masmo, Höglandstorget, Saltsjö-Järla, Solsidan, Ålstens gård, Saltsjö-Duvnäs, Torsvik/Millesgården, Östervik.
- OSM station objects in the extract that no boardings row was joined to (not on the board): Stockholm Central (osm:node/25948183, inside the area); Upplands Väsby (osm:node/66919726); Arlanda södra (osm:node/662932750); Arlanda norra (osm:node/662932783); Södertälje syd (osm:node/7776408811); Rissne tunnelbanestation (osm:node/13540563755, inside the area); None (osm:way/1501321233, inside the area). Stockholm Central is the main-line station (commuter trains use Stockholm City, which is on the board inside T-Centralen); the other two inside the area are duplicate objects of Rissne and of an unnamed metro station outline. No station on the board lacks a boardings figure. Nockebybanan has no figure of its own for Alvik; it is inside the Alvik figure.

## Merged interchanges

- T-Centralen (metro, 134100, osm:node/4225502381) + Stockholm City (commuter, 54800, osm:node/5333401834)
- Stockholm Odenplan (commuter, 34800, osm:node/1014177735) + Odenplan (metro, 32500, osm:node/4225502357)
- Gullmarsplan (metro, 29200, osm:node/4225502326) + Gullmarsplan (tvarbanan, 11200, osm:node/10058360075)
- Liljeholmen (metro, 23900, osm:node/4225502346) + Liljeholmen (tvarbanan, 12400, osm:node/10057237734)
- Tekniska högskolan (metro, 17200, osm:node/60746176) + Stockholms östra (roslagsbanan, 12300, osm:node/31493940)
- Sundbyberg (commuter, 12900, osm:node/1357212248) + Sundbybergs centrum (metro, 8200, osm:node/4225502379) + Sundbybergs centrum (tvarbanan, 4700, osm:node/10059059408)
- Alvik (metro, 14700, osm:node/4225502307) + Alvik (tvarbanan, 7000, osm:node/10057977445)
- Solna (commuter, 16000, osm:node/254641422) + Solna station (tvarbanan, 4000, osm:node/10059059406)
- Årstaberg (commuter, 12200, osm:node/7124580794) + Årstaberg (tvarbanan, 7200, osm:node/10059519221)
- Ropsten (metro, 13600, osm:node/4225502360) + Ropsten (lidingobanan, 5100, osm:node/12410362228)
- Danderyds sjukhus (metro, 10500, osm:node/4225502316) + Mörby (roslagsbanan, 2000, osm:node/31494680)
- Solna centrum (metro, 9300, osm:node/4225502373) + Solna centrum (tvarbanan, 3000, osm:node/10059059407)
- Farsta strand (commuter, 4600, osm:node/7882040920) + Farsta strand (metro, 3600, osm:node/4225502319)
- Universitetet (metro, 7200, osm:node/4225502386) + Universitetet (roslagsbanan, 950, osm:node/31493912)
- Globen (metro, 5000, osm:node/4225502324) + Globen (tvarbanan, 3000, osm:node/10057237733)
- Sickla (tvarbanan, 4500, osm:node/10647444766) + Sickla (saltsjobanan, 1200, osm:node/10057050580)

## Stations in the data but outside the area

| Station | Line | Boardings | Source ID | Lat | Lon |
|---|---|---|---|---|---|
| Arlanda central | commuter rail | 1800 | osm:node/662932765 | 59.64943 | 17.92850 |
| Bro | commuter rail | 2400 | osm:node/8417596923 | 59.51229 | 17.63285 |
| Bålsta | commuter rail | 2300 | osm:node/13031967127 | 59.56847 | 17.53354 |
| Handen | commuter rail | 7200 | osm:node/7882228876 | 59.16644 | 18.13406 |
| Jordbro | commuter rail | 3500 | osm:node/7882232270 | 59.14226 | 18.12649 |
| Krigslida | commuter rail | 250 | osm:node/7882210203 | 59.10878 | 18.06519 |
| Kungsängen | commuter rail | 4300 | osm:node/8417596922 | 59.47780 | 17.75222 |
| Märsta | commuter rail | 7200 | osm:node/7882181878 | 59.62809 | 17.86102 |
| Rosersberg | commuter rail | 1300 | osm:node/7882182319 | 59.58377 | 17.88003 |
| Rotebro | commuter rail | 3800 | osm:node/25947919 | 59.47588 | 17.91464 |
| Rönninge | commuter rail | 2300 | osm:node/7110993437 | 59.19352 | 17.75033 |
| Södertälje Syd | commuter rail | 200 | osm:node/43487870 | 59.16256 | 17.64577 |
| Södertälje centrum | commuter rail | 7600 | osm:node/7776408810 | 59.19160 | 17.62770 |
| Södertälje hamn | commuter rail | 3700 | osm:node/7776408812 | 59.17845 | 17.64692 |
| Tullinge | commuter rail | 4300 | osm:node/7110993436 | 59.20545 | 17.90424 |
| Tumba | commuter rail | 8300 | osm:node/2831276467 | 59.19961 | 17.83631 |
| Tungelsta | commuter rail | 650 | osm:node/7882199713 | 59.10267 | 18.04566 |
| Upplands Väsby | commuter rail | 9000 | osm:node/13984881059 | 59.52112 | 17.89931 |
| Vega | commuter rail | 2700 | osm:node/7869400053 | 59.18641 | 18.13568 |
| Västerhaninge | commuter rail | 5400 | osm:node/7882218219 | 59.12307 | 18.10338 |
| Östertälje | commuter rail | 3300 | osm:node/7776408809 | 59.18506 | 17.65850 |
| Bällsta | Roslagsbanan | 450 | osm:node/267215057 | 59.52280 | 18.07211 |
| Ekskogen | Roslagsbanan | 90 | osm:node/38464751 | 59.63904 | 18.22627 |
| Frösunda | Roslagsbanan | 60 | osm:node/482602417 | 59.62466 | 18.17092 |
| Kragstalund | Roslagsbanan | 1400 | osm:node/309274548 | 59.51013 | 18.07576 |
| Kårsta | Roslagsbanan | 200 | osm:node/38486530 | 59.65676 | 18.26758 |
| Lindholmen | Roslagsbanan | 450 | osm:node/281893188 | 59.58412 | 18.10926 |
| Molnby | Roslagsbanan | 70 | osm:node/482598080 | 59.55779 | 18.08522 |
| Ormsta | Roslagsbanan | 700 | osm:node/38464534 | 59.54574 | 18.07955 |
| Tunagård | Roslagsbanan | 600 | osm:node/31494656 | 59.46899 | 18.30736 |
| Täby kyrkby | Roslagsbanan | 1400 | osm:node/31496300 | 59.49302 | 18.06628 |
| Täljö | Roslagsbanan | 200 | osm:node/59776507 | 59.47313 | 18.23524 |
| Vallentuna | Roslagsbanan | 2100 | osm:node/267215149 | 59.53417 | 18.08006 |
| Åkers Runö | Roslagsbanan | 550 | osm:node/59751300 | 59.48063 | 18.27038 |
| Åkersberga | Roslagsbanan | 3300 | osm:node/59751301 | 59.47920 | 18.29816 |

## Stations on the board

| No | Station | Source ID | Lat | Lon | Lines | Boardings | Hex | Hex centre lat | lon | Error km | Error hex | Added together |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1001 | Österskär | osm:node/31495675 | 59.46122 | 18.31110 | Roslagsbanan | 500 | 217 | 59.46096 | 18.31479 | 0.21 | 0.36 |  |
| 1002 | Rydbo | osm:node/31495563 | 59.46539 | 18.18506 | Roslagsbanan | 250 | 150 | 59.46566 | 18.18649 | 0.086 | 0.15 |  |
| 1003 | Arninge | osm:node/9306428671 | 59.45868 | 18.14134 | Roslagsbanan | 900 | 200 | 59.46119 | 18.14028 | 0.285 | 0.49 |  |
| 1004 | Hägernäs | osm:node/31495501 | 59.45095 | 18.12481 | Roslagsbanan | 900 | 308 | 59.45216 | 18.11973 | 0.317 | 0.55 |  |
| 1005 | Viggbyholm | osm:node/31495484 | 59.44927 | 18.10428 | Roslagsbanan | 1100 | 362 | 59.44765 | 18.10433 | 0.18 | 0.31 |  |
| 1006 | Visinge | osm:node/31496263 | 59.46261 | 18.06316 | Roslagsbanan | 450 | 192 | 59.46121 | 18.05816 | 0.323 | 0.56 |  |
| 1007 | Ensta | osm:node/5205931550 | 59.45199 | 18.06364 | Roslagsbanan | 500 | 303 | 59.45218 | 18.06842 | 0.271 | 0.47 |  |
| 1008 | Tibble | osm:node/31495943 | 59.44219 | 18.06260 | Roslagsbanan | 1900 | 412 | 59.44314 | 18.05816 | 0.273 | 0.47 |  |
| 1009 | Roslags Näsby | osm:node/31495130 | 59.43567 | 18.05807 | Roslagsbanan | 2500 | 522 | 59.43411 | 18.05815 | 0.173 | 0.30 |  |
| 1010 | Enebyberg | osm:node/31494737 | 59.42546 | 18.05127 | Roslagsbanan | 200 | 631 | 59.42507 | 18.04790 | 0.196 | 0.34 |  |
| 1011 | Täby centrum | osm:node/31495467 | 59.44430 | 18.07467 | Roslagsbanan | 3300 | 414 | 59.44314 | 18.07868 | 0.26 | 0.45 |  |
| 1012 | Galoppfältet | osm:node/1723333457 | 59.44683 | 18.08459 | Roslagsbanan | 1500 | 360 | 59.44766 | 18.08381 | 0.102 | 0.18 |  |
| 1013 | Näsbypark | osm:node/52179817 | 59.43022 | 18.09545 | Roslagsbanan | 1100 | 581 | 59.42959 | 18.09405 | 0.106 | 0.18 |  |
| 1014 | Näsby allé | osm:node/240364135 | 59.42733 | 18.08522 | Roslagsbanan | 500 | 580 | 59.42959 | 18.08379 | 0.264 | 0.46 |  |
| 1015 | Lahäll | osm:node/1354203309 | 59.42404 | 18.07412 | Roslagsbanan | 200 | 634 | 59.42507 | 18.07866 | 0.281 | 0.48 |  |
| 1016 | Djursholms Ekeby | osm:node/245416833 | 59.41272 | 18.05759 | Roslagsbanan | 350 | 797 | 59.41152 | 18.05303 | 0.291 | 0.50 |  |
| 1017 | Bråvallavägen | osm:node/31494703 | 59.40502 | 18.06048 | Roslagsbanan | 150 | 852 | 59.40701 | 18.05815 | 0.257 | 0.44 |  |
| 1018 | Altorp | osm:node/245415815 | 59.41071 | 18.07288 | Roslagsbanan | 250 | 799 | 59.41152 | 18.07353 | 0.097 | 0.17 |  |
| 1019 | Östberga | osm:node/245415819 | 59.40402 | 18.07396 | Roslagsbanan | 400 | 909 | 59.40249 | 18.07352 | 0.173 | 0.30 |  |
| 1020 | Vendevägen | osm:node/245415816 | 59.39982 | 18.06781 | Roslagsbanan | 150 | 963 | 59.39797 | 18.06840 | 0.209 | 0.36 |  |
| 1021 | Djursholms Ösby | osm:node/31494694 | 59.39817 | 18.05885 | Roslagsbanan | 850 | 962 | 59.39797 | 18.05815 | 0.045 | 0.08 |  |
| 1022 | Mörby centrum | osm:node/4225502352 | 59.39858 | 18.03640 | metro | 5400 | 960 | 59.39797 | 18.03766 | 0.099 | 0.17 |  |
| 1023 | Danderyds sjukhus | osm:node/4225502316 | 59.39095 | 18.04196 | metro, Roslagsbanan | 12500 | 1016 | 59.39345 | 18.04278 | 0.282 | 0.49 | Danderyds sjukhus (metro, 10500, osm:node/4225502316); Mörby (roslagsbanan, 2000, osm:node/31494680) |
| 1024 | Stocksund | osm:node/31494789 | 59.38482 | 18.04377 | Roslagsbanan | 300 | 1126 | 59.38442 | 18.04279 | 0.071 | 0.12 |  |
| 1025 | Bergshamra | osm:node/4225502312 | 59.38070 | 18.03740 | metro | 4200 | 1180 | 59.37990 | 18.03767 | 0.09 | 0.16 |  |
| 1026 | Universitetet | osm:node/4225502386 | 59.36520 | 18.05460 | metro, Roslagsbanan | 8150 | 1347 | 59.36635 | 18.05303 | 0.156 | 0.27 | Universitetet (metro, 7200, osm:node/4225502386); Universitetet (roslagsbanan, 950, osm:node/31493912) |
| 1027 | Odenplan | osm:node/4225502357 | 59.34299 | 18.04793 | metro, commuter rail | 67300 | 1621 | 59.34376 | 18.04792 | 0.086 | 0.15 | Stockholm Odenplan (commuter, 34800, osm:node/1014177735); Odenplan (metro, 32500, osm:node/4225502357) |
| 1028 | Sankt Eriksplan | osm:node/4225502366 | 59.34054 | 18.03722 | metro | 14300 | 1675 | 59.33925 | 18.03258 | 0.3 | 0.52 |  |
| 1029 | Rådhuset | osm:node/4225502362 | 59.33015 | 18.04426 | metro | 9600 | 1786 | 59.33021 | 18.04281 | 0.082 | 0.14 |  |
| 1030 | Fridhemsplan | osm:node/4225502321 | 59.33295 | 18.03105 | metro | 40200 | 1729 | 59.33473 | 18.02747 | 0.284 | 0.49 |  |
| 1031 | Stadshagen | osm:node/4225502376 | 59.33762 | 18.01588 | metro | 6400 | 1673 | 59.33924 | 18.01212 | 0.279 | 0.48 |  |
| 1032 | Västra skogen | osm:node/4225502889 | 59.34735 | 18.00387 | metro | 6000 | 1562 | 59.34827 | 18.00188 | 0.152 | 0.26 |  |
| 1033 | Huvudsta | osm:node/4225502334 | 59.34966 | 17.98707 | metro | 3000 | 1561 | 59.34827 | 17.99165 | 0.302 | 0.52 |  |
| 1034 | Solna centrum | osm:node/4225502373 | 59.35951 | 17.99782 | metro, Tvärbanan | 12300 | 1396 | 59.36182 | 17.99674 | 0.265 | 0.46 | Solna centrum (metro, 9300, osm:node/4225502373); Solna centrum (tvarbanan, 3000, osm:node/10059059407) |
| 1035 | Solna | osm:node/254641422 | 59.36649 | 18.00963 | commuter rail, Tvärbanan | 20000 | 1343 | 59.36634 | 18.01208 | 0.14 | 0.24 | Solna (commuter, 16000, osm:node/254641422); Solna station (tvarbanan, 4000, osm:node/10059059406) |
| 1036 | Ulriksdal | osm:node/1300249017 | 59.38077 | 18.00038 | commuter rail | 4300 | 1176 | 59.37989 | 17.99671 | 0.23 | 0.40 |  |
| 1037 | Näckrosen | osm:node/4225502354 | 59.36758 | 17.98179 | metro | 3800 | 1340 | 59.36633 | 17.98137 | 0.141 | 0.24 |  |
| 1038 | Hallonbergen | osm:node/4225502328 | 59.37446 | 17.96911 | metro | 5800 | 1229 | 59.37536 | 17.97112 | 0.151 | 0.26 |  |
| 1039 | Duvbo | osm:node/4225502317 | 59.36756 | 17.96430 | metro | 2000 | 1338 | 59.36632 | 17.96090 | 0.237 | 0.41 |  |
| 1040 | Bällsta bro | osm:node/10059059409 | 59.36070 | 17.96300 | Tvärbanan | 2400 | 1393 | 59.36180 | 17.96603 | 0.211 | 0.36 |  |
| 1041 | Sundbybergs centrum | osm:node/4225502379 | 59.36067 | 17.97245 | metro, commuter rail, Tvärbanan | 25800 | 1394 | 59.36181 | 17.97627 | 0.251 | 0.43 | Sundbyberg (commuter, 12900, osm:node/1357212248); Sundbybergs centrum (metro, 8200, osm:node/4225502379); Sundbybergs centrum (tvarbanan, 4700, osm:node/10059059408) |
| 1042 | Solna Business Park | osm:node/7003376312 | 59.35942 | 17.97954 | Tvärbanan | 1600 | 1450 | 59.35729 | 17.98139 | 0.258 | 0.44 |  |
| 1043 | Solna strand | osm:node/4225502374 | 59.35446 | 17.97319 | metro | 2300 | 1504 | 59.35277 | 17.97629 | 0.257 | 0.44 |  |
| 1044 | Karlsbodavägen | osm:node/10058070355 | 59.35589 | 17.96128 | Tvärbanan | 1300 | 1448 | 59.35728 | 17.96093 | 0.156 | 0.27 |  |
| 1045 | Bromma Blocks | osm:node/10058011115 | 59.35384 | 17.95698 | Tvärbanan | 650 | 1502 | 59.35276 | 17.95582 | 0.137 | 0.24 |  |
| 1046 | Norra Ulvsunda | osm:node/10058011114 | 59.35028 | 17.96206 | Tvärbanan | 1800 | 1558 | 59.34825 | 17.96095 | 0.234 | 0.40 |  |
| 1047 | Johannesfred | osm:node/10057977444 | 59.34275 | 17.96972 | Tvärbanan | 1900 | 1613 | 59.34373 | 17.96608 | 0.234 | 0.40 |  |
| 1048 | Stora mossen | osm:node/4225502377 | 59.33456 | 17.96606 | metro | 2000 | 1723 | 59.33470 | 17.96610 | 0.016 | 0.03 |  |
| 1049 | Abrahamsberg | osm:node/4225502304 | 59.33647 | 17.95376 | metro | 3200 | 1722 | 59.33469 | 17.95588 | 0.231 | 0.40 |  |
| 1050 | Brommaplan | osm:node/4225502315 | 59.33828 | 17.93969 | metro | 9500 | 1666 | 59.33920 | 17.94052 | 0.112 | 0.19 |  |
| 1051 | Bromma flygplats | osm:node/10058011116 | 59.35703 | 17.94678 | Tvärbanan | 350 | 1447 | 59.35727 | 17.95069 | 0.223 | 0.38 |  |
| 1052 | Rissne | osm:node/4225502359 | 59.37558 | 17.94073 | metro | 5100 | 1226 | 59.37533 | 17.94040 | 0.033 | 0.06 |  |
| 1053 | Rinkeby | osm:node/4225502358 | 59.38825 | 17.92838 | metro | 5800 | 1059 | 59.38887 | 17.92499 | 0.204 | 0.35 |  |
| 1054 | Akalla | osm:node/4225502305 | 59.41558 | 17.91322 | metro | 5700 | 728 | 59.41596 | 17.91463 | 0.09 | 0.16 |  |
| 1055 | Husby | osm:node/4225502333 | 59.40818 | 17.92867 | metro | 4500 | 839 | 59.40694 | 17.92492 | 0.253 | 0.44 |  |
| 1056 | Kista | osm:node/4225502343 | 59.40312 | 17.94242 | metro | 12000 | 896 | 59.40244 | 17.94031 | 0.142 | 0.24 |  |
| 1057 | Helenelund | osm:node/38152767 | 59.40906 | 17.96233 | commuter rail | 4600 | 788 | 59.41149 | 17.96078 | 0.284 | 0.49 |  |
| 1058 | Sollentuna | osm:node/35690049 | 59.42839 | 17.94845 | commuter rail | 11000 | 567 | 59.42955 | 17.95047 | 0.172 | 0.30 |  |
| 1059 | Häggvik | osm:node/35968307 | 59.44379 | 17.93288 | commuter rail | 2700 | 400 | 59.44309 | 17.93504 | 0.145 | 0.25 |  |
| 1060 | Norrviken | osm:node/35968619 | 59.45911 | 17.92428 | commuter rail | 2000 | 179 | 59.46115 | 17.92471 | 0.227 | 0.39 |  |
| 1061 | Kallhäll | osm:node/7882222326 | 59.45226 | 17.80721 | commuter rail | 5100 | 278 | 59.45195 | 17.81185 | 0.265 | 0.46 |  |
| 1062 | Jakobsberg | osm:node/27594731 | 59.42387 | 17.83299 | commuter rail | 11400 | 610 | 59.42488 | 17.83256 | 0.115 | 0.20 |  |
| 1063 | Barkarby | osm:node/8417596921 | 59.40520 | 17.86435 | commuter rail | 4900 | 833 | 59.40686 | 17.86342 | 0.193 | 0.33 |  |
| 1064 | Hjulsta | osm:node/13722611828 | 59.39660 | 17.88822 | metro | 1700 | 945 | 59.39786 | 17.88397 | 0.278 | 0.48 |  |
| 1065 | Tensta | osm:node/4225502384 | 59.39477 | 17.89969 | metro | 5100 | 1002 | 59.39336 | 17.89936 | 0.158 | 0.27 |  |
| 1066 | Spånga | osm:node/27594767 | 59.38363 | 17.89818 | commuter rail | 7600 | 1112 | 59.38433 | 17.89940 | 0.104 | 0.18 |  |
| 1067 | Vällingby | osm:node/4225502387 | 59.36393 | 17.87084 | metro | 9500 | 1329 | 59.36622 | 17.86877 | 0.28 | 0.48 |  |
| 1068 | Johannelund | osm:node/4225502340 | 59.36795 | 17.85785 | metro | 700 | 1328 | 59.36620 | 17.85854 | 0.198 | 0.34 |  |
| 1069 | Hässelby gård | osm:node/4225502335 | 59.36697 | 17.84391 | metro | 4600 | 1327 | 59.36619 | 17.84830 | 0.263 | 0.45 |  |
| 1070 | Hässelby strand | osm:node/4225502336 | 59.36147 | 17.83246 | metro | 3500 | 1380 | 59.36164 | 17.83297 | 0.035 | 0.06 |  |
| 1071 | Råcksta | osm:node/4225502361 | 59.35491 | 17.88185 | metro | 4100 | 1495 | 59.35269 | 17.88420 | 0.281 | 0.48 |  |
| 1072 | Blackeberg | osm:node/4225502313 | 59.34847 | 17.88270 | metro | 3800 | 1550 | 59.34816 | 17.87910 | 0.207 | 0.36 |  |
| 1073 | Islandstorget | osm:node/4225502339 | 59.34594 | 17.89375 | metro | 2300 | 1606 | 59.34366 | 17.89447 | 0.256 | 0.44 |  |
| 1074 | Ängbyplan | osm:node/4225503124 | 59.34189 | 17.90741 | metro | 1000 | 1607 | 59.34368 | 17.90470 | 0.251 | 0.43 |  |
| 1075 | Åkeshov | osm:node/4225503125 | 59.34214 | 17.92422 | metro | 1800 | 1609 | 59.34370 | 17.92516 | 0.181 | 0.31 |  |
| 1076 | Nockeby | osm:node/13002462351 | 59.32873 | 17.91840 | Nockebybanan | 550 | 1774 | 59.33014 | 17.92010 | 0.184 | 0.32 |  |
| 1077 | Nockeby torg | osm:node/13003746311 | 59.32905 | 17.92824 | Nockebybanan | 700 | 1775 | 59.33015 | 17.93032 | 0.171 | 0.29 |  |
| 1078 | Olovslund | osm:node/13003746310 | 59.32791 | 17.93527 | Nockebybanan | 300 | 1830 | 59.32564 | 17.93545 | 0.253 | 0.44 |  |
| 1079 | Höglandstorget | osm:node/13003746309 | 59.32333 | 17.94008 | Nockebybanan | 750 | 1886 | 59.32113 | 17.94058 | 0.246 | 0.42 |  |
| 1080 | Ålstens gård | osm:node/13003754382 | 59.32062 | 17.95204 | Nockebybanan | 350 | 1887 | 59.32114 | 17.95080 | 0.091 | 0.16 |  |
| 1081 | Ålstensgatan | osm:node/13004752170 | 59.32345 | 17.95648 | Nockebybanan | 750 | 1832 | 59.32566 | 17.95590 | 0.248 | 0.43 |  |
| 1082 | Smedslätten | osm:node/13002430146 | 59.32089 | 17.96416 | Nockebybanan | 550 | 1888 | 59.32114 | 17.96103 | 0.18 | 0.31 |  |
| 1083 | Klövervägen | osm:node/13002401470 | 59.32498 | 17.97377 | Nockebybanan | 800 | 1834 | 59.32567 | 17.97635 | 0.165 | 0.28 |  |
| 1084 | Alléparken | osm:node/13002447226 | 59.32905 | 17.97422 | Nockebybanan | 550 | 1779 | 59.33019 | 17.97123 | 0.211 | 0.36 |  |
| 1085 | Alviks strand | osm:node/10057977446 | 59.32889 | 17.98219 | Tvärbanan | 1000 | 1780 | 59.33019 | 17.98145 | 0.151 | 0.26 |  |
| 1086 | Alvik | osm:node/4225502307 | 59.33340 | 17.98228 | metro, Tvärbanan | 21700 | 1725 | 59.33471 | 17.98656 | 0.283 | 0.49 | Alvik (metro, 14700, osm:node/4225502307); Alvik (tvarbanan, 7000, osm:node/10057977445) |
| 1087 | Kristineberg | osm:node/4225502344 | 59.33256 | 18.00411 | metro | 4800 | 1782 | 59.33020 | 18.00191 | 0.291 | 0.50 |  |
| 1088 | Thorildsplan | osm:node/4225502385 | 59.33145 | 18.01432 | metro | 6800 | 1783 | 59.33021 | 18.01213 | 0.186 | 0.32 |  |
| 1089 | Stora Essingen | osm:node/10057977447 | 59.32477 | 17.99306 | Tvärbanan | 2300 | 1835 (moved from 1836) | 59.32568 | 17.98658 | 0.381 | 0.66 |  |
| 1090 | Aspudden | osm:node/4225502308 | 59.30658 | 18.00239 | metro | 4000 | 2057 | 59.30762 | 18.00705 | 0.289 | 0.50 |  |
| 1091 | Midsommarkransen | osm:node/4225502350 | 59.30161 | 18.01100 | metro | 4400 | 2113 | 59.30310 | 18.01217 | 0.179 | 0.31 |  |
| 1092 | Telefonplan | osm:node/4225502383 | 59.29836 | 17.99820 | metro | 8000 | 2166 | 59.29858 | 17.99685 | 0.081 | 0.14 |  |
| 1093 | Örnsberg | osm:node/4225503126 | 59.30534 | 17.98770 | metro | 3400 | 2055 | 59.30761 | 17.98661 | 0.26 | 0.45 |  |
| 1094 | Axelsberg | osm:node/4225502309 | 59.30432 | 17.97441 | metro | 2200 | 2109 | 59.30308 | 17.97130 | 0.225 | 0.39 |  |
| 1095 | Hägerstensåsen | osm:node/1332810633 | 59.29500 | 17.97792 | metro | 4700 | 2220 | 59.29405 | 17.98153 | 0.23 | 0.40 |  |
| 1096 | Fruängen | osm:node/4225502322 | 59.28647 | 17.96488 | metro | 6700 | 2328 | 59.28501 | 17.96113 | 0.268 | 0.46 |  |
| 1097 | Västertorp | osm:node/4225502388 | 59.29132 | 17.96669 | metro | 3200 | 2273 | 59.28953 | 17.96622 | 0.201 | 0.35 |  |
| 1098 | Mälarhöjden | osm:node/4225502351 | 59.30050 | 17.95574 | metro | 1900 | 2162 | 59.29855 | 17.95598 | 0.216 | 0.37 |  |
| 1099 | Bredäng | osm:node/1128662607 | 59.29478 | 17.93344 | metro | 5600 | 2215 | 59.29401 | 17.93046 | 0.19 | 0.33 |  |
| 1100 | Sätra | osm:node/254879655 | 59.28576 | 17.92167 | metro | 4100 | 2324 | 59.28497 | 17.92028 | 0.118 | 0.20 |  |
| 1101 | Skärholmen | osm:node/2392009092 | 59.27692 | 17.90675 | metro | 10100 | 2433 | 59.27592 | 17.91011 | 0.22 | 0.38 |  |
| 1102 | Vårberg | osm:node/4225502890 | 59.27601 | 17.89065 | metro | 6200 | 2431 | 59.27590 | 17.88969 | 0.056 | 0.10 |  |
| 1103 | Vårby gård | osm:node/2392108057 | 59.26508 | 17.88366 | metro | 3100 | 2540 | 59.26685 | 17.87952 | 0.307 | 0.53 |  |
| 1104 | Norsborg | osm:node/4225502353 | 59.24390 | 17.81273 | metro | 2200 | 2808 | 59.24416 | 17.81334 | 0.045 | 0.08 |  |
| 1105 | Hallunda | osm:node/4225502329 | 59.24328 | 17.82509 | metro | 3300 | 2809 | 59.24418 | 17.82354 | 0.133 | 0.23 |  |
| 1106 | Alby | osm:node/4225502306 | 59.23931 | 17.84481 | metro | 5900 | 2867 | 59.23970 | 17.84907 | 0.246 | 0.42 |  |
| 1107 | Fittja | osm:node/2392735103 | 59.24736 | 17.86070 | metro | 5100 | 2758 | 59.24875 | 17.85921 | 0.177 | 0.31 |  |
| 1108 | Masmo | osm:node/4225502348 | 59.24986 | 17.88187 | metro | 1800 | 2760 | 59.24878 | 17.87962 | 0.175 | 0.30 |  |
| 1109 | Flemingsberg | osm:node/7110863406 | 59.21860 | 17.94659 | commuter rail | 11600 | 3151 | 59.21724 | 17.94603 | 0.155 | 0.27 |  |
| 1110 | Huddinge | osm:node/312051 | 59.23624 | 17.97873 | commuter rail | 8400 | 2934 | 59.23533 | 17.97656 | 0.16 | 0.28 |  |
| 1111 | Stuvsta | osm:node/104345139 | 59.25420 | 17.99677 | commuter rail | 3500 | 2716 | 59.25341 | 17.99692 | 0.089 | 0.15 |  |
| 1112 | Hagsätra | osm:node/60884889 | 59.26255 | 18.01277 | metro | 3400 | 2608 | 59.26245 | 18.01732 | 0.259 | 0.45 |  |
| 1113 | Älvsjö | osm:node/5758700209 | 59.27855 | 18.01109 | commuter rail | 16700 | 2443 | 59.27600 | 18.01220 | 0.29 | 0.50 |  |
| 1114 | Rågsved | osm:node/4225502364 | 59.25669 | 18.02845 | metro | 4500 | 2665 | 59.25793 | 18.03263 | 0.275 | 0.47 |  |
| 1115 | Högdalen | osm:node/2069718820 | 59.26376 | 18.04306 | metro | 6600 | 2611 | 59.26245 | 18.04794 | 0.313 | 0.54 |  |
| 1116 | Bandhagen | osm:node/4225502311 | 59.27030 | 18.04959 | metro | 3000 | 2501 | 59.27149 | 18.04793 | 0.162 | 0.28 |  |
| 1117 | Stureby | osm:node/4225502378 | 59.27464 | 18.05582 | metro | 1800 | 2447 | 59.27601 | 18.05304 | 0.219 | 0.38 |  |
| 1118 | Svedmyra | osm:node/4225502380 | 59.27749 | 18.06713 | metro | 2400 | 2448 | 59.27601 | 18.06325 | 0.276 | 0.48 |  |
| 1119 | Sockenplan | osm:node/4225502372 | 59.28300 | 18.07028 | metro | 1700 | 2339 | 59.28504 | 18.07346 | 0.29 | 0.50 |  |
| 1120 | Sandsborg | osm:node/4225502365 | 59.28569 | 18.09198 | metro | 2700 | 2341 | 59.28503 | 18.09389 | 0.13 | 0.22 |  |
| 1121 | Blåsut | osm:node/4225502314 | 59.29050 | 18.09116 | metro | 3100 | 2285 | 59.28955 | 18.08878 | 0.171 | 0.29 |  |
| 1122 | Globen | osm:node/4225502324 | 59.29406 | 18.07678 | metro, Tvärbanan | 8000 | 2229 | 59.29407 | 18.07347 | 0.188 | 0.32 | Globen (metro, 5000, osm:node/4225502324); Globen (tvarbanan, 3000, osm:node/10057237733) |
| 1123 | Enskede gård | osm:node/4225502318 | 59.28929 | 18.07020 | metro | 1000 | 2283 | 59.28956 | 18.06836 | 0.109 | 0.19 |  |
| 1124 | Linde | osm:node/10057237737 | 59.29326 | 18.06357 | Tvärbanan | 1800 | 2228 | 59.29407 | 18.06325 | 0.092 | 0.16 |  |
| 1125 | Valla torg | osm:node/10059519223 | 59.29504 | 18.04847 | Tvärbanan | 2000 | 2227 | 59.29407 | 18.05304 | 0.281 | 0.48 |  |
| 1126 | Årstafältet | osm:node/10059519222 | 59.29634 | 18.03952 | Tvärbanan | 1500 | 2170 | 59.29859 | 18.03771 | 0.27 | 0.47 |  |
| 1127 | Årstaberg | osm:node/7124580794 | 59.29961 | 18.02808 | commuter rail, Tvärbanan | 19400 | 2169 | 59.29859 | 18.02750 | 0.118 | 0.20 | Årstaberg (commuter, 12200, osm:node/7124580794); Årstaberg (tvarbanan, 7200, osm:node/10059519221) |
| 1128 | Årstadal | osm:node/10058360076 | 59.30587 | 18.02557 | Tvärbanan | 2400 | 2059 | 59.30762 | 18.02749 | 0.223 | 0.38 |  |
| 1129 | Liljeholmen | osm:node/4225502346 | 59.31074 | 18.02313 | metro, Tvärbanan | 36300 | 2004 | 59.31214 | 18.02237 | 0.161 | 0.28 | Liljeholmen (metro, 23900, osm:node/4225502346); Liljeholmen (tvarbanan, 12400, osm:node/10057237734) |
| 1130 | Trekanten | osm:node/10059453548 | 59.31420 | 18.01811 | Tvärbanan | 1300 | 1948 | 59.31666 | 18.01726 | 0.278 | 0.48 |  |
| 1131 | Gröndal | osm:node/10059453547 | 59.31583 | 18.01064 | Tvärbanan | 2300 | 1947 | 59.31665 | 18.00704 | 0.224 | 0.39 |  |
| 1132 | Hornstull | osm:node/4225502332 | 59.31642 | 18.03671 | metro | 13100 | 1950 | 59.31666 | 18.03770 | 0.062 | 0.11 |  |
| 1133 | Zinkensdamm | osm:node/4225502891 | 59.31783 | 18.04919 | metro | 5500 | 1951 | 59.31666 | 18.04792 | 0.149 | 0.26 |  |
| 1134 | Mariatorget | osm:node/4225502347 | 59.31712 | 18.06047 | metro | 13200 | 1952 | 59.31666 | 18.05815 | 0.141 | 0.24 |  |
| 1135 | Stockholms södra | osm:node/5333656874 | 59.31335 | 18.06056 | commuter rail | 17300 | 2008 | 59.31214 | 18.06326 | 0.203 | 0.35 |  |
| 1136 | Skanstull | osm:node/4225502367 | 59.30870 | 18.07596 | metro | 20100 | 2064 | 59.30762 | 18.07858 | 0.191 | 0.33 |  |
| 1137 | Medborgarplatsen | osm:node/4225502349 | 59.31517 | 18.07321 | metro | 17500 | 1953 | 59.31666 | 18.06837 | 0.32 | 0.55 |  |
| 1138 | Slussen | osm:node/4225502371 | 59.31932 | 18.07220 | metro | 67000 | 1899 | 59.32118 | 18.07348 | 0.219 | 0.38 |  |
| 1139 | Gamla stan | osm:node/4225502323 | 59.32330 | 18.06700 | metro | 19800 | 1843 | 59.32569 | 18.06837 | 0.277 | 0.48 |  |
| 1140 | Kungsträdgården | osm:node/4225502342 | 59.33084 | 18.07105 | metro | 6600 | 1789 | 59.33021 | 18.07349 | 0.155 | 0.27 |  |
| 1141 | Östermalmstorg | osm:node/4225503127 | 59.33548 | 18.07769 | metro | 22900 | 1734 | 59.33473 | 18.07860 | 0.098 | 0.17 |  |
| 1142 | T-Centralen | osm:node/4225502381 | 59.33189 | 18.06094 | metro, commuter rail | 188900 | 1788 | 59.33021 | 18.06326 | 0.229 | 0.39 | T-Centralen (metro, 134100, osm:node/4225502381); Stockholm City (commuter, 54800, osm:node/5333401834) |
| 1143 | Hötorget | osm:node/4225502338 | 59.33583 | 18.06327 | metro | 21600 | 1733 | 59.33473 | 18.06837 | 0.315 | 0.54 |  |
| 1144 | Rådmansgatan | osm:node/4225502363 | 59.34027 | 18.05907 | metro | 15100 | 1678 | 59.33925 | 18.06326 | 0.264 | 0.46 |  |
| 1145 | Tekniska högskolan | osm:node/60746176 | 59.34579 | 18.07086 | metro, Roslagsbanan | 29500 | 1623 | 59.34376 | 18.06838 | 0.266 | 0.46 | Tekniska högskolan (metro, 17200, osm:node/60746176); Stockholms östra (roslagsbanan, 12300, osm:node/31493940) |
| 1146 | Stadion | osm:node/4225502375 | 59.34229 | 18.08045 | metro | 7000 | 1624 | 59.34376 | 18.07861 | 0.195 | 0.34 |  |
| 1147 | Karlaplan | osm:node/4225502341 | 59.33975 | 18.09229 | metro | 10300 | 1681 | 59.33924 | 18.09395 | 0.11 | 0.19 |  |
| 1148 | Gärdet | osm:node/4937352125 | 59.34588 | 18.09888 | metro | 7800 | 1626 | 59.34376 | 18.09907 | 0.236 | 0.41 |  |
| 1149 | Ropsten | osm:node/4225502360 | 59.35736 | 18.10240 | metro, Lidingöbanan | 18700 | 1462 | 59.35731 | 18.10420 | 0.102 | 0.18 | Ropsten (metro, 13600, osm:node/4225502360); Ropsten (lidingobanan, 5100, osm:node/12410362228) |
| 1150 | Torsvik/Millesgården | osm:node/12409446403 | 59.36195 | 18.11780 | Lidingöbanan | 200 | 1408 | 59.36182 | 18.11956 | 0.101 | 0.17 |  |
| 1151 | Baggeby | osm:node/12409446405 | 59.35704 | 18.13261 | Lidingöbanan | 650 | 1465 | 59.35729 | 18.13490 | 0.133 | 0.23 |  |
| 1152 | Bodal | osm:node/12409446404 | 59.35411 | 18.13797 | Lidingöbanan | 450 | 1520 | 59.35277 | 18.14001 | 0.189 | 0.33 |  |
| 1153 | Larsberg | osm:node/12409446402 | 59.35054 | 18.14600 | Lidingöbanan | 1400 | 1576 | 59.34825 | 18.14511 | 0.26 | 0.45 |  |
| 1154 | AGA | osm:node/12410362227 | 59.34628 | 18.15649 | Lidingöbanan | 1200 | 1577 | 59.34824 | 18.15534 | 0.228 | 0.39 |  |
| 1155 | Skärsätra | osm:node/12411803848 | 59.34336 | 18.17026 | Lidingöbanan | 600 | 1633 | 59.34371 | 18.17068 | 0.046 | 0.08 |  |
| 1156 | Kottla | osm:node/12411803847 | 59.34443 | 18.17979 | Lidingöbanan | 400 | 1634 | 59.34370 | 18.18091 | 0.102 | 0.18 |  |
| 1157 | Högberga | osm:node/12411803845 | 59.34427 | 18.19373 | Lidingöbanan | 350 | 1635 | 59.34369 | 18.19114 | 0.161 | 0.28 |  |
| 1158 | Brevik | osm:node/12411803846 | 59.34840 | 18.20363 | Lidingöbanan | 650 | 1582 | 59.34819 | 18.20650 | 0.164 | 0.28 |  |
| 1159 | Käppala | osm:node/12411803844 | 59.35263 | 18.21775 | Lidingöbanan | 1100 | 1528 | 59.35269 | 18.22187 | 0.233 | 0.40 |  |
| 1160 | Gåshaga | osm:node/12410362225 | 59.35669 | 18.22720 | Lidingöbanan | 400 | 1474 | 59.35720 | 18.22701 | 0.059 | 0.10 |  |
| 1161 | Gåshaga brygga | osm:node/12410362226 | 59.35688 | 18.23386 | Lidingöbanan | 400 | 1529 (moved from 1475) | 59.35268 | 18.23210 | 0.477 | 0.82 |  |
| 1162 | Neglinge | osm:node/37014174 | 59.28851 | 18.29213 | Saltsjöbanan | 550 | 2305 | 59.28934 | 18.29305 | 0.106 | 0.18 |  |
| 1163 | Ringvägen | osm:node/37014187 | 59.28309 | 18.30226 | Saltsjöbanan | 200 | 2416 (moved from 2361) | 59.28029 | 18.30320 | 0.316 | 0.54 |  |
| 1164 | Saltsjöbaden | osm:node/37014205 | 59.27901 | 18.31228 | Saltsjöbanan | 500 | 2417 | 59.28027 | 18.31341 | 0.154 | 0.27 |  |
| 1165 | Solsidan | osm:node/37002113 | 59.27091 | 18.29612 | Saltsjöbanan | 500 | 2525 | 59.27127 | 18.29293 | 0.186 | 0.32 |  |
| 1166 | Erstaviksbadet | osm:node/37002098 | 59.27288 | 18.28523 | Saltsjöbanan | 70 | 2524 | 59.27129 | 18.28272 | 0.227 | 0.39 |  |
| 1167 | Tattby | osm:node/12538998790 | 59.27952 | 18.28068 | Saltsjöbanan | 550 | 2414 | 59.28033 | 18.28278 | 0.149 | 0.26 |  |
| 1168 | Tippen | osm:node/37002064 | 59.28419 | 18.27732 | Saltsjöbanan | 700 | 2359 | 59.28485 | 18.27770 | 0.077 | 0.13 |  |
| 1169 | Igelboda | osm:node/36998371 | 59.28992 | 18.27544 | Saltsjöbanan | 3300 | 2303 | 59.28938 | 18.27263 | 0.171 | 0.29 |  |
| 1170 | Fisksätra | osm:node/13440424495 | 59.29417 | 18.25615 | Saltsjöbanan | 2100 | 2247 | 59.29392 | 18.25733 | 0.073 | 0.13 |  |
| 1171 | Östervik | osm:node/36995879 | 59.29499 | 18.23549 | Saltsjöbanan | 100 | 2245 | 59.29395 | 18.23690 | 0.141 | 0.24 |  |
| 1172 | Saltsjö-Duvnäs | osm:node/294549037 | 59.30051 | 18.19892 | Saltsjöbanan | 250 | 2186 | 59.29851 | 18.20117 | 0.256 | 0.44 |  |
| 1173 | Storängen | osm:node/36995817 | 59.30559 | 18.17794 | Saltsjöbanan | 250 | 2074 | 59.30757 | 18.18077 | 0.272 | 0.47 |  |
| 1174 | Lillängen | osm:node/820269495 | 59.30510 | 18.16169 | Saltsjöbanan | 200 | 2072 | 59.30758 | 18.16033 | 0.287 | 0.49 |  |
| 1175 | Saltsjö-Järla | osm:node/36995793 | 59.30686 | 18.14945 | Saltsjöbanan | 600 | 2071 | 59.30759 | 18.15012 | 0.09 | 0.16 |  |
| 1176 | Nacka | osm:node/10057050581 | 59.30657 | 18.13053 | Saltsjöbanan | 350 | 2069 | 59.30761 | 18.12968 | 0.125 | 0.22 |  |
| 1177 | Sickla | osm:node/10647444766 | 59.30684 | 18.12075 | Tvärbanan, Saltsjöbanan | 5700 | 2068 | 59.30761 | 18.11946 | 0.113 | 0.19 | Sickla (tvarbanan, 4500, osm:node/10647444766); Sickla (saltsjobanan, 1200, osm:node/10057050580) |
| 1178 | Henriksdal | osm:node/10057050582 | 59.31213 | 18.10840 | Saltsjöbanan | 900 | 2012 | 59.31213 | 18.10414 | 0.242 | 0.42 |  |
| 1179 | Sickla udde | osm:node/10058360078 | 59.30625 | 18.10884 | Tvärbanan | 2600 | 2067 | 59.30762 | 18.10924 | 0.154 | 0.27 |  |
| 1180 | Sickla kaj | osm:node/10058360077 | 59.30276 | 18.10361 | Tvärbanan | 3300 | 2122 | 59.30310 | 18.10412 | 0.047 | 0.08 |  |
| 1181 | Luma | osm:node/10057977443 | 59.30418 | 18.09590 | Tvärbanan | 3800 | 2121 | 59.30310 | 18.09391 | 0.165 | 0.28 |  |
| 1182 | Mårtensdal | osm:node/10057977442 | 59.30268 | 18.08804 | Tvärbanan | 4000 | 2120 | 59.30311 | 18.08369 | 0.251 | 0.43 |  |
| 1183 | Gullmarsplan | osm:node/4225502326 | 59.29953 | 18.08064 | metro, Tvärbanan | 40400 | 2174 | 59.29859 | 18.07858 | 0.157 | 0.27 | Gullmarsplan (metro, 29200, osm:node/4225502326); Gullmarsplan (tvarbanan, 11200, osm:node/10058360075) |
| 1184 | Skärmarbrink | osm:node/4225502370 | 59.29558 | 18.08990 | metro | 2700 | 2231 | 59.29407 | 18.09390 | 0.282 | 0.49 |  |
| 1185 | Hammarbyhöjden | osm:node/4225502330 | 59.29480 | 18.10433 | metro | 3200 | 2232 | 59.29407 | 18.10411 | 0.083 | 0.14 |  |
| 1186 | Björkhagen | osm:node/146868479 | 59.29120 | 18.11549 | metro | 2600 | 2288 | 59.28954 | 18.11943 | 0.29 | 0.50 |  |
| 1187 | Kärrtorp | osm:node/4225502345 | 59.28416 | 18.11463 | metro | 3200 | 2343 | 59.28503 | 18.11431 | 0.099 | 0.17 |  |
| 1188 | Bagarmossen | osm:node/4225502310 | 59.27619 | 18.13134 | metro | 4400 | 2455 | 59.27598 | 18.13471 | 0.193 | 0.33 |  |
| 1189 | Skarpnäck | osm:node/4225502368 | 59.26641 | 18.13299 | metro | 3500 | 2565 | 59.26695 | 18.13469 | 0.114 | 0.20 |  |
| 1190 | Skogskyrkogården | osm:node/4225502369 | 59.27869 | 18.09540 | metro | 1500 | 2396 | 59.28052 | 18.09899 | 0.287 | 0.49 |  |
| 1191 | Tallkrogen | osm:node/4225502382 | 59.27153 | 18.08606 | metro | 1700 | 2505 | 59.27148 | 18.08877 | 0.154 | 0.27 |  |
| 1192 | Gubbängen | osm:node/4225502325 | 59.26362 | 18.08208 | metro | 3500 | 2614 | 59.26245 | 18.07855 | 0.239 | 0.41 |  |
| 1193 | Hökarängen | osm:node/4225502337 | 59.25732 | 18.08285 | metro | 5300 | 2670 | 59.25793 | 18.08365 | 0.082 | 0.14 |  |
| 1194 | Farsta | osm:node/4225502320 | 59.24335 | 18.09393 | metro | 8100 | 2836 | 59.24438 | 18.09894 | 0.307 | 0.53 |  |
| 1195 | Farsta strand | osm:node/4225502319 | 59.23505 | 18.10207 | metro, commuter rail | 8200 | 2946 | 59.23534 | 18.09893 | 0.181 | 0.31 | Farsta strand (commuter, 4600, osm:node/7882040920); Farsta strand (metro, 3600, osm:node/4225502319) |
| 1196 | Trångsund | osm:node/7882193502 | 59.22781 | 18.13039 | commuter rail | 2100 | 3059 | 59.22630 | 18.12950 | 0.176 | 0.30 |  |
| 1197 | Skogås | osm:node/12988519946 | 59.21944 | 18.15339 | commuter rail | 4000 | 3117 | 59.22176 | 18.15497 | 0.273 | 0.47 |  |

# Spain and Portugal

Designed for this game in the manner of the official maps, from real geographical data, and accepted by three independent reviews (numbers, geography, play) after one revision.

File `iberia-map.json`, picture `iberia.jpg`. Credit line for the game:
`Made with Natural Earth; town data © GeoNames (CC BY 4.0); elevation: Mapzen terrain tiles (Copernicus EU-DEM, SRTM/USGS, ETOPO1/NOAA).`

## Area and why
The whole Iberian peninsula as one network: Spain and Portugal are both home territory, France (with Andorra) and the
African shore are abroad. 42 x 39 hexes, 874 home land hexes, 33 towns, 36 dice numbers. Madrid sits in the middle with
radial routes over a plateau ringed by ranges; the five big rivers cut the routes; ports lie all round the coast.

An official Rostherne sheet "Map SP Spain" (D. G. Watts 1973/1983/1985) exists; I saw a photo of it only after this map was
laid out, and nothing was copied from it. Differences: on the official sheet Portugal is abroad (five marked entry hexes,
special run 5-6 "Portugal") and France is 3-4; here Portugal is playable with Lisboa, Porto, Coimbra and Faro, which adds the
Lisboa-Madrid, Porto-Vigo and Algarve lines and Atlantic ports. The official sheet has 33 Spanish towns (Madrid 11-13,
Barcelona 44-45, all others one number) including Oviedo, Orense, Gerona, Castellon, Cuenca, Toledo, Caceres, Huelva,
Cartagena and Algeciras as numbered towns; mine has 29 Spanish and 4 Portuguese towns (33, the same count as the official sheet, but over a larger country). The
official sheet shades roughly 40-45% of Spain as hills in broad masses; mine has 26% in narrower ranges. Its specials are
"every fourth": any coastal town / France (lowland hex) / Portugal; mine use six different faces, 2 in 7, with ferries to
Africa and the Balearics. Its start is "all at Madrid, or all at different coastal towns"; mine names Madrid and four ports.
Similar: scale (about the same number of hexes across the peninsula), Madrid with three numbers and Barcelona with two.

## Scale and grid
Azimuthal equidistant projection centred 39.86 N, 3.00 W. Pointy-top hexes, 28 km between centres in a row, rows 24.2 km
apart (679 km2 per hex). A point belongs to the hex whose centre is nearest. Rasters at 36 pixels per hex.

## Data sources
- Natural Earth 1:10m (land, minor islands, admin-0 countries, rivers_lake_centerlines, rivers_europe). Public domain; "Made with Natural Earth".
- GeoNames cities5000 (coordinates, population). CC BY 4.0; attribution "GeoNames".
- Mapzen/Tilezen Terrarium terrain tiles, zoom 7 (30 tiles x 60-65, y 46-50; about 1 km pixels). Open; attribution: Mapzen terrain tiles; Copernicus EU-DEM (European Union), SRTM/GMTED2010 (USGS), ETOPO1 (NOAA).

## Rules and thresholds (src/design.py, src/build.py)
- Sea: less than half of the hex is land. Exception: the hex under a town or port is land when at least 20% of it is land
  (applied to: San Sebastián 40%, Barcelona 36%, Tarragona 43%, Almería 43%, Palma 49%). A town whose hex is still sea moves to the nearest land neighbour (A Coruña, Alicante, Cádiz, Faro).
- Home: at least half of the hex's land lies in the Spain, Portugal or Gibraltar polygons. Other land is abroad.
- High ground: relief inside the hex (95th minus 5th percentile of land elevation) at least 450 m, and the hex is not a
  valley (its mean elevation is not more than 40 m below the mean of its neighbours' means); 900 m of relief counts
  regardless. Mean elevation was not used because the Meseta itself lies at 600-900 m. The same rule shades the abroad land.
  Raw result 247 hexes; after the steps below 225 (25.7% of home).
- Smoothing: a hill hex with no hill neighbour is dropped unless its relief reaches 800 m (12 hexes dropped).
  The hex under a town or port is plain (1 hex, Algeciras).
- Rail corridors (my judgement which pairs; the hex is chosen by script): between the two named towns the cheapest path is
  found (1 per hex, plus 3 x (relief/450)^2 for a hill hex) and the hill hexes on it are made plain; for a pair marked
  as a mountain line only the hill hex of least relief on that path. Result, one hex each:
  Barcelona-Tarragona: hex [538] (relief [627] m); Tarragona-Valencia: hex [620] (relief [581] m); A Coruña-Vigo: hex [298] (relief [670] m); Vigo-Porto: hex [381] (relief [521] m); Valencia-Albacete: hex [951] (relief [537] m); León-Gijón: hex [134] (relief [569] m).
  These stand for the Mediterranean coast line Barcelona-Tarragona-Valencia, the Atlantic axis A Coruña-Vigo-Porto and the
  Almansa line Albacete-Valencia. León-Gijón was marked as a mountain line (one hex): the rule did not open Pajares but
  found Gijón's cheapest opening on the coast towards Galicia (hex 134, where the Ferrol-Gijón coast railway runs); the
  two Pajares hexes stay hill. Not cut: Reinosa, Orduña, Guadarrama, the Pyrenees, the Betic lines.
- Second exit: every town except Granada, Málaga and Almería (really boxed in by the Betic ranges) must have two plain
  home neighbours; where it has fewer, its hill neighbour of least relief that itself touches another plain home hex is made plain:
  San Sebastián: hex 192 (relief 732 m); Tarragona: hex 578 (relief 625 m); Alicante: hex 1077 (relief 549 m). Hex 192 lies between San Sebastián and Pamplona and gives both their second exit.
- Rivers: only the rivers that Natural Earth ranks 9 or better and that reach the sea: Ebro, Duero/Douro, Tajo/Tejo,
  Guadiana, Guadalquivir, Miño/Minho. Tributaries and all lakes/reservoirs left out.
  - Length: each river is drawn from its mouth up to the point nearest to the highest town standing within 1.6 hexes
    (45 km) of it, and no further, as the official France sheet ends the Seine at Paris, the Loire at Orléans and the
    Garonne at Toulouse. 1.6 was set so that Madrid (43 km from the Tajo at Aranjuez) counts and Burgos and Pamplona
    (52-54 km from the Ebro) do not. At least two hexes are drawn of every river (this only affects the Miño).
    Result: Miño to Vigo, 56 of 236 km; Ebro to Zaragoza, 265 of 664 km; Tajo to Madrid, 514 of 758 km; Duero to Valladolid, 421 of 727 km; Guadiana to Ciudad Real, 568 of 662 km; Guadalquivir to Córdoba, 213 of 456 km. (km along Natural Earth's line, which starts at the head of each estuary.)
  - Sides: the kept lines are cut 3 pixels wide into the land raster; a side between two home hexes is a river side
    when the main dry parts of the two hexes are not joined inside those two hexes. For a town hex within 0.6 hex of a
    river the town's own bank is the main part, found from the exact position of the town relative to the line
    (Valladolid, Zaragoza, Porto, Badajoz, Ciudad Real, Córdoba, Sevilla); this moved Porto to the north bank of the Douro.
  - No river side is kept between two hill hexes (5 dropped; official France and Germany have none).
  - Mouths: a chain that touches no sea but ends within 3 sides of the sea (or of a chain that reaches it) is led there
    along the shortest run of sides, the one with most estuary water under it if several: 926_927 926_968 967_968; 1312_1355 1354_1355 1354_1396; 340_381
    (Tajo estuary at Lisboa, Guadalquivir below Sevilla, Miño at Vigo).
  - Chains of fewer than 3 sides that touch no sea are dropped (0).
- Ferries: shortest chain of sea hexes between the two ports (no source for the drawn route). Standard cost 6 / fee 5.
- France special: every France/Andorra hex that touches a home hex (16 hexes; the lowland ones are at Irun and at the Mediterranean end).

## Towns (my choice; positions and populations from GeoNames)
Chosen for size and for covering every coast and the main inland junctions. Numbers: Madrid 3 (3.26 M, the hub),
Barcelona 2 (1.69 M), all others 1 (as on the official Spain sheet). Huelva is the gap town: the most populous mainland
place at least 2.8 hexes from every other chosen town (src/gap_town.py; next are Girona and Cáceres). Tens digit = region:
1 Castile and Madrid, 2 the north-west and Biscay coast, 3 Basque country-Ebro-Catalonia, 4 Levante and La Mancha,
5 Andalucía, 6 Portugal and the south-west (Badajoz, Huelva). Names are the local ones (Lisboa, Sevilla, A Coruña, Cádiz, San Sebastián for
GeoNames "Donostia / San Sebastián"); the two African/abroad names are English (Tangier).
Position error = distance from the real place to its hex centre, in hexes (0.58 is the most a point inside its own hex can have).

| Name | Source | Lat | Lon | Population | Hex | Error (hexes) | Numbers |
|---|---|---|---|---|---|---|---|
| Madrid | geonames:3117735 (Madrid) | 40.4165 | -3.7026 | 3255944 | r17 c18 (732) | 0.5 | 11, 12, 13 |
| Valladolid | geonames:3106672 (Valladolid) | 41.6554 | -4.7235 | 300618 | r11 c15 (477) | 0.29 | 14 |
| Salamanca | geonames:3111108 (Salamanca) | 40.9688 | -5.6639 | 144825 | r14 c13 (601) | 0.31 | 15 |
| Burgos | geonames:3127461 (Burgos) | 42.3411 | -3.7018 | 176418 | r8 c19 (355) | 0.46 | 16 |
| A Coruña | geonames:3119841 (A Coruña) | 43.3713 | -8.3960 | 250438 | r3 c5 (131) | 0.66 | 21 |
| Vigo | geonames:3105976 (Vigo) | 42.2328 | -8.7226 | 293642 | r8 c4 (340) | 0.45 | 22 |
| León | geonames:3118532 (León) | 42.6000 | -5.5703 | 124772 | r6 c13 (265) | 0.36 | 23 |
| Gijón | geonames:3121424 (Gijón) | 43.5357 | -5.6615 | 271780 | r2 c13 (97) | 0.08 | 24 |
| Santander | geonames:3109718 (Santander) | 43.4659 | -3.8049 | 173635 | r3 c18 (144) | 0.48 | 25 |
| Bilbao | geonames:3128026 (Bilbao) | 43.2627 | -2.9253 | 347342 | r4 c21 (189) | 0.52 | 26 |
| San Sebastián | geonames:3110044 (Donostia / San Sebastián) | 43.3128 | -1.9750 | 185357 | r3 c23 (149) | 0.25 | 31 |
| Pamplona | geonames:3114472 (Pamplona) | 42.8169 | -1.6432 | 208243 | r5 c24 (234) | 0.41 | 32 |
| Zaragoza | geonames:3104324 (Zaragoza) | 41.6561 | -0.8773 | 686986 | r11 c27 (489) | 0.53 | 33 |
| Lleida | geonames:3118514 (Lleida) | 41.6167 | 0.6222 | 140797 | r11 c31 (493) | 0.27 | 34 |
| Barcelona | geonames:3128760 (Barcelona) | 41.3888 | 2.1590 | 1686208 | r12 c36 (540) | 0.47 | 35, 36 |
| Tarragona | geonames:3108288 (Tarragona) | 41.1191 | 1.2454 | 141542 | r13 c33 (579) | 0.12 | 41 |
| Valencia | geonames:2509954 (Valencia) | 39.4739 | -0.3797 | 824340 | r21 c28 (910) | 0.42 | 42 |
| Alicante | geonames:2521978 (Alicante) | 38.3452 | -0.4815 | 348901 | r26 c28 (1120) | 0.61 | 43 |
| Murcia | geonames:2513416 (Murcia) | 37.9870 | -1.1300 | 471982 | r27 c26 (1160) | 0.46 | 44 |
| Albacete | geonames:2522258 (Albacete) | 38.9942 | -1.8564 | 173050 | r23 c24 (990) | 0.23 | 45 |
| Ciudad Real | geonames:2519402 (Ciudad Real) | 38.9863 | -3.9291 | 74743 | r23 c17 (983) | 0.38 | 46 |
| Almería | geonames:2521886 (Almería) | 36.8381 | -2.4597 | 196851 | r33 c22 (1408) | 0.13 | 51 |
| Granada | geonames:2517117 (Granada) | 37.1882 | -3.6067 | 233532 | r31 c18 (1320) | 0.39 | 52 |
| Málaga | geonames:2514256 (Málaga) | 36.7202 | -4.4203 | 592346 | r33 c16 (1402) | 0.41 | 53 |
| Córdoba | geonames:2519240 (Córdoba) | 37.8916 | -4.7728 | 325708 | r28 c15 (1191) | 0.2 | 54 |
| Sevilla | geonames:2510911 (Sevilla) | 37.3828 | -5.9732 | 686741 | r30 c11 (1271) | 0.4 | 55 |
| Cádiz | geonames:2520600 (Cadiz) | 36.5267 | -6.2891 | 116979 | r34 c11 (1439) | 0.75 | 56 |
| Lisboa | geonames:2267057 (Lisbon) | 38.7251 | -9.1498 | 517802 | r23 c1 (967) | 0.45 | 61 |
| Porto | geonames:2735943 (Porto) | 41.1485 | -8.6110 | 252687 | r12 c4 (508) | 0.41 | 62 |
| Coimbra | geonames:2740637 (Coimbra) | 40.2069 | -8.4200 | 140796 | r17 c4 (718) | 0.23 | 63 |
| Faro | geonames:2268339 (Faro) | 37.0187 | -7.9272 | 70347 | r31 c5 (1307) | 0.6 | 64 |
| Badajoz | geonames:2521420 (Badajoz) | 38.8779 | -6.9706 | 150530 | r23 c8 (974) | 0.17 | 65 |
| Huelva | geonames:2516548 (Huelva) | 37.2664 | -6.9400 | 144258 | r31 c8 (1310) | 0.41 | 66 |
| Algeciras | geonames:2522013 (Algeciras) | 36.1333 | -5.4505 | 121414 | r36 c13 (1525) | 0.12 | port, no number |
| Tangier | geonames:2530335 (Tangier) | 35.7673 | -5.7998 | 1035141 | r38 c12 (1608) | 0.44 | port, no number |
| Palma | geonames:2512989 (Palma) | 39.5694 | 2.6502 | 438234 | r20 c38 (878) | 0.26 | port, no number |

Starts: Madrid, Barcelona, Bilbao, Sevilla, Valencia; solo start Madrid.
Ports without number: Algeciras, Palma (Mallorca, reachable only by ferry, so not a numbered town, like Visby on South
Sweden or Olbia on Northern Italy), Tangier (abroad, like the English ports on France).

## Special runs (2 in every 7, as on Rostherne France)
1 France (any hex across the border). 2 England: Santander or Bilbao (real ferries to Plymouth/Portsmouth leave the map).
3 Africa: Tangier, by the Algeciras-Tangier ferry (the official Africa map has the same ferry from the other side).
4 Balearic Islands: Palma, by ferry from Barcelona or Valencia. 5 Atlantic port: A Coruña, Vigo, Porto, Lisboa, Cádiz.
6 Mediterranean port: Barcelona, Tarragona, Valencia, Alicante, Málaga.

## Simplified, and why
- Ibiza, Menorca and Formentera fall under half a hex and are sea; Mallorca is 5 hexes with only the port.
- Estuaries and rías are under half a hex and are land; the Tajo estuary is drawn as three river sides at Lisboa.
- The Duero is broken in the Portuguese gorge (hill hexes on both sides) and restarts as three sides at Porto.
- Bilbao lies one hex inland (the city is 12 km up its estuary) yet is a port for runs 2.
- Oviedo is represented by Gijón, Cartagena by Murcia, Jerez by Cádiz, Vitoria/Logroño by Pamplona and Burgos.
- The Alentejo and Extremadura are empty apart from Badajoz: largest nearest-town gap 6.6 hexes.
- Algeria and eastern Morocco show as a grey block bottom right with no function.

## Measured feel (kit/stats.js) against the official sheets
| Figure | This map | Official range |
|---|---|---|
| size | 42x39 | 25-46 x 26-52 |
| homeHexes | 874 | 480-1300 |
| sea% | 38 | 2-44 |
| abroad% | 9 | 0-29 |
| hill% of home | 26 | 20-46 (Poland 5) |
| lone hills% | 1 | 0-22 |
| riverSidesPer100 | 15.1 | 6-26 (0-26.1) |
| towns | 33 | 28-35 without pairs |
| homeHexPerTown | 26 | 15-39 |
| stations | 36 | 36 |
| nearestTown | min 1.7 med 3.5 max 6.6 | median 2.0-3.6 (W USA 4.0), min 1.0-2.0, max 3.6-8.2 |
| townsOnHill | 0 | 0 |
| coastTowns% | 48 | 0-65 |
| starts | 5 | 2-10 |
| ports | 3 | 0-27 |
| ferries | 3 | 0-10 |
| specials | 6 | 6 |

Validator: see final report. Multi-number towns: Madrid 3, Barcelona 2.

## Revision 2 (after the three reviews: numbers REVISE, look and geography REVISE, play ACCEPT)
Reviewer A's measures re-run with its own scripts (review-a/measure*.js) and with src/links.js, which lists the pairs.

| Measure | Before | Now | Asked |
|---|---|---|---|
| River sides per 100 home hexes | 25.4 | 15.1 | at most about 20 |
| Nearest-town links whose cheapest path crosses a river | 39% | 25% | at most 27% |
| Median cost per hex of straight distance, town to its 3 nearest | 1.61 | 1.38 | at most about 1.4 |
| Same, 90th percentile | 2.51 | 2.27 | - |
| Towns with one plain neighbour | 6 | 3 (Granada, Málaga, Almería) | at most 3 |
| Home hexes touching a river | 26% | 16% | official 0-24% |
| Median river chain length | 27 | 15 | official 1-9, Poland 19, W USA 20 |
| Towns outside the main plain basin | 3 | 1 (Almería) | - |

1. Rivers reach the sea. Done by the new mouth rule, not by typing sides in: it produced exactly the reviewer's three
   Tajo sides (926_927, 926_968, 967_968) and three Guadalquivir sides (1312_1355, 1354_1355, 1354_1396). Miño: the rule
   gives 340_381 next to the existing 340_382, i.e. the river along the south side of Vigo's hex to the sea, one row north of the reviewer's 381_382 + 381_424;
   the Vigo-Porto line crosses it once either way. Porto: the town-bank rule now takes the town's exact position, which
   removes 466_508 and 508_509 and adds 508_550, as asked. The Duero gorge gap stays (between hill hexes).
2. Fewer rivers. Rule: each river ends at its highest town (see Rules). This removes the upper Miño and upper Ebro
   pieces, the Duero above Valladolid, the Tajo above Aranjuez/Madrid, the Guadiana above Ciudad Real, the Guadalquivir
   above Córdoba, and also the Ebro between Zaragoza and Logroño, which the review did not ask for but the rule implies.
   222 -> 132 sides.
3. Almansa pass. Corridor Valencia-Albacete added; the script opened hex 951 (row 22, col 27, relief 537 m), the
   neighbour of the suggested 993, because it lies on the cheapest path. Valencia-Albacete now costs 5 for 4.4 hexes.
4. Second exits. New rule (see Rules): Tarragona gets 578, Alicante 1077, and hex 192 serves San Sebastián and Pamplona.
5. Acceptance figures: table above.

Optional points taken: Lisboa is no longer a start and has one number; the freed number went to Huelva by the gap-town
rule. A single-hex opening for Gijón (hex 134, coast side; Pajares itself stays hill). The A Coruña/Cádiz slip is fixed.
Not taken: Ibiza. The sea rule gives it no hex, and a land hex without a port would be an unreachable pocket.
More hills (relief 400 m): not tried, because it would raise the cost measures that were just brought into range.
Not re-run: reviewer C's bot series (start win shares, length); only the validator's two games were played on the revision.

## Uncertain
- Hill share 26% is in range but lower than the official Spain sheet.
- The 1.6-hex head-town distance is tuned to include Madrid; at 1.5 the Tajo would be only its estuary.
- With rivers ending at the head town, a line can walk round the river end at Zaragoza, Córdoba, Valladolid, Ciudad Real.
- Position errors over 0.58 hex (town moved off a sea hex): Cádiz 0.75, A Coruña 0.66, Alicante 0.61, Faro 0.60.
- Huelva sits in group 6 with Portugal though it is in Andalucía (group 5 is full).
- Start balance without Lisboa is untested; Portugal has no start.
- Palma and Tangier can only be run to after a ferry is bought.

# Northern Sweden

Designed for this game as the northern companion of the official South Sweden map, from real geographical data, and accepted by three independent reviews (numbers, geography, play) after one revision. The board is turned: up is about 25 degrees east of north.

This describes the map as it stands after revision 2. What changed, point by point, is in "Revision 2" at the end.
The first version is kept as rev1-norrland-map.json, rev1-norrland.jpg and rev1-DESIGN.md.

## Area and purpose
The companion to the official South Sweden map, which stops at about Särna–Bollnäs–Söderhamn. This one runs from Gävle and Mora
(bottom) to Kiruna, Riksgränsen and Pajala (top): the Gulf of Bothnia coast with its string of towns on the right, the fjäll
towards Norway on the left, the parallel rivers between, and the thinly settled inland-line country.
Särna, Mora, Bollnäs, Söderhamn and Gävle are on both maps. Norway and Finland are `abroad`.

## Frame and scale
- **25 x 51** pointy-top hexes, **20 km per hex** (rows 17.3 km apart). South Sweden is about 15.7 km per hex.
- Azimuthal equidistant projection about 64.505 N, 17.445 E; **the board is turned 25 degrees**: up is 25 degrees east of north,
  so that Norrland stands upright and fits the official height. The board is a window (columns 2-26, rows 0-50) of a 27 x 52
  base grid about that centre; hex (r, c) here is hex (r, c+2) of revision 1.
- Town latitude limit 60.6 N (Dalarna county 60.95 N: Mora and Särna in, Falun and Borlänge out).

## Data sources
| Data | Source | Licence / attribution |
|---|---|---|
| Land, lakes, borders, river centre lines, railways (all 1:10m) | Natural Earth, github.com/nvkelso/natural-earth-vector (geojson) | Public domain. "Made with Natural Earth." |
| Places and population | GeoNames cities500.zip and SE.zip, retrieved 2026-12-23 | CC BY 4.0. "© GeoNames" |
| Elevation | Terrain Tiles (Tilezen/Mapzen terrarium), zoom 6, 25 tiles | Open; Mapzen terrain tiles: EU-DEM (Copernicus, funded by the European Union), ETOPO1 (NOAA), GMTED2010 and SRTM (USGS) |

Credit line in the map file: `Northern Sweden: generated map. Made with Natural Earth; places © GeoNames (CC BY 4.0); terrain: Mapzen terrain tiles (EU-DEM/Copernicus, ETOPO1, GMTED2010, SRTM).`

## Rules and thresholds (src/stage1.py measures, src/stage2.py designs, src/finish.py numbers and writes)
- **Water**: a hex is `~` when at least half of it is sea or a Natural Earth lake. A lake of at least 400 km² with no water hex gets one, the hex holding most of it, if that is at least 0.4 of the hex: Storsjön at (37,7) (share 0.455). Three lake hexes in all (Uddjaure/Hornavan, Storsjön, Siljan).
- **Home / abroad**: a land hex is home when at least half its land is in Sweden; the hex of Riksgränsen is made home.
- **Hills** have two kinds.
  - *Fjäll*: mean elevation of the hex at least 550 m (207 home hexes), **unless a main valley runs through it**: a Natural Earth river of scalerank <= 10 runs along the hex and the hex's 20th-percentile elevation is under 700 m, or its 10th-percentile elevation (the valley floor) is under 500 m. 179 hexes (Norway included) are valleys by this rule.
  - *Ridge* (outside the fjäll): relief (95th minus 5th percentile) at least 250 m, or mean at least 8 m above the mean of the land within two hexes (221 home hexes before corridors).
- **Railway corridors**: a fjäll hex crossed by any Natural Earth railway, or a ridge hex crossed by one of scalerank <= 8 (the main lines and the inland line; branches of rank 9-10 not), is plain: 95 hexes.
- **Tidying**: the hex under a town is plain (none needed); hill hexes with no hill neighbour are removed (11); plain home country of 3 hexes or fewer that is cut off from every town is filled (3 hexes: (0,11), (4,18), (5,18)). One larger cut-off piece is left: the Gäddede valley, 5 hexes.
- **Rivers**: each Natural Earth river line becomes a chain of hex sides (nearest hex corner to each point along it, corners joined along sides). Kept, for rivers of scalerank <= 10: sides whose two hexes are land and at most 5 hexes from the Gulf of Bothnia; further inland as far as the furthest town standing on the river, up to 8 hexes from the sea (reached: Tornelven 8, Vindel 7, Ljungan 6, Ljusnan 8; i.e. the Torne to Pajala, the Ume to Lycksele, the Ljungan to Ånge, the Ljusnan to Sveg); and every side where the river is the national border (the Torne and Muonio to the top of the board). Pieces of one river one or two sides apart are joined (2 sides). A chain that ends within 2 hexes of the sea without touching it is carried on by the shortest way along land sides to a corner that touches a sea hex (9 sides, at most 4 per river). Chains that still do not reach the gulf are dropped (11 sides: the Klarälven border piece by Särna and upper tributary pieces). Result: 12 chains of 24, 23, 18, 11, 11, 11, 11, 10, 10, 10, 9, 3 sides, every one ending at the sea.
- **Towns**: GeoNames populated places in Gävleborg, Västernorrland, Jämtland, Västerbotten, Norrbotten and northern Dalarna, not on the outermost ring. Largest first: the first 24 at least 1.6 hexes apart, then the largest remaining at least 2.8 hexes from every town chosen, up to 32. Then stations of the official South Sweden sheet on this board that the rule did not choose are added: Särna. A town whose hex is water or foreign moves to the nearest home neighbour (Härnösand, Haparanda).
- **Touching towns**: where two towns sit on touching hexes, one moves to a free home hex in or next to its true hex that touches no town, if that keeps it within 0.75 hexes of its true place and on the coast if it was; the smallest error wins. Moves: Älvsbyn to (15,15) (error 0.54); Bollnäs to (45,15) (error 0.65). Left touching, no such hex: Kramfors–Härnösand.
- **Numbers**: 36 over 33 towns; the three largest (Umeå, Luleå, Gävle) hold two. Bands of six numbers by true latitude from north (1x) to south (6x), west to east inside a band; a two-number town that does not fit sends the band's last single town on to the next band.
- **Starts** (choice): Luleå, Umeå, Sundsvall, Gävle.
- **Ports** (no number): Riksgränsen, Storlien (border stations); Narvik, Tornio, Vaasa (abroad).
- **Ferry**: Umeå–Vaasa, shortest chain of sea hexes, usual cost 6 / fee 5.
- **Special runs** (2 in 7, die 1-6):
  1. Norway (Narvik): Riksgränsen or Narvik — finish hexes (2,3), (2,2)
  2. Norway (Trondheim): Storlien or across the border there — finish hexes (38,2), (37,1), (38,1), (39,1)
  3. Finland by Tornio: across the border at Haparanda — finish hexes (9,21)
  4. Finland by sea: Vaasa by ferry — finish hexes (28,24)
  5. South Sweden: Gävle, Bollnäs, Mora, Söderhamn, Särna — finish hexes (48,20), (45,15), (49,12), (45,17), (47,7)
  6. Bothnian port: Luleå, Umeå, Sundsvall or Gävle — finish hexes (13,18), (26,19), (38,16), (48,20)

## Towns and ports
| Nos | Place | Source ID | Lat | Lon | Population | Hex | Row,col | Error (hexes) | Note |
|---|---|---|---|---|---|---|---|---|---|
| 11 | Kiruna | geonames:605155 | 67.85572 | 20.22513 | 17037 | 83 | 3,8 | 0.11 |  |
| 12 | Jokkmokk | geonames:2702997 | 66.60665 | 19.82324 | 2794 | 261 | 10,11 | 0.53 |  |
| 13 | Gällivare | geonames:606086 | 67.13387 | 20.65278 | 10362 | 186 | 7,11 | 0.38 |  |
| 14 | Pajala | geonames:603761 | 67.21284 | 23.36607 | 2032 | 91 | 3,16 | 0.33 |  |
| 15 | Kalix | geonames:605393 | 65.85298 | 23.15645 | 7495 | 294 | 11,19 | 0.27 |  |
| 16 | Haparanda | geonames:605859 | 65.83549 | 24.13676 | 6679 | 271 | 10,21 | 0.71 | moved |
| 21 | Arvidsjaur | geonames:2725136 | 65.59033 | 19.16682 | 4655 | 437 | 17,12 | 0.29 |  |
| 22 | Älvsbyn | geonames:606834 | 65.67624 | 21.00162 | 4976 | 390 | 15,15 | 0.54 | moved |
| 23 | Boden | geonames:606531 | 65.82518 | 21.68864 | 16830 | 341 | 13,16 | 0.33 |  |
| 24 | Piteå | geonames:603570 | 65.31717 | 21.47944 | 23067 | 418 | 16,18 | 0.31 |  |
| 25,26 | Luleå | geonames:604490 | 65.58415 | 22.15465 | 77832 | 343 | 13,18 | 0.48 |  |
| 31 | Storuman | geonames:2671530 | 65.0959 | 17.11731 | 2188 | 559 | 22,9 | 0.41 |  |
| 32 | Vilhelmina | geonames:2662935 | 64.62417 | 16.65596 | 3572 | 659 | 26,9 | 0.36 |  |
| 33 | Lycksele | geonames:2693347 | 64.59537 | 18.67351 | 8545 | 588 | 23,13 | 0.48 |  |
| 34 | Skellefteå | geonames:602913 | 64.75067 | 20.95279 | 35516 | 518 | 20,18 | 0.23 |  |
| 35,36 | Umeå | geonames:602150 | 63.82842 | 20.25972 | 130224 | 669 | 26,19 | 0.08 |  |
| 41 | Åre | geonames:9114206 | 63.39911 | 13.07995 | 3552 | 928 | 37,3 | 0.37 |  |
| 42 | Östersund | geonames:2685750 | 63.1792 | 14.63566 | 49806 | 908 | 36,8 | 0.43 |  |
| 43 | Strömsund | geonames:2671221 | 63.85206 | 15.55583 | 3690 | 783 | 31,8 | 0.42 |  |
| 44 | Sollefteå | geonames:2675416 | 63.16667 | 17.26667 | 7399 | 864 | 34,14 | 0.43 |  |
| 45 | Kramfors | geonames:2699394 | 62.93161 | 17.77646 | 6582 | 866 | 34,16 | 0.36 |  |
| 46 | Örnsköldsvik | geonames:2686469 | 63.29091 | 18.71525 | 32493 | 791 | 31,16 | 0.47 |  |
| 51 | Sveg | geonames:2670061 | 62.03407 | 14.36577 | 2543 | 1110 | 44,10 | 0.46 |  |
| 52 | Ånge | geonames:2725924 | 62.52495 | 15.65904 | 2889 | 986 | 39,11 | 0.28 |  |
| 53 | Ljusdal | geonames:2694503 | 61.82883 | 16.09126 | 7259 | 1089 | 43,14 | 0.28 |  |
| 54 | Sundsvall | geonames:2670781 | 62.39129 | 17.3063 | 57606 | 966 | 38,16 | 0.11 |  |
| 55 | Härnösand | geonames:2707684 | 62.63228 | 17.93794 | 25012 | 891 | 35,16 | 0.73 | moved |
| 56 | Hudiksvall | geonames:2704613 | 61.72744 | 17.10558 | 16081 | 1067 | 42,17 | 0.09 |  |
| 61 | Särna | geonames:2679926 | 61.69284 | 13.14257 | 675 | 1182 | 47,7 | 0.08 |  |
| 62 | Mora | geonames:2691400 | 61.00704 | 14.54316 | 12602 | 1237 | 49,12 | 0.46 |  |
| 63 | Bollnäs | geonames:2720679 | 61.34817 | 16.39464 | 13716 | 1140 | 45,15 | 0.65 | moved |
| 64 | Söderhamn | geonames:2676224 | 61.30373 | 17.05921 | 12259 | 1142 | 45,17 | 0.47 |  |
| 65,66 | Gävle | geonames:2712414 | 60.67452 | 17.14174 | 74884 | 1220 | 48,20 | 0.53 |  |
| port | Riksgränsen | geonames:2682575 | 68.42643 | 18.1265 | 44 | 53 | 2,3 | 0.3 |  |
| port | Storlien | geonames:2671907 | 63.31667 | 12.1 | 116 | 952 | 38,2 | 0.4 |  |
| port | Narvik | geonames:3144987 | 68.43838 | 17.4272 | 14141 | 52 | 2,2 | 0.55 |  |
| port | Tornio | geonames:634093 | 65.84811 | 24.14662 | 20932 | 246 | 9,21 | 0.36 |  |
| port | Vaasa | geonames:632978 | 63.096 | 21.61577 | 69819 | 724 | 28,24 | 0.21 |  |

Error = distance from the real position to the centre of the hex used, in hexes. Populations are GeoNames figures, not all on the same basis; only their order is used. Särna (675) is on the board because it is a station of the official southern sheet, not by size.

## Hand choices (everything else follows from the rules above)
The frame, scale and turn; all thresholds listed; the town counts (24 + 8 + Särna); which towns are starts; the ports; the one ferry; the special-run table; that numbers run by latitude.

## Simplifications and things left as the data gives them
- Trondheim and Mo i Rana are not places on the board (Trondheim is four hexes inside Norway; a line ends on the first foreign hex).
- Dropped by spacing: Sandviken, Timrå, Vännäs (1.3 hexes from Umeå), Malmberget, Orsa; Bräcke (1,559) loses to Ånge and Östersund, but its hex is now plain. Arjeplog (1,822) is not a town: it is next in line after Pajala and would need a 34th town and a number taken from Gävle.
- The Ume is drawn on the north and east side of the Umeå hex, as the Natural Earth line runs, so it is bridged on the way to Skellefteå and not on the way to Örnsköldsvik; the real city centre is on the north bank with the river beside it.
- Kramfors and Härnösand stay on touching hexes (real distance 34 km; Härnösand's own hex is sea).
- The Sarek block at rows 7-10, columns 3-8 stays the widest piece of fjäll (3 hexes deep); it really has no valley floor under the thresholds and no road.

## stats.js against the official ranges
| | revision 2 | revision 1 | official |
|---|---|---|---|
| size | 25 x 51 | 27 x 52 | 25-46 x 26-52 |
| home hexes | 779 | 797 | 480-1300 |
| sea / abroad | 20% / 19% | 19% / 24% | 2-44% / 0-29% |
| hills of home | 31% | 38% | 20-46% |
| lone hills | 0% | 0% | 0-22% |
| river sides per 100 | 19.4 | 17.8 | 6-26 |
| towns / stations | 33 / 36 (Luleå, Umeå, Gävle 2 each) | 32 / 36 | 28-35 with 36 |
| nearest town | min 1.0, median 2.6, max 6.1 | same | median 2.0-3.6 |
| towns on hill | 0 | 0 | 0 |
| coast towns | 39% | 38% | 0-65% |
| starts / ports / ferries / specials | 4 / 5 / 1 / 6 | 5 / 5 / 1 / 6 | 2-10 / 0-27 / 0-10 / 6 |

Validator: `OK Northern Sweden 25x51 33 towns 36 stations 151 river sides .678 M347 ~250 | laurin: 14 building rounds, 21 races, coins 233/189/161, 1967 ms | schmidt: 22 building rounds, 21 races, coins 277/182/224, 2003 ms`

## Revision 2: answers to the reviews

1. **Mountain wall broken up.** New valley rule for the fjäll (above) replaces "mean >= 550 m or relief >= 280 m". Ridges were made a little more sensitive (35 m to 8 m above surroundings, relief 280 to 250 m) to keep the hill share. Measures, with the reviewers' own scripts (review-a/m.js, review-b/look.py) and mine:

   | measure | revision 1 | revision 2 | target |
   |---|---|---|---|
   | hill hexes with all six neighbours hill (A's count / B's count) | 39% / 27% | **7% / 3%** (mine, any-country neighbours: 6.6%) | <= 12% |
   | deepest hill hex | 6 / 7 | **3** / 3 (mine, to any non-hill hex: 2) | 3-4 |
   | hill hexes 3 or more deep | 21% | **0%** | 0-1% |
   | mean hill neighbours per hill hex | 3.96 | **2.71** (A's count) | 1.6-3.7 |
   | largest range, share of hills | 51% | **14%** | - |
   | hill share of home | 38% | **31%** | 30-40% |
   | lone hills | 0 | 0 | few |
   | plain pockets without a town | 3 single hexes | **1, of 5 hexes (the Gäddede valley)** | joined or filled |

   Valleys now open: the Ume valley by Tärnaby, the Lule valleys towards Kvikkjokk and Stora Sjöfallet, the Härjedalen valley through Funäsdalen and Hede, Idre beside Särna, the Vindel and Pite valleys. The Gäddede valley is five plain hexes ((27,3), (28,3), (28,4), (29,4), (30,5)) reached only over a hill hex; the one-hex pockets of revision 1 there are now part of it. A two-hex piece by the Torne and one hex at the top edge were filled by the pocket rule. Hemavan's hex (20,3) stays fjäll (valley floor about 510 m in the data); Tärnaby's (21,3) is open. Valleys reach foreign hexes in several places; that no longer matters for play, because there is no "any Norwegian hex" run and a line ends on the first foreign hex.
2. **Main lines opened.** The corridor rule now also covers ridge hexes on Natural Earth railways of scalerank <= 8. The Ljungan line hexes (39,12)-(39,14), Bräcke (38,11), Ragunda–Långsele, Bastuträsk (21,16) and Kåbdalis (13,12) are plain. With reviewer B's chk.py: northern main line 62 for 43 hexes (ratio 1.44, was 1.77); Sundsvall–Storlien 21 for 17 (1.24, was 2.0); coast line 36 for 23 (1.57, now paying for its bridges); ore line 1.18; inland line 1.04.
3. **Rivers reach the sea.** Every chain now ends at a corner touching a sea hex. With B's chk3.py, cheapest link / cheapest without crossing a river: Gävle–Söderhamn 6/30, Hudiksvall–Sundsvall 6/17, Sundsvall–Härnösand 5/16 (Indal), Kramfors–Örnsköldsvik 6/14 (Ångerman), Umeå–Skellefteå 8/17 (Ume), Skellefteå–Piteå 6/15, Piteå–Luleå 5/12 (Lule), Luleå–Kalix 7/20, Kalix–Haparanda 4/16. Not bridged: Söderhamn–Hudiksvall (no big river there), Härnösand–Kramfors (same bank), and Örnsköldsvik–Umeå 5/5 (see "left as the data gives them"). The orphan piece of the upper Ångerman is gone (chains must reach the gulf).
4. **Touching pairs.** By the new rule Bollnäs moved to (45,15) and Älvsbyn to (15,15): the same two hexes reviewer A proposed (1232 and 422 in the old numbering). Kramfors–Härnösand is the one pair left. Towns with a neighbour under 1.5 hexes: 2 of 33 (6%).
5. **Special runs.** Reviewer C's table adopted: Narvik (Riksgränsen or Narvik), Trondheim (Storlien or the three Norwegian hexes beside it), Finland by Tornio, Finland by the Vaasa ferry, South Sweden (now with Särna), Bothnian port. No "any Norwegian hex" run. Not re-tested in bot games by me beyond the validator's two.
6. **Starts.** Luleå, Umeå, Sundsvall, Gävle. Östersund is no longer a start.

Optional points:
- Storsjön: done by rule, one lake hex at (37,7) beside Östersund.
- Särna: added (rule: stations of the official southern sheet on this board). Sundsvall gave up its second number for it; Umeå, Luleå and Gävle keep two. Arjeplog: not added (see above).
- Trim: two columns off the left (25 wide, the official minimum) and the bottom row (51 high; Mora stays one row inside the edge). Abroad 24% to 19%; foreign hexes 3 or more from home 14% to 8% of the board.
- Åre's tens digit: numbers now run by true latitude, which puts Åre, Östersund, Strömsund, Sollefteå, Kramfors and Örnsköldsvik in the 4x band, as reviewer A suggested.
- Torne along the border: done by the border-river rule, to row 0.
- Rivers further inland where a town stands on them: done (Lycksele, Sveg, Ånge, Pajala), so the chains are 9 to 24 sides and no longer start at one distance.
- Not done: more hills in the Mora–Gävle overlap beyond what the lower ridge threshold gives; a north arrow (the renderer has none; the turn is in the map file's notes).

## Uncertain
- Thresholds were tuned against the reviewers' measures; other values near them give similar maps. The 8 m ridge threshold is low: it marks any hex noticeably above its surroundings, which is what gives the ridges between the valleys.
- Natural Earth railways and rivers are generalised to a few km; at 20 km per hex that decides which side of a hex a river runs (Umeå).
- Play balance of the four starts and the new special table rests on reviewer C's variant tests of revision 1 (four starts: 0.96-1.03 of the table mean; specials not connected 24%); the hills, rivers and two town hexes have changed since.

# Benelux

Designed for this game from real geographical data as a dense sheet with paired towns, and accepted by three independent reviews (numbers, geography, play) after one revision.

A generated map (not an official Railway Rivals sheet) of the Netherlands, Belgium and Luxembourg in the manner of the official
regional sheets (Yorkshire, Czech Republic, South Germany). File `benelux-map.json`, picture `benelux.jpg`. The first version is
kept as `benelux-map.rev1.json` / `benelux.rev1.jpg`; what changed and why is in "Revision 2" at the end. Hexes are written row,col (row 0 north), sides a|b.

**credit** (one line for the game to show): Benelux map: coast, lakes, rivers, borders © Natural Earth (public domain); towns © GeoNames (CC BY 4.0); Sambre, Ourthe, railways and fixed links © OpenStreetMap contributors (ODbL); relief from Mapzen/Tilezen Terrain Tiles (see their data attribution). Hex design generated by script, 2026.

## Area, scale, why
- The three Benelux countries are the home land; Germany and France are `abroad`; the North Sea, Wadden Sea, the Zeeland estuaries and the IJsselmeer are sea.
- 32 x 50 pointy-top hexes, **10.5 km** between hex centres in a row (rows 9.09 km apart), azimuthal equidistant projection about 51.48 N 4.86 E.
- Why: one of the densest railway regions in the world, and it is flat, so water is the terrain: the two Rhine arms (Nederrijn/Lek and Waal), the Maas, the IJssel, the Scheldt and the estuaries decide the routes; the Ardennes are the one hill region, with the Veluwe as an accent. Many towns close together, so minor towns share station numbers in pairs.

## Data sources (fetched with a generic User-Agent, cached in `dl/` or the shared `geo/dl/`)
| Use | Source | Licence / attribution |
|---|---|---|
| Coast, IJsselmeer and other lakes, country borders, rivers Rhine, Waal, Lek, Nederrijn, IJssel, Maas, Schelde | Natural Earth 1:10m (land, minor_islands, lakes, lakes_europe, admin_0_countries, rivers_lake_centerlines, rivers_europe) | Public domain; "Made with Natural Earth" |
| Towns and ports: name, position, population, province | GeoNames `cities500.zip` | CC BY 4.0, © GeoNames |
| River Sambre (waterway relation); main-line railways (`railway=rail` + `usage=main`, whole map); motorway/trunk/primary roads and all railways in two boxes (delta 51.15-52.05 N 3.3-4.75 E, IJsselmeer 52.2-53.15 N 4.9-5.95 E) | OpenStreetMap via Overpass API, fetched 2026-12-23/24 | ODbL, © OpenStreetMap contributors |
| Elevation | Mapzen/Tilezen Terrain Tiles (terrarium, zoom 8) on AWS Open Data | Open; attribution per https://github.com/tilezen/joerd/blob/master/docs/attribution.md |

Scripts in `src/`: `tiles.py`, `fetch*.sh` (downloads), `base.py` (rasters), `diag.py` (elevation per hex), `rail.py` (railway raster), `build.py` + `params.json` (the map; `build.rev1.py`, `params.rev1.json` made the first version), `accept.js` (cost checks), `play.js` (reviewer C's game harness, copied) + `games.sh` (bot games), `crop.py` (debug pictures), `design.py` (this file). `hexgeo.py` is the shared pipeline's geometry module (one speed fix). Rebuild: `sh src/run.sh`.

## Rules and thresholds
**Land and sea.** A hex is sea when less than 50% of it is dry land (Natural Earth land minus lakes). *Isthmus rule:* a hex with at least 30% land that a main-line railway crosses for at least 0.5 hex widths is land: 7,15, 11,17, 26,11 (Den Helder, the Hoorn-Enkhuizen line, the Kreekrak neck that carries the Zeeland line). Land not joined to the main land mass by land hexes, or reachable only across blocked water, becomes sea (3 hexes: Texel, part of Schouwen). By hand: 23,10 (Duiveland, a one-hex island with water on every land side) is sea.

**Abroad.** A land hex is abroad when less than 50% of its land lies in NLD/BEL/LUX. A single home plain hex on the border shut in by hills also goes abroad: 34,2. The empty bottom row was trimmed.

**Hills.** Relief of a hex = 90th minus 10th percentile of elevation over its land. Hill when relief >= 45 m, or when relief >= 30 m and at least 2.0 x the median relief of the land hexes within 3.0 hexes (locally prominent low ridges: the Veluwe). Then:
- *Pass rule, tier 1:* a relief hill hex crossed by main-line railway for at least 0.4 hex widths is plain if its relief is under 130 m.
- *Pass rule, tier 2 (gaps):* a more rugged hex (relief under 190 m) with at least 1.0 hex widths of main line is plain if it lies between two hexes, not next to each other, that are land, carry at least 0.4 of main line and are plain already. That opens 34,22, 35,21, 36,20, 36,21, 38,15, 38,16, 42,17, 47,24, 49,20, 49,21, 49,22 at home (Vesdre valley 35,21; line 162 at 42,17; the Meuse and Sambre valleys; the Luxembourg lines). Passes in all: 97 hexes.
- The hex under a town is plain (Apeldoorn, Verviers).
- *No lone hills:* a home hill hex with no home hill neighbour becomes plain (18 hexes: 14,26, 15,20, 18,19, 19,21, 20,25, 22,23, 30,21, 32,7, 32,16, 32,21, 33,13, 33,22, 37,14, 38,8, 38,11, 39,16, 48,21, 49,25).
- *Pockets:* home plain hexes not joined to the main plain by plain hexes, up to 3 hexes and without a town, become hill (40,23, 41,23, 42,24).
Result: 15.1% of home land is hill.

**Rivers.** Lines: Natural Earth Rhine, Waal, Lek, Nederrijn, IJssel, Maas, Schelde; OSM Sambre. Drawn 3 px wide (hex = 40 px) over the land raster; a side between two land hexes is a river side when the main land parts of the two hexes are not joined inside those two hexes; single stray sides are pruned. Only the sea and these rivers make sides: lake polygons (IJsselmeer arms, Flevoland border lakes, Volkerak) fill hexes as sea where they cover half a hex but make no river sides. From where the Maas first comes within 7.0 km of the Waal its lower course is left out and a straight connector leads it into the Waal. Sides with both hexes abroad, and sea between a home and an abroad hex (Dollard), are not drawn. Left out on purpose: Ourthe, Vecht, the Luxembourg border rivers, canals, Leie, Dender, Demer, Semois.

*Hand-listed side edits* (the raster leaves gaps where a river runs through the middle of a row of hexes; distance = from the side's midpoint to the nearest real water, in hexes):
- added: 28,12|28,13 (0.07); 27,12|28,12 (0.11); 27,11|27,12 (0.08); 26,12|27,11 (0.0); 21,12|22,13 (0.52); 21,13|22,13 (0.75); 21,13|22,14 (0.88); 21,14|22,14 (0.48); 20,21|21,21 (0.41); 11,22|12,22 (0.01); 11,21|12,22 (0.01); 11,21|12,21 (0.09); 19,17|20,17 (0.57); 19,17|20,18 (0.39); 19,19|20,19 (0.47); 19,19|20,20 (0.33)
- dropped: 22,11|23,11; 22,12|23,11; 22,12|23,12; 22,12|22,13; 20,20|20,21; 20,21|20,22; 19,17|19,18; 19,17|18,18; 19,17|18,17; 19,17|19,16; 19,19|19,20; 19,19|18,20; 19,19|18,19; 19,19|19,18
They do: the Scheldt from Antwerpen to the sea (city on the right bank); the Waal through the Hollands Diep (Moerdijk in 22,14 on the south bank) to the Haringvliet; the Waal as one chain on the row 20/21 boundary, the Lek on the row 19/20 boundary (two one-hex humps round 19,17 and 19,19 flattened), joined only at the Pannerden fork; the Maas ending in the Waal; the IJssel through the Ketelmeer to the IJsselmeer; the Volkerak scraps removed.

**Blocked sides.** A river side whose centre-to-centre line crosses at least 1.0 km of sea or lake is "wide". It stays an ordinary river side if the two hexes' land parts become joined, inside those two hexes and the two hexes touching both, once OSM roads (motorway/trunk/primary, inside the two boxes) and railways count as land. Otherwise, between two home hexes, it is `blocked`: 24,11|25,10; 25,7|26,7; 26,11|27,10 = Tholen-Zuid-Beveland (Eastern Scheldt), Vlissingen-Breskens, Zuid-Beveland-Hulst (Western Scheldt). The engine's `wide` (dearer broad rivers) is not used.

**Towns.** GeoNames populated places in NL, BE, LU, largest first, in six regions with a quota each; a place is taken when it is at least 1.5 hexes (stage 1), 1.9 (stage 2) or 3.0 (stage 3, cover; 2.4 in the North) from every place already taken. Capitals first. Quotas [towns, of which stage 2, stage 3]: North and East [9, 0, 2]; Noord-Holland, Utrecht, Flevoland [8, 0, 1]; Zuid-Holland, Zeeland [7, 0, 0]; Brabant, Limburg, Antwerp [10, 1, 0]; Flanders and Brussels [7, 1, 0]; Wallonia and Luxembourg [10, 2, 1].
*Hand choices* (listed; positions and hexes are still computed from GeoNames coordinates): placed first: Assen, Mechelen, Hoorn, Arlon, Libramont; left out: Middelburg, Hardenberg, Aalst, Bastogne. Reasons: Assen (provincial capital on the Zwolle-Groningen main line; 2.38 hexes from Groningen, 0.02 short of the cover spacing) instead of Hardenberg (GeoNames gives the municipality's population; branch line); Mechelen (junction of the Belgian network; 4 inhabitants behind Aalst in GeoNames) instead of Aalst, and counted with Flanders and Brussels although in Antwerp province; Hoorn so that the Enkhuizen-Stavoren ferry has a station at its foot; Arlon and Libramont on the Namur-Luxembourg main line instead of Bastogne (no railway; no plain neighbour); Middelburg (same hex as Vlissingen, the port and railhead). So the spacing rule is: 1.5 / 1.9 / 3.0 hexes by stage, relaxed by hand where it would put a branch-line town in place of a main-line junction; the smallest spacing on the map is 1.7 hexes.

**Station numbers.** Tens digit = region, six numbers each. Brussels, Amsterdam, Rotterdam hold two numbers. In each region the capital and then the largest towns hold a number alone, as many as the arithmetic needs (2 x free numbers - towns); the rest share a number two by two (`pairs`), paired so that the total distance between partners is least; numbers run along a short route through the region's towns (nearest neighbour + 2-opt).

**Starts.** Amsterdam, Rotterdam, Antwerpen, Brussels.

**Ports** (no station number), from GeoNames: Hoek van Holland (geonames:2754007, 51.9775, 4.13333, hex 19,11), Zeebrugge (geonames:2783307, 51.32901, 3.18188, hex 27,4), Breskens (geonames:2758341, 51.39583, 3.55556, hex 26,7), Enkhuizen (geonames:2756077, 52.70333, 5.29167, hex 10,18), Stavoren (geonames:2746816, 52.88525, 5.35886, hex 7,19), IJmuiden (geonames:2753376, 52.4603, 4.61048, hex 13,14), Delfzijl (geonames:2757340, 53.33, 6.91806, hex 3,28), Harlingen (geonames:2754817, 53.17477, 5.42244, hex 5,19). Vlissingen, Oostende and Den Helder are towns.

**Ferries.** Vlissingen - Breskens (25,7 > 25,6 > 26,7); Enkhuizen - Stavoren (10,18 > 9,18 > 8,19 > 7,19); `ferryBuildOn` is set (the owner may build on from the far port, as on the official Washington sheet). Paths are shortest chains of sea hexes. Ferries to England leave the map and are special run 4.

**Special runs** (one die; `per` = [1, 4]): 1 North Germany (Bentheim, Nieuweschans) (18 hexes); 2 Rhineland (Emmerich, Köln, Trier) (25 hexes); 3 France (24 hexes); 4 England (ferry port) (4 hexes); 5 Overseas (world port) (3 hexes); 6 Another seaport (8 hexes). Border runs end on any plain home hex touching that country; 1 and 2 are split at 52.1 N, so the Arnhem-Emmerich line and the Achterhoek belong to run 2 and run 1 is the Twente, Drenthe and Groningen border.

## Towns
| No. | Town | GeoNames id | lat | lon | population | hex (row,col) | error (hexes) |
|---|---|---|---|---|---|---|---|
| 11 | Leeuwarden | 2751792 | 53.20271 | 5.80973 | 124481 | 4,22 | 0.24 |
| 12 | Groningen | 2755251 | 53.21917 | 6.56667 | 244807 | 3,26 | 0.51 |
| 11 | Assen | 2759633 | 52.99667 | 6.5625 | 68836 | 6,27 | 0.48 |
| 13 | Emmen | 2756136 | 52.77917 | 6.90694 | 57010 | 9,28 | 0.37 |
| 13 | Enschede | 2756071 | 52.21833 | 6.89583 | 153655 | 16,29 | 0.21 |
| 14 | Zwolle | 2743477 | 52.5125 | 6.09444 | 129840 | 12,24 | 0.39 |
| 14 | Apeldoorn | 2759706 | 52.21 | 5.96944 | 136670 | 16,23 | 0.05 |
| 15 | Arnhem | 2759661 | 51.98 | 5.91111 | 162424 | 19,22 | 0.18 |
| 16 | Nijmegen | 2750053 | 51.8425 | 5.85278 | 177359 | 21,22 | 0.49 |
| 21 | Utrecht | 2745912 | 52.09083 | 5.12222 | 376435 | 17,17 | 0.46 |
| 22 | Amersfoort | 2759821 | 52.155 | 5.3875 | 139914 | 17,19 | 0.4 |
| 22 | Almere | 2759879 | 52.37025 | 5.21413 | 176432 | 14,18 | 0.1 |
| 23,24 | Amsterdam | 2759794 | 52.37403 | 4.88969 | 741636 | 14,16 | 0.08 |
| 25 | Haarlem | 2755003 | 52.38084 | 4.63683 | 162543 | 14,14 | 0.31 |
| 25 | Alkmaar | 2759899 | 52.63167 | 4.74861 | 94853 | 11,15 | 0.47 |
| 26 | Hoorn | 2753638 | 52.6425 | 5.05972 | 68852 | 11,17 | 0.5 |
| 26 | Den Helder | 2757220 | 52.95988 | 4.75933 | 59569 | 7,15 | 0.4 |
| 31 | Den Haag | 2747373 | 52.07667 | 4.29861 | 474292 | 18,12 | 0.29 |
| 32 | Leiden | 2751773 | 52.15833 | 4.49306 | 119713 | 17,13 | 0.29 |
| 33 | Gouda | 2755420 | 52.01667 | 4.70833 | 71952 | 18,15 | 0.45 |
| 34,35 | Rotterdam | 2747891 | 51.9225 | 4.47917 | 868135 | 20,13 | 0.45 |
| 33 | Dordrecht | 2756669 | 51.81 | 4.67361 | 119260 | 21,14 | 0.04 |
| 36 | Goes | 2755476 | 51.50417 | 3.88889 | 36931 | 25,9 | 0.33 |
| 36 | Vlissingen | 2745392 | 51.4425 | 3.57361 | 45273 | 25,7 | 0.4 |
| 41 | Antwerpen | 2803138 | 51.22047 | 4.40026 | 529247 | 28,13 | 0.33 |
| 42 | Roosendaal | 2747930 | 51.53083 | 4.46528 | 77725 | 24,13 | 0.35 |
| 42 | Breda | 2758401 | 51.58656 | 4.77596 | 184126 | 24,15 | 0.33 |
| 43 | Tilburg | 2746301 | 51.55551 | 5.0913 | 221947 | 24,17 | 0.28 |
| 43 | 's-Hertogenbosch | 2747351 | 51.69917 | 5.30417 | 160783 | 22,19 | 0.43 |
| 44 | Eindhoven | 2756253 | 51.44083 | 5.47778 | 235691 | 26,20 | 0.5 |
| 45 | Venlo | 2745641 | 51.37 | 6.16806 | 101988 | 26,24 | 0.46 |
| 45 | Heerlen | 2754652 | 50.88365 | 5.98154 | 93084 | 32,23 | 0.31 |
| 46 | Maastricht | 2751283 | 50.84833 | 5.68889 | 122378 | 33,21 | 0.34 |
| 46 | Hasselt | 2796491 | 50.93106 | 5.33781 | 77651 | 32,19 | 0.27 |
| 51 | Leuven | 2792482 | 50.87959 | 4.70093 | 101032 | 32,15 | 0.43 |
| 51 | Mechelen | 2791537 | 51.02574 | 4.47762 | 77530 | 31,13 | 0.49 |
| 52,53 | Brussels | 2800866 | 50.85045 | 4.34878 | 1019022 | 33,12 | 0.32 |
| 54 | Gent | 2797656 | 51.05 | 3.71667 | 265086 | 30,8 | 0.22 |
| 55 | Kortrijk | 2794055 | 50.82803 | 3.26487 | 73879 | 33,5 | 0.44 |
| 56 | Brugge | 2800931 | 51.20892 | 3.22424 | 118509 | 28,5 | 0.18 |
| 55 | Oostende | 2789786 | 51.21551 | 2.927 | 69011 | 28,3 | 0.08 |
| 61 | Tournai | 2785341 | 50.60715 | 3.38932 | 69554 | 36,6 | 0.4 |
| 61 | Mons | 2790869 | 50.45413 | 3.95229 | 95299 | 37,9 | 0.45 |
| 62 | Charleroi | 2800481 | 50.41136 | 4.44448 | 200132 | 38,13 | 0.07 |
| 63 | Namur | 2790471 | 50.4669 | 4.86746 | 110939 | 37,15 | 0.45 |
| 64 | Liège | 2792413 | 50.63373 | 5.56749 | 195278 | 35,20 | 0.28 |
| 64 | Verviers | 2784821 | 50.58907 | 5.86241 | 52824 | 36,22 | 0.51 |
| 63 | Marche-en-Famenne | 2791744 | 50.22678 | 5.34416 | 16856 | 40,19 | 0.27 |
| 65 | Libramont | 2792437 | 49.91741 | 5.37318 | 3926 | 44,19 | 0.26 |
| 65 | Arlon | 2803073 | 49.68333 | 5.81667 | 26179 | 47,22 | 0.21 |
| 66 | Luxembourg | 2960316 | 49.60982 | 6.13268 | 76684 | 48,24 | 0.52 |

Largest position error 0.52 hexes; no town had to be moved off a water hex. Names are local (Den Haag, Antwerpen, Liège, Oostende). "Brussels" is kept in English because the city has two local names and either alone would take a side; the official France board mixes forms too. GeoNames figures are of mixed kinds (Brussels is the whole region; Libramont is the village, not the commune); they are used as given.

## Measured feel (kit/stats.js) against the official sheets
| | Benelux rev 2 | rev 1 | official range |
|---|---|---|---|
| size | 32x50 | 32x51 | 25-46 x 26-52 |
| home hexes | 703 | 705 | 482-1311 |
| sea % / abroad % | 27 / 29 | 26 / 30 | 2-44 / 0-29 |
| hill % of home | 15 | 16 | 5-48 (most 20-46; Poland 5) |
| lone hills % | 0 | 8 | 0-22 |
| river sides per 100 home hexes | 26.3 | 30.1 | 0-26.1 |
| towns / stations | 51 / 54 (pairs) | 49 / 52 | 28-56 / 36-58 |
| home hexes per town | 14 | 14 | 15-39 |
| nearest town | min 1.7 med 2.0 max 6.0 | min 1.7 med 2.6 max 5.0 | med 2.0-4.0 |
| towns on hill | 0 | 0 | 0 |
| starts / ports / ferries / specials | 4 / 8 / 2 / 6 | 5 / 8 / 2 / 6 | 0-10 / 0-27 / 0-10 / 0-12 |

Validator (current kit engine): `OK Benelux 32x50 51 towns 54 stations 185 river sides .883 M285 ~432 | laurin: 21 building rounds, 21 races, coins 190/218/156, 2089 ms | schmidt: 25 building rounds, 21 races, coins 330/127/181, 2424 ms`

Cost and river figures (`src/accept.js`, the measures of review A):
```
towns without a plain neighbour: []
nearest-town cost: max 7 median 3 | 6 or more: Enschede 7 (Emmen), Zwolle 6 (Assen)
towns with one plain neighbour: []
mean cost from start to all towns: Amsterdam 17.6, Rotterdam 15.8, Antwerpen 14.5, Brussels 16.3 | worst/best 1.21
river sides 185 per 100 home 26.3 | both hexes home 173 24.6 | home hexes touching a river 24% | with 3+ river sides 8.4%
plain pockets off the main plain: []
cheapest network joining all towns: 183 = 3.6 per town
```

## Revision 2: answers to the three reviews
Bot games as review C ran them (`src/games.sh`: seeds 701-706 with 3 players, 701-704 with 4, review C's harness, bots choose among the four starts):
- **Schmidt, ten games: building rounds [22, 22, 22, 33, 28, 26, 19, 19, 18, 18]**, maximum 33 (acceptance: 33 or fewer; rev 1 was 46-61 without a Luxembourg start). Towns unlinked at game end: 0. Cancelled races 10 of 210.
- **Laurin, ten games: building rounds [16, 18, 22, 27, 21, 23, 15, 17, 17, 16]**; towns unlinked at game end: 0 (acceptance: none). Cancelled races 15 of 210.
- Ferry crossings in races (Vlissingen-Breskens, Enkhuizen-Stavoren): Schmidt [27, 18], Laurin [12, 12] (rev 1: 0 in 108 games).
- Where special runs finished in these 20 games (top five each): Another seaport: Hoek van Holland 11, Vlissingen 10, IJmuiden 6, Den Helder 4, Oostende 3; England (ferry port): Hoek van Holland 22, Vlissingen 12, Oostende 3, Zeebrugge 3; France: hex 1225 13, hex 1159 6, hex 1060 3, hex 1093 3, hex 1125 2; North Germany (Bentheim, Nieuweschans): hex 443 13, hex 285 6, hex 411 1; Overseas (world port): Antwerpen 29, Rotterdam 12, Amsterdam 10; Rhineland (Emmerich, Köln, Trier): Nijmegen 22, hex 1078 6, Heerlen 6, hex 663 3, hex 603 2.

1. **Ardennes and Luxembourg.** Arlon (47,22) and Libramont (44,19) are stations, placed from their GeoNames coordinates; Bastogne is dropped; numbers come out by rule as review C tested them (63 Namur/Marche, 64 Liège/Verviers, 65 Libramont/Arlon, 66 Luxembourg). The pass rule now has a lower railway threshold (0.4 hex) and a second tier for gaps (above); by it, not by hand, 35,21 (Vesdre) is plain and line 162 is continuous. The reviewers' 42,18 carries only 0.15 hex of main line; the line itself runs through 42,17 (1.0), 43,16 and 44,17 (rev 1's two-hex "pocket"), 44,18 and Libramont, and that is the corridor now open. Acceptance: no town without a plain neighbour; dearest nearest-town link in the figures above (rev 1: Bastogne 16, Luxembourg 15); Schmidt and Laurin games above.
2. **Starts.** Amsterdam, Rotterdam, Antwerpen, Brussels. Mean cost from a start to all towns, worst/best: see figures (rev 1: 2.6).
3. **Water.** Scheldt carried from Antwerpen to the sea; Hollands Diep closed at Moerdijk so the Waal reaches the sea by the Haringvliet; 23,10 made sea and the Volkerak sides dropped; the stray side at 11,17|12,17 is gone (lakes no longer make sides); the Dollard side is neither drawn nor blocked; the Maas ends in the Waal (connector rule plus the Waal made continuous by 20,21|21,21). Density: 26.3 sides per 100 home hexes (rev 1: 30.1; official maximum 26.1): the Flevoland border lakes, the delta scraps and the Ourthe are out, Lek, Waal, Maas, IJssel, Scheldt and Sambre stay, and the IJssel keeps three Ketelmeer sides so that it reaches the sea. Counting only sides with both hexes home, and hexes with three or more river sides, the map is still above the official maxima (figures above; official 20.4 per 100 and 5.7%): that is the river belt itself, which the official France and Benelux board draws as densely. The argument for keeping it is cost: cheapest network joining all towns and median nearest-town cost in the figures above against 3.5-5.0 per town and 3-5 on the dense official maps.
4. **Towns.** Mechelen replaces Aalst, Assen replaces Hardenberg (Emmen stays); the rule and its hand exceptions are stated under "Towns". Roermond was not added: region 4 already holds ten towns on six numbers, and an eleventh would make Eindhoven share a number.
5. **Ferries.** `ferryBuildOn` set. Enkhuizen-Stavoren now has Hoorn (26, paired with Den Helder) at its foot; crossings above.
6. **Special runs.** Runs 1 and 2 split at 52.1 N instead of 51.84 N; run 6 is "Another seaport" without the three world ports.

Optional points: lone hill hexes are made plain by rule (lone hills 0%); the plain pockets are filled or opened (none left, see figures); 34,2 is abroad; row 50 is trimmed (abroad 29%); "Brussels" kept (reason above); the two Lek humps are flattened (B); 26,11|27,11 is left an ordinary river side because the data show a fixed link there (the Antwerp port tunnels); the lone sea hex 25,11 is left as the data give it.

## Simplified, and why
- Wadden islands, Afsluitdijk and Houtribdijk left out (no railway; the dikes cross open-water hexes); Flevoland is joined to the mainland without river sides.
- The lower Maas merged into the Waal; the delta reduced to Lek/Nieuwe Maas, Waal/Hollands Diep/Haringvliet and the Scheldt.
- Ardennes: passes cut where main lines run, otherwise the massif would be one block.
- Border rivers of Luxembourg and the Ourthe not drawn.

## Uncertain / what a reviewer may still object to
- Hills are 15% of home land (rev 1: 16%): opening the railway valleys and removing lone hexes cost more than the lower relief threshold (45 m, was 60) gave back. One Schmidt game sits exactly on the 33-round limit.
- Rivers per 100 home hexes 26.3 against 26.1; interior-only density and three-sided hexes above official maxima (see 3).
- 14 home hexes per town (official minimum 15) with 51 towns.
- Liège shares number 64 with Verviers (the region has ten towns on six numbers; the capital and Charleroi hold the two single numbers). Antwerpen holds one number.
- The four Hollands Diep sides lie 0.5-0.9 hex from the real water (the river runs through the middle of row 22; the side was put on the north edge so that Moerdijk's hex is on the south bank). The two flattened Lek humps lie 0.3-0.6 hex from the river.
- OSM `usage=main` is not tagged everywhere (Groningen, Emmen and Hardenberg hexes show none), so the pass and isthmus rules may miss lines in the north; nothing there is hill.
- Hand choices: five towns placed, four left out, one sea hex, 16 sides added, 14 dropped, all listed above.
- The validator does not take `blocked` into account; `accept.js` routes around blocked sides and finds every town linked.

# Central Japan

Designed for this game from real geographical data, from Okayama to Sendai, and accepted by three independent reviews (numbers, geography, play) after two revisions; the first cut, of all Japan, was rejected and re-cut. The board is turned: up is about 18 degrees west of north (north leans right). With three players, Tokyo and Yokohama should go to different players. The geography review noted that the level main line rule also made hexes 12,9 and 14,13 plain, which the list below does not name.

Files in this folder: `central-japan-map.json` (the map to review), `central-japan.jpg`, `c_report.json` (machine-readable log), `var/` (start-set trials and bot series). The first submission (`japan-map.json`, `japan-ferries-only-map.json`, `japan.jpg`, `report.json`) is kept beside it; its notes are at the end of this file and in `DESIGN-japan-rev1.md`.
Scripts: `../src/geo2.py` (frame, rasters, per-hex heights), `../src/slope.py` (flat share), `../src/cbuild.py` (map), `../src/measure.js` (ranges, plains, cheapest network), `../src/play.js` (bot series), `../src/scan3.py` (frame scan).

Credit line (in the file as `credit`): Central Japan: original map for this game. Coast and lakes: Natural Earth. Cities: GeoNames (CC BY 4.0). Rivers, ferries: © OpenStreetMap contributors (ODbL). River lengths: Wikidata. Heights: Mapzen terrain tiles (ETOPO1, SRTM, GMTED2010).

## Revision 3: Alpine crests back, level-line and coast-shelf rules

This section supersedes the hill rule, the stats table, the validator line and the port list given under Revision 2 below. Reviewer A accepted revision 2; B and C each asked for one local change. New data: OpenStreetMap main-line railways (`railway=rail`, `usage=main`, not in tunnel, Shinkansen left out) for the board area, Overpass 2026-12-24, ODbL (`dl/osm_rail.json`; `src/rail.py` gives km of line and median ground height along it per hex). Rev-2 map kept as `var/rev2.json`.

**The hill rule now** (a hex is hill when (a) and (b) hold and none of (c), (d) applies):
- (a) less than half its land has a slope under 5%; (b) lower-quartile height 150 m or more — unchanged.
- (c) valley, changed: a river of 100 km or more runs through the hex for 10 km, **and the hex's upper-quartile height is under 950 m, or under 1500 m where at least 8 km of open-air main line runs in the hex** (the railway shows the valley is a real corridor; a higher upper quartile means the hex holds the ridge too). 33 hexes went back to hill (difference with `var/rev2.json`): 0,40 0,41 8,34 9,32 9,33 9,37 10,34 10,35 11,24 12,20 12,24 13,22 13,23 14,0 14,28 15,24 15,28 16,24 16,25 16,30 17,25 17,30 17,31 18,26 19,23 19,25 20,25 21,25 22,1 22,2 22,12 23,10 23,11. 91 hexes remain plain by (c).
- (d) level main line, new: at least 15 km of open-air main line at a median ground height under 100 m. Makes plain: 12,16 Hapi-line Fukui; 13,8 JR Bantan Line; JR Sanin Main Line; 14,1 JR Hakubi Line; 14,14 JR Kosei Line; JR Obama Line; 15,13 JR Kosei Line; 16,13 JR Kosei Line; 17,10 Hankyū Senri Line; Noseden Myōken Line; ; 22,29 Itō Line; Tokaido Main Line.
- (e) coast shelf, new, for land not hills: a Honshu coast hex that is at least a third land and carries 30 km of open-air main line counts as land. Adds: 5,30 JR Echigo Line; JR Shin-etsu L; 6,25 Ainokaze Toyama Railway Line; 6,27 ?; JR Oito Line; 日本海ひすいライン; 7,23 Ainokaze Toyama Railway Line; ; 8,18 ?; IR Ishikawa Railway Line; 19,16 JR Kansai Main Line; Kintetsu ; 21,15 ?; JR Kisei Line; Kintetsu Nag; 22,16 ?; Kintetsu Toba Line; Kintets.

**1. Alpine crests (B).** Checked against the height data, not B's memory: upper-quartile heights are 2373 m at 11,24 and 2358 m at 17,25, the two highest valley hexes on the board.
- a. 11,24 and 12,24 are hill. The only hill-free way from Matsumoto to Takayama is now 54 hexes long, right round by Nagano, Kanto and the Tokaido (it was 5 hexes); Matsumoto-Toyama 58 (was 9).
- b. 17,25 and 16,25 are hill, with 18,26, 19,25 and 20,25 (the upper Oi) also back to hill. Iida to Kofu without a hill is 21 hexes, by the coast and the Fuji River; Matsumoto-Kofu 41 hexes (was 10).
- c. 15,24 (upper quartile 1726 m) and 16,24 (1887 m) are hill between the two valleys; 15,23 (1397 m, 32 km of Chuo Main Line) stays plain as the Kiso line. Not reached: Iida (17,23) and the Kiso valley hex 16,23 are still adjacent plain. The two places are 21 km apart, 1.2 hexes; no height rule separates them without closing one of the two valley lines B asked me to keep.
- d. 23,10 and 23,11 are hill. 24,10 stays plain (upper quartile 715 m); Nara basin to the south coast still needs a hill hex.
- Kept corridors: Kiso (plain from Nagoya to 14,24), Fuji River to Kofu, Hida River to Takayama and Toyama, Agano. Changed by the same rule and not asked for: the Kiso line now has to cross a hill hex (13,24 or 13,25, Torii pass and Shiojiri, both hill before as well) to reach Matsumoto, because the plain lane round them by 13,23 is closed; the Tenryu line above Iida and at 19,23 is hill (Iida is reached hill-free from the Kiso side and from Hamamatsu by 16,20-16,23); the Tadami valley (8,34, 9,33: no main line in the data) is hill, so Nagoya-Matsumoto costs 21 (was 13) and Koriyama-Niigata 19 (was 17). Five of the 33 are side effects, not crests: 14,0 and 0,40 were plain only as the old exit hexes, and 0,41, 17,31 and 21,25 are no longer lone hill hexes.

**2. Tokaido out of Kanto (C).** Rule (d) makes **22,29** plain: 19.5 km of Tokaido Main Line at a median 67 m (Odawara-Atami-Numazu shelf; the Tanna tunnel itself is not counted). C's hex 21,28 has no main line in the data (the Gotemba line is not tagged main) and stays hill; 22,29 touches the same two neighbours (21,29 and 22,28), so the hill-free line Yokohama-Shizuoka is 9 hexes, cost 9 (was 12). Sekigahara (16,16: 35 km of line but median 150 m) stays the Tokaido's one hill pass hex.

**Optional points.** Done: Hokuriku coast by rule (e): Joetsu-Toyama costs 15 (was 20 in rev 2, 23 after the crest change alone). "to Hiroshima" is now the west-edge hex with most San'yo Main Line, 16,0. "to Matsue" is named Matsue (8,0, 0.56 hex from the city). The north exit at the Ou Main Line hex 0,42 is named "to Akita". A note in the file says Tokyo and Yokohama should go to different players with three players. Not done: Takamatsu ferry kept as it is (it is the train ferry the map was asked to show; C: 2 crossings in 24 games); Sagamihara left at its GeoNames position; no interior station swapped in, because towns come from the size rule with no hand picks.

**Before and after** (`measure.js`; C's own harness `review-c/play.js` on C's seeds: 3 players seeds 1-6, 4 players 11-16, both rulebooks, plus three-player Laurin seeds 21-32; results in `var/r3/`):

| Measure | Rev 2 | Rev 3 | C's trial w2 |
|---|---|---|---|
| Home hexes / sea % | 655 / 43 | 663 / 42 | |
| Hill share | 37% | 40% | |
| Largest range, share of hill hexes | 19% | 48% (ranges 128, 52, 33, 16) | |
| Fully surrounded hill hexes | 6% | 11% | |
| Largest plain, share of home | 46% | 44% | |
| Cheapest network / per town / links of 10+ / dearest | 179 / 5.4 / 3 / 13 | 181 / 5.5 / 3 / 13 | |
| Network split at end, standard 24 games | 6 | 2 | 1 |
| Network split at end, 18 three-player Laurin games | 8 | 4 | 1 |
| Network split at end, all 36 games | 11 | 5 | 2 of 42 |
| Races cancelled per game, 3p L / 3p S / 4p L / 4p S | 7.5 / 2.2 / 3.5 / 1.5 | 2.8 / 0.0 / 4.0 / 0.2 | 4.0 / 0.3 / 0.7 / 0.5 |
| Races cancelled per game, 18 three-player Laurin games | 6.0 | 3.8 | 1.8 |
| Building rounds, 3p L / 3p S / 4p L / 4p S | 19.5 / 22.0 / 17.0 / 20.2 | 20.3 / 23.7 / 18.2 / 22.7 | 18.8 / 21.3 / 16.7 / 20.7 |
| Towns unlinked at end | 0 | 0 | 0 |
| Lowest coins of any player after building | 21 | 8 | 25 |
| Wins / games by start (24 games): Tokyo, Yokohama, Osaka, Nagoya | 11/24, 6/18, 4/22, 3/20 | 6/24, 3/18, 5/22, 10/20 | |

Official maps on C's figures: building rounds Lake District 19.7 / 23.5 / 19.3 / 21.7, Northern Italy 14.7 / 20.7 / 13.7 / 20.3; split networks France 4, Northern Italy 1, Lake District 0 of 24. The five split games that remain are all Kanto and Tohoku against the rest, as before. Without rule (e) the same 36 games gave 4 splits but building rounds of 21.3 / 25.0 / 19.2 / 24.2, above Lake District, which is why (e) is in.

**Stats now**

| Measure | Central Japan | Official maps |
|---|---|---|
| Size | 46x26 | 25-46 x 26-52 |
| Home land hexes | 663 | 480-1300 |
| Sea % / abroad % | 42 / 3 | 2-44 / 0-29 |
| Hill % of home | 40 | 20-46 |
| Lone hills % | 0 | 0-22 |
| River sides per 100 home hexes | 23.2 | 6-26 |
| Towns / stations | 33 / 36 (Osaka 2, Tokyo 3) | 28-35 / 36 |
| Home hexes per town | 20 | 15-39 |
| Nearest town | min 1.7 med 3.0 max 5.3 | median 2.0-3.6 |
| Towns on hill / coast towns % | 0 / 39 | 0 / 0-65 |
| Starts / ports / ferries / specials | 4 / 8 / 3 / 6 | 2-10 / 0-27 / 0-10 / 6 |

Validator: `OK Central Japan 46x26 33 towns 36 stations 154 river sides .419 M275 ~502 | laurin: 23 building rounds, 21 races, coins 171/192/156, 1068 ms | schmidt: 23 building rounds, 21 races, coins 168/218/163, 941 ms`

Ports now: Tsuruga 13,14, Takamatsu 18,2, Tokushima 21,3, Ryotsu 0,32, to Hiroshima 16,0, Matsue 8,0, to Morioka 0,45, to Akita 0,42. Towns, numbers, starts, ferries, rivers and special runs are as in revision 2.

Open to objection in this revision: the largest range is 48% of hill hexes (19% before; target under 60); the split rate is 5 of 36 against 2 of 42 for C's one-hex trial; 15,23/16,23 against 17,23 remain adjacent plain; rule (e) moves eight coast hexes from sea to land after B had accepted the coast (three of them on the west shore of Ise Bay, which stays open at 20,17); thresholds 950 m, 1500 m, 100 m, 15 km and 30 km were tuned on the hexes the reviewers named.

## Revision 2: re-cut as Central Japan

The owner's decision after three REVISE reviews: a regional sheet instead of all Japan. Answers to each point:

**Frame.** Scan (`scan3.py`): turns -48°..-6°, 16-20 km per hex, rectangles around the required cities with 1-6 hexes of margin on each side, land allowed to run off the board. Hiroshima-Sendai needs 20 km hexes and gives 49% sea at best; Fukuyama-Sendai 43%; **Okayama-Sendai at 17 km gives 41%**, so that is the frame: 46 x 26 hexes, **17 km per hex**, board-up 18° west of north (north leans right). On the real raster: 655 home hexes, sea 43% (official 2-44), abroad 3%, home land 55% of the board (official 45-96). Hiroshima and Matsue are just off the west edge, Morioka and Akita off the north edge; Kyushu and Hokkaido are special runs. Northern Shikoku and Sado are on the board as grey land reached by ferry only.

**1. Hills by a valley statistic.** New rule, all from the zoom-8 height tiles (about 0.5 km): a hex is hill when (a) less than 50% of its land has a slope under 5% (slope over one 0.57 km raster pixel), and (b) its lower-quartile height is 150 m or more, and (c) no river of 100 km or more (OSM main stream) runs through it for 10 km or more. (a) keeps high flat basins (Matsumoto, Saku, Suwa, Kofu) plain where the mean-height rule buried them; (b) keeps coast strips plain; (c) threads the real valley lines through the ranges (Kiso, Tenryu, Chikuma/Shinano, Tone, Agano, Abukuma, Mogami, Hida, Fuji ...), which is what splits the mass into Hida, Kiso and Akaishi ranges. Then: town and port hexes plain (Sagamihara, Nagano, Yamagata, Matsumoto, to Hiroshima, to Sakata); lone hill hexes plain (0,41, 11,38, 16,24, 17,31, 21,25, 25,8); no town needed a valley opened.
 - B's ten lowland cities: Koriyama, Aizu-Wakamatsu, Yonezawa, Yamagata, Kofu, Tottori, Yonago, Numazu, Odawara, Iwaki are all plain.
 - Passes that stay hill: Sekigahara (16,16), Usui/Karuizawa (12,29), Sasago/Otsuki on the Chuo line (19,29), Suwa (14,26); Hakone (21,29) is plain. Shirakawa on the Tohoku line came out plain.
 - Measured (`measure.js`, same definitions as reviewers A and C; official figures are theirs, and mine for Northern Italy / France / Lake District in brackets):

| Measure | Central Japan | Target | Official |
|---|---|---|---|
| Hill share of home | 37% | 35-42 | 20-46 (39 / 29 / 43) |
| Largest range, share of hill hexes | 19% (ranges 47, 45, 30, 21, 18, 13) | under 60 | 11-62 (41 / 29 / 33) |
| Hill hexes fully surrounded by hill | 6% | under 12 | 0-12 (3 / 0 / 4) |
| Largest plain area, share of home | 46% (areas 304, 95, 9) | at least 25 | 26-100 (40 / 71 / 57) |
| Cheapest network joining all towns | 179 = 5.4 per town | about 6 or less | 93-230, 3.3-6.8 (173 / 166 / 160) |
| Links of 10 or more / dearest | 3 / 13 Utsunomiya-Nagaoka | at most 5 / at most 18 | 0-7 / 18 |
| Building rounds, 3 bots, 8 seeds, Laurin / Schmidt | 20.6 / 22.5 | official level | same harness: N. Italy 14.6 / 19.5, France 16.5 / 18.6, Lake District 20.3 / 23.9 |
| Building rounds, 4 bots, 6 seeds | 17.0 / 20.0 | | C's figures: N. Italy 13.7 / 20.3, Scotland 23.0 / 26.8 |

   Every town was linked by the end of all 28 games. Dearest links: 13 Utsunomiya-Nagaoka; 12 Yokohama-Shizuoka; 10 Sendai-Yamagata; 9 Fukushima-Sendai; 9 Matsumoto-Toyama; 8 Tsu-Kyoto.

**2. Lakes.** Lakes (Natural Earth) count as water; with the one-half land rule Lake Biwa is two water hexes (15,14 and 16,14) north-east of Kyoto. No other lake reaches half a hex (Kasumigaura and Inawashiro show as river sides or not at all).

**3. Straits and bays.** Land rule is back to one half (it was one third), so Tokyo Bay, Ise Bay, Osaka Bay and Wakasa Bay are open sea hexes on the real coast. The Inland Sea is sea. Shikoku carries no stations: where a Shikoku hex touched a Honshu hex the Shikoku hex was made sea (none needed), so there are no touching islands, no `blocked` sides, no fixed link and no ferry between touching hexes (the build asserts it). Awaji and all other small islands are sea. Three ferries, each ending at a special-run destination: Okayama (Uno)–Takamatsu (3 hexes), Wakayama–Tokushima (5 hexes), Niigata–Ryotsu (Sado) (4 hexes). Every port is a ferry end or a special-run end. `ferryBuildOn` is not set and not needed.

**4. Towns.** Rule (GeoNames classes PPLC, PPLA, PPLA2, on Honshu, not on the outer ring): largest first; a city is taken if it is at least 1.5 hexes from every town already taken when it has a million people, 2.3 hexes from 230 000, 3 hexes below that; stop at 33. No hand picks. Every city of 250 000 or more that is left out lies within 2.3 hexes of a larger town that is in (list in `c_report.json`, `skipped`): the largest are Kawasaki (0.67 hex from Yokohama), Saitama (1.44 from Tokyo), Sakai (0.75 from Osaka), Hachioji (0.73 from Sagamihara). Checked against the data, not B's memory: Hamamatsu 791 707, Chiba 979 768 and Himeji 530 495 are all in now. Touching pairs: 0 (Tokyo-Yokohama and Osaka-Kobe are two hexes apart at this scale, so Kobe stays a town). Nearest-town distances min 1.7 med 3.0 max 5.3; 20 home hexes per town.
 Station numbers: one each, three spare numbers by highest averages on the people in and around each town (all candidate places within 1.5 hexes whose nearest town it is), at most 3 per town: Tokyo 18.1 million gets 3, Osaka 9.1 million gets 2 (Yokohama 7.2 million was next). Numbers run along a shortest open route through all towns from the north-east: 1x southern Tohoku and Niigata, 2x Shin'etsu and Hokuriku, 3x the west (Fukui to Wakayama), 4x Kansai and Tokai, 5x Tokaido and outer Kanto, 6x Tokyo and northern Kanto. A town's numbers are kept in one tens digit (Tokyo moved two places along the route for that).

**5. Starts.** Tokyo, Yokohama, Osaka, Nagoya. Ten start sets were tried with the bots (`var/*.txt`, 14-28 games each, 3 and 4 players, both rulebooks). Any start outside the two big plains never won: Niigata 0 of 8, Kanazawa 0 of 22, Shizuoka 1 of 22, Takasaki 0 of 22, Utsunomiya 1 of 16. With one Kanto start, that start won 20 of 30 (Tokyo/Osaka/Nagoya). Two Kanto starts share the plain: with the chosen four, wins per game played are Tokyo 13 of 28, Yokohama 6 of 22, Osaka 5 of 24, Nagoya 4 of 22, mean coins 115-171; no start is dead, but Tokyo is the favourite (C saw 16 of 20 for one start on official Africa). Note the bots play almost the same game from Tokyo and Yokohama, so this measures the plain more than the city.

**Special runs** (two in every seven):

- 1: Kyushu: west edge to Hiroshima or Matsue — hexes 14,0, 8,0
- 2: Hokkaido: north edge to Morioka or Sakata — hexes 0,45, 0,40
- 3: Shikoku: ferry to Takamatsu or Tokushima — hexes 18,2, 21,3
- 4: Russia and Korea: boat from Tsuruga or Niigata — hexes 13,14, 2,34
- 5: Pacific liner: Yokohama or Kobe — hexes 21,32, 18,8
- 6: Sado: ferry to Ryotsu — hexes 0,32

Edge hexes are the home hex on that board edge nearest to the projected position of the named city (Hiroshima, Matsue, Morioka, Sakata), from GeoNames. The lines behind run 4 (Tsuruga-Vladivostok, Niigata-Korea/Russia) and run 5 (liners) are historical knowledge, not downloaded data.

## Sources
Natural Earth 1:10m land, minor islands, lakes (public domain). GeoNames cities5000 (CC BY 4.0). Mapzen/Tilezen Terrarium terrain tiles, zoom 8, 90 tiles (open; ETOPO1, SRTM, GMTED2010). Wikidata river lengths (CC0). OpenStreetMap via Overpass, 2026-12-23: waterway relations of rivers, route=ferry (ODbL, © OpenStreetMap contributors). Nothing new was downloaded for this revision except the zoom-8 tiles.

## Other rules
- Projection: azimuthal equidistant about 36N 137E, turned 18°; a point belongs to the hex whose centre is nearest.
- Land: at least half the hex is land and its largest land piece is Honshu (home), Shikoku or Sado (`abroad`).
- Rivers drawn: OSM main stream of rivers of 200 km or more with at least a fifth of their course on the board: Shinano River 365 km, Tone River 308 km, Tenryū River 222 km, Abukuma River 223 km, Mogami River 222 km, Agano River 217 km, Kiso River 216 km (the Yoshino is on Shikoku, where no sides are drawn). A side is a river side when the main dry-land pieces of the two home hexes are not joined inside them; single sides touching no other river side are dropped (16,13|17,13, 18,9|19,9, 22,28|23,27). This also draws Lake Kasumigaura, Lake Hamana and narrow bays.
- Ferry paths: shortest chain of sea hexes. Wakayama-Tokushima and Niigata-Ryotsu are in OSM (Nankai Ferry relation 17812376, Sado Kisen way 38620645). Uno-Takamatsu is the historic JNR train ferry (to 1988; last service 2019), not in today's OSM; Uno (GeoNames Tamano) falls in the Okayama hex, so the ferry leaves from Okayama.

## Places
| Place | Nos | GeoNames ID | Lat | Lon | City population | People around (rule 4) | Hex row,col | Error (hexes) |
|---|---|---|---|---|---|---|---|---|
| Iwaki | 11 | geonames:2112539 | 37.0500 | 140.8833 | 357309 | 357309 | 11,41 | 0.48 |
| Koriyama | 12 | geonames:2112141 | 37.4000 | 140.3833 | 327692 | 468089 | 8,40 | 0.07 |
| Fukushima | 13 | geonames:2112923 | 37.7500 | 140.4667 | 294237 | 407419 | 6,41 | 0.42 |
| Sendai | 14 | geonames:2111149 | 38.2667 | 140.8667 | 1096704 | 1334979 | 2,44 | 0.36 |
| Yamagata | 15 | geonames:2110556 | 38.2333 | 140.3667 | 248772 | 440984 | 2,41 | 0.47 |
| Niigata | 16 | geonames:1855431 | 37.9226 | 139.0412 | 797591 | 886745 | 2,34 | 0.34 |
| Nagaoka | 21 | geonames:1856199 | 37.4500 | 138.8500 | 266936 | 551327 | 5,32 | 0.04 |
| Joetsu | 22 | geonames:6825489 | 37.1483 | 138.2364 | 189430 | 219813 | 6,29 | 0.16 |
| Nagano | 23 | geonames:1856215 | 36.6500 | 138.1833 | 372760 | 528827 | 9,27 | 0.49 |
| Matsumoto | 24 | geonames:1857519 | 36.2333 | 137.9667 | 241145 | 505866 | 12,26 | 0.32 |
| Toyama | 25 | geonames:1849876 | 36.7000 | 137.2167 | 415844 | 757149 | 8,23 | 0.51 |
| Kanazawa | 26 | geonames:1860243 | 36.6000 | 136.6167 | 466029 | 587139 | 7,19 | 0.19 |
| Fukui | 31 | geonames:1863985 | 36.0644 | 136.2226 | 262328 | 560530 | 10,17 | 0.4 |
| Tottori | 32 | geonames:1849892 | 35.5000 | 134.2333 | 188465 | 188465 | 10,5 | 0.45 |
| Okayama | 33 | geonames:1854383 | 34.6500 | 133.9333 | 724691 | 1424873 | 16,2 | 0.37 |
| Himeji | 34 | geonames:1862627 | 34.8167 | 134.7000 | 530495 | 846836 | 16,6 | 0.29 |
| Kobe | 35 | geonames:1859171 | 34.6913 | 135.1830 | 1525152 | 2483712 | 18,8 | 0.49 |
| Wakayama | 36 | geonames:1926004 | 34.2333 | 135.1667 | 356729 | 658864 | 21,7 | 0.12 |
| Osaka | 41 42 | geonames:1853909 | 34.6938 | 135.5011 | 2753862 | 9115491 | 18,10 | 0.43 |
| Kyoto | 43 | geonames:1857910 | 35.0211 | 135.7538 | 1463723 | 2675484 | 17,12 | 0.52 |
| Tsu | 44 | geonames:1849796 | 34.7333 | 136.5167 | 274537 | 679187 | 20,15 | 0.4 |
| Nagoya | 45 | geonames:1856057 | 35.1815 | 136.9064 | 2332176 | 5325604 | 18,18 | 0.34 |
| Hamamatsu | 46 | geonames:1863289 | 34.7000 | 137.7333 | 791707 | 1106544 | 23,21 | 0.19 |
| Shizuoka | 51 | geonames:1851717 | 34.9833 | 138.3833 | 693389 | 977999 | 22,25 | 0.4 |
| Kofu | 52 | geonames:1859100 | 35.6667 | 138.5667 | 189591 | 578533 | 17,27 | 0.33 |
| Sagamihara | 53 | geonames:11611609 | 35.5671 | 139.2417 | 720780 | 3293771 | 19,30 | 0.46 |
| Yokohama | 54 | geonames:1848354 | 35.4333 | 139.6500 | 3777491 | 7237943 | 21,32 | 0.24 |
| Chiba | 55 | geonames:2113015 | 35.6000 | 140.1167 | 979768 | 2416834 | 21,35 | 0.4 |
| Tsukuba | 56 | geonames:2110681 | 36.0833 | 140.1167 | 241656 | 1139337 | 17,36 | 0.2 |
| Tokyo | 61 62 63 | geonames:1850147 | 35.6895 | 139.6917 | 9733276 | 18125374 | 19,33 | 0.16 |
| Mito | 64 | geonames:2111901 | 36.3500 | 140.4500 | 270685 | 683622 | 16,38 | 0.56 |
| Utsunomiya | 65 | geonames:1849053 | 36.5667 | 139.8833 | 518757 | 956422 | 13,36 | 0.51 |
| Takasaki | 66 | geonames:1851002 | 36.3333 | 139.0167 | 372973 | 1241102 | 13,31 | 0.41 |
| Tsuruga | port | geonames:1849592 | 35.6530 | 136.0633 | 68482 |  | 13,14 | 0.51 |
| Takamatsu | port | geonames:1851100 | 34.3333 | 134.0500 | 418994 |  | 18,2 | 0.09 |
| Tokushima | port | geonames:1850158 | 34.0667 | 134.5667 | 267345 |  | 21,3 | 0.49 |
| Ryotsu | port | geonames:1853371 | 38.0782 | 138.4394 | 16359 |  | 0,32 | 0.43 |
| to Hiroshima | port | geonames:1862415 | 34.4000 | 132.4500 | 1200754 |  | 14,0 | 6.02 |
| to Matsue | port | geonames:1857550 | 35.4833 | 133.0500 | 203616 |  | 8,0 | 0.56 |
| to Morioka | port | geonames:2111834 | 39.7000 | 141.1500 | 290700 |  | 0,45 | 7.17 |
| to Sakata | port | geonames:1853140 | 38.9167 | 139.8550 | 100273 |  | 0,40 | 3.43 |

For the four "to ..." edge hexes the error is the distance to a city that is off the board.

## Stats against the official range
| Measure | Central Japan | Official maps |
|---|---|---|
| Size | 46x26 | 25-46 x 26-52 |
| Home land hexes | 655 | 480-1300 |
| Sea % / abroad % | 43 / 3 | 2-44 / 0-29 |
| Hill % of home | 37 | 20-46 |
| Lone hills % | 0 | 0-22 |
| River sides per 100 home hexes | 23.4 | 6-26 |
| Towns / stations | 33 / 36 (Osaka 2, Tokyo 3) | 28-35 / 36 |
| Home hexes per town | 20 | 15-39 |
| Nearest town | min 1.7 med 3.0 max 5.3 | median 2.0-3.6 |
| Towns on hill | 0 | 0 |
| Coast towns % | 42 | 0-65 |
| Starts / ports / ferries / specials | 4 / 8 / 3 / 6 | 2-10 / 0-27 / 0-10 / 6 |

Validator: `OK Central Japan 46x26 33 towns 36 stations 153 river sides .434 M252 ~510 | laurin: 19 building rounds, 21 races, coins 94/166/97, 1370 ms | schmidt: 23 building rounds, 21 races, coins 200/215/174, 1675 ms`

## Open to objection
- Sea is 43%, one point inside the official maximum; the board is at both size limits (46 wide, 26 high).
- An 18° turn is large; north is clearly not straight up.
- Hiroshima, Matsue and Morioka did not fit at a scale that keeps the sea share inside the range.
- The river-valley part of the hill rule makes every long river a plain corridor, gorges included (Kiso, Tenryu, Tadami); the passes that remain are the ones without a long river.
- The southern Kii coast and Noto come out mostly plain under the lower-quartile test.
- River density 23.4 per 100 is near the top of the range.
- Kanto holds 10 of 36 numbers and Tokyo is the bots' favourite start.
- Sagamihara and Tsukuba are in by the size rule although they read as Tokyo suburbs; no town stands on the San'in coast west of Tottori, in Noto or in southern Kii.
- Sado gets a special run of its own with a single end hex.
- Building rounds under the bots are at Lake District level, above Northern Italy and France.

---

# Revision 1 (all-Japan board), kept for reference


Files: `japan-map.json` (the map), `japan.jpg` (picture), `japan-ferries-only-map.json` (variant, see "Straits"), `report.json` (machine-readable log). Scripts: `../src/geo1.py` (rasters, per-hex facts), `../src/build.py 300 240` (map), `../src/base.py`, `../src/hexgeo.py` (copied from the kit pipeline), `../src/tiles.py` (tile download).

Credit line (also in the map file as `credit`): Japan: original map for this game. Coast: Natural Earth. Cities: GeoNames (CC BY 4.0). Rivers, ferries: © OpenStreetMap contributors (ODbL). River lengths: Wikidata. Heights: Mapzen terrain tiles (ETOPO1, SRTM, GMTED2010).

## Area and why
Kyushu, Shikoku, Honshu and south-west Hokkaido up to Sapporo on one board, with the south-east corner of Korea (Busan) as `abroad`. A long mountainous spine, cities on the coastal plains, and three straits: the kind of island-and-ferry board the official Scotland, Northern Italy and Africa sheets are. Northern and eastern Hokkaido do not fit and are a special run off the edge.

## Frame and scale
- 46 x 52 hexes, **28 km from hex centre to hex centre** (rows 24.2 km apart; one hex = 679 km²). Azimuthal equidistant projection about 37.0N 136.0E on a sphere, then shifted by (-49, +45) km to centre the land.
- **The frame is turned 9 degrees**: board-up points 9° west of true north, so north leans slightly to the right on the board. A scan of turns -13°..-4° showed -9° is where Ibusuki-Otaru (height) and Busan-Miyako (width) both fit 46x52 with a margin of at least one hex at 28 km; with no turn the arc needs 30 km hexes or more and fewer land hexes. Labels read normally; nothing is mirrored.
- The arc fills only the diagonal, so 73% of the board is sea (official maps: at most 44%). Japan cannot be made squarer at one scale; the empty Sea of Japan is where a printed sheet would put its title and tables.

## Sources
| Data | Source | Licence / attribution |
|---|---|---|
| Coast, islands, lakes, country outline | Natural Earth 1:10m land, minor_islands, lakes, admin_0_countries (kit copy in geo/dl) | Public domain. "Made with Natural Earth." |
| Cities and ports (position, population) | GeoNames cities5000 (kit copy) | CC BY 4.0, © GeoNames |
| Heights | Mapzen/Tilezen Terrarium terrain tiles, zoom 7, 81 tiles (dl/tiles) | Open; attribution: Mapzen terrain tiles; ETOPO1 (NOAA), SRTM and GMTED2010 (USGS) |
| River lengths, which rivers | Wikidata query: rivers in Japan with length >= 100 km (dl/wd_rivers.json) | CC0 |
| River courses, ferry routes | OpenStreetMap via Overpass, 2026-12-23 (dl/osm_rivers.json: waterway relations by Wikidata ID; dl/osm_ferry.json: route=ferry, tags and bounding boxes) | ODbL, © OpenStreetMap contributors |

## Rules and thresholds
- **Land**: a hex is land when at least **one third** of it is land (lakes count as water) and its largest land piece is Honshu, Hokkaido, Kyushu, Shikoku, Sado or the Asian mainland. One third instead of one half fattens the thin islands (464 home hexes at 28 km with one half, 502 with one third) the way hand-drawn sheets do; the cost is that Tokyo Bay, Ise Bay and Osaka Bay close up. Each island is rasterised from its own polygon, so islands stay apart even at the 600 m Kanmon strait.
- **Small islands** (Awaji, Tsushima, Oki, Goto, Amakusa, Tanegashima, Yakushima ...) are sea: they would be pockets nobody can reach. Sado, the largest (855 km²), is kept and has a ferry.
- **Abroad**: every land hex whose largest piece is the mainland (Korea). No rivers are drawn there.
- **Hills**: mean land height of the hex >= **300 m** (zoom-7 tiles, about 1 km pixels). Then: a town or port hex is made plain (Morioka, Nagano, Kochi, Matsuyama, Tsuruga, Beppu); a hill hex with no hill neighbour is made plain (4 hexes); a town with fewer than two plain neighbours has its lowest hill neighbours made plain until it has two (Morioka 870; Morioka 778; Shizuoka 1733; Nagano 1365; Nagano 1456; Toyama 1408; Kanazawa 1407; Kochi 1899; Matsuyama 1806; Matsuyama 1897). Result 45% of home land, in one connected spine per island.
- **Rivers**: OSM course of every river whose OSM main-stream length is >= **240 km**, plus the longest river of each of the four islands, drawn 3 px wide into the water raster. A side between two land hexes is a river side when the main dry-land pieces of the two hexes are not joined inside them (kit rule; it also marks narrow bays such as Kagoshima Bay, Omura Bay and the Ariake Sea). Lone sides touching nothing are dropped. Rivers used: Ishikari River (251 km), Shinano River (365 km), Tone River (308 km), Yoshino River (208 km), Kitakami River (247 km), Teshio River (242 km), Sendai River (131 km) (Teshio lies off the board). With the 220 km cut (adds Abukuma, Mogami, Tenryu) the count was 134 sides = 26.7 per 100, above the official range, so 240 km was used.
- **Towns**: positions from GeoNames; the hex containing the point; if that hex is sea or belongs to another island, the nearest neighbouring hex of the town's own island (only Shimonoseki, which shares its real hex with Kitakyushu across the strait: error 0.63 hex). Which towns: my choice, as on an official sheet, from the population list: all cities over 1 million that get a hex of their own (Kawasaki and Saitama fall beside Tokyo and are left out as suburbs), then prefectural capitals and strait ports spread so every region has stations and the tens digit means a region.
- **Station numbers**: 36 over 33 towns; Tokyo 3, Osaka 2 (my choice; by city population alone Tokyo would take all three spare numbers). Tens digit: 1 Hokkaido and northern Tohoku, 2 southern Tohoku and Kanto, 3 Tokaido and the Sea of Japan side of Chubu, 4 Hokuriku and Kansai, 5 Chugoku and Shikoku, 6 the Kanmon strait and Kyushu.
- **Starts**: Tokyo, Osaka, Nagoya, Fukuoka, Sendai.

## Straits, ferries, and one thing that departs from the brief
The brief asked for islands joined only by sea. The current engine cannot play that: `mapProblems` (which the validator asserts) wants every town on one land mass, and a ferry owner cannot build on from the far port, so Kyushu, Shikoku and Hokkaido could never be built. So in `japan-map.json` **each strait has exactly one buildable crossing, placed where the real railway crosses, costed as a river side**, and every other pair of touching hexes of different islands is in `blocked`:

- Kanmon Tunnel (1942): side between hexes 37,6 and 38,6.
- Seto-Ohashi Bridge (1988): side between hexes 37,16 and 38,16.
- Seikan Tunnel (1988): side between hexes 9,39 and 10,40.
- Blocked sides (5): 37,15|38,16, 37,16|38,17, 37,17|38,17, 38,12|39,12, 38,13|39,12.
- Kanmon and Seto adjacency come straight from the land rule. **The Seikan link needed one hand decision**: hex 10,40 (Cape Tappi, where the tunnel dives; 16% land) is kept as land although it is under one third, otherwise a full sea hex separates Honshu and Hokkaido.
- `japan-ferries-only-map.json` is the same board with those three sides blocked too: the brief as written. It passes the validator, but in play it needs a rule "the ferry owner may build on from the far port" (as the official Washington sheet has); without it the building phase runs to the 90-round cap.

Ferries (path = shortest chain of sea hexes, breadth first; no route is "drawn"):

| Ferry | Hexes | Support |
|---|---|---|
| Aomori–Hakodate (Seikan) | 5 | OSM: Seikan Ferry, Tsugaru Kaikyo Ferry; the JNR Seikan train ferry until 1988 |
| Shimonoseki–Moji (Kanmon) | 2 | OSM way 225454937 (Kanmon boat); JNR Kanmon ferry until 1964. Runs beside the tunnel side between the same two hexes |
| Uno–Takamatsu (Uko) | 2 | Not in the OSM extract (service ended 2019); JNR Uko train ferry until 1988, from my own knowledge. Uno (GeoNames Tamano) falls in the Okayama hex, so the ferry leaves from Okayama |
| Hiroshima–Matsuyama | 4 | OSM: Hiroshima-Kure-Matsuyama ferry and jet (two ways); stands for the JNR Nihori ferry |
| Wakayama–Tokushima | 4 | OSM: Nankai Ferry relation 17812376 |
| Yawatahama–Beppu | 4 | OSM relation 6161511 |
| Niigata–Ryotsu (Sado) | 3 | OSM way 38620645 (Sado Kisen) |
| Shimonoseki–Busan (Kampu) | 9 | OSM way 345221843 (Kampu Ferry) |
| Fukuoka–Busan | 9 | OSM ways 345221851/6 (Camellia Line) |

## Special runs (two in every seven, die 1-6)

- 1: Korea: ferry to Busan — hexes 31,1
- 2: China: boat from Nagasaki or Moji — hexes 42,2, 38,6
- 3: Russia: boat from Tsuruga or Niigata — hexes 34,24, 25,34
- 4: Northern Hokkaido: edge to Asahikawa or Kushiro — hexes 0,45, 3,45
- 5: Okinawa: boat from Kagoshima or Osaka — hexes 48,3, 37,21
- 6: Pacific liner: Yokohama or Kobe — hexes 36,35, 37,20

Korea is on the board, so run 1 ends at Busan itself, by ferry, like "Europe: ferry to Algeciras or Naples" on the Africa sheet. Runs 2, 3, 5 and 6 are "reach the port" runs in the manner of South Sweden's Germany run; the overseas lines behind them (Nagasaki-Shanghai, Moji-Dalian, Tsuruga-Vladivostok, Kagoshima-Naha, Yokohama and Kobe liners) are from historical knowledge, with OSM showing today's Kagoshima-Naha and Kobe/Osaka-Shanghai routes. Run 4 ends on the home edge hex nearest to the projected position of Asahikawa or Kushiro (both off the board).

## Places
| Place | Nos | GeoNames ID | Lat | Lon | Population | Hex row,col | Error (hexes) |
|---|---|---|---|---|---|---|---|
| Sapporo | 11 | geonames:2128295 | 43.0667 | 141.3500 | 1973832 | 2,44 | 0.34 |
| Hakodate | 12 | geonames:2130188 | 41.7758 | 140.7367 | 275730 | 8,41 | 0.41 |
| Aomori | 13 | geonames:2130658 | 40.8167 | 140.7333 | 298394 | 12,41 | 0.2 |
| Akita | 14 | geonames:2113126 | 39.7167 | 140.1167 | 307672 | 17,38 | 0.15 |
| Morioka | 15 | geonames:2111834 | 39.7000 | 141.1500 | 290700 | 17,41 | 0.5 |
| Sendai | 16 | geonames:2111149 | 38.2667 | 140.8667 | 1096704 | 24,40 | 0.34 |
| Fukushima | 21 | geonames:2112923 | 37.7500 | 140.4667 | 294237 | 26,39 | 0.17 |
| Utsunomiya | 22 | geonames:1849053 | 36.5667 | 139.8833 | 518757 | 31,36 | 0.23 |
| Takasaki | 23 | geonames:1851002 | 36.3333 | 139.0167 | 372973 | 32,34 | 0.36 |
| Tokyo | 24 25 26 | geonames:1850147 | 35.6895 | 139.6917 | 9733276 | 35,35 | 0.16 |
| Yokohama | 31 | geonames:1848354 | 35.4333 | 139.6500 | 3777491 | 36,35 | 0.36 |
| Shizuoka | 32 | geonames:1851717 | 34.9833 | 138.3833 | 693389 | 38,31 | 0.2 |
| Nagoya | 33 | geonames:1856057 | 35.1815 | 136.9064 | 2332176 | 36,26 | 0.29 |
| Niigata | 34 | geonames:1855431 | 37.9226 | 139.0412 | 797591 | 25,34 | 0.24 |
| Nagano | 35 | geonames:1856215 | 36.6500 | 138.1833 | 372760 | 30,31 | 0.19 |
| Toyama | 36 | geonames:1849876 | 36.7000 | 137.2167 | 415844 | 29,28 | 0.49 |
| Kanazawa | 41 | geonames:1860243 | 36.6000 | 136.6167 | 466029 | 30,26 | 0.46 |
| Kyoto | 42 | geonames:1857910 | 35.0211 | 135.7538 | 1463723 | 36,22 | 0.5 |
| Osaka | 43 44 | geonames:1853909 | 34.6938 | 135.5011 | 2753862 | 37,21 | 0.44 |
| Kobe | 45 | geonames:1859171 | 34.6913 | 135.1830 | 1525152 | 37,20 | 0.28 |
| Wakayama | 46 | geonames:1926004 | 34.2333 | 135.1667 | 356729 | 39,20 | 0.53 |
| Okayama | 51 | geonames:1854383 | 34.6500 | 133.9333 | 724691 | 37,16 | 0.29 |
| Matsue | 52 | geonames:1857550 | 35.4833 | 133.0500 | 203616 | 32,14 | 0.33 |
| Hiroshima | 53 | geonames:1862415 | 34.4000 | 132.4500 | 1200754 | 37,11 | 0.2 |
| Takamatsu | 54 | geonames:1851100 | 34.3333 | 134.0500 | 418994 | 38,17 | 0.5 |
| Kochi | 55 | geonames:1859146 | 33.5500 | 133.5333 | 332059 | 41,14 | 0.39 |
| Matsuyama | 56 | geonames:1926099 | 33.8392 | 132.7657 | 511192 | 40,12 | 0.4 |
| Shimonoseki | 61 | geonames:1852225 | 33.9555 | 130.9371 | 265684 | 37,6 | 0.63 |
| Kitakyushu | 62 | geonames:1859307 | 33.8518 | 130.8503 | 940978 | 38,6 | 0.16 |
| Fukuoka | 63 | geonames:1863967 | 33.6000 | 130.4167 | 1612392 | 39,4 | 0.31 |
| Nagasaki | 64 | geonames:1856177 | 32.7500 | 129.8833 | 409118 | 42,2 | 0.28 |
| Kumamoto | 65 | geonames:1858421 | 32.8059 | 130.6918 | 738907 | 43,4 | 0.35 |
| Kagoshima | 66 | geonames:1860827 | 31.5667 | 130.5500 | 595049 | 48,3 | 0.05 |
| Busan | port | geonames:1838524 | 35.1017 | 129.0300 | 3285147 | 31,1 | 0.41 |
| Tsuruga | port | geonames:1849592 | 35.6530 | 136.0633 | 68482 | 34,24 | 0.46 |
| Tokushima | port | geonames:1850158 | 34.0667 | 134.5667 | 267345 | 40,18 | 0.22 |
| Yawatahama | port | geonames:7303003 | 33.4574 | 132.4328 | 31987 | 41,10 | 0.16 |
| Beppu | port | geonames:1864750 | 33.2794 | 131.4975 | 122643 | 41,7 | 0.1 |
| Ryotsu | port | geonames:1853371 | 38.0782 | 138.4394 | 16359 | 24,33 | 0.36 |
| to Asahikawa | port | geonames:2130629 | 43.7706 | 142.3649 | 333530 | 0,45 | 1.97 |
| to Kushiro | port | geonames:2129376 | 42.9750 | 144.3747 | 167875 | 3,45 | 6.94 |

The two "to ..." entries are edge hexes, so their error is the distance to a city that is off the board. Names are GeoNames English names with macrons dropped (Kochi, Ryotsu).

## Stats against the official range
| Measure | Japan | Official maps |
|---|---|---|
| Size | 46x52 | 25-46 x 26-52 |
| Home land hexes | 502 | 480-1300 |
| Sea % / abroad % | 73 / 6 | 2-44 / 0-29 |
| Hill % of home | 45 | 20-46 (one map 48) |
| Lone hills % | 0 | 0-22 |
| River sides per 100 home hexes | 19.7 | 6-26 |
| Towns / stations | 33 / 36 (Tokyo 3, Osaka 2) | 28-35 towns, 36 numbers |
| Home hexes per town | 15 | 15-39 |
| Nearest town | min 1.0 med 2.6 max 6.0 | median 2.0-3.6 |
| Towns on hill | 0 | 0 |
| Coast towns % | 64 | 0-65 |
| Starts / ports / ferries / specials | 5 / 8 / 9 / 6 | 2-10 / 0-27 / 0-10 / 6 |

Validator: `OK Japan 46x52 33 towns 36 stations 99 river sides .320 M332 ~1740 | laurin: 27 building rounds, 21 races, coins 68/137/208, 1621 ms | schmidt: 33 building rounds, 21 races, coins 97/282/176, 1344 ms`

## Uncertain or open to objection
- 73% sea, far outside the official range; inherent in a diagonal arc at one scale.
- Fixed links instead of ferries only (see Straits). The Kanmon ferry duplicates the tunnel side.
- Home land is at the low end (502) and depends on the one-third land rule; bays are closed by it.
- Town choice and the Tokyo 3 / Osaka 2 split are judgement, not a formula. Kobe-Osaka-Kyoto and Tokyo-Yokohama are adjacent hexes (minimum spacing 1.0, as on some official maps). The Pacific side of Tohoku, the San'in coast and eastern Kyushu have no stations.
- Zoom-7 heights are coarse; mean height marks high basins (Nagano, Kofu, Matsumoto) as hill, so the real valley railways through the Alps are not shown as passes, except where the two-plain-neighbours rule opened them.
- Wikidata river lengths had errors (Arie, Miyako); OSM lengths decide. By OSM the longest Kyushu river is the Sendai (131 km) not the Chikugo (128 km); by Wikidata it is the reverse.
- The Uno-Takamatsu ferry and the overseas lines behind the special runs rest on historical knowledge, not on a downloaded source.

# Nordic Countries

Designed for this game from real geographical data: Denmark, Norway and Sweden up to Trondheim and Sundsvall, and southern Finland. Accepted by three independent reviews (numbers, geography, play) after three revisions. One deliberate exception to official practice: Finland, with a start and seven station numbers, lies behind two ferries whose owner may build on from the far port; in bot games whoever enters Finland first usually buys both. A table that wants Finland open can agree on one Finland crossing per player. The geography review noted that Skåne has four hill hexes, (33,16), (34,17), (35,17) and (35,16), where the notes below say three.

A generated map (not an official Railway Rivals sheet). File: `nordic-map.json`, picture: `nordic.jpg`.

## Area and why

Denmark, Norway south of about 64°N, Sweden south of about 64°N and southern Finland on one board, with the north German and
Polish coast, the Baltic states and the Russian border east of Kotka as `abroad`. The board runs from Bergen/Stavanger in
the west to the Finnish–Russian border in the east, and from Lübeck–Rostock in the south to Trondheim–Östersund–Vaasa in the north.

What it offers that the official maps do not: four countries joined mainly by water. Sweden and Norway are one land body, cut by
the Scandinavian mountains; Denmark hangs on through the straits (river sides) and four ferries; Finland can only be reached by
sea. The official South Sweden sheet covers a third of this area at a larger scale.

The frame is as tight as the special runs and ferry ports allow: the east edge keeps the Russian border hexes and Tallinn,
the south edge keeps Rostock, Sassnitz and the Holstein coast. The map carries `"ferryBuildOn": true` (the official Washington
and Dampfross 2 rule), so a ferry's owner builds on from its far port; that is how Finland is opened to every player.

## Scale and frame

- Azimuthal equidistant projection about 58.85°N 16.3°E; pointy-top hexes, 30 km between centres in a row; 45 × 44 hexes.
- A point belongs to the hex whose centre is nearest. Rasters are 28 pixels per hex (about 1.07 km per pixel).

## Data sources

| Source | Used for | Licence | Attribution |
|---|---|---|---|
| Natural Earth 1:10m (land, minor islands, lakes, lakes_europe, rivers_lake_centerlines, rivers_europe, admin_0_countries), copy already in `geo/dl` | coast, lakes, rivers, borders | public domain | "Made with Natural Earth" (optional) |
| GeoNames `cities500.zip`, downloaded 2026-12-23 from download.geonames.org | towns, ports, populations | CC BY 4.0 | GeoNames, geonames.org |
| Terrain Tiles (Tilezen/Mapzen, Terrarium PNG, zoom 7), about 90 tiles | elevation | open, per-source attribution | Mapzen terrain tiles; EU-DEM (Copernicus), ETOPO1 (NOAA), GMTED2010 and SRTM (USGS) |

Credit line for the game: `Map data: Natural Earth (public domain); GeoNames (CC BY 4.0); Mapzen terrain tiles (EU-DEM/Copernicus, ETOPO1, GMTED2010/SRTM).`

OpenStreetMap was not used: two Overpass queries for ferry routes were answered "server at capacity", so the ferries were not
checked against OSM (see "Uncertain").

## Rules and thresholds (all in `src/build.py`, `CFG`)

- `land_share` = 0.5
- `home_share` = 0.5
- `hill_floor` = 620
- `mtn_relief` = 300
- `low_band` = 100
- `low_share` = 0.1
- `valley_river` = 900
- `valley_px` = 14
- `tpi_m` = 18
- `roll_relief` = 50
- `lake_erode` = 3
- `fjords_north` = 60.8
- `north_lat` = 60.5
- `town_plain_pop` = 15000
- `river_km` = 380
- `stub` = 2
- `river_rank` = 5
- `strait_share` = 0.15
- `strait_body` = 3
- `lake_km2` = 1000
- `lone` = True
- `size_spacing` = 1.3
- `cover_spacing` = 2.7
- `abroad_spacing` = 0.8
- `two_numbers_pop` = 600000

Terrain
- Sea `~`: less than `land_share` of the hex is land (Natural Earth land minus lakes).
- Abroad: less than `home_share` of the hex's land lies in Denmark, Sweden, Norway, Finland or Åland.
- Hills `M` (revision 3; three figures per hex from the elevation tiles: floor = the 5th percentile of land elevation, relief =
  90th minus 10th percentile, low = share of the hex's land within `low_band` metres above the floor):
  - any hex whose floor is at least `hill_floor` metres is hill (a pass or plateau);
  - mountain country (relief at least `mtn_relief`): hill when less than `low_share` of the land is valley floor, unless a
    mapped river of any rank runs through the hex for at least `valley_px` pixels with a median bed under `valley_river` metres;
  - rolling country (relief under `mtn_relief`): hill when the hex's median height stands at least `tpi_m` metres above the
    median of the land hexes within two steps and its own relief is at least `roll_relief`.
  - rolling country only: a hill hex that holds a place of at least `town_plain_pop` people is plain, since junction towns
    stand in the gaps between the ranges (revision 4; place, hex): [('Borås', 1186), ('Kurikka', 257), ('Eslöv', 1546), ('Nässjö', 1189), ('Falköping', 1097)].
  - A lone hill hex is dropped. A town hex is plain (made plain: []). A town keeps two plain neighbours: where it had
    fewer, its lowest hill neighbours were made plain (town, hex): [('Jönköping', 1142), ('Borås', 1140)].
- Strait hexes: a sea hex with at least `strait_share` land that touches two separate bodies of home land, each of at least
  `strait_body` hexes, is a candidate to become land. The rule found these (hex, land share, body sizes): [(1585, 0.23, [44, 607]), (1631, 0.17, [44, 607])].
  Hand choice: only the hex under the midpoint of the Great Belt fixed link (Nyborg–Korsør, GeoNames 2616015 and 2618361),
  the one real railway link, was made land: [(1631, 0.17, [44, 607])]. Its water shows as river sides.

Rivers
- River sides lie between two neighbouring land hexes whose main dry parts are not joined by dry land inside the two hexes. Water
  for this test is sea, lakes of at least `lake_km2` km² shrunk by `lake_erode` pixels from every shore (so narrow arms do not
  count), and rivers drawn 3 pixels wide: those of Natural Earth scalerank up to `river_rank`, and named rivers with at least
  `river_km` km mapped on the board (Kymijoki, Vuoksi, Vorma/Glomma, Klarälven, Dalälven, Indalsälven, Ljusnan).
  Hand choice: "Arbogaan" is left out; its mapped line is a lake centreline looping through Hjälmaren and Mälaren.
- A lone side touching neither another river side nor a sea hex is dropped (1). A chain of at most `stub` sides is dropped
  unless one of its sides parts two different bodies of land (21 sides dropped). Sides wholly abroad are not kept.
- `blocked` (25 sides): a river side made by the sea alone, between two mostly Norwegian hexes, north of `fjords_north`°N
  (Sognefjord, Storfjord, the Nordmøre fjords, Trondheimsfjord) cannot be built across. Hand choice: Hardangerfjord and
  Boknafjord are left as ordinary river sides (see Revision 3, point 2).

Towns
- Candidates: GeoNames populated places (class P, not PPLX) in DK, SE, NO, FI, AX, not on the outermost ring of hexes.
  Hand choice: Ålesund, Molde and Kristiansund are left out because they have never had a railway.
- Six regions of six station numbers each; the tens digit is the region:
  1 Denmark; 2 Norway south of 60.5°N; 3 Sweden south of 58.9°N; 4 Sweden 58.9–60.5°N; 5 the North (Norway and Sweden from
  `north_lat` = 60.5°N, Finland from 63°N); 6 Finland south of 63°N.
- Cities of at least `two_numbers_pop` people hold two numbers (Stockholm, København, Oslo, Helsinki, Göteborg): 31 towns,
  36 numbers.
- In each region: all towns but two are taken largest first, at least `size_spacing` hexes from any chosen town of the same
  country (`abroad_spacing` from one of another country, which lets Malmö stand beside København); then the largest town at
  least `cover_spacing` hexes from every chosen town; then the largest town whose hex touches no sea or lake hex and that is
  `size_spacing` from every chosen town (an inland town).
- A town whose hex is sea or foreign moves to the nearest neighbouring home land hex.
- Numbers run along a short route through the region's towns from its west end.
- Names are GeoNames names, with København, Göteborg and Aarhus in place of Copenhagen, Gothenburg and Århus. Finnish towns
  carry their Finnish names.
- Starts: the four capitals.

## Towns

| Nos | Town | GeoNames name | Source ID | Lat | Lon | Population | Hex (row,col) | Error (hexes) | Picked by | Region |
|---|---|---|---|---|---|---|---|---|---|---|
| 11 | Aalborg | Aalborg | geonames:2624886 | 57.0480 | 9.9187 | 142937 | 1314 (29,9) | 0.44 | coverage | 1 |
| 12 | Aarhus | Århus | geonames:2624652 | 56.1567 | 10.2108 | 285273 | 1450 (32,10) | 0.45 | size | 1 |
| 13 | Kolding | Kolding | geonames:2618528 | 55.4904 | 9.4722 | 61638 | 1582 (35,7) | 0.43 | coverage | 1 |
| 14 | Odense | Odense | geonames:2615876 | 55.3959 | 10.3883 | 180863 | 1630 (36,10) | 0.35 | size | 1 |
| 15,16 | København | Copenhagen | geonames:2618425 | 55.6759 | 12.5655 | 1153615 | 1544 (34,14) | 0.85 (moved off a sea/foreign hex) | size | 1 |
| 21 | Bergen | Bergen | geonames:3161732 | 60.3930 | 5.3242 | 294029 | 587 (13,2) | 0.26 | size | 2 |
| 22 | Stavanger | Stavanger | geonames:3137115 | 58.9701 | 5.7333 | 151669 | 857 (19,2) | 0.38 | size | 2 |
| 23 | Kristiansand | Kristiansand | geonames:3149318 | 58.1467 | 7.9956 | 117237 | 1041 (23,6) | 0.55 | coverage | 2 |
| 24 | Skien | Skien | geonames:3139075 | 59.2096 | 9.6090 | 50595 | 864 (19,9) | 0.21 | coverage | 2 |
| 25,26 | Oslo | Oslo | geonames:3143244 | 59.9127 | 10.7461 | 1082575 | 732 (16,12) | 0.4 | size | 2 |
| 31 | Malmö | Malmö | geonames:2692969 | 55.6059 | 13.0007 | 362133 | 1590 (35,15) | 0.23 | size | 3 |
| 32,33 | Göteborg | Gothenburg | geonames:2711537 | 57.7072 | 11.9668 | 608462 | 1184 (26,14) | 0.33 | size | 3 |
| 34 | Borås | Borås | geonames:2720501 | 57.7210 | 12.9401 | 71700 | 1186 (26,16) | 0.42 | coverage | 3 |
| 35 | Jönköping | Jönköping | geonames:2702979 | 57.7814 | 14.1562 | 112766 | 1188 (26,18) | 0.01 | coverage | 3 |
| 36 | Linköping | Linköping | geonames:2694762 | 58.4109 | 15.6216 | 166673 | 1055 (23,20) | 0.54 | size | 3 |
| 41 | Karlstad | Karlstad | geonames:2701680 | 59.3793 | 13.5036 | 61492 | 871 (19,16) | 0.48 | coverage | 4 |
| 42 | Örebro | Örebro | geonames:2686657 | 59.2741 | 15.2066 | 155989 | 920 (20,20) | 0.34 | size | 4 |
| 43 | Borlänge | Borlänge | geonames:2720383 | 60.4858 | 15.4371 | 41955 | 695 (15,20) | 0.48 | coverage | 4 |
| 44 | Uppsala | Uppsala | geonames:2666199 | 59.8588 | 17.6389 | 177074 | 789 (17,24) | 0.28 | size | 4 |
| 45,46 | Stockholm | Stockholm | geonames:2673730 | 59.3294 | 18.0687 | 1515017 | 880 (19,25) | 0.36 | size | 4 |
| 51 | Hamar | Hamar | geonames:3154084 | 60.7945 | 11.0680 | 29479 | 597 (13,12) | 0.37 | coverage | 5 |
| 52 | Trondheim | Trondheim | geonames:3133880 | 63.4305 | 10.3951 | 216518 | 102 (2,12) | 0.7 (moved off a sea/foreign hex) | size | 5 |
| 53 | Östersund | Östersund | geonames:2685750 | 63.1792 | 14.6357 | 49806 | 154 (3,19) | 0.07 | coverage | 5 |
| 54 | Sundsvall | Sundsvall | geonames:2670781 | 62.3913 | 17.3063 | 57606 | 294 (6,24) | 0.29 | size | 5 |
| 55 | Gävle | Gävle | geonames:2712414 | 60.6745 | 17.1417 | 74884 | 654 (14,24) | 0.35 | size | 5 |
| 56 | Vaasa | Vaasa | geonames:632978 | 63.0960 | 21.6158 | 69819 | 166 (3,31) | 0.34 | size | 5 |
| 61 | Turku | Turku | geonames:633679 | 60.4515 | 22.2687 | 206655 | 663 (14,33) | 0.16 | size | 6 |
| 62,63 | Helsinki | Helsinki | geonames:658225 | 60.1695 | 24.9354 | 658864 | 668 (14,38) | 0.59 (moved off a sea/foreign hex) | size | 6 |
| 64 | Lahti | Lahti | geonames:649360 | 60.9827 | 25.6615 | 121622 | 534 (11,39) | 0.47 | coverage | 6 |
| 65 | Tampere | Tampere | geonames:634963 | 61.4991 | 23.7871 | 260646 | 440 (9,35) | 0.26 | size | 6 |
| 66 | Jyväskylä | Jyväskylä | geonames:655194 | 62.2415 | 25.7209 | 148744 | 308 (6,38) | 0.56 | coverage | 6 |

Population is the GeoNames figure; it mixes municipal and urban counts and is used only for ranking.

## Ports and junctions (no station number)

| Port | GeoNames name | Source ID | Lat | Lon | Hex | Error (hexes) | On the map |
|---|---|---|---|---|---|---|---|
| Kouvola | Kouvola | geonames:650859 | 60.8667 | 26.7000 | 535 | 0.47 | yes |
| Frederikshavn | Frederikshavn | geonames:2621927 | 57.4407 | 10.5366 | 1225 | 0.27 | yes |
| Hirtshals | Hirtshals | geonames:2620279 | 57.5881 | 9.9592 | 1224 | 0.7 | yes |
| Strömstad | Strömstad | geonames:2671224 | 58.9395 | 11.1712 | 957 | 0.28 | yes |
| Kapellskär | Norrtälje | geonames:2688250 | 59.7580 | 18.7050 | 791 | 0.51 | yes |
| Nyborg | Nyborg | geonames:2616015 | 55.3127 | 10.7896 | 1631 | 0.38 | no (unused) |
| Korsør | Korsør | geonames:2618361 | 55.3299 | 11.1386 | 1631 | 0.38 | no (unused) |
| Kalundborg | Kalundborg | geonames:2619154 | 55.6795 | 11.0886 | 1586 | 0.38 | yes |
| Rødby | Rødby | geonames:2614626 | 54.6949 | 11.3888 | 1767 | 0.78 | yes |
| Esbjerg | Esbjerg | geonames:2622447 | 55.4703 | 8.4519 | 1581 | 0.72 | yes |
| Sandefjord | Sandefjord | geonames:3140390 | 59.1312 | 10.2166 | 865 | 0.63 | yes |
| Trelleborg | Trelleborg | geonames:2667402 | 55.3751 | 13.1569 | 1636 | 0.41 | yes |
| Ystad | Ystad | geonames:2662149 | 55.4297 | 13.8204 | 1637 | 0.04 | yes |
| Karlskrona | Karlskrona | geonames:2701713 | 56.1616 | 15.5866 | 1505 | 0.28 | yes |
| Nynäshamn | Nynäshamn | geonames:2687636 | 58.9034 | 17.9479 | 970 | 0.22 | yes |
| Puttgarden | Burg auf Fehmarn | geonames:2941496 | 54.4333 | 11.2000 | 1855 | 1.2 | yes |
| Sassnitz | Sassnitz | geonames:2841333 | 54.5157 | 13.6445 | 1816 | 0.54 | yes |
| Tallinn | Tallinn | geonames:588409 | 59.4370 | 24.7535 | 848 | 0.21 | yes |

Puttgarden is placed from "Burg auf Fehmarn"; Fehmarn is a sea hex at this scale, so the port stands on the nearest German
coast hex, 1.2 hexes off. Kapellskär is placed from Norrtälje, its municipality seat. Kouvola is not a port but the junction where the St Petersburg line leaves the Finnish main line; it is a finish of
the Russia special. Nyborg and Korsør are listed only as the two ends of the Great Belt link.

## Ferries

The routes are my choice of real services and come from my own knowledge, not from downloaded data: the Overpass API (OpenStreetMap)
refused both queries. Only the port positions are data (GeoNames). Paths are shortest chains of sea hexes, ties broken towards the
straight line. `ferryBuildOn` is true: a ferry's owner builds on from its far port.

- Göteborg–Frederikshavn: 4 steps, path [1184, 1183, 1182, 1226, 1225]
- Kristiansand–Hirtshals: 5 steps, path [1041, 1087, 1132, 1133, 1179, 1224]
- Sandefjord–Strömstad: 3 steps, path [865, 911, 912, 957]
- Aarhus–Kalundborg: 3 steps, path [1450, 1495, 1541, 1586]
- Rødby–Puttgarden: 3 steps, path [1767, 1812, 1811, 1855]
- Trelleborg–Sassnitz: 4 steps, path [1636, 1680, 1726, 1770, 1816]
- Kapellskär–Turku: 8 steps, path [791, 792, 748, 749, 704, 705, 706, 707, 663]
- Sundsvall–Vaasa: 9 steps, path [294, 295, 250, 251, 252, 208, 209, 210, 165, 166]
- Helsinki–Tallinn: 4 steps, path [668, 713, 758, 802, 848]

- Current services: Göteborg–Frederikshavn, Kristiansand–Hirtshals, Sandefjord–Strömstad, Rødby–Puttgarden, Kapellskär–Turku
  (the real ship lands at Naantali, in Turku's hex), Helsinki–Tallinn.
- Historic services: Aarhus–Kalundborg (ended about 2011–2013), Trelleborg–Sassnitz (train ferry, until 2020), Sundsvall–Vaasa
  (ended in the 1990s, from memory; date not verified).
- The Stockholm hex touches only Mälaren hexes, not the Baltic, so the Finland ferry leaves from Kapellskär.
- Not ferries on this board: Helsingborg–Helsingør and København–Malmö (the Øresund is river sides at this scale), Nyborg–Korsør
  (the Great Belt strait hex), Gedser–Rostock (dropped in revision 3: Gedser falls in Rødby's hex). Oslo has no ferry because
  its hex does not touch a sea hex. No route via Åland: Åland is a sea hex at this scale (48% land). Umeå–Vaasa and
  Kapellskär–Paldiski (both real, current) were on the board in revision 3 and are dropped in revision 4.

### Finland: a deliberate exception to official practice

No official sheet puts numbered towns behind ferries. Here Finland (6 towns, 7 numbers, one start) is joined to the rest only
by two ferries: Kapellskär–Turku and Sundsvall–Vaasa. This is the owner's decision. It works through `ferryBuildOn`: each ferry
has one owner, who alone builds on from its far port. A ferry can be bought from either end, so a player already in Finland can
buy the other door from the Finnish side; see Revision 4, point 2, for what that does in bot games.

## Special runs (2 in every 7)

- 1: Germany: by train ferry to Puttgarden or Sassnitz (2 finishing hexes)
- 2: Russia: Kouvola junction, or any hex on the Russian border (3 finishing hexes)
- 3: Baltic states: by ferry to Tallinn (1 finishing hexes)
- 4: Poland: the ferry ports Ystad, Karlskrona or Nynäshamn (3 finishing hexes)
- 5: The North: any hex on the north edge of the map (30 finishing hexes)
- 6: Britain and overseas: Bergen, Stavanger, Göteborg or Esbjerg (4 finishing hexes)

Germany and the Baltic states (Tallinn, from Helsinki) follow the official France sheet (a foreign port reached by ferry only). Poland follows the
official South Sweden sheet (reach the home port, no ferry to buy). Russia finishes at Kouvola junction or on the border.

## What was simplified

- Hills are drawn by valley floor and relief, not by height alone (rules above). The plain chains through the mountains are
  Gudbrandsdalen–Dovre, Østerdalen–Røros, Hallingdal, the Åre valley and the Dalälven valleys; the pass hexes are hill.
- Finnish lakes: only lakes of at least 1000 km², shrunk by 3 pixels, and the two long rivers make river sides.
- The Göta älv and other rivers of scalerank 6 and above that are shorter than 380 km are not drawn (river budget).
- Gotland, Öland, Bornholm and Åland are scenery (Öland, Bornholm and Åland are sea hexes); they have no towns or ferries.
- The Great Belt is a land hex with river sides (see above).
- Bergen is not behind mountains only: the coast to Stavanger is plain hexes with three fjord river sides (see Revision 3).

## Stats against the official maps

| Measure | This map | Official range |
|---|---|---|
| name | The Nordic Countries |  |
| size | 45x44 | 25-46 wide, 26-52 high |
| homeHexes | 841 | 480-1300 |
| sea% | 38 | 2-44 |
| abroad% | 19 | 0-29 |
| hill% of home | 21 | 20-46 (Poland 5) |
| lone hills% | 1 | 0-22 |
| riverSidesPer100 | 24.9 | 6-26 (extremes 0-26.1) |
| towns | 31 | 28-35 with 36 numbers |
| homeHexPerTown | 27 | 15-39 |
| stations | 36 | 36 |
| multiNoTowns | København 2, Oslo 2, Göteborg 2, Stockholm 2, Helsinki 2 |  |
| pairs | False |  |
| nearestTown | min 1.7 med 2.6 max 7.5 | median 2.0-3.6 (official 2.0-4.0), max 3.6-8.2 |
| townsOnHill | 0 | 0 |
| coastTowns% | 58 | 0-65 |
| starts | 4 | 2-10 |
| ports | 16 | 0-27 |
| ferries | 9 | 0-10 |
| specials | 6 | 6 |

## Measures the reviewers used (from `src/evalmap.py`; costs: plain 1, into or out of hills 3, hill to hill 5, river side +2)

```
hills 178 = 21% of 841 home; groups 23; largest 95 = 53%; surrounded 7%; mean hill neighbours 2.94; home hexes with no hill within 3: 16%
   Oslo-Trondheim 20 (14 hexes, 1 hill)
   Oslo-Bergen 24 (12 hexes, 3 hill)
   Trondheim-Östersund 10 (8 hexes, 0 hill)
   Kristiansand-Stavanger 7 (7 hexes, 0 hill)
   Bergen-Stavanger 10 (6 hexes, 0 hill)
   Oslo-Stockholm 21 (17 hexes, 0 hill)
   Stockholm-Göteborg 15 (15 hexes, 0 hill)
   Stockholm-Malmö 20 (20 hexes, 0 hill)
   København-Odense 7 (5 hexes, 0 hill)
  dearest cheapest links: [(10, 'Trondheim'), (10, 'Bergen'), (7, 'Vaasa'), (7, 'Stavanger'), (6, 'Östersund'), (6, 'Sundsvall')]
  hexes with 6 river sides: [] with 5: 0
  towns with under 2 free plain exits: {'Stavanger': 1, 'Karlstad': 1}
  Swedish box rows 13-37 cols 13-27: 22% hills of 234
  Finland (cols 30+): 20.0 river sides per 100 home hexes; whole map 24.9
```

Bot games (`src/play.js`, 6 seeds × 2 rulebooks × 3 and 4 players = 24 games):

```
laurin 3p rounds 14,15,17,13,14,15
laurin 4p rounds 10,10,12,9,8,12
schmidt 3p rounds 19,20,20,18,18,17
schmidt 4p rounds 16,16,14,15,16,16
unlinked at game end (count of games): {}
specials: {
  'Russia called': 24,
  'Baltic state called': 22,
  'Germany called': 22,
  'Britain and  called': 24,
  'Poland called': 23,
  'The North called': 22,
  'The North cancelled': 2,
  'Baltic state cancelled': 2
}
```

## Revision 3: answers to the three reviews

(Kept as the record of that round. Where Revision 4 below changes something, Revision 4 holds.)

Finland stays, with `ferryBuildOn`, by the owner's decision; see "Finland: a deliberate exception". Third crossing added:
Umeå–Vaasa (real, current). An Åland route is not possible: Åland is a sea hex.

1. Mountains. New hill rule (floor, valley-floor share, mapped rivers; relative height in rolling country). Largest hill group
   53% of hill hexes (was 93%), 23 groups (was 6), surrounded hexes 7% (was 45%), mean hill neighbours 2.93 (was 4.57).
   Oslo–Trondheim 20 with one pass hex (was 40); Oslo–Bergen over the mountains 24 with three hill hexes; Trondheim–Östersund 10
   with no hill hex (the Storlien pass floor is 322 m, under `hill_floor`); Kristiansand–Stavanger 7. Dearest cheapest link of
   any town: 10 (Trondheim, Malmö, Bergen). Ålesund is no longer a town (hand choice: no railway), so Dombås–Åndalsnes was not
   opened; Romsdalen is hill by the rule.
2. West coast. Fjords from the Sognefjord north are `blocked` (25 sides), so there is no coastal line north of Bergen. I
   did not block Hardangerfjord and Boknafjord: with them blocked Bergen's cheapest link was 27 and Bergen was never linked in
   16 of 16 bot games, which breaks the "no cheapest link above 11" target of point 1. They stay river sides: Bergen–Stavanger
   costs 10 over 6 plain hexes with three fjord sides. The cheapest Oslo–Bergen line now runs over the mountains (24, 12 hexes),
   level with the coast detour (24, 20 hexes). This is the one place where two review targets conflict; reviewer B's
   "Bergen–Stavanger not a flat walk" is not met. The DESIGN.md sentence about Bergen and Ålesund is corrected.
3. Southern Sweden. The rolling-country rule gives 22% hills in the box rows 13–37, cols 13–27 (was 3%): Småland highland,
   Bergslagen, Värmland, the Skåne ridges, in groups of 1–8 hexes. Stockholm–Göteborg stays hill-free (15); Stockholm–Malmö
   meets one hill hex (24).
4. Finnish lakes. No hex has six or five river sides; Kuopio has no river side; Finland has 20 river sides per 100 home hexes
   (was 38.9), in two long chains (the Päijänne–Kymijoki line and one west of Kuopio). No town has fewer than one free plain
   exit; Stavanger and Karlstad have one.
5. Towns. 33 towns (Göteborg and Helsinki now hold one number). Coast towns 58% (was 71%), nearest-town median 3.0 (was 3.6),
   four towns with a neighbour within 2 hexes (København, Malmö, Göteborg, Borås). New: Kolding, Skien, Borås, Kauhava, Lahti.
   Gone: Esbjerg and Sandefjord (now ports), Ålesund.
6. Specials and ferries. Russia finishes at Kouvola junction (2 hexes from Lahti) or on the border: called in 22 of 23 draws
   in 24 bot games. Germany finishes by ferry only (Puttgarden, Sassnitz); Gedser–Rostock is dropped. The Baltic special
   finishes at Tallinn or Paldiski only; Kapellskär–Paldiski (real, current) is the Swedish-side ferry.

Optional points: Indalsälven, Ljusnan and the Klarälven are now drawn (length rule); Ljungan is not (315 km, under 380). The
stubs B listed are gone (stub rule). Not done: a Limfjord side, Gotland with Visby (a ferry to a port without a number would be
decoration), three numbers for Stockholm or København, making the Stockholm hex coastal.

## Revision 4: answers to the second round

Figures are from the play reviewer's harness (`review-c/play.js`, summarised by `review-c/sum.js` and `src/fin.js`): 12 seeds ×
Laurin/Schmidt × 3 and 4 players with rotated starts (48 games, 42 per start), plus 12 three-player games with København, Oslo
and Stockholm only. Records are in `out/games4/`. "Before" is revision 3 from the reviewer's own records.

What changed in the map:
- The line between region 2 and the North in Norway is now 60.5°N, the same as in Sweden. The North's inland pick is then Hamar
  (29,479 people, 3 hexes north of Oslo on the Dovre and Røros lines) instead of Kauhava. Seinäjoki/Kauhava are no longer on the map.
- Cities of at least 600,000 hold two numbers again: Göteborg and Helsinki get their second number back; Växjö and Kuopio drop
  out (31 towns).
- Ferries: Umeå–Vaasa and Kapellskär–Paldiski are dropped; 9 ferries. The Baltic special finishes at Tallinn only.
- Rolling-country hill hexes holding a place of 15,000 people or more are plain: Eslöv (34,16), Nässjö, Falköping, Kurikka.
- The Göta älv was tried (6 river sides between Vänern and Göteborg, 25.6 per 100 home hexes) and left out again: with it
  Oslo won 3 of 42 rotated games, without it 5 (records in `out/games4-gota/`). River sides stay at 24.9 per 100.

1. Oslo.

   | | Before | Now | Target |
   |---|---|---|---|
   | Oslo wins in 42 rotated games | 0 | 5 | at least 4 |
   | Oslo coins against the table mean (rotated) | 0.74 | 0.84 | 0.80 or more |
   | Oslo last (rotated) | 69% | 57% | |
   | Oslo without Helsinki, 12 games: wins / coins | 0 / 0.78 | 0 / 0.81 | |

   Both targets are met in the rotated games, but narrowly: one extra river on the Oslo–Göteborg line took Oslo back to 3 wins,
   so the result is within the noise of 42 games. Oslo is still the weakest seat and wins none of the 12 games without Helsinki.
2. Finland.

   | | Before | Now | Target |
   |---|---|---|---|
   | Without Helsinki: games with two players' track in Finland | 0 of 12 | 6 of 12 | most games |
   | Without Helsinki: Stockholm wins | 12 of 12 | 6 of 12 | under about 60% |
   | Without Helsinki: Finnish races contested | 1% | 35% | 20% or more |
   | Rotated: Finnish races contested | 10% | 25% | 20% or more |
   | Rotated: one owner of all Finland crossings | 47 of 48 | 42 of 48 | |
   | Ferries | 11 | 9 | at most 10 |

   Met: Stockholm's share and the contested races. Not met: two players in Finland in "most" games (half of them), and with a
   Helsinki start the Helsinki player still ends with both crossings in 42 of 48 games, buying Kapellskär–Turku from the Turku
   end by round 3. Helsinki is now the strong seat (24 of 42 wins, 1.14; Stockholm 5, København 14, Oslo 5).
   What I tried and dropped, with the same 60 games each:
   - København–Helsinki as a third door (a historic passenger service, from memory; 38 sea hexes). København buys it in round 1
     and then Kapellskär–Turku from the Finnish side: København won 11 of 12 games without Helsinki and 21 of 42 rotated, at the
     normal price, and 12 of 12 at a price of 12. Dropped.
   - The two doors with Göteborg and Helsinki on one number each: Stockholm won 9 of 12 without Helsinki, Oslo 3 of 42.
   No real service on the board gives Oslo or København a door at about Stockholm's cost: Aarhus–Helsinki (freight, from memory)
   cannot be drawn because the Kattegat and the Baltic are not joined by sea hexes once the straits are river sides.
3. Skåne. Hex (34,16) is plain by the new town rule (Eslöv, 18,592 people). Stockholm–Malmö is 20 with no hill hex; Malmö's
   cheapest link is no longer among the dearest. The other three ridge hexes stay.

Small points: the Øresund note is corrected (one river side on the København hex). Kauhava is gone, so the Seinäjoki name does
not arise. The Jutland land border as a Germany finish was considered and left out: in round one all Germany races then ran
overland and both Germany ferries stood idle. The Esbjerg and Kolding labels still touch in the picture (adjacent hexes; the
renderer places labels). The Göta älv is not drawn (see above).

Measures reviewers A and B accepted, now: hills 21% of home, 23 groups, largest 53%, surrounded 7%; Swedish box 22%; coast towns
58%; nearest-town median 2.6; four towns with a neighbour within 2 hexes; Finland 20 river sides per 100 home hexes; corridor
costs unchanged (see the block above).

## Uncertain, and what a reviewer may object to

- Bergen–Stavanger is still a cheap coastal line (10); see Revision 3, point 2.
- Hills are 21% of home land, at the low edge of the official 20–46%; Denmark has none and Finland few.
- Finland behind ferries is outside official practice (owner's decision).
- Helsinki wins 24 of 42 rotated bot games; Oslo is the weakest seat (5 of 42, none of 12 without Helsinki).
- Hamar carries a number of the North group (51) although it lies 100 km from Oslo: the group line is 60.5°N.
- Hand choices: Great Belt hex; Arbogaån left out; Ålesund, Molde, Kristiansund left out; which fjords are blocked; all ferry
  routes; Kouvola as the Russia finish; the regional latitude lines; every threshold in `CFG`.
- Ferry routes are from my own knowledge, not checked against a data source; the end dates of Sundsvall–Vaasa and
  Aarhus–Kalundborg are not verified.
- Sea is 38% and abroad 19% of the board; the board (1980 hexes) is larger than any official one.
- GeoNames populations are uneven (Oslo 1.08 million is the urban area, Helsinki 0.66 million the municipality).

# Sweden

One board made of the official South Sweden sheet and the Northern Sweden map, both as they are. Accepted by three independent reviews (numbers, geography, play) after one change.

- **31 x 93 hexes, 61 towns, 69 station numbers.** Rows 48-92 are the official sheet, hex for hex: terrain, rivers, border, towns, numbers and its four starting cities. Rows 0-47 are rows 0-47 of Northern Sweden, moved four columns right.
- Mora and Gävle are on both; they stand where the official sheet has them. The two parts are not at the same scale (20 km a hex in the north, about 15.7 in the south) nor equally turned, so Särna and Sveg are one or two hexes too near Mora, and Gävle about two rows too far from the towns north of it.
- Numbers: 11-66 in the south, as printed; in the north the old number with a 1 before it (Kiruna, 11, is 111).
- The combined board is wider than the northern map. Columns 0-3 and 29-30 of rows 0-47 (Norway, Finland, sea) were measured from Natural Earth and the height tiles in the northern map's projection: water where less than half is land, high ground from a mean of 550 m.
- Starts: Malmö, Göteborg, Stockholm Norra and Stockholm Södra as on the official sheet; Luleå, Skellefteå, Umeå and Östersund in the north, chosen from 12 sets by bot games. In 180 games on fresh seeds the best start won 1.63 times its share. Malmö (0.32) is weak, as it is on the official sheet alone.
- Special races: those of Northern Sweden without "South Sweden", and with one race to Norway in place of two.
- Script: `reference/real-map-scripts/swedenjoin.py` (not in the repository). Towns of the north: see Northern Sweden.

# Sweden (straightened)

All of Sweden with north up (1.9 degrees east of north). Accepted by three independent reviews (numbers, geography, play), after the geography review had seven northern towns moved to the right bank of their rivers and the mouth of the Ångermanälven put where it is.

- **44 x 111 hexes, 72 towns, 80 station numbers, about 16.3 km a hex.** Rows 66-110, columns 0-30 are the official South Sweden sheet, hex for hex: terrain, rivers, border, towns, numbers and its four starting cities. An even frame was fitted to its towns and carried north unchanged. The northern towns stand 6 km from their true places on average, 11 km at most.
- All 31 northern cities of Sweden are kept with their numbers. Eleven were added in long gaps, numbered 1117 to 1157 with a last digit of 7, 8 or 9: Arjeplog, Bräcke, Funäsdalen, Hammarstrand, Karesuando, Nordmaling, Robertsfors, Sorsele, Vittangi, Åsele, Övertorneå.
- Coast, borders and lakes: Natural Earth; a hex is water where less than half of it is land. Torneträsk (48 % lake) is drawn, so the line to Riksgränsen goes round it. Hills: height tiles, with the river valleys kept open. Hills are 31 % of the north, as on the map before.
- Rivers: Natural Earth, mended past Luleå, Kalix, Åsele, Ånge, Bollnäs and Härnösand after OpenStreetMap. Vindelälven is left out: it runs one hex from the Umeälven.
- Set by hand: Narvik and Tornio stand about 18 km from their true places, so that their names can be read. Piteå and Lycksele were moved one hex to the right bank.
- Starts: the four of the official sheet, and Luleå, Umeå, Örnsköldsvik and Östersund. In 150 games on the finished board (fresh seeds, three and four players, both rulebooks) the best start, Stockholm Norra, won 2.1 times its share, with 46 coins more than the table. Malmö (0.26, 61 coins less) is weak, as it is on the official sheet alone. The median game has 35 building rounds.
- Scripts: `reference/real-map-scripts/sweden-straight/` (not in the repository).

| No. | Town | Source | Lat | Lon | Population | Off by, km | |
|---|---|---|---|---|---|---|---|
| 1111 | Kiruna | geonames:605155 | 67.85572 | 20.22513 | 17037 | 1.8 |  |
| 1112 | Jokkmokk | geonames:2702997 | 66.60665 | 19.82324 | 2794 | 3.3 |  |
| 1113 | Gällivare | geonames:606086 | 67.13387 | 20.65278 | 10362 | 7.9 |  |
| 1114 | Pajala | geonames:603761 | 67.21284 | 23.36607 | 2032 | 4.2 |  |
| 1115 | Kalix | geonames:605393 | 65.85298 | 23.15645 | 7495 | 4.8 |  |
| 1116 | Haparanda | geonames:605859 | 65.83549 | 24.13676 | 6679 | 5.8 |  |
| 1117 | Karesuando | geonames:605314 | 68.43959 | 22.47047 | 280 | 4.3 | added |
| 1118 | Vittangi | geonames:601931 | 67.67589 | 21.64204 | 791 | 6.0 | added |
| 1119 | Övertorneå | geonames:603814 | 66.38778 | 23.65425 | 1906 | 6.4 | added |
| 1121 | Arvidsjaur | geonames:2725136 | 65.59033 | 19.16682 | 4655 | 7.4 |  |
| 1122 | Älvsbyn | geonames:606834 | 65.67624 | 21.00162 | 4976 | 2.8 |  |
| 1123 | Boden | geonames:606531 | 65.82518 | 21.68864 | 16830 | 6.7 |  |
| 1124 | Piteå | geonames:603570 | 65.31717 | 21.47944 | 23067 | 8.4 |  |
| 1125,1126 | Luleå | geonames:604490 | 65.58415 | 22.15465 | 77832 | 7.4 |  |
| 1127 | Arjeplog | geonames:2725372 | 66.05173 | 17.88606 | 1822 | 10.8 | added |
| 1128 | Sorsele | geonames:2675079 | 65.53484 | 17.53702 | 1175 | 8.3 | added |
| 1131 | Storuman | geonames:2671530 | 65.0959 | 17.11731 | 2188 | 5.1 |  |
| 1132 | Vilhelmina | geonames:2662935 | 64.62417 | 16.65596 | 3572 | 4.8 |  |
| 1133 | Lycksele | geonames:2693347 | 64.59537 | 18.67351 | 8545 | 10.1 |  |
| 1134 | Skellefteå | geonames:602913 | 64.75067 | 20.95279 | 35516 | 3.0 |  |
| 1135,1136 | Umeå | geonames:602150 | 63.82842 | 20.25972 | 130224 | 7.5 |  |
| 1137 | Åsele | geonames:2724958 | 64.16026 | 17.34762 | 1706 | 5.0 | added |
| 1138 | Nordmaling | geonames:2689336 | 63.56852 | 19.50244 | 2671 | 7.0 | added |
| 1139 | Robertsfors | geonames:603303 | 64.19324 | 20.84806 | 2030 | 8.0 | added |
| 1141 | Åre | geonames:9114206 | 63.39911 | 13.07995 | 3552 | 3.0 |  |
| 1142 | Östersund | geonames:2685750 | 63.1792 | 14.63566 | 49806 | 5.9 |  |
| 1143 | Strömsund | geonames:2671221 | 63.85206 | 15.55583 | 3690 | 7.5 |  |
| 1144 | Sollefteå | geonames:2675416 | 63.16667 | 17.26667 | 7399 | 7.3 |  |
| 1145 | Kramfors | geonames:2699394 | 62.93161 | 17.77646 | 6582 | 3.8 |  |
| 1146 | Örnsköldsvik | geonames:2686469 | 63.29091 | 18.71525 | 32493 | 6.4 |  |
| 1147 | Bräcke | geonames:2720004 | 62.75067 | 15.42193 | 1559 | 2.8 | added |
| 1148 | Hammarstrand | geonames:2708152 | 63.11041 | 16.35377 | 1116 | 2.7 | added |
| 1151 | Sveg | geonames:2670061 | 62.03407 | 14.36577 | 2543 | 8.8 |  |
| 1152 | Ånge | geonames:2725924 | 62.52495 | 15.65904 | 2889 | 7.7 |  |
| 1153 | Ljusdal | geonames:2694503 | 61.82883 | 16.09126 | 7259 | 7.1 |  |
| 1154 | Sundsvall | geonames:2670781 | 62.39129 | 17.3063 | 57606 | 8.0 |  |
| 1155 | Härnösand | geonames:2707684 | 62.63228 | 17.93794 | 25012 | 7.1 |  |
| 1156 | Hudiksvall | geonames:2704613 | 61.72744 | 17.10558 | 16081 | 6.6 |  |
| 1157 | Funäsdalen | geonames:2713447 | 62.54607 | 12.5428 | 956 | 7.7 | added |
| 1161 | Särna | geonames:2679926 | 61.69284 | 13.14257 | 675 | 7.6 |  |
| 1163 | Bollnäs | geonames:2720679 | 61.34817 | 16.39464 | 13716 | 5.7 |  |
| 1164 | Söderhamn | geonames:2676224 | 61.30373 | 17.05921 | 12259 | 3.3 |  |

<!-- warped stockholm -->
# Greater Stockholm (warped)

The third Stockholm map. Distances are stretched in the centre and shortened outside it, so that the centre has room and far towns are within reach. Accepted by three independent reviewers (numbers, geography, play). The scripts named here are kept in `reference/real-map-scripts/stockholm3/` (not in the repository).

## Method
1. `src/places.py`: 44 places chosen by hand; positions from OpenStreetMap, boardings from Region Stockholm.
2. `src/warp.py`: a sheet of triangles starts as a radial root curve. Springs join neighbouring places; a term keeps bearings; the sheet resists shear and bending. For every two places more than 4.5 km apart north-south (or east-west) a term keeps their order on the board; `src/order.py` prints every pair that breaks it (over 5 km apart, more than one row or column the wrong way): 15 before, 0 now. A step that would fold the sheet is refused, so there are no folds.
3. `src/truth.py`: true raster, 20 m a pixel, of coast, lakes and canals. `src/board.py` looks up every board pixel through the inverse warp, so shores, bridges, heights and places are all warped alike.
4. Hex = land if enough of it is land. Neighbours whose dry ground is not joined get a water side: +2 if a real bridge or tunnel lies within 0.8 hex, road 222, 227 or 274 crosses there, or the water is under 200 m wide; else +4. Short loose sides and small stubs are removed.
5. Hills: ground that is high and steep compared with the country round it, evened into belts. Ground within 13 km of T-Centralen is ranked by itself, so that low ridges there (by Järvafältet) count. Hexes under main lines, Roslagsbanan, Saltsjöbanan and roads 222 (Värmdöleden, Skärgårdsvägen) and 274 (over Resarö to Vaxholm), not tunnels, are never hills.
## Set by hand
List of places; starts; pairs that share a number; double numbers (T-Centralen, Södertälje, Uppsala); ferries; special races; wished lengths of some springs; the limits in the rules above, which were tuned while looking at the picture and at bot games. One hex is made land by a named rule (Västerbron, 42 % land). One hex is kept plain by name (847, see above). Two bridges are named in the rules: Svindersviksbron may serve only the land it touches, Lullehovsbron marks the nearest side between its two islands.
## Ferries (real lines, OpenStreetMap)
SL 82 Slussen-Djurgården; SL 80, only its part Nacka strand-Dalénum; Ekeröleden (Slagsta-Ekerö side); Waxholm boat Stavsnäs-Sandhamn. Landings are drawn on the nearest free shore hex or in the town. The Strömkajen-Vaxholm boat was tried and dropped: one buyer ran past everything with it.
## Scales, folds, springs (measured)
```
start 524.7857844483632
final: steps 1189, energy 58.1, folds 0, smallest area ratio 0.0133 hex2/km2
  0-1.5 km: 0.75 km/hex (across 0.55 to 1.18), aspect med 2.08, turn 7 deg
  1.5-4 km: 1.12 km/hex (across 0.67 to 1.56), aspect med 2.50, turn 9 deg
  4-8 km: 1.64 km/hex (across 1.04 to 2.54), aspect med 2.51, turn 7 deg
  8-15 km: 2.06 km/hex (across 1.48 to 2.81), aspect med 1.94, turn 4 deg
  15-25 km: 2.65 km/hex (across 1.93 to 3.62), aspect med 1.89, turn 5 deg
  25-40 km: 3.19 km/hex (across 2.46 to 4.42), aspect med 1.74, turn 7 deg
  40-60 km: 3.47 km/hex (across 2.77 to 4.33), aspect med 1.49, turn 12 deg
 springs 76 length/wish [0.52 0.65 0.96 1.38 2.96] bearing off med/max 10.5 33.5
 nearest [2.46 2.57 2.81 3.35 6.68]
 edges north [('Märsta', 'Upplands Väsby', 4.2), ('Arlanda', 'Märsta', 3.5), ('Vallentuna', 'Arlanda', 4.4), ('Rimbo', 'Arlanda', 5.0), ('Rimbo', 'Vallentuna', 5.4), ('Rimbo', 'Åkersberga', 5.9), ('Rimbo', 'Norrtälje', 3.7), ('Uppsala', 'Märsta', 4.3), ('Uppsala', 'Arlanda', 4.3), ('Bålsta', 'Kungsängen', 3.7), ('Dalarö', 'Handen', 4.5), ('Dalarö', 'Tyresö', 4.4), ('Saltsjöbaden', 'Dalarö', 4.5), ('Gustavsberg', 'Vaxholm', 3.5), ('Gustavsberg', 'Saltsjöbaden', 3.5), ('Stavsnäs', 'Gustavsberg', 3.1), ('Kapellskär', 'Norrtälje', 2.8), ('Kapellskär', 'Stavsnäs', 5.2), ('Sandhamn', 'Stavsnäs', 2.8), ('Sandhamn', 'Kapellskär', 5.2)]
 extent [-11.7 -17.6] [12.9 16.9]
```
## Play, 24 + 24 bot games (seeds 1-6, 7-12; 3 and 4 seats, both rulebooks)
Played on this board before the Slagsta quay was moved from hex 847 to 874; nothing else differs. 48 games are few, so differences under about 15 coins mean little.
```
Greater Stockholm (warped) (map.json) 24 games | rounds L 17/22 S 20/26 | races 20.5, runners 1.74, rivals(2+) 66%, length med 18, cancelled 3%
 track sides shared by 2+ 1%, land hexes used 31%, sides used in >60% of games 260 of 576 (45%), most first-links by one 39%, win margin 20%, networks in pieces 21%, boat runs 18%
 starts Nacka 3/6 14, Huddinge 6/14 13, Solna 7/20 12, Sundbyberg 3/12 4, Jakobsberg 2/12 -5, Farsta 3/20 -25
 left Norrtälje 9, Ekerö 6, Rimbo 5, Gustavsberg 5, Stavsnäs 5, Bålsta 3, Nynäshamn 2, Vaxholm 1 | ferries Djurgårdsfärjan (SL 82) 24, Ekeröleden 24, Sjövägen (SL 80) 24, Waxholm boat, Stavsnäs–Sandhamn 24
 specials the Gotland ferry (Nynäshamn): 24x, runners 1.3; Lake Mälaren (Bålsta, Ekerö): 24x, runners 2.0; Göteborg by the main line (south-west): 24x, runners 0.8; the plane at Arlanda: 24x, runners 2.0; the Åland boat (Kapellskär, Värtahamnen): 24x, runners 1.9; archipelago (Sandhamn, Vaxholm, Dalarö): 24x, runners 1.6
Greater Stockholm (warped) (map.json) 24 games | rounds L 16/20 S 21/25 | races 20.3, runners 1.64, rivals(2+) 60%, length med 18, cancelled 3%
 track sides shared by 2+ 1%, land hexes used 30%, sides used in >60% of games 261 of 522 (50%), most first-links by one 38%, win margin 19%, networks in pieces 21%, boat runs 20%
 starts Huddinge 3/8 17, Jakobsberg 4/12 14, Farsta 8/18 5, Sundbyberg 3/14 -8, Nacka 2/16 -9, Solna 4/16 -9
 left Norrtälje 8, Ekerö 6, Stavsnäs 6, Rimbo 6, Gustavsberg 3, Nynäshamn 3, Vaxholm 3, Bålsta 1 | ferries Djurgårdsfärjan (SL 82) 24, Sjövägen (SL 80) 24, Ekeröleden 24, Waxholm boat, Stavsnäs–Sandhamn 24
 specials the Gotland ferry (Nynäshamn): 24x, runners 1.4; the Åland boat (Kapellskär, Värtahamnen): 24x, runners 1.6; the plane at Arlanda: 24x, runners 1.3; Lake Mälaren (Bålsta, Ekerö): 24x, runners 1.6; archipelago (Sandhamn, Vaxholm, Dalarö): 24x, runners 1.6; Göteborg by the main line (south-west): 24x, runners 0.9
```
Both together, starts (wins/games, mean coins against the table): Huddinge 9/22 +14, Jakobsberg 6/24 +4, Solna 11/36 +3, Sundbyberg 6/26 -2, Nacka 5/22 -3, Farsta 11/38 -11.
Best with 3 or 4 players; an independent play review, which also tried 2 and 5-6, agrees.
## Known faults
- No link in 48 games: Norrtälje 17, Ekerö 12, Rimbo 11, Stavsnäs 11, Gustavsberg 8, Vaxholm 4.
- Värmdö is turned: Gustavsberg bears 41 degrees from Nacka, 82 in truth; Stavsnäs and Sandhamn stand too far north.
- Bearings between linked places are off by 10.5 degrees in the mean, 33.5 at most.
## Sources
OpenStreetMap through Overpass, 24 Dec 2026 (coast, water, canals, bridges, ferries, railways, main roads, places): ODbL, © OpenStreetMap contributors. Boardings: Region Stockholm, Fakta om SL och länet 2022. Heights: Mapzen terrain tiles, zoom 10.
## Places
| no. | name | OSM name | OSM id | lat | lon | km from T-C | boardings |
|---|---|---|---|---|---|---|---|
| 11 | Norrtälje | Norrtälje | osm:node/28797960 | 59.7592 | 18.7037 | 59.7 | - |
| 11 | Rimbo | Rimbo | osm:node/249163982 | 59.7453 | 18.3602 | 49.0 | - |
| 12 | Vaxholm | Vaxholm | osm:node/80275734 | 59.4041 | 18.3313 | 17.3 | - |
| 12 | Åkersberga | Åkersberga | osm:node/59751301 | 59.4792 | 18.2982 | 21.2 | 3300 |
| 13 | Lidingö | Lidingö | osm:node/29756716 | 59.3643 | 18.1317 | 5.4 | - |
| 14,15 | T-Centralen | T-Centralen | osm:node/4225502381 | 59.3319 | 18.0609 | 0.0 | 188900 |
| 16 | Fridhemsplan | Fridhemsplan | osm:node/4225502321 | 59.3329 | 18.0311 | 1.7 | 40200 |
| 16 | Odenplan | Odenplan | osm:node/4225502357 | 59.3430 | 18.0479 | 1.4 | 67300 |
| 21 | Solna | Solna centrum | osm:node/4225502373 | 59.3595 | 17.9978 | 4.7 | 12300 |
| 22 | Sundbyberg | Sundbybergs centrum | osm:node/4225502379 | 59.3607 | 17.9725 | 5.9 | 25800 |
| 23 | Kista | Kista | osm:node/4225502343 | 59.4031 | 17.9424 | 10.4 | 12000 |
| 23 | Sollentuna | Sollentuna | osm:node/35690049 | 59.4284 | 17.9485 | 12.5 | 11000 |
| 24 | Danderyd | Danderyd | osm:node/31110308 | 59.4044 | 18.0359 | 8.2 | - |
| 25 | Täby | Täby centrum | osm:node/31495467 | 59.4443 | 18.0747 | 12.5 | 3300 |
| 26 | Upplands Väsby | Upplands Väsby | osm:node/13984881059 | 59.5211 | 17.8993 | 22.9 | 9000 |
| 26 | Vallentuna | Vallentuna | osm:node/267215149 | 59.5342 | 18.0801 | 22.5 | 2100 |
| 31 | Arlanda | Arlanda central | osm:node/662932765 | 59.6494 | 17.9285 | 36.1 | 1800 |
| 31 | Märsta | Märsta | osm:node/7882181878 | 59.6281 | 17.8610 | 34.8 | 7200 |
| 32,33 | Uppsala | Uppsala | osm:node/25735371 | 59.8586 | 17.6387 | 63.2 | - |
| 34 | Bålsta | Bålsta | osm:node/13031967127 | 59.5685 | 17.5335 | 39.8 | 2300 |
| 35 | Kungsängen | Kungsängen | osm:node/8417596922 | 59.4778 | 17.7522 | 23.8 | 4300 |
| 36 | Jakobsberg | Jakobsberg | osm:node/27594731 | 59.4239 | 17.8330 | 16.5 | 11400 |
| 41 | Vällingby | Vällingby | osm:node/4225502387 | 59.3639 | 17.8708 | 11.3 | 9500 |
| 42 | Alvik | Alvik | osm:node/4225502307 | 59.3334 | 17.9823 | 4.5 | 21700 |
| 43 | Hornstull | Hornstull | osm:node/4225502332 | 59.3164 | 18.0367 | 2.2 | 13100 |
| 43 | Liljeholmen | Liljeholmen | osm:node/4225502346 | 59.3107 | 18.0231 | 3.2 | 36300 |
| 44 | Ekerö | Ekerö | osm:node/56520072 | 59.2905 | 17.8131 | 14.8 | - |
| 45,46 | Södertälje | Södertälje centrum | osm:node/7776408810 | 59.1916 | 17.6277 | 29.1 | 7600 |
| 51 | Tumba | Tumba | osm:node/2831276467 | 59.1996 | 17.8363 | 19.5 | 8300 |
| 52 | Huddinge | Huddinge | osm:node/312051 | 59.2362 | 17.9787 | 11.6 | 8400 |
| 52 | Skärholmen | Skärholmen | osm:node/2392009092 | 59.2769 | 17.9068 | 10.7 | 10100 |
| 53 | Älvsjö | Älvsjö | osm:node/5758700209 | 59.2785 | 18.0111 | 6.6 | 16700 |
| 54 | Gullmarsplan | Gullmarsplan | osm:node/4225502326 | 59.2995 | 18.0806 | 3.8 | 40400 |
| 55 | Slussen | Slussen | osm:node/4225502371 | 59.3193 | 18.0722 | 1.5 | 67000 |
| 56 | Djurgården | Djurgården | osm:node/90310866 | 59.3267 | 18.1151 | 3.1 | - |
| 61 | Gustavsberg | Gustavsberg | osm:node/2387025831 | 59.3256 | 18.3885 | 18.6 | - |
| 62 | Stavsnäs | Stavsnäs | osm:node/883458264 | 59.2882 | 18.6918 | 36.1 | - |
| 63 | Nacka | Nacka | osm:node/276047511 | 59.3099 | 18.1677 | 6.5 | - |
| 63 | Saltsjöbaden | Saltsjöbaden | osm:node/37014205 | 59.2790 | 18.3123 | 15.4 | 500 |
| 64 | Dalarö | Dalarö | osm:node/115221613 | 59.1338 | 18.4083 | 29.6 | - |
| 64 | Tyresö | Bollmora | osm:node/30820999 | 59.2397 | 18.2255 | 13.9 | - |
| 65 | Farsta | Farsta | osm:node/4225502320 | 59.2434 | 18.0939 | 10.0 | 8100 |
| 65 | Handen | Handen | osm:node/7882228876 | 59.1664 | 18.1341 | 18.9 | 7200 |
| 66 | Nynäshamn | Nynäshamn | osm:node/80268995 | 58.9056 | 17.9471 | 47.8 | - |

<!-- world set -->
# World set: countries, continents, the Earth

Maps made by one generator from data by rule (`reference/real-map-scripts/world/`, not in the repository), with one line of settings each. Every map here was accepted by three independent reviewers (numbers, geography, play).

- Coasts, lakes, rivers and borders: Natural Earth 1:10 m (public domain). Towns and positions: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles.
- A town stands in the hex that holds its GeoNames position; "Off" is the distance to the hex centre in hexes. Towns are chosen by population with a least distance; `must` and `skip` in the settings name those chosen or left out for play.
- Hills are hexes with high relief for their surroundings, joined into ranges. Rivers run on hex sides along the data line; narrow straits are broad river sides.
- Ferries stand for real routes, running or former. `rise`, `sink` and `course` in the settings are corrections where a hex is too coarse for the true shore or river.

## Africa (large)

53x67 hexes. Generated map, not an official sheet. 150 km from hex to hex. Ferries: Dar es Salaam-Mahajanga: former steamer route, in the timetable of 1930, by the Comoros; Maputo-Antsiranana: former steamer route Lourenço Marques-Diego Suarez by ports of Madagascar, in the timetable of 1914; Casablanca-Dakar: former steamer route, in timetables of 1933 to 1967, by the Canary Islands on many voyages; Abidjan-Pointe-Noire: former steamer route, in the timetable of 1966-1967.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'africa-l': C(name='Africa (large)', box=[-20, -35.5, 52, 38], km=150, n=128, serial=1, home='africa', rk=4, hills=0.24, rivers=22, river=['Nile', 'Niger', 'Congo', 'Zambezi', 'Ubangi', 'Orange', 'Limpopo', 'Blue Nile', 'Benue', 'Sénégal', 'Kasai', 'Volta'], dry=['Uele', 'Vaal'], near=0.6, lone=0, islet=40, two=99, starts=['Casablanca', 'Algiers', 'Cairo', 'Khartoum', 'Abidjan', 'Ouagadougou', 'Lagos', 'Kano', 'Kinshasa', 'Nairobi', 'Lusaka', 'Johannesburg'], must=['Nouakchott', 'Nouadhibou', 'Laayoune', 'Agadir', 'Casablanca', 'Tangier', 'Béchar', 'Oran', 'Algiers', 'Biskra', 'Ouargla', 'Adrar', 'Tindouf', 'Tamanrasset', 'Tunis', 'Tripoli', 'Sirte', 'Sabha', 'Benghazi', 'Al Jawf', 'Néma', 'Atar', 'Tobruk', 'Ghadames', 'In Salah', 'Zouérat', 'Sfax', 'Dakar', 'Bissau', 'Conakry', 'Monrovia', 'Kayes', 'Bamako', 'Timbuktu', 'Gao', 'Ouagadougou', 'Bobo-Dioulasso', 'Abidjan', 'Accra', 'Lagos', 'Abuja', 'Port Harcourt', 'Kano', 'Maiduguri', 'Niamey', 'Agadez', 'Tamale', 'Sokoto', 'Tambacounda', 'Nzérékoré', "N'Djamena", 'Abéché', 'Faya-Largeau', 'Garoua', 'Yaoundé', 'Libreville', 'Ouesso', 'Pointe-Noire', 'Bangui', 'Bangassou', 'Kinshasa', 'Mbandaka', 'Kisangani', 'Isiro', 'Mbuji-Mayi', 'Kalemie', 'Lubumbashi', 'Luanda', 'Lobito', 'Lubango', 'Luena', 'Menongue', 'Alexandria', 'Cairo', 'Aswan', 'Wadi Halfa', 'Port Sudan', 'Khartoum', 'El Obeid', 'Nyala', 'Wau', 'Malakal', 'Juba', 'Asmara', 'Gondar', 'Djibouti', 'Addis Ababa', 'Jimma', 'Hargeisa', 'Bosaso', 'Galkayo', 'Mogadishu', 'Kismayo', 'Asyut', 'Kampala', 'Lodwar', 'Wajir', 'Nairobi', 'Mombasa', 'Mwanza', 'Kigali', 'Dar es Salaam', 'Mbeya', 'Mtwara', 'Antsiranana', 'Mahajanga', 'Toamasina', 'Antananarivo', 'Fianarantsoa', 'Lusaka', 'Mongu', 'Lilongwe', 'Nampula', 'Beira', 'Maputo', 'Harare', 'Bulawayo', 'Maun', 'Gaborone', 'Windhoek', 'Walvis Bay', 'Keetmanshoop', 'Upington', 'Cape Town', 'Gqeberha', 'Bloemfontein', 'Durban', 'Johannesburg'], sink=[(35.95, -6.6), (13.5, 42.9), (15.2, 42.2)], rise=[], sea=[('Dar es Salaam', 'Mahajanga'), ('Maputo', 'Antsiranana'), ('Casablanca', 'Dakar'), ('Abidjan', 'Pointe-Noire')], ferrynotes=['Dar es Salaam-Mahajanga: former steamer route, in the timetable of 1930, by the Comoros', 'Maputo-Antsiranana: former steamer route Lourenço Marques-Diego Suarez by ports of Madagascar, in the timetable of 1914', 'Casablanca-Dakar: former steamer route, in timetables of 1933 to 1967, by the Canary Islands on many voyages', 'Abidjan-Pointe-Noire: former steamer route, in the timetable of 1966-1967'], rename={'Tamanghasset': 'Tamanrasset', 'Gonder': 'Gondar', 'Hargeysa': 'Hargeisa', 'Marsá Maţruḩ': 'Marsa Matruh', 'Marsá Matruh': 'Marsa Matruh', 'Fes': 'Fez'}, runs=[('Any city in the Maghreb', ['Nouakchott', 'Nouadhibou', 'Laayoune', 'Agadir', 'Casablanca', 'Tangier', 'Béchar', 'Oran', 'Algiers', 'Biskra', 'Ouargla', 'Adrar', 'Tindouf', 'Tamanrasset', 'Tunis', 'Tripoli', 'Sirte', 'Sabha', 'Benghazi', 'Al Jawf', 'Néma', 'Atar', 'Tobruk', 'Ghadames', 'In Salah', 'Zouérat', 'Sfax']), ('Any city in West Africa', ['Dakar', 'Bissau', 'Conakry', 'Monrovia', 'Kayes', 'Bamako', 'Timbuktu', 'Gao', 'Ouagadougou', 'Bobo-Dioulasso', 'Abidjan', 'Accra', 'Lagos', 'Abuja', 'Port Harcourt', 'Kano', 'Maiduguri', 'Niamey', 'Agadez', 'Tamale', 'Sokoto', 'Tambacounda', 'Nzérékoré']), ('Any city in Central Africa', ["N'Djamena", 'Abéché', 'Faya-Largeau', 'Garoua', 'Yaoundé', 'Libreville', 'Ouesso', 'Pointe-Noire', 'Bangui', 'Bangassou', 'Kinshasa', 'Mbandaka', 'Kisangani', 'Isiro', 'Mbuji-Mayi', 'Kalemie', 'Lubumbashi', 'Luanda', 'Lobito', 'Lubango', 'Luena', 'Menongue']), ('Any city in Northeast Africa', ['Alexandria', 'Cairo', 'Aswan', 'Wadi Halfa', 'Port Sudan', 'Khartoum', 'El Obeid', 'Nyala', 'Wau', 'Malakal', 'Juba', 'Asmara', 'Gondar', 'Djibouti', 'Addis Ababa', 'Jimma', 'Hargeisa', 'Bosaso', 'Galkayo', 'Mogadishu', 'Kismayo', 'Asyut']), ('Any city in East Africa', ['Kampala', 'Lodwar', 'Wajir', 'Nairobi', 'Mombasa', 'Mwanza', 'Kigali', 'Dar es Salaam', 'Mbeya', 'Mtwara', 'Antsiranana', 'Mahajanga', 'Toamasina', 'Antananarivo', 'Fianarantsoa']), ('Any city in Southern Africa', ['Lusaka', 'Mongu', 'Lilongwe', 'Nampula', 'Beira', 'Maputo', 'Harare', 'Bulawayo', 'Maun', 'Gaborone', 'Windhoek', 'Walvis Bay', 'Keetmanshoop', 'Upington', 'Cape Town', 'Gqeberha', 'Bloemfontein', 'Durban', 'Johannesburg'])], course=[('Congo', 2, [(-8.27, 26.44), (-7.92, 26.97), (-7.68, 26.79), (-7.08, 27.08), (-5.61, 26.93)]), ('Congo', 2, [(0.78, 24.29), (2.15, 22.5), (1.96, 20.15), (1.56, 19.12), (0.89, 18.39), (-0.2, 18.08), (-0.4, 17.86), (-0.53, 17.74), (-0.55, 17.73), (-0.61, 17.66), (-0.62, 17.66), (-0.63, 17.65), (-0.64, 17.65), (-0.65, 17.65), (-0.66, 17.64), (-0.67, 17.62), (-0.69, 17.6), (-1.27, 16.83), (-2.16, 16.21), (-3.31, 16.23), (-3.92, 15.91), (-4.83, 14.81), (-5.29, 13.59), (-5.69, 13.57), (-5.86, 13.18), (-6.0, 12.75), (-6.05, 12.55), (-6.0, 12.35)]), ('Orange', 4, [(-30.65, 26.53), (-30.55, 25.97), (-30.61, 25.51), (-30.26, 24.98), (-29.98, 24.73), (-29.49, 23.98), (-29.07, 23.63), (-29.52, 22.85), (-28.88, 22.1), (-28.42, 21.32), (-28.65, 20.44), (-28.56, 19.55), (-28.86, 18.55), (-28.76, 17.63), (-28.03, 17.1), (-28.57, 16.49)])], skip=[]),` Then corrected by hand after the reviews, with the script in `world/africa-l/`.

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Kinshasa | 2314302 | -4.32758 | 15.31357 | 16000000 | 2040 | 1120 | 0.27 |
| Lagos | 2332459 | 6.45407 | 3.39467 | 15388000 | 1501 | 1008 | 0.55 |
| Cairo | 360630 | 30.06263 | 31.24967 | 9606916 | 460 | 1052 | 0.48 |
| Johannesburg | 993800 | -26.20227 | 28.04363 | 9418183 | 3055 | 1097 | 0.19 |
| Abidjan | 2293538 | 5.35444 | -4.00167 | 6321017 | 1548 | 1011 | 0.44 |
| Dar es Salaam | 160263 | -6.82349 | 39.26951 | 5383728 | 2163 | 1080 | 0.46 |
| Alexandria | 361058 | 31.20176 | 29.91582 | 5263542 | 406 | 1051 | 0.22 |
| Kano | 2335204 | 12.00012 | 8.51672 | 4910000 | 1293 | 1004 | 0.22 |
| Cape Town | 3369157 | -33.92584 | 18.42322 | 4772846 | 3366 | 1102 | 0.41 |
| Nairobi | 184745 | -1.28333 | 36.81667 | 4397073 | 1896 | 1078 | 0.32 |
| Bamako | 2460596 | 12.60915 | -7.97522 | 4227569 | 1227 | 1019 | 0.30 |
| Addis Ababa | 344979 | 9.02497 | 38.74689 | 3860000 | 1421 | 1064 | 0.21 |
| Casablanca | 2553604 | 33.58831 | -7.61138 | 3665954 | 275 | 1032 | 0.50 |
| Durban | 1007311 | -29.8579 | 31.0292 | 3338026 | 3216 | 1099 | 0.40 |
| Luanda | 2240449 | -8.83682 | 13.23432 | 2776168 | 2250 | 1110 | 0.28 |
| Abuja | 2352778 | 9.05785 | 7.49508 | 2690000 | 1398 | 1006 | 0.38 |
| Dakar | 2253354 | 14.6937 | -17.44406 | 2646503 | 1115 | 1016 | 0.46 |
| Mogadishu | 53654 | 2.03711 | 45.34375 | 2587183 | 1744 | 1071 | 0.26 |
| Ouagadougou | 2357048 | 12.36566 | -1.53388 | 2415266 | 1232 | 1021 | 0.38 |
| Algiers | 2507480 | 36.73225 | 3.08746 | 2364230 | 177 | 1040 | 0.59 |
| Lubumbashi | 922704 | -11.66089 | 27.47938 | 2221925 | 2367 | 1112 | 0.41 |
| Lusaka | 909137 | -15.40669 | 28.28713 | 2212301 | 2579 | 1092 | 0.46 |
| Port Harcourt | 2324774 | 4.77742 | 7.0134 | 2120000 | 1610 | 1007 | 0.40 |
| Mbuji-Mayi | 209228 | -6.13603 | 23.58979 | 2101332 | 2152 | 1114 | 0.47 |
| Khartoum | 379252 | 15.55177 | 32.53241 | 1974647 | 1151 | 1057 | 0.42 |
| Accra | 2306104 | 5.55602 | -0.1969 | 1963264 | 1551 | 1009 | 0.39 |
| Conakry | 2422465 | 9.53795 | -13.67729 | 1928389 | 1329 | 1014 | 0.51 |
| Kampala | 232422 | 0.31628 | 32.58219 | 1680600 | 1841 | 1075 | 0.46 |
| Kisangani | 212730 | 0.51528 | 25.19099 | 1602144 | 1835 | 1115 | 0.21 |
| Harare | 890299 | -17.82772 | 31.05337 | 1542813 | 2687 | 1090 | 0.33 |
| Monrovia | 2274895 | 6.30054 | -10.7969 | 1542549 | 1490 | 1013 | 0.68 |
| N'Djamena | 2427123 | 12.10672 | 15.0444 | 1359526 | 1298 | 1126 | 0.46 |
| Antananarivo | 1070940 | -18.91368 | 47.53613 | 1349501 | 2751 | 1086 | 0.32 |
| Niamey | 2440485 | 13.51366 | 2.1098 | 1323691 | 1182 | 1002 | 0.48 |
| Tripoli | 2210247 | 32.88743 | 13.18733 | 1302947 | 342 | 1044 | 0.41 |
| Yaoundé | 2220957 | 3.86667 | 11.51667 | 1299369 | 1665 | 1124 | 0.44 |
| Maputo | 1040652 | -25.96553 | 32.58322 | 1254837 | 3058 | 1098 | 0.33 |
| Mombasa | 186301 | -4.05466 | 39.66359 | 1208333 | 2004 | 1079 | 0.69 |
| Nouakchott | 2377450 | 18.08581 | -15.9785 | 1184530 | 958 | 1025 | 0.59 |
| Kigali | 202061 | -1.94995 | 30.05885 | 1132686 | 1945 | 1076 | 0.34 |
| Lilongwe | 927967 | -13.96692 | 33.78725 | 1115815 | 2477 | 1091 | 0.35 |
| Maiduguri | 2331447 | 11.84692 | 13.15712 | 1110000 | 1296 | 1005 | 0.19 |
| Mwanza | 152224 | -2.51667 | 32.9 | 1104521 | 1947 | 1077 | 0.40 |
| Gqeberha | 964420 | -33.96109 | 25.61494 | 1050078 | 3371 | 1101 | 0.36 |
| Sokoto | 2322911 | 13.06269 | 5.24322 | 1040000 | 1237 | 1003 | 0.08 |
| Tangier | 2530335 | 35.76727 | -5.79975 | 1035141 | 171 | 1033 | 0.17 |
| Pointe-Noire | 2255414 | -4.77609 | 11.86352 | 1032000 | 2037 | 1121 | 0.33 |
| Bobo-Dioulasso | 2362344 | 11.18064 | -4.29489 | 904920 | 1336 | 1020 | 0.52 |
| Libreville | 2399697 | 0.39241 | 9.45356 | 846090 | 1824 | 1122 | 0.61 |
| Bangui | 2389853 | 4.36122 | 18.55496 | 812407 | 1618 | 1118 | 0.44 |
| Oran | 2485926 | 35.69906 | -0.63588 | 803329 | 174 | 1034 | 0.25 |
| Nampula | 1033356 | -15.11646 | 39.2666 | 770379 | 2587 | 1088 | 0.48 |
| Benghazi | 88319 | 32.11486 | 20.06859 | 757490 | 400 | 1048 | 0.62 |
| Agadir | 2561668 | 30.42018 | -9.59815 | 698310 | 380 | 1031 | 0.40 |
| Tunis | 2464470 | 36.81897 | 10.16579 | 693210 | 181 | 1042 | 0.30 |
| Beira | 1052373 | -19.84361 | 34.83889 | 687764 | 2742 | 1089 | 0.45 |
| Bulawayo | 894701 | -20.15 | 28.58333 | 665952 | 2791 | 1095 | 0.41 |
| Djibouti | 223817 | 11.58901 | 43.14503 | 626512 | 1318 | 1067 | 0.15 |
| Lubango | 3347762 | -14.91717 | 13.4925 | 600751 | 2515 | 1107 | 0.07 |
| Nyala | 369004 | 12.04888 | 24.88069 | 565734 | 1305 | 1059 | 0.30 |
| Asmara | 343300 | 15.33805 | 38.93184 | 563930 | 1155 | 1066 | 0.40 |
| Bloemfontein | 1018725 | -29.12107 | 26.214 | 556637 | 3160 | 1100 | 0.39 |
| Mbeya | 154380 | -8.9 | 33.45 | 541603 | 2265 | 1081 | 0.12 |
| Asyut | 359783 | 27.18096 | 31.18368 | 528669 | 619 | 1053 | 0.30 |
| Port Sudan | 377039 | 19.61745 | 37.21644 | 489725 | 942 | 1056 | 0.19 |
| Hargeisa | 57289 | 9.56 | 44.065 | 477876 | 1425 | 1068 | 0.37 |
| Gondar | 336014 | 12.6 | 37.46667 | 466000 | 1260 | 1065 | 0.39 |
| Tamale | 2294877 | 9.40079 | -0.8393 | 464316 | 1392 | 1010 | 0.11 |
| Mbandaka | 2312895 | 0.04865 | 18.26034 | 455011 | 1830 | 1119 | 0.17 |
| Juba | 373303 | 4.85165 | 31.58247 | 450000 | 1628 | 1062 | 0.23 |
| Bissau | 2374775 | 11.86357 | -15.59767 | 439704 | 1222 | 1015 | 0.47 |
| El Obeid | 379003 | 13.18421 | 30.21669 | 393311 | 1255 | 1058 | 0.19 |
| Lobito | 3347939 | -12.3644 | 13.53601 | 393079 | 2409 | 1109 | 0.17 |
| Windhoek | 3352136 | -22.55941 | 17.08323 | 386219 | 2889 | 1105 | 0.40 |
| Aswan | 359792 | 24.09082 | 32.89942 | 379774 | 726 | 1054 | 0.55 |
| Toamasina | 1053384 | -18.1492 | 49.40234 | 345107 | 2700 | 1085 | 0.50 |
| Sfax | 2467454 | 34.74056 | 10.76028 | 280566 | 235 | 1043 | 0.41 |
| Luena | 3347719 | -11.78333 | 19.91667 | 273675 | 2361 | 1111 | 0.30 |
| Mahajanga | 1062663 | -15.71667 | 46.31667 | 260556 | 2592 | 1083 | 0.26 |
| Isiro | 215771 | 2.77391 | 27.61603 | 255409 | 1731 | 1116 | 0.22 |
| Menongue | 3347353 | -14.6585 | 17.69099 | 251178 | 2518 | 1108 | 0.20 |
| Jimma | 333772 | 7.67344 | 36.83441 | 250900 | 1472 | 1063 | 0.41 |
| Gaborone | 933773 | -24.65451 | 25.90859 | 246325 | 2948 | 1096 | 0.50 |
| Kismayo | 55671 | -0.35817 | 42.54536 | 234852 | 1848 | 1072 | 0.41 |
| Nzérékoré | 2416969 | 7.75624 | -8.8179 | 226426 | 1438 | 1012 | 0.55 |
| Biskra | 2503826 | 34.85038 | 5.72805 | 204661 | 232 | 1041 | 0.42 |
| Fianarantsoa | 1064890 | -21.45267 | 47.08569 | 203105 | 2857 | 1087 | 0.43 |
| Laayoune | 2462881 | 27.1418 | -13.18797 | 196331 | 536 | 1029 | 0.39 |
| Kayes | 2455518 | 14.44776 | -11.44393 | 194716 | 1119 | 1018 | 0.28 |
| Ouargla | 2485801 | 31.94932 | 5.32502 | 169928 | 390 | 1039 | 0.38 |
| Béchar | 2505530 | 31.61667 | -2.21667 | 165241 | 385 | 1035 | 0.38 |
| Kalemie | 214974 | -5.94749 | 29.19471 | 160961 | 2156 | 1113 | 0.57 |
| Malakal | 370737 | 9.53342 | 31.66049 | 160765 | 1416 | 1061 | 0.27 |
| Agadez | 2448085 | 16.97333 | 7.99111 | 149549 | 1027 | 1001 | 0.56 |
| Sabha | 2212775 | 27.03766 | 14.42832 | 149329 | 608 | 1046 | 0.33 |
| Tambacounda | 2244991 | 13.77073 | -13.66734 | 149071 | 1171 | 1017 | 0.31 |
| Nouadhibou | 2377457 | 20.94188 | -17.03842 | 146048 | 798 | 1028 | 0.55 |
| Tobruk | 81302 | 32.08963 | 23.95385 | 141499 | 402 | 1049 | 0.29 |
| Mtwara | 877747 | -10.26667 | 40.18333 | 140793 | 2322 | 1082 | 0.54 |
| Abéché | 245785 | 13.82916 | 20.8324 | 139983 | 1196 | 1127 | 0.40 |
| Antsiranana | 1069129 | -12.31732 | 49.29188 | 136959 | 2435 | 1084 | 0.23 |
| Gao | 2457163 | 16.27167 | -0.04472 | 133110 | 1075 | 1022 | 0.31 |
| Wau | 363885 | 7.70111 | 27.98972 | 127384 | 1519 | 1060 | 0.38 |
| Mongu | 906054 | -15.24835 | 23.12741 | 111450 | 2522 | 1093 | 0.27 |
| Sirte | 2210554 | 31.20892 | 16.58866 | 106705 | 451 | 1047 | 0.56 |
| Wajir | 178443 | 1.7471 | 40.05732 | 90116 | 1793 | 1073 | 0.54 |
| Maun | 933366 | -19.98333 | 23.41667 | 85350 | 2734 | 1094 | 0.32 |
| Timbuktu | 2449067 | 16.77348 | -3.00742 | 84208 | 1019 | 1023 | 0.50 |
| Lodwar | 189280 | 3.11988 | 35.59642 | 82970 | 1683 | 1074 | 0.47 |
| Tamanrasset | 2478216 | 22.785 | 5.52278 | 81752 | 761 | 1038 | 0.53 |
| Bosaso | 64013 | 11.28421 | 49.18158 | 74287 | 1322 | 1069 | 0.49 |
| Walvis Bay | 3359638 | -22.9575 | 14.50528 | 73598 | 2887 | 1106 | 0.23 |
| Upington | 945945 | -28.44776 | 21.25612 | 71373 | 3156 | 1103 | 0.48 |
| Adrar | 2508813 | 27.87429 | -0.29388 | 68276 | 545 | 1036 | 0.19 |
| Galkayo | 59611 | 6.76972 | 47.43083 | 61200 | 1533 | 1070 | 0.42 |
| Néma | 2377539 | 16.61702 | -7.25649 | 60000 | 1016 | 1024 | 0.48 |
| Zouérat | 2375558 | 22.73542 | -12.47134 | 55183 | 748 | 1027 | 0.37 |
| Bangassou | 240498 | 4.74132 | 22.81838 | 54059 | 1621 | 1117 | 0.32 |
| Tindouf | 2476301 | 27.67111 | -8.14743 | 45610 | 540 | 1030 | 0.22 |
| Faya-Largeau | 2432678 | 17.9257 | 19.10428 | 44011 | 1035 | 1128 | 0.12 |
| Al Jawf | 88962 | 24.1989 | 23.29093 | 42079 | 720 | 1050 | 0.43 |
| Ouesso | 2255564 | 1.61361 | 16.05167 | 40667 | 1775 | 1123 | 0.25 |
| Garoua | 2231320 | 9.30143 | 13.39771 | 34957 | 1402 | 1125 | 0.41 |
| In Salah | 6930641 | 27.19678 | 2.47913 | 32518 | 600 | 1037 | 0.53 |
| Atar | 2381334 | 20.51875 | -13.04637 | 31133 | 854 | 1026 | 0.31 |
| Keetmanshoop | 3356264 | -26.57654 | 18.13359 | 23049 | 3048 | 1104 | 0.22 |
| Wadi Halfa | 364132 | 21.79577 | 31.37129 | 15725 | 832 | 1055 | 0.53 |
| Ghadames | 2217440 | 30.13366 | 9.50072 | 12096 | 446 | 1045 | 0.34 |

## Africa (continent)

39x49 hexes. Generated map, not an official sheet. 205 km from hex to hex.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'africa': C(name='Africa (continent)', box=[-20,-35.5,52,38], km=205, n=45, home='africa', rk=4, starts=['Lagos', 'Kinshasa', 'Harare', 'Dar es Salaam', 'Bamako', 'Algiers', 'Khartoum', 'Addis Ababa'], hills=.24, near=.8, lone=0, islet=40, must=['Cairo', 'Alexandria', 'Dakar', 'Kampala', 'Juba', 'Lubumbashi', 'Port Harcourt'], skip=['Nampula', 'Antananarivo', 'Antsiranana'], sink=[(35.95, -6.6), (13.5, 42.9), (15.2, 42.2)], river=['Nile', 'Niger', 'Congo', 'Zambezi', 'Ubangi', 'Orange', 'Limpopo'], dry=['Uele', 'Kasai', 'Vaal'], rivers=22, runs=[('Any Mediterranean seaport', ['Algiers', 'Tunis', 'Tripoli', 'Alexandria'])], course=[('Congo', 2, [(-8.27, 26.44), (-7.92, 26.97), (-7.68, 26.79), (-7.08, 27.08), (-5.61, 26.93)]), ('Congo', 2, [(0.78, 24.29), (2.15, 22.5), (1.96, 20.15), (1.56, 19.12), (0.89, 18.39), (-0.2, 18.08), (-0.4, 17.86), (-0.53, 17.74), (-0.55, 17.73), (-0.61, 17.66), (-0.62, 17.66), (-0.63, 17.65), (-0.64, 17.65), (-0.65, 17.65), (-0.66, 17.64), (-0.67, 17.62), (-0.69, 17.6), (-1.27, 16.83), (-2.16, 16.21), (-3.31, 16.23), (-3.92, 15.91), (-4.83, 14.81), (-5.29, 13.59), (-5.69, 13.57), (-5.86, 13.18), (-6.0, 12.75), (-6.05, 12.55), (-6.0, 12.35)]), ('Orange', 4, [(-30.65, 26.53), (-30.55, 25.97), (-30.61, 25.51), (-30.26, 24.98), (-29.98, 24.73), (-29.49, 23.98), (-29.07, 23.63), (-29.52, 22.85), (-28.88, 22.1), (-28.42, 21.32), (-28.65, 20.44), (-28.56, 19.55), (-28.86, 18.55), (-28.76, 17.63), (-28.03, 17.1), (-28.57, 16.49)])]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Kinshasa | 2314302 | -4.32758 | 15.31357 | 16000000 | 1111 | 45, 46, 51 | 0.36 |
| Lagos | 2332459 | 6.45407 | 3.39467 | 15388000 | 831 | 36, 41, 42 | 0.18 |
| Cairo | 360630 | 30.06263 | 31.24967 | 9606916 | 261 | 15, 16 | 0.32 |
| Johannesburg | 993800 | -26.20227 | 28.04363 | 9418183 | 1624 | 64 | 0.39 |
| Abidjan | 2293538 | 5.35444 | -4.00167 | 6321017 | 827 | 34 | 0.39 |
| Dar es Salaam | 160263 | -6.82349 | 39.26951 | 5383728 | 1162 | 56 | 0.39 |
| Alexandria | 361058 | 31.20176 | 29.91582 | 5263542 | 221 | 14 | 0.52 |
| Kano | 2335204 | 12.00012 | 8.51672 | 4910000 | 678 | 25 | 0.39 |
| Cape Town | 3369157 | -33.92584 | 18.42322 | 4772846 | 1815 | 66 | 0.60 |
| Nairobi | 184745 | -1.28333 | 36.81667 | 4397073 | 1045 | 54 | 0.53 |
| Bamako | 2460596 | 12.60915 | -7.97522 | 4227569 | 669 | 31 | 0.24 |
| Addis Ababa | 344979 | 9.02497 | 38.74689 | 3860000 | 772 | 22 | 0.05 |
| Casablanca | 2553604 | 33.58831 | -7.61138 | 3665954 | 125 | 11 | 0.53 |
| Durban | 1007311 | -29.8579 | 31.0292 | 3338026 | 1703 | 63 | 0.70 |
| Luanda | 2240449 | -8.83682 | 13.23432 | 2776168 | 1188 | 44 | 0.44 |
| Dakar | 2253354 | 14.6937 | -17.44406 | 2646503 | 626 | 32 | 0.92 |
| Mogadishu | 53654 | 2.03711 | 45.34375 | 2587183 | 932 | 55 | 0.55 |
| Ouagadougou | 2357048 | 12.36566 | -1.53388 | 2415266 | 672 | 26 | 0.40 |
| Algiers | 2507480 | 36.73225 | 3.08746 | 2364230 | 91 | 12 | 0.37 |
| Lubumbashi | 922704 | -11.66089 | 27.47938 | 2221925 | 1273 | 61 | 0.45 |
| Lusaka | 909137 | -15.40669 | 28.28713 | 2212301 | 1390 | 62 | 0.43 |
| Port Harcourt | 2324774 | 4.77742 | 7.0134 | 2120000 | 872 | 43 | 0.40 |
| Mbuji-Mayi | 209228 | -6.13603 | 23.58979 | 2101332 | 1154 | 52 | 0.26 |
| Khartoum | 379252 | 15.55177 | 32.53241 | 1974647 | 612 | 22 | 0.48 |
| Accra | 2306104 | 5.55602 | -0.1969 | 1963264 | 829 | 35 | 0.30 |
| Conakry | 2422465 | 9.53795 | -13.67729 | 1928389 | 744 | 33 | 0.41 |
| Kampala | 232422 | 0.31628 | 32.58219 | 1680600 | 1003 | 53 | 0.38 |
| Kisangani | 212730 | 0.51528 | 25.19099 | 1602144 | 999 | 52 | 0.46 |
| Harare | 890299 | -17.82772 | 31.05337 | 1542813 | 1431 | 62 | 0.22 |
| Monrovia | 2274895 | 6.30054 | -10.7969 | 1542549 | 785 | 33 | 0.68 |
| N'Djamena | 2427123 | 12.10672 | 15.0444 | 1359526 | 681 | 24 | 0.36 |
| Niamey | 2440485 | 13.51366 | 2.1098 | 1323691 | 636 | 26 | 0.32 |
| Tripoli | 2210247 | 32.88743 | 13.18733 | 1302947 | 212 | 13 | 0.74 |
| Yaoundé | 2220957 | 3.86667 | 11.51667 | 1299369 | 875 | 43 | 0.44 |
| Maputo | 1040652 | -25.96553 | 32.58322 | 1254837 | 1626 | 63 | 0.34 |
| Nouakchott | 2377450 | 18.08581 | -15.9785 | 1184530 | 509 | 32 | 0.10 |
| Lilongwe | 927967 | -13.96692 | 33.78725 | 1115815 | 1355 | 61 | 0.35 |
| Gqeberha | 964420 | -33.96109 | 25.61494 | 1050078 | 1818 | 65 | 0.26 |
| Bangui | 2389853 | 4.36122 | 18.55496 | 812407 | 879 | 23 | 0.39 |
| Tunis | 2464470 | 36.81897 | 10.16579 | 693210 | 95 | 13 | 0.49 |
| Djibouti | 223817 | 11.58901 | 43.14503 | 626512 | 696 | 21 | 0.36 |
| Nyala | 369004 | 12.04888 | 24.88069 | 565734 | 686 | 23 | 0.56 |
| Asmara | 343300 | 15.33805 | 38.93184 | 563930 | 616 | 21 | 0.14 |
| Juba | 373303 | 4.85165 | 31.58247 | 450000 | 886 | 53 | 0.37 |
| Windhoek | 3352136 | -22.55941 | 17.08323 | 386219 | 1540 | 65 | 0.31 |

## Asia (large)

67x58 hexes. Generated map, not an official sheet. 158 km from hex to hex. Ferries: Baku-Türkmenbaşy: ferry from the port of Alat, running; Mumbai-Muscat: former steamer route by Karachi, 1947-1982; Nagapattinam-Jaffna: ferry to Kankesanthurai, running with pauses since 2023; Chennai-George Town: former steamer route Madras-Penang, seen from 1956, to 1985; George Town-Medan: former ferry Penang-Belawan, years not found; Singapore-Jakarta: former steamer route Singapore-Batavia, 1925; Jakarta-Pontianak: passenger ship by Belitung, running; Surabaya-Banjarmasin: ferry, running; Surabaya-Makassar: passenger ship, running; Balikpapan-Palu: passenger ship Balikpapan-Pantoloan, running; Sandakan-Zamboanga: ferry, irregular; Cebu City-Cagayan de Oro: ferry, running; Ho Chi Minh City-Manila: former steamer route Saigon-Manila, 1966; Hong Kong-Manila: former steamer route, 1926-1932; Xiamen-Taipei: ferry Xiamen-Keelung, 2018; Shanghai-Osaka: ferry, passenger service suspended in December 2025; Busan-Fukuoka: ferry, running; Vladivostok-Donghae: ferry, by a timetable of 2023.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'asia-l': C(name='Asia (large)', box=[41.5, -9.5, 133, 55.5], km=158, n=128, serial=1, home='asia', hills=0.27, rk=3, rivers=22, river=['Yangtze', 'Huang', 'Ganges', 'Indus', 'Mekong', 'Brahmaputra', 'Euphrates', 'Tigris', 'Amur', 'Ob', 'Yenisey', 'Salween'], dry=[], near=0.5, townland=0.25, two=99, lone=99, islet=1, starts=['Baghdad', 'Riyadh', 'Tehran', 'Tashkent', 'Delhi', 'Mumbai', 'Beijing', 'Shanghai', 'Seoul', 'Bangkok', 'Singapore'], runs=[('Any city in South-West Asia', ['Istanbul', 'Izmir', 'Ankara', 'Damascus', 'Amman', 'Jeddah', 'Sanaa', 'Salalah', 'Muscat', 'Dubai', 'Riyadh', 'Basra', 'Baghdad', 'Erzurum', 'Tbilisi', 'Baku', 'Tehran', 'Isfahan', 'Shiraz', 'Bandar Abbas', 'Mashhad']), ('Any city in Central or North Asia', ['Ashgabat', 'Türkmenbaşy', 'Nukus', 'Dushanbe', 'Tashkent', 'Almaty', 'Öskemen', 'Astana', 'Aktobe', 'Yekaterinburg', 'Omsk', 'Novosibirsk', 'Krasnoyarsk', 'Irkutsk', 'Ulaanbaatar', 'Chita', 'Blagoveshchensk', 'Khabarovsk', 'Vladivostok']), ('Any city in Japan, Korea or Taiwan', ['Sapporo', 'Sendai', 'Tokyo', 'Osaka', 'Hiroshima', 'Pyongyang', 'Seoul', 'Busan', 'Fukuoka', 'Kagoshima', 'Taipei', 'Kaohsiung']), ('Any city in China', ['Xiamen', 'Hong Kong', 'Guangzhou', 'Haikou', 'Nanning', 'Kunming', 'Guiyang', 'Changsha', 'Wuhan', 'Shanghai', 'Qingdao', 'Beijing', 'Shenyang', 'Harbin', 'Manzhouli', 'Baotou', 'Zhengzhou', 'Xi’an', 'Chongqing', 'Chengdu', 'Lanzhou', 'Golmud', 'Hami', 'Ürümqi', 'Kashgar', 'Lhasa']), ('Any city in South Asia', ['Kathmandu', 'Patna', 'Delhi', 'Jaipur', 'Lahore', 'Islamabad', 'Kabul', 'Herat', 'Kandahar', 'Karachi', 'Ahmedabad', 'Mumbai', 'Nagpur', 'Hyderabad', 'Bengaluru', 'Kochi', 'Colombo', 'Jaffna', 'Chennai', 'Kolkata', 'Dhaka']), ('Any city in South-East Asia', ['Mandalay', 'Yangon', 'Bangkok', 'Vientiane', 'Hanoi', 'Da Nang', 'Ho Chi Minh City', 'Phnom Penh', 'George Town', 'Kuala Lumpur', 'Singapore', 'Medan', 'Padang', 'Palembang', 'Jakarta', 'Surabaya', 'Denpasar', 'Makassar', 'Manado', 'Palu', 'Balikpapan', 'Banjarmasin', 'Pontianak', 'Sandakan', 'Zamboanga', 'Cagayan de Oro', 'Cebu City', 'Naga', 'Manila'])], must=['Istanbul', 'Izmir', 'Ankara', 'Damascus', 'Amman', 'Jeddah', 'Sanaa', 'Salalah', 'Muscat', 'Dubai', 'Riyadh', 'Basra', 'Baghdad', 'Erzurum', 'Tbilisi', 'Baku', 'Tehran', 'Isfahan', 'Shiraz', 'Bandar Abbas', 'Mashhad', 'Ashgabat', 'Türkmenbaşy', 'Nukus', 'Dushanbe', 'Tashkent', 'Almaty', 'Öskemen', 'Astana', 'Aktobe', 'Yekaterinburg', 'Omsk', 'Novosibirsk', 'Krasnoyarsk', 'Irkutsk', 'Ulaanbaatar', 'Chita', 'Blagoveshchensk', 'Khabarovsk', 'Vladivostok', 'Sapporo', 'Sendai', 'Tokyo', 'Osaka', 'Hiroshima', 'Pyongyang', 'Seoul', 'Busan', 'Fukuoka', 'Kagoshima', 'Taipei', 'Kaohsiung', 'Xiamen', 'Hong Kong', 'Guangzhou', 'Haikou', 'Nanning', 'Kunming', 'Guiyang', 'Changsha', 'Wuhan', 'Shanghai', 'Qingdao', 'Beijing', 'Shenyang', 'Harbin', 'Manzhouli', 'Baotou', 'Zhengzhou', 'Xi’an', 'Chongqing', 'Chengdu', 'Lanzhou', 'Golmud', 'Hami', 'Ürümqi', 'Kashgar', 'Lhasa', 'Kathmandu', 'Patna', 'Delhi', 'Jaipur', 'Lahore', 'Islamabad', 'Kabul', 'Herat', 'Kandahar', 'Karachi', 'Ahmedabad', 'Mumbai', 'Nagpur', 'Hyderabad', 'Bengaluru', 'Kochi', 'Colombo', 'Jaffna', 'Chennai', 'Kolkata', 'Dhaka', 'Mandalay', 'Yangon', 'Bangkok', 'Vientiane', 'Hanoi', 'Da Nang', 'Ho Chi Minh City', 'Phnom Penh', 'George Town', 'Kuala Lumpur', 'Singapore', 'Medan', 'Padang', 'Palembang', 'Jakarta', 'Surabaya', 'Denpasar', 'Makassar', 'Manado', 'Palu', 'Balikpapan', 'Banjarmasin', 'Pontianak', 'Sandakan', 'Zamboanga', 'Cagayan de Oro', 'Cebu City', 'Naga', 'Manila'], sea=[('Baku', 'Türkmenbaşy'), ('Mumbai', 'Muscat'), ('Nagapattinam', 'Jaffna'), ('Chennai', 'George Town'), ('George Town', 'Medan'), ('Singapore', 'Jakarta'), ('Jakarta', 'Pontianak'), ('Surabaya', 'Banjarmasin'), ('Surabaya', 'Makassar'), ('Balikpapan', 'Palu'), ('Sandakan', 'Zamboanga'), ('Cebu City', 'Cagayan de Oro'), ('Ho Chi Minh City', 'Manila'), ('Hong Kong', 'Manila'), ('Xiamen', 'Taipei'), ('Shanghai', 'Osaka'), ('Busan', 'Fukuoka'), ('Vladivostok', 'Donghae City')], ferrynotes=['Baku-Türkmenbaşy: ferry from the port of Alat, running', 'Mumbai-Muscat: former steamer route by Karachi, 1947-1982', 'Nagapattinam-Jaffna: ferry to Kankesanthurai, running with pauses since 2023', 'Chennai-George Town: former steamer route Madras-Penang, seen from 1956, to 1985', 'George Town-Medan: former ferry Penang-Belawan, years not found', 'Singapore-Jakarta: former steamer route Singapore-Batavia, 1925', 'Jakarta-Pontianak: passenger ship by Belitung, running', 'Surabaya-Banjarmasin: ferry, running', 'Surabaya-Makassar: passenger ship, running', 'Balikpapan-Palu: passenger ship Balikpapan-Pantoloan, running', 'Sandakan-Zamboanga: ferry, irregular', 'Cebu City-Cagayan de Oro: ferry, running', 'Ho Chi Minh City-Manila: former steamer route Saigon-Manila, 1966', 'Hong Kong-Manila: former steamer route, 1926-1932', 'Xiamen-Taipei: ferry Xiamen-Keelung, 2018', 'Shanghai-Osaka: ferry, passenger service suspended in December 2025', 'Busan-Fukuoka: ferry, running', 'Vladivostok-Donghae: ferry, by a timetable of 2023'], sink=[(10.0, 79.3)], rise=[(9.66, 80.01), (10.5, 99.1), (11.8, 99.7), (-3.0, 119.9), (-3.8, 119.9), (-4.0, 122.3), (-2.9, 121.7), (-1.5, 120.7), (0.6, 120.8), (0.7, 122.0), (0.6, 123.1), (14.05, 122.95), (12.4, 124.8), (42.3, 140.3), (40.8, 140.4), (7.78, 122.59), (-7.4, 112.6)]),` Then corrected by hand after the reviews, with the script in `world/asia-l/`.

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Shanghai | 1796236 | 31.22222 | 121.45806 | 24874500 | 1460 | 1062 | 0.23 |
| Chongqing | 1814906 | 29.56026 | 106.55771 | 22000000 | 1720 | 1071 | 0.51 |
| Chengdu | 1815286 | 30.66667 | 104.06667 | 20937757 | 1651 | 1072 | 0.43 |
| Beijing | 1816670 | 39.9075 | 116.39723 | 18960744 | 1054 | 1064 | 0.48 |
| Guangzhou | 1809858 | 23.11667 | 113.25 | 18676605 | 1992 | 1055 | 0.52 |
| Istanbul | 745044 | 41.01384 | 28.94966 | 15701602 | 472 | 1001 | 0.02 |
| Ho Chi Minh City | 1566083 | 10.82302 | 106.62965 | 14002598 | 2727 | 1106 | 0.28 |
| Wuhan | 1791247 | 30.58333 | 114.26667 | 13739000 | 1590 | 1061 | 0.07 |
| Lahore | 1172451 | 31.558 | 74.35071 | 13004135 | 1566 | 1083 | 0.56 |
| Xi’an | 1790630 | 34.25833 | 108.92861 | 12952907 | 1452 | 1070 | 0.48 |
| Mumbai | 1275339 | 19.07283 | 72.88261 | 12691836 | 2302 | 1090 | 0.38 |
| Karachi | 1174872 | 24.8608 | 67.0104 | 11624219 | 1963 | 1088 | 0.48 |
| Delhi | 1273294 | 28.65195 | 77.23149 | 11034555 | 1769 | 1081 | 0.18 |
| Dhaka | 1185241 | 23.7104 | 90.40744 | 10356500 | 2045 | 1099 | 0.48 |
| Seoul | 1835848 | 37.566 | 126.9784 | 10349312 | 1060 | 1047 | 0.34 |
| Harbin | 2037013 | 45.75 | 126.65 | 10009854 | 655 | 1066 | 0.49 |
| Tokyo | 1850147 | 35.6895 | 139.69171 | 9733276 | 933 | 1043 | 0.18 |
| Shenyang | 2034937 | 41.79222 | 123.43278 | 9070093 | 856 | 1065 | 0.29 |
| Jakarta | 1642911 | -6.21462 | 106.84513 | 8540121 | 3666 | 1114 | 0.45 |
| Bengaluru | 1277333 | 12.97194 | 77.59369 | 8495492 | 2639 | 1093 | 0.10 |
| Hanoi | 1581130 | 21.0245 | 105.84117 | 8053663 | 2189 | 1104 | 0.48 |
| Taipei | 1668341 | 25.05306 | 121.52639 | 7871900 | 1797 | 1051 | 0.27 |
| Hong Kong | 1819729 | 22.27832 | 114.17469 | 7396076 | 2061 | 1054 | 0.37 |
| Baghdad | 98182 | 33.34058 | 44.40088 | 7216000 | 1147 | 1013 | 0.54 |
| Qingdao | 1797929 | 36.06488 | 120.38042 | 7172451 | 1258 | 1063 | 0.47 |
| Tehran | 112931 | 35.69439 | 51.42151 | 7153309 | 1151 | 1017 | 0.49 |
| Hyderabad | 1269843 | 17.38405 | 78.45636 | 6993262 | 2372 | 1092 | 0.40 |
| Zhengzhou | 1784658 | 34.75778 | 113.64861 | 6650532 | 1321 | 1069 | 0.54 |
| Ahmedabad | 1279233 | 23.02579 | 72.58727 | 6357693 | 2034 | 1089 | 0.47 |
| Nanning | 1799869 | 22.81667 | 108.31667 | 5977185 | 2057 | 1057 | 0.14 |
| Kunming | 1804651 | 25.03889 | 102.71833 | 5950578 | 1986 | 1058 | 0.45 |
| Singapore | 1880252 | 1.28967 | 103.85007 | 5638700 | 3261 | 1110 | 0.24 |
| Bangkok | 1609350 | 13.75398 | 100.50144 | 5104476 | 2588 | 1102 | 0.36 |
| Jeddah | 105343 | 21.49012 | 39.18624 | 4697000 | 1745 | 1006 | 0.67 |
| Chennai | 1264527 | 13.08784 | 80.27847 | 4681087 | 2641 | 1097 | 0.05 |
| Kolkata | 1275004 | 22.56263 | 88.36304 | 4631392 | 2178 | 1098 | 0.52 |
| Xiamen | 1790645 | 24.47979 | 118.08187 | 4617251 | 1861 | 1053 | 0.46 |
| Guiyang | 1809461 | 26.58333 | 106.71667 | 4506134 | 1854 | 1059 | 0.13 |
| Yangon | 1298824 | 16.80528 | 96.15611 | 4477638 | 2451 | 1101 | 0.28 |
| Kabul | 1138958 | 34.52813 | 69.17233 | 4434550 | 1429 | 1085 | 0.29 |
| Lanzhou | 1804430 | 36.05701 | 103.83987 | 4359446 | 1383 | 1073 | 0.37 |
| Riyadh | 108410 | 24.68773 | 46.72185 | 4205961 | 1682 | 1011 | 0.35 |
| Ürümqi | 1529102 | 43.80096 | 87.60046 | 4054000 | 971 | 1076 | 0.45 |
| Dubai | 292223 | 25.07725 | 55.30927 | 3790000 | 1822 | 1010 | 0.51 |
| Ankara | 323786 | 39.91987 | 32.85427 | 3517182 | 607 | 1003 | 0.34 |
| Busan | 1838524 | 35.10168 | 129.03004 | 3285147 | 1129 | 1048 | 0.39 |
| Pyongyang | 1871859 | 39.03385 | 125.75432 | 3222000 | 992 | 1046 | 0.12 |
| Changsha | 1815577 | 28.19874 | 112.97087 | 3093980 | 1724 | 1060 | 0.38 |
| Jaipur | 1269515 | 26.91962 | 75.78781 | 3046163 | 1902 | 1082 | 0.42 |
| Surabaya | 1625822 | -7.24917 | 112.75083 | 3018022 | 3670 | 1115 | 0.48 |
| Haikou | 1809078 | 20.03421 | 110.34651 | 3001600 | 2192 | 1056 | 0.48 |
| Izmir | 311046 | 38.41273 | 27.13838 | 2938292 | 604 | 1002 | 0.49 |
| Baotou | 2038432 | 40.6516 | 109.84389 | 2761700 | 1050 | 1068 | 0.31 |
| Osaka | 1853909 | 34.69379 | 135.50107 | 2753862 | 1065 | 1044 | 0.12 |
| Kaohsiung | 1673820 | 22.61626 | 120.31333 | 2737660 | 1931 | 1052 | 0.64 |
| Medan | 1214520 | 3.58333 | 98.66667 | 2486283 | 3190 | 1111 | 0.39 |
| Nagpur | 1262180 | 21.14631 | 79.08491 | 2405665 | 2172 | 1091 | 0.35 |
| Baku | 587084 | 40.37767 | 49.89201 | 2351300 | 884 | 1016 | 0.21 |
| Mashhad | 124665 | 36.29807 | 59.60567 | 2307177 | 1224 | 1021 | 0.44 |
| Tashkent | 1512569 | 41.26465 | 69.21627 | 1978028 | 1028 | 1026 | 0.31 |
| Almaty | 1526384 | 43.25249 | 76.9115 | 1977011 | 966 | 1027 | 0.31 |
| Sapporo | 2128295 | 43.06667 | 141.35 | 1973832 | 529 | 1041 | 0.33 |
| Sanaa | 71137 | 15.35452 | 44.20646 | 1937451 | 2215 | 1007 | 0.37 |
| Palembang | 1633070 | -2.91673 | 104.7458 | 1801367 | 3530 | 1113 | 0.40 |
| Patna | 1260086 | 25.59408 | 85.13563 | 1684297 | 1974 | 1080 | 0.41 |
| Novosibirsk | 1496747 | 55.02259 | 82.93175 | 1612833 | 366 | 1033 | 0.09 |
| Fukuoka | 1863967 | 33.6 | 130.41667 | 1612392 | 1197 | 1049 | 0.48 |
| Manila | 1701668 | 14.6042 | 120.9822 | 1600000 | 2401 | 1128 | 0.35 |
| Phnom Penh | 1821306 | 11.56245 | 104.91601 | 1573544 | 2658 | 1107 | 0.54 |
| Damascus | 170654 | 33.5102 | 36.29128 | 1569394 | 1009 | 1004 | 0.45 |
| Isfahan | 418863 | 32.65246 | 51.67462 | 1547164 | 1352 | 1018 | 0.43 |
| Astana | 1526273 | 51.1801 | 71.44598 | 1544142 | 562 | 1029 | 0.42 |
| Yekaterinburg | 1486209 | 56.85733 | 60.61529 | 1495066 | 157 | 1031 | 0.46 |
| Makassar | 1622786 | -5.14861 | 119.43194 | 1474393 | 3541 | 1117 | 0.31 |
| Kuala Lumpur | 1735161 | 3.1412 | 101.68653 | 1453975 | 3192 | 1109 | 0.23 |
| Kathmandu | 1283240 | 27.70169 | 85.3206 | 1442271 | 1841 | 1079 | 0.49 |
| Tbilisi | 611717 | 41.69143 | 44.83412 | 1331485 | 748 | 1015 | 0.30 |
| Basra | 99532 | 30.50852 | 47.7804 | 1326564 | 1416 | 1012 | 0.28 |
| Da Nang | 1583992 | 16.06778 | 108.22083 | 1276000 | 2459 | 1105 | 0.55 |
| Amman | 250441 | 31.95522 | 35.94503 | 1275857 | 1142 | 1005 | 0.43 |
| Shiraz | 115019 | 29.61031 | 52.53113 | 1249942 | 1486 | 1019 | 0.44 |
| Mandalay | 1311874 | 21.97473 | 96.08359 | 1208099 | 2183 | 1100 | 0.28 |
| Hiroshima | 1862415 | 34.4 | 132.45 | 1200754 | 1131 | 1045 | 0.16 |
| Omsk | 1496153 | 54.99244 | 73.36859 | 1172070 | 362 | 1032 | 0.39 |
| Sendai | 2111149 | 38.26667 | 140.86667 | 1096704 | 798 | 1042 | 0.54 |
| Krasnoyarsk | 1502026 | 56.03742 | 92.93136 | 1090811 | 304 | 1034 | 0.40 |
| Ashgabat | 162183 | 37.95 | 58.38333 | 1030063 | 1156 | 1022 | 0.40 |
| Zamboanga | 1679432 | 6.91028 | 122.07389 | 1018849 | 2804 | 1124 | 0.47 |
| Cebu City | 1717512 | 10.31672 | 123.89071 | 965332 | 2605 | 1126 | 0.38 |
| Padang | 1633419 | -0.94924 | 100.35427 | 942938 | 3393 | 1112 | 0.30 |
| Lhasa | 1280737 | 29.65 | 91.1 | 867900 | 1778 | 1078 | 0.52 |
| Ulaanbaatar | 2028462 | 47.90771 | 106.88324 | 844818 | 713 | 1036 | 0.31 |
| Vientiane | 1651944 | 17.96667 | 102.6 | 840940 | 2388 | 1103 | 0.39 |
| Muscat | 287286 | 23.58413 | 58.40778 | 797000 | 1957 | 1009 | 0.58 |
| Erzurum | 315368 | 39.90861 | 41.27694 | 767848 | 813 | 1014 | 0.42 |
| Cagayan de Oro | 1721080 | 8.48222 | 124.64722 | 741617 | 2739 | 1125 | 0.51 |
| Balikpapan | 1650527 | -1.26753 | 116.82887 | 695287 | 3337 | 1120 | 0.17 |
| Pontianak | 1630789 | -0.03194 | 109.325 | 686019 | 3332 | 1122 | 0.35 |
| Dushanbe | 1221874 | 38.53575 | 68.77905 | 679400 | 1229 | 1025 | 0.42 |
| Denpasar | 1645528 | -8.65 | 115.21667 | 670210 | 3738 | 1116 | 0.48 |
| Banjarmasin | 1650213 | -3.31987 | 114.59075 | 657663 | 3470 | 1121 | 0.38 |
| Colombo | 1248991 | 6.93548 | 79.84868 | 648034 | 2976 | 1095 | 0.02 |
| Kochi | 1273874 | 9.93988 | 76.26022 | 633553 | 2772 | 1094 | 0.34 |
| Irkutsk | 2023469 | 52.29566 | 104.29076 | 623869 | 443 | 1035 | 0.46 |
| Khabarovsk | 2022890 | 48.46204 | 135.0971 | 618150 | 323 | 1039 | 0.44 |
| Vladivostok | 2013348 | 43.10562 | 131.87353 | 604901 | 658 | 1040 | 0.48 |
| Islamabad | 1176615 | 33.72148 | 73.04329 | 601600 | 1499 | 1084 | 0.20 |
| Kagoshima | 1860827 | 31.56667 | 130.55 | 595049 | 1331 | 1050 | 0.25 |
| Herat | 1140026 | 34.34817 | 62.19967 | 574300 | 1359 | 1086 | 0.31 |
| Kandahar | 1138336 | 31.61332 | 65.71013 | 523300 | 1561 | 1087 | 0.22 |
| Kashgar | 1280849 | 39.46718 | 75.98675 | 506640 | 1166 | 1077 | 0.53 |
| Aktobe | 610611 | 50.27969 | 57.20718 | 500757 | 488 | 1030 | 0.37 |
| Manado | 1636544 | 1.48218 | 124.84892 | 458582 | 3142 | 1118 | 0.39 |
| Sandakan | 1734052 | 5.8402 | 118.1179 | 439050 | 2936 | 1123 | 0.39 |
| Palu | 1633034 | -0.90833 | 119.87083 | 389959 | 3273 | 1119 | 0.39 |
| Bandar Abbas | 141681 | 27.1865 | 56.2808 | 352173 | 1689 | 1020 | 0.49 |
| Chita | 2025339 | 52.04311 | 113.49171 | 349005 | 447 | 1037 | 0.25 |
| Nukus | 601294 | 42.45861 | 59.60576 | 332500 | 889 | 1024 | 0.34 |
| Öskemen | 1520316 | 49.97143 | 82.60586 | 319067 | 634 | 1028 | 0.44 |
| Hami | 1529484 | 42.83393 | 93.50601 | 246373 | 1041 | 1075 | 0.16 |
| Blagoveshchensk | 2026609 | 50.27593 | 127.52637 | 225091 | 386 | 1038 | 0.25 |
| Naga | 1698829 | 13.61917 | 123.18139 | 174931 | 2470 | 1127 | 0.45 |
| Jaffna | 1242833 | 9.66845 | 80.00742 | 169102 | 2842 | 1096 | 0.27 |
| Salalah | 286621 | 17.01505 | 54.09237 | 163140 | 2222 | 1008 | 0.48 |
| George Town | 1735106 | 5.41123 | 100.33543 | 158336 | 3057 | 1108 | 0.06 |
| Türkmenbaşy | 601594 | 40.02216 | 52.95517 | 91745 | 953 | 1023 | 0.19 |
| Manzhouli | 2035836 | 49.6 | 117.43333 | 54808 | 516 | 1067 | 0.24 |
| Golmud | 8550486 | 36.4293 | 94.82463 | 31941 | 1378 | 1074 | 0.42 |

## Asia

45x38 hexes. Generated map, not an official sheet. 235 km from hex to hex. Ferries: Busan-Fukuoka, running; Shanghai-Osaka, a line opened in July 2025, passenger service suspended in December 2025; Xiamen-Keelung (Taipei), 2018; Saigon (Ho Chi Minh City)-Manila, former steamer route, 1966; Surabaya-Banjarmasin, running; Surabaya-Makassar, passenger ship, running.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'asia': C(name='Asia', box=[41,-9.5,132,54.5], km=235, lone=3, islet=6, n=43, home='asia', hills=.27, rk=3, starts=['Shanghai', 'Beijing', 'Ho Chi Minh City', 'Singapore', 'Mumbai'], must=['Tokyo', 'Osaka', 'Fukuoka', 'Sapporo', 'Xiamen', 'Taipei', 'Delhi', 'Manila', 'Medan', 'Yangon', 'Ulan Bator', 'Istanbul', 'Ankara', 'Surabaya', 'Makassar', 'Banjarmasin', 'Novosibirsk'], skip=['Yekaterinburg', 'Sanaa'], sea=[('Busan', 'Fukuoka'), ('Shanghai', 'Osaka'), ('Xiamen', 'Taipei'), ('Ho Chi Minh City', 'Manila'), ('Surabaya', 'Banjarmasin'), ('Surabaya', 'Makassar')], two=99, river=['Yangtze', 'Huang', 'Ganges', 'Indus', 'Mekong', 'Brahmaputra', 'Euphrates'], dry=['Irtysh', 'Salween'], rivers=22, runs=[('Russia', 'Russia')], norun=['Vietnam', 'Saudi Arabia'], sink=[(34.2, 129.8), (26.3, 54.6)], rise=[(39.71667, 140.11667), (9.14011, 99.33311), (8.43333, 99.96667), (-6.7063, 108.557), (-6.99306, 110.42083), (-5.1, 119.5)], ferrynotes=['Busan-Fukuoka, running', 'Shanghai-Osaka, a line opened in July 2025, passenger service suspended in December 2025', 'Xiamen-Keelung (Taipei), 2018', 'Saigon (Ho Chi Minh City)-Manila, former steamer route, 1966', 'Surabaya-Banjarmasin, running', 'Surabaya-Makassar, passenger ship, running']),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Shanghai | 1796236 | 31.22222 | 121.45806 | 24874500 | 621 | 43, 44, 45 | 0.32 |
| Chengdu | 1815286 | 30.66667 | 104.06667 | 20937757 | 704 | 52, 53 | 0.20 |
| Beijing | 1816670 | 39.9075 | 116.39723 | 18960744 | 438 | 33, 34 | 0.38 |
| Guangzhou | 1809858 | 23.11667 | 113.25 | 18676605 | 888 | 55, 56 | 0.45 |
| Istanbul | 745044 | 41.01384 | 28.94966 | 15701602 | 182 | 12 | 0.45 |
| Ho Chi Minh City | 1566083 | 10.82302 | 106.62965 | 14002598 | 1202 | 63 | 0.35 |
| Wuhan | 1791247 | 30.58333 | 114.26667 | 13739000 | 708 | 46 | 0.50 |
| Xi’an | 1790630 | 34.25833 | 108.92861 | 12952907 | 616 | 51 | 0.48 |
| Mumbai | 1275339 | 19.07283 | 72.88261 | 12691836 | 1006 | 21 | 0.26 |
| Karachi | 1174872 | 24.8608 | 67.0104 | 11624219 | 824 | 16 | 0.24 |
| Delhi | 1273294 | 28.65195 | 77.23149 | 11034555 | 783 | 25 | 0.28 |
| Dhaka | 1185241 | 23.7104 | 90.40744 | 10356500 | 924 | 24 | 0.42 |
| Seoul | 1835848 | 37.566 | 126.9784 | 10349312 | 442 | 42 | 0.24 |
| Harbin | 2037013 | 45.75 | 126.65 | 10009854 | 260 | 35 | 0.30 |
| Tokyo | 1850147 | 35.6895 | 139.69171 | 9733276 | 402 | 36 | 0.22 |
| Jakarta | 1642911 | -6.21462 | 106.84513 | 8540121 | 1652 | 65 | 0.54 |
| Bengaluru | 1277333 | 12.97194 | 77.59369 | 8495492 | 1143 | 22 | 0.45 |
| Hanoi | 1581130 | 21.0245 | 105.84117 | 8053663 | 931 | 54 | 0.40 |
| Taipei | 1668341 | 25.05306 | 121.52639 | 7871900 | 802 | 61 | 0.49 |
| Baghdad | 98182 | 33.34058 | 44.40088 | 7216000 | 500 | 14 | 0.37 |
| Tehran | 112931 | 35.69439 | 51.42151 | 7153309 | 503 | 14 | 0.41 |
| Singapore | 1880252 | 1.28967 | 103.85007 | 5638700 | 1425 | 64 | 0.37 |
| Bangkok | 1609350 | 13.75398 | 100.50144 | 5104476 | 1153 | 23 | 0.35 |
| Jeddah | 105343 | 21.49012 | 39.18624 | 4697000 | 766 | 11 | 0.31 |
| Xiamen | 1790645 | 24.47979 | 118.08187 | 4617251 | 800 | 61 | 0.41 |
| Yangon | 1298824 | 16.80528 | 96.15611 | 4477638 | 1061 | 23 | 0.19 |
| Kabul | 1138958 | 34.52813 | 69.17233 | 4434550 | 600 | 26 | 0.09 |
| Riyadh | 108410 | 24.68773 | 46.72185 | 4205961 | 725 | 15 | 0.43 |
| Ürümqi | 1529102 | 43.80096 | 87.60046 | 4054000 | 427 | 32 | 0.40 |
| Dubai | 292223 | 25.07725 | 55.30927 | 3790000 | 773 | 15 | 0.50 |
| Ankara | 323786 | 39.91987 | 32.85427 | 3517182 | 228 | 13 | 0.38 |
| Surabaya | 1625822 | -7.24917 | 112.75083 | 3018022 | 1655 | 65 | 0.29 |
| Osaka | 1853909 | 34.69379 | 135.50107 | 2753862 | 445 | 41 | 0.39 |
| Medan | 1214520 | 3.58333 | 98.66667 | 2486283 | 1378 | 64 | 0.31 |
| Tashkent | 1512569 | 41.26465 | 69.21627 | 1978028 | 466 | 26 | 0.50 |
| Sapporo | 2128295 | 43.06667 | 141.35 | 1973832 | 175 | 36 | 0.45 |
| Novosibirsk | 1496747 | 55.02259 | 82.93175 | 1612833 | 111 | 31 | 0.43 |
| Fukuoka | 1863967 | 33.6 | 130.41667 | 1612392 | 534 | 41 | 0.40 |
| Manila | 1701668 | 14.6042 | 120.9822 | 1600000 | 1028 | 62 | 0.52 |
| Astana | 1526273 | 51.1801 | 71.44598 | 1544142 | 198 | 31 | 0.41 |
| Makassar | 1622786 | -5.14861 | 119.43194 | 1474393 | 1568 | 66 | 0.36 |
| Ulaanbaatar | 2028462 | 47.90771 | 106.88324 | 844818 | 299 | 32 | 0.36 |
| Banjarmasin | 1650213 | -3.31987 | 114.59075 | 657663 | 1520 | 66 | 0.56 |

## Australia

45x45 hexes. Generated map, not an official sheet. 100 km from hex to hex. Ferries: Geelong-Devonport, ferry, running.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'australia': C(name='Australia', box=[113,-43.8,154,-10.5], km=100, n=36, home=['AUS'], rk=5, starts=['Sydney', 'Melbourne', 'Brisbane', 'Adelaide', 'Mildura'], hills=.2, skip=['Busselton', 'Bunbury', 'Port Lincoln'], must=['Darwin', 'Katherine', 'Ceduna'], sea=[('Geelong', 'Devonport')], ferrynotes=['Geelong-Devonport, ferry, running'], runs=[('Any city in Tasmania', ['Hobart', 'Devonport']), ('Any city in the Northern Territory', ['Darwin', 'Katherine', 'Alice Springs']), ('Any city in Western Australia', ['Perth', 'Geraldton', 'Albany', 'Esperance', 'Kalgoorlie', 'Newman', 'Karratha', 'Broome']), ('Any city in South Australia', ['Adelaide', 'Whyalla', 'Ceduna', 'Mount Gambier']), ('Any city in Queensland', ['Brisbane', 'Bundaberg', 'Roma', 'Emerald', 'Rockhampton', 'Mackay', 'Townsville', 'Cairns', 'Mount Isa']), ('Any city in New South Wales', ['Sydney', 'Coffs Harbour', 'Tamworth', 'Dubbo', 'Griffith', 'Broken Hill'])]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Sydney | 2147714 | -33.86785 | 151.20732 | 5638830 | 1433 | 44, 45, 46, 51 | 0.13 |
| Melbourne | 2158177 | -37.814 | 144.96332 | 5435590 | 1607 | 62, 63, 64 | 0.34 |
| Brisbane | 2174003 | -27.46794 | 153.02809 | 2780063 | 1076 | 36 | 0.20 |
| Perth | 2063523 | -31.95224 | 115.8614 | 2384371 | 1310 | 14 | 0.33 |
| Adelaide | 2078025 | -34.92866 | 138.59863 | 1469163 | 1421 | 56 | 0.44 |
| Canberra | 2172517 | -35.28346 | 149.12807 | 367752 | 1521 | 52 | 0.33 |
| Hobart | 2163355 | -42.87936 | 147.32941 | 254930 | 1924 | 66 | 0.39 |
| Townsville | 2146142 | -19.26639 | 146.80569 | 201313 | 576 | 31 | 0.34 |
| Cairns | 2172797 | -16.92366 | 145.76613 | 153075 | 440 | 26 | 0.39 |
| Darwin | 2073124 | -12.46113 | 130.84185 | 139902 | 109 | 22 | 0.39 |
| Mackay | 2159220 | -21.15345 | 149.16554 | 84333 | 713 | 32 | 0.47 |
| Rockhampton | 2151437 | -23.38032 | 150.50595 | 81021 | 804 | 33 | 0.46 |
| Coffs Harbour | 2171085 | -30.29626 | 153.11351 | 78759 | 1255 | 41 | 0.52 |
| Bundaberg | 2173323 | -24.86621 | 152.3479 | 73747 | 941 | 35 | 0.30 |
| Tamworth | 2147497 | -31.09048 | 150.92905 | 43874 | 1299 | 42 | 0.46 |
| Dubbo | 2168305 | -32.24295 | 148.60484 | 43516 | 1341 | 43 | 0.31 |
| Wodonga | 2143285 | -36.12179 | 146.88809 | 38949 | 1519 | 53 | 0.40 |
| Geraldton | 2070998 | -28.77897 | 114.61459 | 38595 | 1129 | 15 | 0.61 |
| Albany | 2077963 | -35.02692 | 117.88369 | 35053 | 1448 | 13 | 0.26 |
| Mildura | 2157698 | -34.18551 | 142.16251 | 34565 | 1380 | 54 | 0.44 |
| Kalgoorlie | 2068823 | -30.74614 | 121.4742 | 29072 | 1181 | 11 | 0.37 |
| Devonport | 2168943 | -41.17695 | 146.35152 | 26150 | 1833 | 65 | 0.18 |
| Alice Springs | 2077895 | -23.69748 | 133.88362 | 25912 | 787 | 24 | 0.35 |
| Mount Gambier | 2156643 | -37.8318 | 140.77919 | 25591 | 1603 | 61 | 0.18 |
| Whyalla | 2058430 | -33.03268 | 137.56483 | 20880 | 1331 | 55 | 0.53 |
| Griffith | 2164422 | -34.28853 | 146.05093 | 20569 | 1428 | 53 | 0.29 |
| Mount Isa | 2065594 | -20.72523 | 139.49727 | 18317 | 613 | 25 | 0.02 |
| Broken Hill | 2173911 | -31.9652 | 141.4512 | 17456 | 1290 | 54 | 0.47 |
| Karratha | 6620339 | -20.73765 | 116.84629 | 17013 | 635 | 16 | 0.09 |
| Emerald | 2167426 | -23.52296 | 148.15784 | 14906 | 802 | 34 | 0.46 |
| Broome | 2075720 | -17.95538 | 122.23922 | 14660 | 460 | 21 | 0.34 |
| Esperance | 2071860 | -33.85919 | 121.89164 | 13883 | 1362 | 12 | 0.54 |
| Newman | 2064768 | -23.35644 | 119.73553 | 12316 | 773 | 16 | 0.29 |
| Roma | 2151187 | -26.56741 | 148.78751 | 7105 | 982 | 34 | 0.34 |
| Katherine | 2068655 | -14.46517 | 132.26347 | 5980 | 245 | 23 | 0.45 |
| Ceduna | 2074685 | -32.1266 | 133.67271 | 2091 | 1237 | 55 | 0.40 |

## The Balkans

42x49 hexes. Generated map, not an official sheet. 36 km from hex to hex. Ferries: Kavala-Mytilene, ferry, running; Piraeus (Athens)-Heraklion, ferry, running; Heraklion-Rhodes, ferry, running.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'balkans': C(name='The Balkans', box=[13.3, 34.8, 30, 48.3], km=36, n=44, home=['SVN','HRV','BIH','SRB','MNE','KOS','ALB','MKD','GRC','BGR','ROU','HUN'], rk=8, starts=['Bucharest', 'Budapest', 'Sofia', 'Zagreb', 'Cluj-Napoca', 'Sarajevo'], hills=.34, rivers=20, must=['Timişoara', 'Heraklion', 'Rijeka', 'Kavala'], skip=['Alexandroupoli', 'Corfu'], river=['Tisa', 'Sava'], dry=['Soroksari Duna'], rename={'Kavála': 'Kavala'}, sea=[('Heraklion', 'Rhodes')], seaport=['Constanţa'], ferrynotes=['Kavala-Mytilene, ferry, running', 'Piraeus (Athens)-Heraklion, ferry, running', 'Heraklion-Rhodes, ferry, running'], rise=[(40.97, 24.54)], sink=[(45.122, 14.675), (38.007, 24.42)]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Bucharest | 683506 | 44.43225 | 26.10626 | 1877155 | 619 | 45, 46, 51 | 0.43 |
| Budapest | 3054643 | 47.49835 | 19.04045 | 1741041 | 141 | 16, 21, 22 | 0.26 |
| Belgrade | 792680 | 44.80401 | 20.46513 | 1273651 | 564 | 41, 42 | 0.36 |
| Sofia | 727011 | 42.69751 | 23.32415 | 1152556 | 865 | 55 | 0.55 |
| Sarajevo | 3191281 | 43.84864 | 18.35644 | 696731 | 685 | 31 | 0.43 |
| Athens | 264371 | 37.98376 | 23.72784 | 664046 | 1579 | 63 | 0.34 |
| Zagreb | 3186886 | 45.81444 | 15.97798 | 663592 | 386 | 24 | 0.16 |
| Pristina | 786714 | 42.67272 | 21.16688 | 550000 | 901 | 35 | 0.46 |
| Skopje | 785842 | 41.99646 | 21.43141 | 474889 | 986 | 34 | 0.26 |
| Tirana | 3183875 | 41.32744 | 19.81866 | 418495 | 1066 | 33 | 0.21 |
| Iaşi | 675810 | 47.16667 | 27.6 | 378954 | 201 | 11 | 0.26 |
| Plovdiv | 728193 | 42.15387 | 24.75001 | 329489 | 952 | 54 | 0.23 |
| Varna | 726050 | 43.21912 | 27.91024 | 318737 | 791 | 53 | 0.17 |
| Constanţa | 680963 | 44.18073 | 28.63432 | 317832 | 624 | 52 | 0.39 |
| Thessaloniki | 734077 | 40.64072 | 22.93493 | 317778 | 1200 | 56 | 0.34 |
| Cluj-Napoca | 681290 | 46.76667 | 23.6 | 286598 | 277 | 14 | 0.18 |
| Ljubljana | 3196359 | 46.05108 | 14.50513 | 272220 | 341 | 25 | 0.51 |
| Braşov | 683844 | 45.64861 | 25.60613 | 253200 | 449 | 12 | 0.42 |
| Timişoara | 665087 | 45.75372 | 21.22571 | 250849 | 440 | 43 | 0.46 |
| Niš | 787657 | 43.32472 | 21.90333 | 250000 | 777 | 36 | 0.35 |
| Podgorica | 3193044 | 42.44124 | 19.26309 | 236852 | 897 | 32 | 0.28 |
| Craiova | 680332 | 44.31667 | 23.8 | 234140 | 655 | 44 | 0.38 |
| Banja Luka | 3204541 | 44.77879 | 17.20629 | 221106 | 557 | 26 | 0.56 |
| Galaţi | 677697 | 45.43687 | 28.05028 | 217851 | 455 | 52 | 0.38 |
| Târgu Mureş | 665004 | 46.54245 | 24.55747 | 212752 | 279 | 13 | 0.50 |
| Burgas | 732770 | 42.50651 | 27.46886 | 210646 | 874 | 53 | 0.49 |
| Debrecen | 721472 | 47.53167 | 21.62444 | 202402 | 146 | 15 | 0.24 |
| Patras | 255683 | 38.2462 | 21.73508 | 168034 | 1533 | 62 | 0.25 |
| Szeged | 715429 | 46.253 | 20.14824 | 160766 | 354 | 43 | 0.53 |
| Miskolc | 717582 | 48.10327 | 20.77806 | 154521 | 60 | 15 | 0.46 |
| Split | 3190261 | 43.50891 | 16.43915 | 149830 | 723 | 26 | 0.43 |
| Kragujevac | 789128 | 44.01667 | 20.91667 | 147473 | 691 | 36 | 0.29 |
| Larissa | 258576 | 39.62847 | 22.42112 | 146926 | 1324 | 61 | 0.31 |
| Pécs | 3046526 | 46.07617 | 18.22814 | 145347 | 349 | 23 | 0.44 |
| Piteşti | 670609 | 44.85 | 24.86667 | 141275 | 573 | 44 | 0.47 |
| Heraklion | 261745 | 35.32787 | 25.14341 | 137154 | 2003 | 66 | 0.44 |
| Sibiu | 667268 | 45.8 | 24.15 | 134309 | 404 | 13 | 0.42 |
| Győr | 3052009 | 47.68333 | 17.63512 | 129301 | 96 | 23 | 0.52 |
| Rijeka | 3191648 | 45.32673 | 14.44241 | 107964 | 425 | 25 | 0.25 |
| Pleven | 728203 | 43.41791 | 24.61666 | 90209 | 783 | 54 | 0.48 |
| Ioannina | 261779 | 39.66341 | 20.85187 | 65574 | 1320 | 61 | 0.40 |
| Rhodes | 400666 | 36.43556 | 28.22199 | 56128 | 1801 | 65 | 0.10 |
| Kavala | 735861 | 40.93959 | 24.40687 | 54027 | 1161 | 56 | 0.50 |
| Mytilene | 256866 | 39.10772 | 26.55529 | 28322 | 1418 | 64 | 0.15 |

## Brazil

43x49 hexes. Generated map, not an official sheet. 106 km from hex to hex.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others).

Settings: `'brazil': C(name='Brazil', box=[-74,-34,-34,5.6], km=106, n=43, home=['BRA'], rk=4, starts=['Palmas', 'Belo Horizonte', 'Rio de Janeiro', 'Londrina'], rivers=22, seaport=['São Luís'], course=[('Tocantins', 4, [(-2.676, -49.67), (-2.684, -49.678), (-2.691, -49.683), (-2.719, -49.716), (-2.731, -49.725), (-2.743, -49.731), (-2.756, -49.732), (-2.835, -49.729), (-2.851, -49.723), (-2.88, -49.705), (-2.895, -49.697), (-2.91, -49.694), (-2.938, -49.698), (-2.954, -49.698), (-2.98, -49.689), (-3.006, -49.689), (-3.015, -49.687), (-3.026, -49.681), (-3.049, -49.665), (-3.061, -49.659), (-3.077, -49.657), (-3.108, -49.657), (-3.165, -49.641), (-3.203, -49.636), (-3.21, -49.636), (-3.216, -49.637), (-3.233, -49.643), (-3.249, -49.645), (-3.264, -49.642), (-3.294, -49.634), (-3.31, -49.633), (-3.337, -49.641), (-3.351, -49.644), (-3.368, -49.644), (-3.376, -49.643), (-3.383, -49.64), (-3.401, -49.63), (-3.408, -49.628), (-3.421, -49.631), (-3.446, -49.641), (-3.46, -49.644), (-3.525, -49.642), (-3.557, -49.645), (-3.612, -49.672), (-3.769, -49.704), (-3.798, -49.704), (-3.826, -49.688), (-3.835, -49.687), (-3.835, -49.687), (-3.855, -49.676), (-3.956, -49.651), (-4.008, -49.644), (-4.04, -49.645), (-4.104, -49.652), (-4.172, -49.654), (-4.252, -49.644), (-4.336, -49.623), (-4.436, -49.562), (-4.517, -49.534), (-4.593, -49.511), (-4.66, -49.488), (-4.737, -49.474), (-4.799, -49.467), (-4.866, -49.462), (-4.921, -49.438), (-4.956, -49.406), (-5.059, -49.373), (-5.095, -49.353), (-5.175, -49.315), (-5.201, -49.297), (-5.231, -49.277), (-5.262, -49.261), (-5.296, -49.238), (-5.318, -49.215), (-5.333, -49.195), (-5.346, -49.174), (-5.344, -49.138), (-5.328, -49.083), (-5.324, -49.031), (-5.322, -49.018), (-5.313, -49.0), (-5.302, -48.976), (-5.303, -48.937), (-5.355, -48.723), (-5.314, -48.689), (-5.308, -48.678), (-5.304, -48.641), (-5.308, -48.622), (-5.325, -48.613), (-5.329, -48.609), (-5.322, -48.6), (-5.308, -48.586), (-5.301, -48.582), (-5.234, -48.555), (-5.217, -48.543), (-5.205, -48.531), (-5.187, -48.498), (-5.174, -48.459), (-5.166, -48.416), (-5.164, -48.338), (-5.167, -48.333), (-5.171, -48.329), (-5.182, -48.313), (-5.257, -48.153), (-5.266, -48.113), (-5.267, -48.065), (-5.26, -48.044), (-5.237, -48.019), (-5.232, -48.0), (-5.233, -47.978), (-5.24, -47.939), (-5.253, -47.9), (-5.264, -47.88), (-5.281, -47.865), (-5.304, -47.859), (-5.35, -47.858), (-5.369, -47.852), (-5.383, -47.839), (-5.39, -47.818), (-5.389, -47.796), (-5.383, -47.76), (-5.386, -47.74), (-5.392, -47.723), (-5.446, -47.627), (-5.462, -47.609), (-5.47, -47.594), (-5.475, -47.554), (-5.479, -47.537), (-5.498, -47.515), (-5.527, -47.497), (-5.589, -47.469), (-5.743, -47.483), (-5.749, -47.479), (-5.767, -47.455), (-5.776, -47.45), (-5.785, -47.445), (-5.794, -47.443), (-5.805, -47.442), (-5.816, -47.44), (-5.829, -47.43), (-5.848, -47.426), (-5.86, -47.418), (-5.87, -47.414), (-5.911, -47.414), (-5.975, -47.426), (-6.104, -47.426), (-6.14, -47.416), (-6.161, -47.414), (-6.181, -47.409), (-6.214, -47.382), (-6.234, -47.373), (-6.277, -47.377), (-6.35, -47.41), (-6.384, -47.4), (-6.434, -47.42), (-6.456, -47.42), (-6.479, -47.407), (-6.495, -47.416), (-6.528, -47.442), (-6.544, -47.45), (-6.559, -47.452), (-6.596, -47.455), (-6.662, -47.48), (-6.698, -47.488), (-6.733, -47.476), (-6.763, -47.489), (-6.79, -47.495), (-6.853, -47.497), (-6.859, -47.496), (-6.867, -47.493), (-6.874, -47.49), (-6.88, -47.486), (-6.888, -47.483), (-6.897, -47.484), (-6.906, -47.487), (-6.965, -47.501), (-6.983, -47.503), (-7.009, -47.514), (-7.069, -47.585), (-7.159, -47.64), (-7.146, -47.686), (-7.162, -47.725), (-7.193, -47.741), (-7.227, -47.716), (-7.247, -47.678), (-7.264, -47.661), (-7.309, -47.645), (-7.3, -47.626), (-7.28, -47.604), (-7.268, -47.589), (-7.271, -47.549), (-7.281, -47.513), (-7.302, -47.486), (-7.34, -47.476), (-7.382, -47.489), (-7.403, -47.521), (-7.419, -47.56), (-7.446, -47.592), (-7.466, -47.605), (-7.485, -47.622), (-7.504, -47.632), (-7.536, -47.618), (-7.549, -47.62), (-7.573, -47.626), (-7.61, -47.626), (-7.647, -47.636), (-7.674, -47.655), (-7.695, -47.68), (-7.766, -47.799), (-7.8, -47.916), (-7.806, -47.925), (-7.814, -47.931), (-7.827, -47.935), (-7.902, -47.943), (-7.921, -47.948), (-7.937, -47.955), (-7.953, -47.961), (-7.989, -47.961), (-8.009, -47.963), (-8.028, -47.963), (-8.042, -47.955), (-8.066, -47.973), (-8.081, -48.001), (-8.089, -48.035), (-8.086, -48.111), (-8.091, -48.125), (-8.104, -48.14), (-8.117, -48.151), (-8.131, -48.161), (-8.145, -48.169), (-8.159, -48.174), (-8.179, -48.176), (-8.213, -48.164), (-8.376, -48.139), (-8.385, -48.13), (-8.39, -48.113), (-8.404, -48.101), (-8.421, -48.094), (-8.44, -48.092), (-8.461, -48.094), (-8.486, -48.099), (-8.506, -48.111), (-8.515, -48.13), (-8.525, -48.143), (-8.549, -48.148), (-8.577, -48.148), (-8.614, -48.144), (-8.65, -48.135), (-8.669, -48.133), (-8.681, -48.134), (-8.704, -48.14), (-8.714, -48.14), (-8.726, -48.137), (-8.744, -48.125), (-8.755, -48.12), (-8.78, -48.12), (-8.821, -48.141), (-8.856, -48.15), (-8.894, -48.168), (-8.912, -48.174), (-9.015, -48.191), (-9.03, -48.198), (-9.13, -48.279), (-9.285, -48.357), (-9.327, -48.369), (-9.543, -48.38), (-9.605, -48.404), (-9.628, -48.407), (-9.644, -48.403), (-9.657, -48.393), (-9.668, -48.382), (-9.68, -48.373), (-9.699, -48.368), (-9.765, -48.366), (-9.773, -48.369), (-9.779, -48.373), (-9.786, -48.376), (-9.796, -48.373), (-9.802, -48.368), (-9.81, -48.354), (-9.817, -48.346), (-9.824, -48.341), (-9.841, -48.335), (-9.848, -48.329), (-9.856, -48.326), (-9.867, -48.33), (-9.879, -48.336), (-9.889, -48.339), (-9.901, -48.348), (-9.913, -48.365), (-9.925, -48.378), (-9.94, -48.373), (-9.967, -48.368), (-9.995, -48.347), (-10.027, -48.334), (-10.063, -48.353), (-10.081, -48.375), (-10.091, -48.385), (-10.146, -48.415), (-10.178, -48.428), (-10.194, -48.431), (-10.21, -48.429), (-10.228, -48.421), (-10.235, -48.415), (-10.241, -48.407), (-10.249, -48.402), (-10.263, -48.401), (-10.287, -48.417), (-10.297, -48.421), (-10.326, -48.42), (-10.338, -48.421), (-10.365, -48.435), (-10.386, -48.438), (-10.426, -48.438), (-10.448, -48.442), (-10.491, -48.46), (-10.514, -48.463), (-10.533, -48.452), (-10.549, -48.439), (-10.573, -48.426), (-10.598, -48.417), (-10.619, -48.414), (-10.637, -48.418), (-10.668, -48.431), (-10.691, -48.435), (-10.708, -48.431), (-10.762, -48.407), (-10.805, -48.402), (-10.847, -48.409), (-10.887, -48.428), (-10.92, -48.456), (-10.931, -48.471), (-10.947, -48.501), (-10.958, -48.514), (-10.966, -48.519), (-10.989, -48.531), (-11.004, -48.548), (-11.027, -48.564), (-11.037, -48.567), (-11.047, -48.562), (-11.074, -48.541), (-11.082, -48.538), (-11.103, -48.536), (-11.203, -48.505), (-11.212, -48.5), (-11.243, -48.467), (-11.253, -48.462), (-11.309, -48.46), (-11.331, -48.462), (-11.342, -48.468), (-11.361, -48.479), (-11.378, -48.493), (-11.386, -48.507), (-11.387, -48.553), (-11.393, -48.573), (-11.406, -48.586), (-11.427, -48.59), (-11.446, -48.586), (-11.466, -48.584), (-11.486, -48.596), (-11.515, -48.622), (-11.523, -48.633), (-11.528, -48.644), (-11.531, -48.655), (-11.535, -48.666), (-11.544, -48.675), (-11.544, -48.668), (-11.557, -48.665), (-11.579, -48.656), (-11.589, -48.654), (-11.691, -48.654), (-11.705, -48.651), (-11.715, -48.643), (-11.722, -48.634), (-11.729, -48.627), (-11.753, -48.615), (-11.804, -48.602), (-11.851, -48.583), (-11.856, -48.575), (-11.858, -48.562), (-11.864, -48.557), (-11.934, -48.532), (-12.058, -48.511), (-12.079, -48.505), (-12.122, -48.487), (-12.143, -48.483), (-12.169, -48.482), (-12.19, -48.476), (-12.208, -48.464), (-12.222, -48.442), (-12.253, -48.333), (-12.27, -48.305), (-12.305, -48.274), (-12.349, -48.251), (-12.394, -48.246), (-12.435, -48.271), (-12.442, -48.259), (-12.453, -48.231), (-12.462, -48.223), (-12.476, -48.223), (-12.499, -48.239), (-12.513, -48.243), (-12.53, -48.245), (-12.542, -48.252), (-12.549, -48.264), (-12.551, -48.281), (-12.559, -48.292), (-12.576, -48.285), (-12.605, -48.264), (-12.605, -48.273), (-12.613, -48.291), (-12.614, -48.288), (-12.614, -48.285), (-12.615, -48.284), (-12.619, -48.284), (-12.641, -48.29), (-12.663, -48.29), (-12.68, -48.283), (-12.688, -48.267), (-12.691, -48.242), (-12.701, -48.242), (-12.714, -48.25), (-12.729, -48.25), (-12.733, -48.243), (-12.733, -48.234), (-12.735, -48.226), (-12.747, -48.223), (-12.756, -48.226), (-12.767, -48.232), (-12.778, -48.235), (-12.788, -48.233), (-12.801, -48.223), (-12.86, -48.195), (-12.902, -48.182), (-12.945, -48.174), (-12.956, -48.17), (-12.978, -48.152), (-12.989, -48.147), (-12.995, -48.147), (-13.013, -48.153), (-13.024, -48.154), (-13.046, -48.151), (-13.067, -48.144), (-13.086, -48.142), (-13.119, -48.16), (-13.161, -48.172), (-13.182, -48.181), (-13.192, -48.175), (-13.206, -48.174), (-13.219, -48.179), (-13.23, -48.187), (-13.254, -48.178), (-13.28, -48.179), (-13.309, -48.185), (-13.339, -48.187), (-13.4, -48.175), (-13.428, -48.178), (-13.442, -48.202), (-13.422, -48.202), (-13.422, -48.209), (-13.442, -48.215), (-13.459, -48.214), (-13.473, -48.206), (-13.484, -48.195), (-13.502, -48.165), (-13.504, -48.157), (-13.509, -48.15), (-13.53, -48.14), (-13.538, -48.133), (-13.539, -48.124), (-13.538, -48.097), (-13.541, -48.092), (-13.582, -48.092), (-13.604, -48.096), (-13.618, -48.105), (-13.628, -48.116), (-13.64, -48.127), (-13.654, -48.131), (-13.678, -48.135), (-13.702, -48.135), (-13.741, -48.124), (-13.757, -48.14), (-13.778, -48.181), (-13.794, -48.195), (-13.817, -48.209), (-13.837, -48.226), (-13.846, -48.246), (-13.843, -48.265), (-13.826, -48.288), (-13.819, -48.305), (-13.819, -48.342), (-13.821, -48.352), (-13.828, -48.357), (-13.838, -48.359), (-13.85, -48.36), (-13.864, -48.356), (-13.928, -48.325), (-13.939, -48.335), (-13.955, -48.339), (-13.963, -48.346), (-13.966, -48.352), (-13.97, -48.377), (-13.975, -48.385), (-13.999, -48.412), (-14.004, -48.425), (-14.007, -48.444), (-14.017, -48.46), (-14.031, -48.472), (-14.049, -48.476), (-14.062, -48.482), (-14.117, -48.52), (-14.12, -48.529), (-14.114, -48.548), (-14.156, -48.595), (-14.164, -48.608), (-14.166, -48.624), (-14.159, -48.665), (-14.157, -48.671), (-14.146, -48.686), (-14.144, -48.701), (-14.141, -48.709), (-14.133, -48.712), (-14.124, -48.711), (-14.116, -48.713), (-14.113, -48.726), (-14.111, -48.731), (-14.105, -48.736), (-14.098, -48.74), (-14.093, -48.743), (-14.1, -48.75), (-14.116, -48.759), (-14.121, -48.764), (-14.122, -48.772), (-14.12, -48.794), (-14.124, -48.798), (-14.138, -48.804), (-14.14, -48.818), (-14.134, -48.85), (-14.138, -48.864), (-14.146, -48.876), (-14.158, -48.886), (-14.198, -48.913), (-14.203, -48.918), (-14.205, -48.927), (-14.217, -48.949), (-14.223, -48.956), (-14.238, -48.967), (-14.272, -48.987), (-14.288, -49.0), (-14.295, -49.01), (-14.298, -49.019), (-14.302, -49.025), (-14.313, -49.025), (-14.315, -49.02), (-14.336, -48.993), (-14.35, -48.989), (-14.415, -48.983), (-14.434, -48.986), (-14.449, -48.993), (-14.461, -49.003), (-14.47, -49.017), (-14.481, -49.015), (-14.51, -49.018), (-14.525, -49.017), (-14.536, -49.011), (-14.545, -49.003), (-14.552, -49.004), (-14.559, -49.025), (-14.569, -49.02), (-14.576, -49.022), (-14.582, -49.025), (-14.593, -49.025), (-14.597, -49.022), (-14.6, -49.017), (-14.605, -49.013), (-14.614, -49.01), (-14.601, -49.027), (-14.618, -49.03), (-14.672, -49.025), (-14.68, -49.023), (-14.69, -49.019), (-14.7, -49.018), (-14.71, -49.025), (-14.711, -49.032), (-14.708, -49.038), (-14.704, -49.045), (-14.702, -49.052), (-14.705, -49.057), (-14.715, -49.066), (-14.717, -49.069), (-14.729, -49.113), (-14.726, -49.12), (-14.734, -49.126), (-14.734, -49.137), (-14.73, -49.155), (-14.737, -49.163), (-14.746, -49.169), (-14.754, -49.175), (-14.762, -49.2), (-14.771, -49.199), (-14.792, -49.182), (-14.803, -49.201), (-14.823, -49.224), (-14.837, -49.244), (-14.827, -49.258), (-14.834, -49.271), (-14.842, -49.273), (-14.851, -49.27), (-14.861, -49.271), (-14.869, -49.278), (-14.882, -49.293), (-14.888, -49.299), (-14.964, -49.316), (-14.973, -49.328), (-15.018, -49.351), (-15.035, -49.364), (-15.064, -49.392), (-15.078, -49.4), (-15.094, -49.408), (-15.091, -49.412), (-15.089, -49.415), (-15.088, -49.418), (-15.086, -49.422), (-15.101, -49.428), (-15.105, -49.439), (-15.1, -49.466), (-15.104, -49.477), (-15.112, -49.485), (-15.12, -49.495), (-15.121, -49.511), (-15.135, -49.504), (-15.135, -49.497), (-15.133, -49.487), (-15.144, -49.487), (-15.159, -49.495), (-15.17, -49.511), (-15.162, -49.518), (-15.17, -49.533), (-15.177, -49.544), (-15.188, -49.55), (-15.223, -49.554), (-15.258, -49.563), (-15.275, -49.565), (-15.352, -49.592), (-15.368, -49.586), (-15.378, -49.589), (-15.389, -49.599), (-15.402, -49.606), (-15.404, -49.592), (-15.412, -49.588), (-15.422, -49.587), (-15.433, -49.583), (-15.441, -49.57), (-15.441, -49.562), (-15.439, -49.555), (-15.443, -49.545), (-15.456, -49.545), (-15.477, -49.536), (-15.496, -49.524), (-15.505, -49.515), (-15.51, -49.498), (-15.521, -49.48), (-15.535, -49.465), (-15.546, -49.456), (-15.564, -49.45), (-15.602, -49.442), (-15.618, -49.432), (-15.683, -49.367), (-15.685, -49.384), (-15.697, -49.388), (-15.711, -49.38), (-15.717, -49.364), (-15.709, -49.328), (-15.712, -49.319), (-15.731, -49.326), (-15.731, -49.319), (-15.722, -49.307), (-15.732, -49.286), (-15.751, -49.266), (-15.768, -49.258), (-15.794, -49.252), (-15.854, -49.209), (-15.909, -49.19), (-15.926, -49.179)])], river=['Madeira'], dry=['Negro'], norun=['France','Colombia','Guyana','Venezuela'], sink=[(-33.12, -52.63)], must=['Recife','Natal','Brasília','Goiânia','Vitória','Marabá','Florianópolis','Chapecó','Pelotas','Cascavel','Porangatu','Salinas','Montes Claros','Vitória da Conquista','Vilhena','Juazeiro do Norte','Petrolina','Barreiras'], skip=['Serra','Vila Velha','Cariacica','Parauapebas','Uruguaiana','Foz do Iguaçu','Tabatinga','São Gabriel da Cachoeira','Cruzeiro do Sul']),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| São Paulo | 3448439 | -23.5475 | -46.63611 | 12400232 | 1533 | 26, 31, 32, 33 | 0.20 |
| Rio de Janeiro | 3451190 | -22.90642 | -43.18223 | 6747815 | 1494 | 63, 64, 65 | 0.33 |
| Belo Horizonte | 3470127 | -19.92083 | -43.93778 | 2721564 | 1364 | 62 | 0.49 |
| Salvador | 3450554 | -12.97563 | -38.49096 | 2711840 | 983 | 55 | 0.41 |
| Fortaleza | 3399415 | -3.71722 | -38.54306 | 2400000 | 510 | 46 | 0.11 |
| Manaus | 3663517 | -3.10194 | -60.025 | 2219580 | 445 | 12 | 0.10 |
| Brasília | 3469058 | -15.77972 | -47.92972 | 2207718 | 1102 | 36 | 0.34 |
| Curitiba | 3464975 | -25.42778 | -49.27306 | 1948626 | 1616 | 25 | 0.26 |
| Recife | 3390760 | -8.05389 | -34.88111 | 1653461 | 729 | 52 | 0.64 |
| Goiânia | 3462377 | -16.67861 | -49.25389 | 1536097 | 1144 | 35 | 0.36 |
| Belém | 3405870 | -1.45583 | -48.50444 | 1499641 | 371 | 44 | 0.06 |
| Porto Alegre | 3452925 | -30.03283 | -51.23019 | 1488252 | 1872 | 23 | 0.49 |
| Maceió | 3395981 | -9.66583 | -35.73528 | 1031597 | 814 | 53 | 0.57 |
| São Luís | 3388368 | -2.52972 | -44.30278 | 917237 | 418 | 45 | 0.35 |
| Campo Grande | 3467747 | -20.44278 | -54.64639 | 906092 | 1353 | 16 | 0.13 |
| Natal | 3394023 | -5.795 | -35.20944 | 896708 | 643 | 51 | 0.11 |
| Teresina | 3386496 | -5.08917 | -42.80194 | 871126 | 549 | 45 | 0.50 |
| Uberlândia | 3445831 | -18.91861 | -48.27722 | 754954 | 1273 | 34 | 0.46 |
| Ribeirão Preto | 3451328 | -21.1775 | -47.81028 | 698642 | 1403 | 34 | 0.33 |
| Aracaju | 3471872 | -10.91111 | -37.07167 | 664908 | 899 | 53 | 0.32 |
| Cuiabá | 3465038 | -15.59611 | -56.09667 | 618124 | 1094 | 15 | 0.37 |
| Londrina | 3458449 | -23.31028 | -51.16278 | 581382 | 1486 | 21 | 0.36 |
| Porto Velho | 3662762 | -8.76194 | -63.90389 | 548952 | 741 | 13 | 0.47 |
| Macapá | 3396016 | 0.03889 | -51.06639 | 512902 | 282 | 43 | 0.37 |
| Florianópolis | 3463237 | -27.59667 | -48.54917 | 508826 | 1746 | 24 | 0.46 |
| Montes Claros | 3456814 | -16.735 | -43.86167 | 437601 | 1192 | 61 | 0.27 |
| Boa Vista | 3664980 | 2.81972 | -60.67333 | 419652 | 143 | 11 | 0.38 |
| Rio Branco | 3662574 | -9.97472 | -67.81 | 419452 | 823 | 13 | 0.55 |
| Petrolina | 3392242 | -9.39861 | -40.50083 | 418444 | 809 | 54 | 0.23 |
| Vitória da Conquista | 3444914 | -14.86611 | -40.83944 | 396613 | 1109 | 56 | 0.35 |
| Cascavel | 3466779 | -24.95583 | -53.45528 | 368195 | 1570 | 22 | 0.40 |
| Santarém | 3389353 | -2.44306 | -54.70833 | 360871 | 407 | 43 | 0.10 |
| Pelotas | 3454244 | -31.76997 | -52.34101 | 336150 | 1957 | 23 | 0.40 |
| Vitória | 3444924 | -20.31944 | -40.33778 | 312656 | 1367 | 66 | 0.32 |
| Palmas | 3474574 | -10.16745 | -48.32766 | 306296 | 801 | 41 | 0.49 |
| Juazeiro do Norte | 3397147 | -7.21306 | -39.31528 | 305531 | 681 | 54 | 0.32 |
| Marabá | 3395503 | -5.38146 | -49.13232 | 283542 | 585 | 42 | 0.28 |
| Chapecó | 3466296 | -27.09639 | -52.61833 | 282648 | 1699 | 22 | 0.05 |
| Sinop | 6318696 | -11.86417 | -55.5025 | 223780 | 922 | 14 | 0.46 |
| Barreiras | 3470583 | -12.15278 | -44.99 | 171634 | 933 | 56 | 0.06 |
| Vilhena | 3924679 | -12.74056 | -60.14583 | 109651 | 961 | 14 | 0.28 |
| Porangatu | 3453014 | -13.44083 | -49.14861 | 45632 | 972 | 41 | 0.47 |
| Salinas | 3450671 | -16.17028 | -42.29028 | 40178 | 1151 | 61 | 0.10 |

## British Isles

38x49 hexes. Generated map, not an official sheet. 23.5 km from hex to hex. Ferries: Holyhead-Dublin; Pembroke Dock-Rosslare (Wexford); Heysham-Douglas; Stranraer-Belfast (until 2011).

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'british-isles': C(noseaport=['Carlisle'], name='British Isles', box=[-10.7,49.9,1.9,58.8], km=23.5, n=44, home=['GBR','IRL','IMN'], rk=9, starts=['London', 'Birmingham', 'Dublin', 'Manchester', 'Bristol', 'Belfast', 'Newcastle upon Tyne'], hills=.24, small=1, must=['Bristol', 'Cardiff', 'Manchester', 'Liverpool', 'Nottingham', 'Preston', 'Penzance', 'Holyhead', 'Margate'], skip=['Redruth', 'Blackpool', 'Barrow in Furness', 'Fylde', 'Southend-on-Sea', 'Stornoway'], sea=[('Holyhead', 'Dublin'), ('Stranraer', 'Belfast'), ('Heysham', 'Douglas'), ('Pembroke Dock', 'Wexford')], rise=[(54.902, -5.027), (51.588, -2.998)], sink=[(54.55, -5.63)], rename={'Derry': 'Derry/Londonderry'}, runs=[('Any city in Scotland', ['Glasgow', 'Edinburgh', 'Dundee', 'Aberdeen', 'Inverness'])], ferrynotes=['Holyhead-Dublin', 'Pembroke Dock-Rosslare (Wexford)', 'Heysham-Douglas', 'Stranraer-Belfast (until 2011)'], course=[('Trent', 8, [(53.04, -2.164), (52.979, -2.196), (52.932, -2.166), (52.886, -2.105), (52.851, -2.035), (52.805, -1.982), (52.765, -1.88), (52.765, -1.794), (52.759, -1.713), (52.799, -1.653), (52.865, -1.56), (52.86, -1.408), (52.894, -1.296), (52.916, -1.222), (52.974, -1.101), (52.969, -1.052), (52.994, -1.029), (53.058, -0.912), (53.126, -0.803), (53.279, -0.768), (53.323, -0.745), (53.363, -0.763), (53.37, -0.774), (53.38, -0.78), (53.396, -0.774), (53.42, -0.789), (53.44, -0.802), (53.483, -0.78), (53.543, -0.739), (53.692, -0.706), (53.7, -0.6), (53.71, -0.45), (53.715, -0.3)])]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| London | 2643743 | 51.50853 | -0.12574 | 8961989 | 1513 | 41, 42, 43, 44 | 0.46 |
| Birmingham | 2655603 | 52.48142 | -1.89983 | 1157603 | 1318 | 31, 32 | 0.41 |
| Dublin | 2964574 | 53.33306 | -6.24889 | 1024027 | 1154 | 62, 63 | 0.48 |
| Glasgow | 2648579 | 55.86515 | -4.25763 | 626410 | 627 | 14 | 0.17 |
| Manchester | 2643123 | 53.48095 | -2.23743 | 568996 | 1126 | 24 | 0.34 |
| Sheffield | 2638077 | 53.38297 | -1.4659 | 556500 | 1167 | 25 | 0.44 |
| Leeds | 2644688 | 53.79648 | -1.54785 | 536280 | 1052 | 22 | 0.30 |
| Edinburgh | 2650225 | 55.95206 | -3.19648 | 514990 | 630 | 13 | 0.33 |
| Liverpool | 2644210 | 53.41058 | -2.97794 | 496770 | 1124 | 23 | 0.50 |
| Bristol | 2654675 | 51.45523 | -2.59665 | 479024 | 1544 | 52 | 0.14 |
| Cardiff | 2653822 | 51.48 | -3.18 | 372089 | 1542 | 52 | 0.35 |
| Belfast | 2655984 | 54.59682 | -5.92541 | 348005 | 888 | 65 | 0.07 |
| Nottingham | 2641170 | 52.9536 | -1.15047 | 323632 | 1244 | 26 | 0.18 |
| Reading | 2639577 | 51.45625 | -0.97113 | 318014 | 1549 | 51 | 0.15 |
| Hull | 2645425 | 53.7446 | -0.33525 | 314018 | 1056 | 21 | 0.48 |
| Preston | 2639912 | 53.76282 | -2.70452 | 313332 | 1049 | 23 | 0.48 |
| Swansea | 2636432 | 51.62079 | -3.94323 | 300352 | 1502 | 53 | 0.49 |
| Newcastle upon Tyne | 2641673 | 54.97328 | -1.61396 | 300125 | 824 | 16 | 0.24 |
| Brighton | 2654710 | 50.82838 | -0.13947 | 283870 | 1665 | 45 | 0.18 |
| Southampton | 2637487 | 50.90395 | -1.40428 | 269781 | 1661 | 46 | 0.19 |
| Plymouth | 2640194 | 50.37153 | -4.14305 | 260203 | 1768 | 55 | 0.49 |
| Stoke-on-Trent | 2636841 | 53.00415 | -2.18538 | 258366 | 1241 | 26 | 0.31 |
| Milton Keynes | 2642465 | 52.04172 | -0.75583 | 256385 | 1435 | 33 | 0.29 |
| Cork | 2965140 | 51.89797 | -8.47061 | 224004 | 1412 | 56 | 0.51 |
| Swindon | 2636389 | 51.55797 | -1.78116 | 201669 | 1508 | 51 | 0.43 |
| Aberdeen | 2657832 | 57.14369 | -2.09814 | 198590 | 366 | 12 | 0.16 |
| Ipswich | 2646057 | 52.05917 | 1.15545 | 178835 | 1403 | 36 | 0.20 |
| Peterborough | 2640354 | 52.57364 | -0.24777 | 163379 | 1323 | 34 | 0.40 |
| Dundee | 2650752 | 56.46913 | -2.97489 | 148210 | 516 | 12 | 0.19 |
| Cambridge | 2653941 | 52.2 | 0.11667 | 145674 | 1400 | 34 | 0.32 |
| Norwich | 2641181 | 52.62783 | 1.29834 | 143135 | 1289 | 35 | 0.40 |
| Middlesbrough | 2642607 | 54.57623 | -1.23483 | 142707 | 901 | 16 | 0.09 |
| Exeter | 2649808 | 50.7236 | -3.52751 | 130709 | 1693 | 54 | 0.40 |
| Limerick | 2962943 | 52.66472 | -8.62306 | 102287 | 1260 | 61 | 0.22 |
| Galway | 2964180 | 53.27245 | -9.05095 | 85910 | 1146 | 61 | 0.44 |
| Derry/Londonderry | 2643736 | 54.9981 | -7.30934 | 83652 | 808 | 66 | 0.45 |
| Carlisle | 2653775 | 54.8951 | -2.9382 | 78470 | 820 | 15 | 0.40 |
| Margate | 2643044 | 51.38132 | 1.38617 | 63322 | 1556 | 36 | 0.23 |
| Waterford | 2960992 | 52.25833 | -7.11194 | 60079 | 1379 | 56 | 0.31 |
| Weymouth | 2634202 | 50.61448 | -2.45991 | 53416 | 1697 | 54 | 0.76 |
| Inverness | 2646088 | 57.47908 | -4.22398 | 47790 | 285 | 11 | 0.40 |
| Douglas | 3042237 | 54.15 | -4.48333 | 26218 | 968 | 64 | 0.43 |
| Penzance | 2640377 | 50.11861 | -5.53715 | 19872 | 1801 | 55 | 0.47 |
| Holyhead | 2646686 | 53.30621 | -4.63211 | 11431 | 1158 | 64 | 0.13 |

## Canada

56x28 hexes. Generated map, not an official sheet. 106 km from hex to hex. Ferries: North Sydney-Port aux Basques, ferry, running.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'canada': C(name='Canada', box=[-129,41.7,-55,60], km=106, n=40, home=['CAN'], skip=['Iqaluit'], rk=5, rivers=22, river=['Saskatchewan', 'Nelson'], dry=['Churchill', 'La Grande', 'Saint John', 'Ottawa', 'Mackenzie', 'Beaver', 'Slave'], lakes=0, starts=['Regina', 'Winnipeg', 'Thunder Bay', 'Toronto', 'Montréal', 'Halifax'], must=['Labrador City', 'Greenstone', 'Hearst', 'Montréal', 'Toronto', 'Ottawa', 'Québec'], rise=[(42.4,-82.18)], sink=[(50.7,-57.6)], ferrynotes=['North Sydney-Port aux Basques, ferry, running'], sea=[('North Sydney', 'Channel-Port aux Basques')], runs=[('Pacific coast', ['Vancouver', 'Prince Rupert']), ('Newfoundland and Labrador', ["St. John's", 'Corner Brook', 'Happy Valley-Goose Bay', 'Labrador City'])], course=[('South Saskatchewan', 6, [(51.1, -115.14), (51.19, -114.84), (51.24, -114.59), (51.18, -114.45), (51.15, -114.33), (51.11, -114.2), (51.05, -114.07), (50.94, -114.02), (50.85, -113.85), (50.8, -113.68), (50.83, -113.37), (50.77, -113.08), (50.76, -112.78), (50.67, -112.49), (50.43, -112.3), (50.22, -112.07), (50.13, -111.78), (49.91, -111.57), (50.04, -111.28), (50.02, -110.96), (50.04, -110.65), (50.35, -110.62), (50.56, -110.4), (50.72, -110.13), (50.92, -109.89), (50.96, -109.46), (51.02, -109.11), (50.95, -108.81), (50.92, -108.5), (50.68, -108.27), (50.66, -107.95), (50.66, -107.63), (50.7, -107.28), (50.8, -106.98), (51.04, -106.76), (51.31, -106.91), (51.57, -107.06), (51.72, -106.8), (52.01, -106.71), (52.28, -106.48), (52.55, -106.17), (52.85, -106.06), (52.93, -105.74), (53.11, -105.49), (53.17, -105.18), (53.24, -105.07)]), ('Fraser', 5, [(52.52, -118.32), (52.78, -118.59), (52.95, -118.91), (53.0, -119.29), (53.05, -119.64), (53.2, -119.96), (53.37, -120.29), (53.55, -120.62), (53.74, -120.94), (53.84, -121.28), (53.94, -121.65), (54.17, -121.96), (54.25, -122.33), (54.04, -122.62), (53.7, -122.73), (53.32, -122.89), (53.1, -122.57), (52.76, -122.47), (52.42, -122.39), (52.05, -122.27), (51.68, -122.34), (51.35, -122.24), (51.1, -121.98), (50.77, -121.85), (50.44, -121.7), (50.11, -121.56), (49.77, -121.44), (49.4, -121.44), (49.21, -121.74), (49.17, -122.2), (49.18, -122.57), (49.18, -122.93), (49.15, -123.04)]), ('St. Lawrence', 2, [(44.2,-76.45), (44.5,-75.79), (45.0,-74.71), (45.17,-74.4), (45.26,-74.0), (45.42,-73.8), (45.43,-73.6), (45.44,-73.56), (45.52,-73.54), (45.6,-73.5), (45.68,-73.46), (45.77,-73.4), (45.99,-73.2), (46.13,-73.0), (46.22,-72.8), (46.29,-72.6), (46.41,-72.4), (46.54,-72.2), (46.6,-72.0), (46.66,-71.8), (46.73,-71.4), (46.75,-71.3), (46.78,-71.24), (46.79,-71.22), (46.8,-71.2), (46.83,-71.18), (46.845,-71.16), (46.855,-71.14), (46.86,-71.04), (46.87,-70.98), (46.91,-70.9), (46.99,-70.8), (47.24,-70.4), (47.61,-70.0), (48.01,-69.6), (48.36,-69.2), (48.64,-68.8), (48.81,-68.4), (48.99,-68.0)])]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Toronto | 6167865 | 43.65333 | -79.38389 | 2794356 | 1381 | 42, 43, 44, 45 | 0.36 |
| Montréal | 6077243 | 45.50884 | -73.58781 | 1762949 | 1217 | 51, 52 | 0.33 |
| Calgary | 5913490 | 51.05011 | -114.08529 | 1306784 | 797 | 16, 21 | 0.51 |
| Ottawa | 6094817 | 45.41117 | -75.69812 | 1017449 | 1215 | 46 | 0.47 |
| Edmonton | 5946768 | 53.55014 | -113.46871 | 1010899 | 630 | 22 | 0.13 |
| Winnipeg | 6183235 | 49.8844 | -97.14704 | 749607 | 976 | 32 | 0.44 |
| Vancouver | 6173331 | 49.24966 | -123.11934 | 662248 | 735 | 13 | 0.48 |
| Québec | 6325494 | 46.81228 | -71.21454 | 531902 | 1106 | 53 | 0.07 |
| Halifax | 6324729 | 44.64269 | -63.57688 | 471559 | 1112 | 55 | 0.30 |
| Saskatoon | 6141256 | 52.13238 | -106.66892 | 266141 | 802 | 26 | 0.42 |
| Windsor | 6182962 | 42.30008 | -83.01654 | 229660 | 1491 | 41 | 0.37 |
| Regina | 6119109 | 50.45008 | -104.6178 | 226404 | 915 | 31 | 0.37 |
| Sudbury | 5964700 | 46.49 | -80.99001 | 166004 | 1211 | 36 | 0.18 |
| Kelowna | 5990579 | 49.88307 | -119.48568 | 144576 | 794 | 14 | 0.52 |
| St. John's | 6324733 | 47.56494 | -52.70931 | 110525 | 726 | 61 | 0.31 |
| Thunder Bay | 6166142 | 48.38202 | -89.25018 | 108843 | 1093 | 33 | 0.35 |
| Sydney | 6354908 | 46.1351 | -60.1831 | 105968 | 946 | 56 | 0.49 |
| Prince George | 6113365 | 53.9166 | -122.75301 | 78943 | 457 | 12 | 0.33 |
| Sault Ste. Marie | 6141439 | 46.51677 | -84.33325 | 72051 | 1209 | 35 | 0.36 |
| Grande Prairie | 5964347 | 55.16667 | -118.80271 | 70385 | 460 | 12 | 0.22 |
| Fort McMurray | 5955895 | 56.72676 | -111.38103 | 66573 | 465 | 24 | 0.48 |
| Medicine Hat | 6071618 | 50.03928 | -110.67661 | 63138 | 911 | 15 | 0.49 |
| Fredericton | 5957776 | 45.94541 | -66.66558 | 63116 | 1109 | 54 | 0.46 |
| Rimouski | 6354895 | 48.44879 | -68.52396 | 42240 | 940 | 64 | 0.35 |
| Timmins | 6166739 | 48.46686 | -81.33312 | 41788 | 1099 | 35 | 0.45 |
| Lloydminster | 6058024 | 53.27237 | -110.02256 | 31582 | 689 | 23 | 0.46 |
| Sept-Îles | 6144312 | 50.20011 | -66.38208 | 28534 | 828 | 64 | 0.64 |
| Val-d'Or | 6173017 | 48.0974 | -77.79737 | 25541 | 1101 | 65 | 0.34 |
| Cranbrook | 5931800 | 49.49991 | -115.76879 | 20047 | 851 | 15 | 0.33 |
| Corner Brook | 5927969 | 48.95001 | -57.95202 | 19316 | 778 | 62 | 0.40 |
| Prince Rupert | 6113406 | 54.31507 | -130.32098 | 14708 | 285 | 11 | 0.15 |
| Thompson | 6165406 | 55.7435 | -97.85579 | 13678 | 584 | 25 | 0.40 |
| Dryden | 5942913 | 49.78334 | -92.75032 | 8195 | 1035 | 33 | 0.36 |
| Happy Valley-Goose Bay | 5970458 | 53.3038 | -60.32576 | 7572 | 495 | 63 | 0.42 |
| Chibougamau | 5921147 | 49.91684 | -74.36586 | 7563 | 936 | 65 | 0.46 |
| Labrador City | 5994839 | 52.94626 | -66.91137 | 7220 | 659 | 63 | 0.31 |
| La Ronge | 6050066 | 55.10013 | -105.28422 | 5671 | 580 | 25 | 0.40 |
| Chisasibi | 5921588 | 53.78333 | -78.9 | 5397 | 708 | 66 | 0.17 |
| Hearst | 5973108 | 49.68351 | -83.66654 | 4746 | 985 | 34 | 0.40 |
| Greenstone | 5966622 | 49.73343 | -87.16668 | 4636 | 1039 | 34 | 0.32 |

## China and Taiwan

49x43 hexes. Generated map, not an official sheet. 112 km from hex to hex. Ferries: Fuzhou-Taipei, stands for Pingtan-Taipei, ferry 2013-2020; Xiamen-Taichung, ferry, 2009-2020.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others).

Settings: `'china': C(name='China and Taiwan', box=[78,18,129,53.5], km=112, n=45, hills=.31, hring=5, hfloor=.28, hloc=1.9, home=['CHN','TWN','HKG','MAC'], rk=4, rivers=20, starts=['Shanghai', 'Wuhan', 'Guangzhou', 'Beijing'], near=1, must=['Shanghai', 'Hong Kong', 'Guangzhou', 'Nanjing', 'Hangzhou', 'Qingdao', 'Xuzhou', 'Dalian', 'Lhasa', 'Golmud', 'Korla', 'Hami', 'Zhangye', 'Qiqihar', 'Hailar'], skip=['Yunfu', 'Bazhong', 'Huocheng', 'Shiyan', 'Yantai', 'Baoshan', 'Fuyang', 'Lianyungang', 'Wenzhou', 'Nyingchi', 'Gujangbagh'], sea=[('Fuzhou', 'Taipei'), ('Xiamen', 'Taichung')], norun=['Taiwan', 'Any capital city'], ferrynotes=['Fuzhou-Taipei, stands for Pingtan-Taipei, ferry 2013-2020', 'Xiamen-Taichung, ferry, 2009-2020'], river=['Yangtze', 'Huang', 'Pearl'], dry=['Mekong', 'Brahmaputra', 'Salween', 'Irtysh', 'Indus', 'Huai', 'Xi', 'Xun', 'Quan', 'Hongshui', 'Nanpan'], course=[('Pearl', 4, [(25.88, 103.92), (25.67, 103.85), (25.30, 103.86), (25.09, 103.78), (24.97, 103.59), (25.01, 103.36), (24.87, 103.16), (24.67, 103.04), (24.45, 103.11), (24.23, 103.10), (24.00, 103.15), (23.80, 103.23), (23.88, 103.43), (24.00, 103.63), (24.20, 103.73), (24.38, 103.89), (24.45, 104.11), (24.56, 104.35), (24.72, 104.51), (24.64, 104.72), (24.77, 104.93), (24.95, 105.10), (24.94, 105.33), (24.81, 105.54), (24.74, 105.76), (24.65, 106.00), (24.78, 106.18), (24.98, 106.31), (25.08, 106.52), (25.18, 106.78), (25.07, 107.02), (24.93, 107.21), (24.75, 107.33), (24.51, 107.46), (24.33, 107.59), (24.11, 107.49), (23.94, 107.62), (23.80, 107.81), (23.80, 108.03), (23.91, 108.23), (24.05, 108.40), (23.98, 108.61), (23.84, 108.80), (23.65, 108.92), (23.73, 109.15), (23.75, 109.40), (23.68, 109.61), (23.47, 109.74), (23.45, 109.98), (23.53, 110.19), (23.53, 110.41), (23.45, 110.62), (23.44, 110.85), (23.45, 111.07), (23.48, 111.30), (23.37, 111.50), (23.18, 111.61), (23.14, 111.88), (23.09, 112.10), (23.16, 112.32), (23.12, 112.54), (23.17, 112.77), (23.04, 112.98), (23.04, 113.21), (22.95, 113.62)])]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Shanghai | 1796236 | 31.22222 | 121.45806 | 24874500 | 1313 | 35, 36 | 0.44 |
| Chongqing | 1814906 | 29.56026 | 106.55771 | 22000000 | 1447 | 61, 62 | 0.51 |
| Chengdu | 1815286 | 30.66667 | 104.06667 | 20937757 | 1397 | 63, 64 | 0.29 |
| Beijing | 1816670 | 39.9075 | 116.39723 | 18960744 | 867 | 23, 24 | 0.49 |
| Guangzhou | 1809858 | 23.11667 | 113.25 | 18676605 | 1797 | 53, 54 | 0.36 |
| Wuhan | 1791247 | 30.58333 | 114.26667 | 13739000 | 1405 | 43 | 0.53 |
| Xi’an | 1790630 | 34.25833 | 108.92861 | 12952907 | 1205 | 15 | 0.31 |
| Hangzhou | 1808926 | 30.29365 | 120.16142 | 11936010 | 1361 | 41 | 0.19 |
| Harbin | 2037013 | 45.75 | 126.65 | 10009854 | 432 | 26 | 0.45 |
| Nanjing | 1799962 | 32.06167 | 118.77778 | 9314685 | 1311 | 42 | 0.51 |
| Shenyang | 2034937 | 41.79222 | 123.43278 | 9070093 | 725 | 31 | 0.39 |
| Jinan | 1805753 | 36.66833 | 116.99722 | 8352574 | 1015 | 34 | 0.35 |
| Taipei | 1668341 | 25.05306 | 121.52639 | 7871900 | 1657 | 51 | 0.01 |
| Dalian | 1814087 | 38.91222 | 121.60222 | 7450785 | 871 | 32 | 0.37 |
| Hong Kong | 1819729 | 22.27832 | 114.17469 | 7396076 | 1847 | 52 | 0.41 |
| Qingdao | 1797929 | 36.06488 | 120.38042 | 7172451 | 1066 | 33 | 0.41 |
| Zhengzhou | 1784658 | 34.75778 | 113.64861 | 6650532 | 1159 | 16 | 0.04 |
| Nanning | 1799869 | 22.81667 | 108.31667 | 5977185 | 1841 | 55 | 0.20 |
| Kunming | 1804651 | 25.03889 | 102.71833 | 5950578 | 1738 | 65 | 0.36 |
| Changchun | 2038180 | 43.88 | 125.32278 | 5691024 | 578 | 26 | 0.29 |
| Taiyuan | 1793511 | 37.86944 | 112.56028 | 5305061 | 962 | 21 | 0.46 |
| Xiamen | 1790645 | 24.47979 | 118.08187 | 4617251 | 1703 | 46 | 0.50 |
| Guiyang | 1809461 | 26.58333 | 106.71667 | 4506134 | 1644 | 56 | 0.43 |
| Lanzhou | 1804430 | 36.05701 | 103.83987 | 4359446 | 1103 | 14 | 0.48 |
| Fuzhou | 1810821 | 26.06139 | 119.30611 | 4094491 | 1606 | 46 | 0.41 |
| Ürümqi | 1529102 | 43.80096 | 87.60046 | 4054000 | 601 | 12 | 0.13 |
| Datong | 2037799 | 40.09361 | 113.29139 | 3105591 | 864 | 22 | 0.20 |
| Changsha | 1815577 | 28.19874 | 112.97087 | 3093980 | 1551 | 44 | 0.41 |
| Haikou | 1809078 | 20.03421 | 110.34651 | 3001600 | 1991 | 55 | 0.30 |
| Yinchuan | 1786657 | 38.46806 | 106.27306 | 2859074 | 957 | 14 | 0.17 |
| Baotou | 2038432 | 40.6516 | 109.84389 | 2761700 | 813 | 22 | 0.44 |
| Kaohsiung | 1673820 | 22.61626 | 120.31333 | 2737660 | 1804 | 51 | 0.26 |
| Nanchang | 1800163 | 28.68396 | 115.85306 | 2357839 | 1505 | 45 | 0.28 |
| Ganzhou | 1810638 | 25.84664 | 114.9326 | 1977253 | 1651 | 45 | 0.03 |
| Guilin | 1809498 | 25.28022 | 110.29639 | 1572300 | 1696 | 56 | 0.39 |
| Yichang | 1786764 | 30.71444 | 111.28472 | 1350150 | 1403 | 44 | 0.21 |
| Xuzhou | 10630003 | 34.20442 | 117.28386 | 1253991 | 1162 | 34 | 0.16 |
| Qiqihar | 2035265 | 47.33922 | 123.96154 | 882364 | 380 | 25 | 0.51 |
| Lhasa | 1280737 | 29.65 | 91.1 | 867900 | 1434 | 66 | 0.38 |
| Korla | 1529376 | 41.76055 | 86.15231 | 549324 | 697 | 12 | 0.46 |
| Zhangye | 1785036 | 38.93417 | 100.45167 | 507433 | 952 | 13 | 0.51 |
| Kashgar | 1280849 | 39.46718 | 75.98675 | 506640 | 738 | 11 | 0.42 |
| Hami | 1529484 | 42.83393 | 93.50601 | 246373 | 703 | 13 | 0.23 |
| Hailar | 2037078 | 49.2 | 119.7 | 211066 | 329 | 25 | 0.29 |
| Golmud | 8550486 | 36.4293 | 94.82463 | 31941 | 1046 | 13 | 0.23 |

## Earth (small)

68x33 hexes. Generated map, not an official sheet. 480 km from hex to hex. Ferries: New York City-London: liner New York-Southampton, running; Cape Town-Perth: former steamer route Cape Town-Fremantle, in timetables of 1939-1940, 1954 and 1961-1962; Hong Kong-Manila: former steamer route, 1926-1932; Singapore-Jakarta: former steamer route Singapore-Batavia, 1925; Manila-Sydney: former steamer route by Brisbane, 1927-1974; Port Moresby-Cairns: former steamer route, 1939; Dakar-Rio de Janeiro: former steamer route, 1952; Seoul-Tokyo: stands for the ferry Busan-Osaka, running; Maputo-Antsiranana: former steamer route by ports of Madagascar, in the timetable of 1914; Sydney-Auckland: former steamer route, 1933-1962.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others).

Settings: `'earth-small': C(name='Earth (small)', box=[-170,-55.41,190,67.94], flat=35, km=480, n=57, home='all', hills=.24, rivers=22, river=['Amazonas', 'Nile', 'Congo', 'Mississippi', 'Yangtze', 'Huang', 'Volga', 'Danube', 'Ganges'], dry=['Negro', 'Ucayali', 'Columbia', 'Ob'], by='CONTINENT', starts=['London', 'New York City', 'Mexico City', 'São Paulo', 'Kinshasa', 'Johannesburg', 'Istanbul', 'Mumbai', 'Shanghai'], units=36, alone=['New York City', 'Los Angeles', 'Chicago', 'Mexico City', 'São Paulo', 'Buenos Aires', 'Bogotá'], two=99, gap=1.5, runs=[('Any city in Asia', ['Tashkent', 'Istanbul', 'Beijing', 'Tehran', 'Seoul', 'Tokyo', 'Chengdu', 'Shanghai', 'Delhi', 'Riyadh', 'Karachi', 'Kolkata', 'Hong Kong', 'Mumbai', 'Bangkok', 'Manila', 'Singapore', 'Jakarta', 'Yekaterinburg']), ('Any city in Africa', ['Casablanca', 'Cairo', 'Dakar', 'Lagos', 'Nairobi', 'Kinshasa', 'Antananarivo', 'Johannesburg', 'Cape Town']), ('Any city in South America', ['Caracas', 'Bogotá', 'Manaus', 'Fortaleza', 'Lima', 'Brasília', 'São Paulo', 'Santiago', 'Buenos Aires']), ('Any city in North America', ['Vancouver', 'Chicago', 'Denver', 'New York City', 'Los Angeles', 'Atlanta', 'Houston', 'Miami', 'Mexico City']), ('Any city in Europe', ['Stockholm', 'Moscow', 'London', 'Berlin', 'Rome', 'Madrid', 'Istanbul', 'Paris']), ('Any city in Oceania', ['Port Moresby', 'Perth', 'Sydney', 'Auckland'])], near=.75, must=['Paris', 'New York City', 'Chicago', 'Denver', 'Atlanta', 'Los Angeles', 'Vancouver', 'Houston', 'Miami', 'Mexico City', 'Bogotá', 'Lima', 'Santiago', 'Buenos Aires', 'São Paulo', 'Fortaleza', 'Manaus', 'Brasília', 'Caracas', 'London', 'Madrid', 'Berlin', 'Rome', 'Stockholm', 'Moscow', 'Istanbul', 'Cairo', 'Casablanca', 'Dakar', 'Lagos', 'Kinshasa', 'Nairobi', 'Johannesburg', 'Cape Town', 'Antananarivo', 'Tehran', 'Riyadh', 'Karachi', 'Mumbai', 'Delhi', 'Kolkata', 'Bangkok', 'Singapore', 'Jakarta', 'Manila', 'Hong Kong', 'Shanghai', 'Beijing', 'Chengdu', 'Seoul', 'Tokyo', 'Yekaterinburg', 'Tashkent', 'Port Moresby', 'Perth', 'Sydney', 'Auckland'], sea=[('New York City', 'London'), ('Cape Town', 'Perth'), ('Hong Kong', 'Manila'), ('Singapore', 'Jakarta'), ('Manila', 'Sydney'), ('Port Moresby', 'Cairns'), ('Dakar', 'Rio de Janeiro'), ('Seoul', 'Tokyo'), ('Maputo', 'Antsiranana'), ('Sydney', 'Auckland')], ferrynotes=['New York City-London: liner New York-Southampton, running', 'Cape Town-Perth: former steamer route Cape Town-Fremantle, in timetables of 1939-1940, 1954 and 1961-1962', 'Hong Kong-Manila: former steamer route, 1926-1932', 'Singapore-Jakarta: former steamer route Singapore-Batavia, 1925', 'Manila-Sydney: former steamer route by Brisbane, 1927-1974', 'Port Moresby-Cairns: former steamer route, 1939', 'Dakar-Rio de Janeiro: former steamer route, 1952', 'Seoul-Tokyo: stands for the ferry Busan-Osaka, running', 'Maputo-Antsiranana: former steamer route by Beira and Mozambique, before 1914', 'Sydney-Auckland: former steamer route, 1933-1962'], sink=[(35.95, -6.6), (32.0, 128.6)], rise=[(-22.6, -43.2), (10.2, 98.9), (9.0, -79.9), (8.4, -81.0)]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Shanghai | 1796236 | 31.22222 | 121.45806 | 24874500 | 666 | 62 | 0.49 |
| Chengdu | 1815286 | 30.66667 | 104.06667 | 20937757 | 663 | 55 | 0.42 |
| Beijing | 1816670 | 39.9075 | 116.39723 | 18960744 | 529 | 56 | 0.44 |
| Kinshasa | 2314302 | -4.32758 | 15.31357 | 16000000 | 1326 | 33 | 0.30 |
| Istanbul | 745044 | 41.01384 | 28.94966 | 15701602 | 513 | 44 | 0.30 |
| Lagos | 2332459 | 6.45407 | 3.39467 | 15388000 | 1120 | 34 | 0.50 |
| Mumbai | 1275339 | 19.07283 | 72.88261 | 12691836 | 929 | 53 | 0.41 |
| São Paulo | 3448439 | -23.5475 | -46.63611 | 12400232 | 1655 | 25 | 0.02 |
| Mexico City | 3530597 | 19.42847 | -99.12766 | 12294193 | 829 | 13 | 0.42 |
| Karachi | 1174872 | 24.8608 | 67.0104 | 11624219 | 792 | 52 | 0.07 |
| Delhi | 1273294 | 28.65195 | 77.23149 | 11034555 | 727 | 52 | 0.49 |
| Moscow | 524901 | 55.75204 | 37.61781 | 10381222 | 242 | 43 | 0.53 |
| Seoul | 1835848 | 37.566 | 126.9784 | 10349312 | 600 | 61 | 0.33 |
| Tokyo | 1850147 | 35.6895 | 139.69171 | 9733276 | 602 | 61 | 0.38 |
| Cairo | 360630 | 30.06263 | 31.24967 | 9606916 | 718 | 45 | 0.38 |
| Johannesburg | 993800 | -26.20227 | 28.04363 | 9418183 | 1737 | 31 | 0.43 |
| London | 2643743 | 51.50853 | -0.12574 | 8961989 | 304 | 41 | 0.19 |
| New York City | 5128581 | 40.71427 | -74.00597 | 8804190 | 493 | 16 | 0.36 |
| Jakarta | 1642911 | -6.21462 | 106.84513 | 8540121 | 1344 | 64 | 0.47 |
| Lima | 3936456 | -12.04318 | -77.02824 | 7737002 | 1445 | 23 | 0.28 |
| Bogotá | 3688689 | 4.60971 | -74.08175 | 7674366 | 1106 | 21 | 0.44 |
| Hong Kong | 1819729 | 22.27832 | 114.17469 | 7396076 | 869 | 63 | 0.57 |
| Tehran | 112931 | 35.69439 | 51.42151 | 7153309 | 586 | 46 | 0.41 |
| Sydney | 2147714 | -33.86785 | 151.20732 | 5638830 | 1896 | 65 | 0.23 |
| Singapore | 1880252 | 1.28967 | 103.85007 | 5638700 | 1207 | 64 | 0.29 |
| Bangkok | 1609350 | 13.75398 | 100.50144 | 5104476 | 1003 | 54 | 0.08 |
| Santiago | 3871336 | -33.45694 | -70.64827 | 4837295 | 1854 | 23 | 0.33 |
| Cape Town | 3369157 | -33.92584 | 18.42322 | 4772846 | 1871 | 31 | 0.26 |
| Kolkata | 1275004 | 22.56263 | 88.36304 | 4631392 | 865 | 54 | 0.49 |
| Nairobi | 184745 | -1.28333 | 36.81667 | 4397073 | 1263 | 32 | 0.16 |
| Riyadh | 108410 | 24.68773 | 46.72185 | 4205961 | 788 | 46 | 0.23 |
| Los Angeles | 5368361 | 34.05223 | -118.24368 | 3820914 | 621 | 12 | 0.38 |
| Casablanca | 2553604 | 33.58831 | -7.61138 | 3665954 | 642 | 36 | 0.28 |
| Berlin | 2950159 | 52.52437 | 13.41053 | 3426354 | 306 | 42 | 0.51 |
| Madrid | 3117735 | 40.4165 | -3.70256 | 3255944 | 507 | 36 | 0.37 |
| Caracas | 3646738 | 10.48801 | -66.87919 | 3000000 | 1039 | 22 | 0.36 |
| Buenos Aires | 3435910 | -34.61315 | -58.37723 | 2891082 | 1856 | 24 | 0.28 |
| Chicago | 4887398 | 41.85003 | -87.65005 | 2664452 | 423 | 15 | 0.47 |
| Dakar | 2253354 | 14.6937 | -17.44406 | 2646503 | 981 | 35 | 0.51 |
| Fortaleza | 3399415 | -3.71722 | -38.54306 | 2400000 | 1316 | 26 | 0.29 |
| Perth | 2063523 | -31.95224 | 115.8614 | 2384371 | 1822 | 65 | 0.25 |
| Rome | 3169070 | 41.89193 | 12.51133 | 2318895 | 442 | 45 | 0.47 |
| Houston | 4699066 | 29.76328 | -95.36327 | 2314157 | 694 | 14 | 0.35 |
| Manaus | 3663517 | -3.10194 | -60.025 | 2219580 | 1312 | 22 | 0.43 |
| Brasília | 3469058 | -15.77972 | -47.92972 | 2207718 | 1519 | 26 | 0.26 |
| Paris | 2988507 | 48.85341 | 2.3488 | 2138551 | 372 | 41 | 0.40 |
| Tashkent | 1512569 | 41.26465 | 69.21627 | 1978028 | 453 | 51 | 0.55 |
| Manila | 1701668 | 14.6042 | 120.9822 | 1600000 | 1007 | 63 | 0.28 |
| Auckland | 2193733 | -36.84853 | 174.76349 | 1547200 | 1969 | 66 | 0.41 |
| Stockholm | 2673730 | 59.32938 | 18.06871 | 1515017 | 171 | 42 | 0.33 |
| Yekaterinburg | 1486209 | 56.85733 | 60.61529 | 1495066 | 247 | 51 | 0.48 |
| Antananarivo | 1070940 | -18.91368 | 47.53613 | 1349501 | 1604 | 32 | 0.44 |
| Denver | 5419384 | 39.73915 | -104.9847 | 729019 | 487 | 11 | 0.43 |
| Vancouver | 6173331 | 49.24966 | -123.11934 | 662248 | 348 | 11 | 0.43 |
| Atlanta | 4180439 | 33.749 | -84.38798 | 510823 | 627 | 14 | 0.46 |
| Miami | 4164138 | 25.77427 | -80.19366 | 487014 | 764 | 14 | 0.23 |
| Port Moresby | 2088122 | -9.47723 | 147.15089 | 283733 | 1420 | 66 | 0.29 |

## Earth

102x49 hexes. Generated map, not an official sheet. 320 km from hex to hex. Ferries: New York City-London: liner New York-Southampton, running; Dakar-Rio de Janeiro: former steamer route, 1952; Cape Town-Rio de Janeiro: former steamer route, 1966; Marseille-Algiers: ferry, running; Stockholm-Helsinki: ferry, running; Mumbai-Mombasa: former steamer route, from 1947; Colombo-Perth: former steamer route Colombo-Fremantle, in timetables of 1923-1924, 1937-1938 and 1954-1955; Hong Kong-Manila: former steamer route, 1926-1932; Ho Chi Minh City-Manila: former steamer route, 1966; Manila-Brisbane: former steamer route, 1965; Singapore-Jakarta: former steamer route Singapore-Batavia, 1925; Surabaya-Jayapura: passenger ship by Makassar and other ports, running; Surabaya-Banjarmasin: ferry, running; Townsville-Port Moresby: two voyages by passenger ship, February 1973 and February 1974; Seoul-Osaka: stands for the ferry Busan-Osaka, running; Shanghai-Osaka: ferry, passenger service suspended in December 2025; Sydney-Auckland: former steamer route, 1933-1962, not 1941-1946; Melbourne-Dunedin: former steamer route by Hobart and Bluff, from 1882 for about 15 years; Maputo-Antsiranana: former steamer route by ports of Madagascar, in the timetable of 1914; Santiago de Cuba-Santo Domingo: former steamer route, 1927; Santo Domingo-Caracas: former steamer route Santo Domingo-La Guaira, in timetables of 1949 and 1956-1957; Surabaya-Makassar: ferry, running; Halifax-Glasgow: former steamer route, from 1928 in winter; Norfolk-Le Havre: former steamer route, 1932-1937; Miami-Vigo: former steamer route by Tenerife and Madeira, 1966; Caracas-Cádiz: former steamer route by the Canary Islands, 1966; Belém-Lisbon: former steamer route by Madeira, 1926; Salvador-Lagos: two voyages by steamer, about 1890; Rio Grande-Cape Town: former steamer route by Santos and Rio de Janeiro, 1938; Durban-Perth: former steamer route Durban-Fremantle, 1939-1940; Durban-Melbourne: former cargo and passenger route, 1968-1969; Surabaya-Darwin: former steamer route, 1934-1936; Tokyo-Sydney: former steamer route by Nagoya and Brisbane, 1963; Dar es Salaam-Mahajanga: former steamer route, 1930. After review a few hexes, river sides, numbers and ferry notes were corrected by hand (reference/real-map-scripts/world/earthfix.py).

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'earth': C(name='Earth', box=[-170, -55.41, 190, 67.94], flat=35, km=320, n=131, serial=1, home='all', hills=0.24, rivers=22, river=['Amazonas', 'Nile', 'Congo', 'Mississippi', 'Yangtze', 'Huang', 'Volga', 'Danube', 'Ganges'], dry=['Negro', 'Ucayali', 'Columbia', 'Ob'], by='CONTINENT', starts=['London', 'Casablanca', 'Lagos', 'Kinshasa', 'Johannesburg', 'Chennai', 'Irkutsk', 'Beijing', 'New York City', 'Chicago', 'São Paulo', 'Sydney'], two=99, near=0.5, townland=0.25, runs=[('Any city in Asia', ['Yekaterinburg', 'Novosibirsk', 'Irkutsk', 'Yakutsk', 'Khabarovsk', 'Astana', 'Tashkent', 'Ürümqi', 'Kabul', 'Ulaanbaatar', 'Baghdad', 'Tehran', 'Riyadh', 'Sanaa', 'Dubai', 'Karachi', 'Delhi', 'Mumbai', 'Chennai', 'Colombo', 'Kolkata', 'Lhasa', 'Lanzhou', 'Chengdu', 'Hong Kong', 'Shanghai', 'Beijing', 'Harbin', 'Taipei', 'Seoul', 'Osaka', 'Tokyo', 'Sapporo', 'Bangkok', 'Hanoi', 'Ho Chi Minh City', 'Singapore', 'Jakarta', 'Surabaya', 'Banjarmasin', 'Makassar', 'Manila', 'Cebu City']), ('Any city in Africa', ['Casablanca', 'Algiers', 'Tripoli', 'Cairo', 'Tamanrasset', 'Dakar', 'Bamako', 'Abidjan', 'Lagos', "N'Djamena", 'Khartoum', 'Addis Ababa', 'Mogadishu', 'Nairobi', 'Dar es Salaam', 'Kisangani', 'Kinshasa', 'Lubumbashi', 'Harare', 'Johannesburg', 'Windhoek', 'Cape Town', 'Antananarivo']), ('Any city in North America', ['Anchorage', 'Whitehorse', 'Vancouver', 'Edmonton', 'Winnipeg', 'Montreal', 'San Francisco', 'Los Angeles', 'Denver', 'Chicago', 'New York City', 'Atlanta', 'Miami', 'Houston', 'Mexico City', 'Guatemala City', 'Panama City', 'Havana', 'Santo Domingo', 'Monterrey']), ('Any city in South America', ['Caracas', 'Bogotá', 'Quito', 'Lima', 'La Paz', 'Manaus', 'Belém', 'Fortaleza', 'Salvador', 'Brasília', 'São Paulo', 'Asunción', 'Buenos Aires', 'Santiago', 'Comodoro Rivadavia', 'Porto Velho']), ('Any city in Europe', ['London', 'Dublin', 'Paris', 'Madrid', 'Rome', 'Athens', 'Berlin', 'Vienna', 'Copenhagen', 'Stockholm', 'Helsinki', 'Saint Petersburg', 'Moscow', 'Arkhangelsk', 'Kyiv', 'Istanbul']), ('Any city in Oceania', ['Perth', 'Adelaide', 'Melbourne', 'Hobart', 'Sydney', 'Brisbane', 'Townsville', 'Darwin', 'Alice Springs', 'Port Moresby', 'Auckland', 'Dunedin', 'Port Hedland'])], must=['Anchorage', 'Whitehorse', 'Vancouver', 'Edmonton', 'Winnipeg', 'Montreal', 'San Francisco', 'Los Angeles', 'Denver', 'Chicago', 'New York City', 'Atlanta', 'Miami', 'Houston', 'Mexico City', 'Guatemala City', 'Panama City', 'Havana', 'Santo Domingo', 'Monterrey', 'Caracas', 'Bogotá', 'Quito', 'Lima', 'La Paz', 'Manaus', 'Belém', 'Fortaleza', 'Salvador', 'Brasília', 'São Paulo', 'Asunción', 'Buenos Aires', 'Santiago', 'Comodoro Rivadavia', 'Porto Velho', 'Casablanca', 'Algiers', 'Tripoli', 'Cairo', 'Tamanrasset', 'Dakar', 'Bamako', 'Abidjan', 'Lagos', "N'Djamena", 'Khartoum', 'Addis Ababa', 'Mogadishu', 'Nairobi', 'Dar es Salaam', 'Kisangani', 'Kinshasa', 'Lubumbashi', 'Harare', 'Johannesburg', 'Windhoek', 'Cape Town', 'Antananarivo', 'London', 'Dublin', 'Paris', 'Madrid', 'Rome', 'Athens', 'Berlin', 'Vienna', 'Copenhagen', 'Stockholm', 'Helsinki', 'Saint Petersburg', 'Moscow', 'Arkhangelsk', 'Kyiv', 'Istanbul', 'Yekaterinburg', 'Novosibirsk', 'Irkutsk', 'Yakutsk', 'Khabarovsk', 'Astana', 'Tashkent', 'Ürümqi', 'Kabul', 'Ulaanbaatar', 'Baghdad', 'Tehran', 'Riyadh', 'Sanaa', 'Dubai', 'Karachi', 'Delhi', 'Mumbai', 'Chennai', 'Colombo', 'Kolkata', 'Lhasa', 'Lanzhou', 'Chengdu', 'Hong Kong', 'Shanghai', 'Beijing', 'Harbin', 'Taipei', 'Seoul', 'Osaka', 'Tokyo', 'Sapporo', 'Bangkok', 'Hanoi', 'Ho Chi Minh City', 'Singapore', 'Jakarta', 'Surabaya', 'Banjarmasin', 'Makassar', 'Manila', 'Cebu City', 'Perth', 'Adelaide', 'Melbourne', 'Hobart', 'Sydney', 'Brisbane', 'Townsville', 'Darwin', 'Alice Springs', 'Port Moresby', 'Auckland', 'Dunedin', 'Port Hedland'], sea=[('New York City', 'London'), ('Dakar', 'Rio de Janeiro'), ('Cape Town', 'Rio de Janeiro'), ('Marseille', 'Algiers'), ('Stockholm', 'Helsinki'), ('Mumbai', 'Mombasa'), ('Colombo', 'Perth'), ('Hong Kong', 'Manila'), ('Ho Chi Minh City', 'Manila'), ('Manila', 'Brisbane'), ('Singapore', 'Jakarta'), ('Surabaya', 'Jayapura'), ('Surabaya', 'Banjarmasin'), ('Townsville', 'Port Moresby'), ('Seoul', 'Osaka'), ('Shanghai', 'Osaka'), ('Sydney', 'Auckland'), ('Melbourne', 'Dunedin'), ('Maputo', 'Antsiranana'), ('Santiago de Cuba', 'Santo Domingo'), ('Santo Domingo', 'Caracas')], ferrynotes=['New York City-London: liner New York-Southampton, running', 'Dakar-Rio de Janeiro: former steamer route, 1952', 'Cape Town-Rio de Janeiro: former steamer route, 1966', 'Marseille-Algiers: ferry, running', 'Stockholm-Helsinki: ferry, running', 'Mumbai-Mombasa: former steamer route, from 1947', 'Colombo-Perth: former steamer route Colombo-Fremantle, in timetables of 1923-1924, 1937-1938 and 1954-1955', 'Hong Kong-Manila: former steamer route, 1926-1932', 'Ho Chi Minh City-Manila: former steamer route, 1966', 'Manila-Brisbane: former steamer route, 1965', 'Singapore-Jakarta: former steamer route Singapore-Batavia, 1925', 'Surabaya-Jayapura: passenger ship by Makassar and other ports, running', 'Surabaya-Banjarmasin: ferry, running', 'Townsville-Port Moresby: former steamer route, 1973-1974', 'Seoul-Osaka: stands for the ferry Busan-Osaka, running', 'Shanghai-Osaka: ferry, last in 2025', 'Sydney-Auckland: former steamer route, 1933-1962', 'Melbourne-Dunedin: former steamer route by Hobart and Bluff, from 1882 for about 15 years', 'Maputo-Antsiranana: former steamer route by Beira and Mozambique, before 1914', 'Santiago de Cuba-Santo Domingo: former steamer route, 1927', 'Santo Domingo-Caracas: former steamer route Santo Domingo-La Guaira, in timetables of 1949 and 1956-1957'], sink=[(26.0, 56.5), (57.8, 23.4), (59.9, 27.0), (35.95, -6.6), (58.6, 19.9), (62.5, 19.5), (60.6, 18.9), (55.3, 15.3), (43.0, 15.0), (-6.5, 40.8)], rise=[(59.33, 18.05), (55.5, 11.8), (53.35, -6.28), (39.0, 16.5), (9.1, 99.2), (5.5, 101.5), (1.6, 103.4), (22.1, -80.4), (21.4, -77.9), (-6.85, 39.2), (-7.8, 110.36), (16.8, 121.1), (-41.0, 175.3), (-45.8, 170.2), (7.0, 125.4), (-22.6, -43.2), (9.0, -79.9), (8.4, -81.0), (33.0, 131.2)], rename={'Tamanghasset': 'Tamanrasset', 'Montréal': 'Montreal'}, course=[('Paraná', 2, [(-14.319, -55.075), (-14.373, -55.508), (-14.589, -55.894), (-14.76, -56.26), (-14.829, -56.383), (-14.917, -56.446), (-15.012, -56.498), (-15.152, -56.422), (-15.328, -56.289), (-15.512, -56.192), (-15.64, -56.081), (-15.876, -56.105), (-15.951, -55.973), (-16.281, -55.968), (-16.423, -56.027), (-16.519, -56.371), (-16.766, -56.5), (-17.022, -56.6), (-17.298, -56.741), (-17.435, -56.843), (-17.636, -56.974), (-17.918, -57.46), (-18.09, -57.451), (-18.285, -57.41), (-18.458, -57.363), (-18.578, -57.499), (-18.698, -57.542), (-18.79, -57.601), (-18.911, -57.699), (-19.001, -57.627), (-19.114, -57.367), (-19.366, -57.32), (-19.541, -57.385), (-19.68, -57.509), (-19.743, -57.649), (-19.871, -57.746), (-20.024, -57.896), (-20.121, -58.087), (-20.226, -58.156), (-20.334, -58.098), (-20.55, -58.005), (-20.71, -57.957), (-20.747, -57.866), (-20.85, -57.858), (-20.938, -57.837), (-21.275, -57.905), (-21.53, -57.949), (-21.755, -57.94), (-21.977, -57.966), (-22.274, -57.941), (-22.618, -57.791), (-22.762, -57.878), (-22.878, -57.79), (-23.085, -57.714), (-23.221, -57.536), (-23.368, -57.495), (-23.515, -57.46), (-23.751, -57.281), (-23.889, -57.322), (-24.03, -57.268), (-24.137, -57.172), (-24.461, -57.091), (-24.609, -57.112), (-24.76, -57.158), (-24.928, -57.216), (-25.065, -57.344), (-25.148, -57.532), (-25.417, -57.579), (-25.612, -57.669), (-25.716, -57.761), (-25.869, -57.855), (-26.01, -57.873), (-26.199, -58.15), (-26.349, -58.173), (-26.55, -58.209), (-26.657, -58.185), (-26.779, -58.287), (-26.888, -58.375), (-27.031, -58.506), (-27.055, -58.557), (-27.227, -58.615), (-27.316, -58.605)]), ('Paraná', 2, [(-27.314, -58.605), (-27.551, -58.885), (-27.916, -58.842), (-28.192, -59.091), (-28.664, -59.099), (-28.921, -59.194), (-29.231, -59.533), (-30.049, -59.595), (-30.447, -59.618), (-30.925, -59.795), (-31.442, -60.164), (-31.53, -60.275), (-31.706, -60.633), (-31.811, -60.667), (-32.088, -60.666), (-32.478, -60.737), (-32.963, -60.606), (-33.165, -60.415)]), ('Paraná', 2, [(-33.165, -60.415), (-33.248, -60.095), (-33.277, -59.971), (-33.278, -59.898), (-33.284, -59.748), (-33.373, -59.63), (-33.521, -59.406), (-33.781, -59.187), (-33.807, -59.186)]), ('Paraná', 2, [(-33.165, -60.415), (-33.524, -59.86), (-33.739, -59.307), (-33.793, -59.239), (-33.807, -59.186)]), ('Paraná', 2, [(-33.807, -59.186), (-33.937, -58.849), (-34.007, -58.447), (-34.4, -58.05), (-34.7, -57.5), (-35.0, -56.8), (-35.3, -56.1)]), ('Paraná', 4, [(-19.667, -50.997), (-20.283, -51.114), (-20.442, -51.397)]), ('Paraná', 4, [(-21.423, -51.936), (-21.569, -52.068), (-21.827, -52.228), (-22.198, -52.527), (-22.455, -52.961)]), ('Paraná', 4, [(-25.406, -54.643), (-25.42, -54.609)]), ('Paraná', 4, [(-25.433, -54.611), (-25.073, -54.464), (-24.411, -54.285), (-24.09, -54.302), (-24.066, -54.267)]), ('Paraná', 4, [(-19.02, -50.49), (-19.122, -50.674), (-19.339, -50.854), (-19.481, -50.882), (-19.572, -50.959), (-19.667, -50.997)]), ('Paraná', 4, [(-20.441, -51.397), (-20.894, -51.641), (-21.144, -51.871), (-21.423, -51.936)]), ('Paraná', 4, [(-22.455, -52.961), (-22.831, -53.48), (-23.393, -53.862), (-24.006, -54.178), (-24.05, -54.246)]), ('Paraná', 4, [(-23.355, -53.795), (-23.618, -53.928), (-24.037, -54.118), (-24.05, -54.246)]), ('Paraná', 4, [(-24.05, -54.246), (-24.066, -54.267)]), ('Paraná', 4, [(-25.433, -54.611), (-25.652, -54.634), (-25.928, -54.608), (-26.149, -54.665), (-26.351, -54.684), (-26.623, -54.786), (-26.758, -54.952), (-26.955, -55.202), (-27.082, -55.452), (-27.235, -55.571), (-27.417, -55.718), (-27.328, -56.008), (-27.461, -56.286), (-27.446, -56.614), (-27.488, -57.157), (-27.416, -57.488), (-27.27, -58.13), (-27.314, -58.605)])]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Shanghai | 1796236 | 31.22222 | 121.45806 | 24874500 | 1510 | 1110 | 0.48 |
| Chengdu | 1815286 | 30.66667 | 104.06667 | 20937757 | 1506 | 1098 | 0.51 |
| Beijing | 1816670 | 39.9075 | 116.39723 | 18960744 | 1101 | 1102 | 0.44 |
| Kinshasa | 2314302 | -4.32758 | 15.31357 | 16000000 | 2908 | 1041 | 0.34 |
| Istanbul | 745044 | 41.01384 | 28.94966 | 15701602 | 1076 | 1060 | 0.15 |
| Lagos | 2332459 | 6.45407 | 3.39467 | 15388000 | 2497 | 1040 | 0.15 |
| Ho Chi Minh City | 1566083 | 10.82302 | 106.62965 | 14002598 | 2322 | 1095 | 0.29 |
| Mumbai | 1275339 | 19.07283 | 72.88261 | 12691836 | 2006 | 1087 | 0.19 |
| São Paulo | 3448439 | -23.5475 | -46.63611 | 12400232 | 3707 | 1030 | 0.37 |
| Mexico City | 3530597 | 19.42847 | -99.12766 | 12294193 | 1957 | 1015 | 0.31 |
| Karachi | 1174872 | 24.8608 | 67.0104 | 11624219 | 1699 | 1088 | 0.47 |
| Delhi | 1273294 | 28.65195 | 77.23149 | 11034555 | 1599 | 1089 | 0.39 |
| Moscow | 524901 | 55.75204 | 37.61781 | 10381222 | 467 | 1074 | 0.41 |
| Seoul | 1835848 | 37.566 | 126.9784 | 10349312 | 1308 | 1109 | 0.49 |
| Harbin | 2037013 | 45.75 | 126.65 | 10009854 | 900 | 1103 | 0.14 |
| Tokyo | 1850147 | 35.6895 | 139.69171 | 9733276 | 1312 | 1107 | 0.37 |
| Cairo | 360630 | 30.06263 | 31.24967 | 9606916 | 1485 | 1059 | 0.44 |
| Johannesburg | 993800 | -26.20227 | 28.04363 | 9418183 | 3829 | 1046 | 0.39 |
| London | 2643743 | 51.50853 | -0.12574 | 8961989 | 660 | 1067 | 0.19 |
| New York City | 5128581 | 40.71427 | -74.00597 | 8804190 | 1047 | 1011 | 0.22 |
| Jakarta | 1642911 | -6.21462 | 106.84513 | 8540121 | 3036 | 1117 | 0.18 |
| Hanoi | 1581130 | 21.0245 | 105.84117 | 8053663 | 1914 | 1097 | 0.07 |
| Taipei | 1668341 | 25.05306 | 121.52639 | 7871900 | 1816 | 1112 | 0.47 |
| Lima | 3936456 | -12.04318 | -77.02824 | 7737002 | 3188 | 1024 | 0.60 |
| Bogotá | 3688689 | 4.60971 | -74.08175 | 7674366 | 2576 | 1022 | 0.43 |
| Hong Kong | 1819729 | 22.27832 | 114.17469 | 7396076 | 1814 | 1111 | 0.51 |
| Baghdad | 98182 | 33.34058 | 44.40088 | 7216000 | 1386 | 1083 | 0.13 |
| Tehran | 112931 | 35.69439 | 51.42151 | 7153309 | 1287 | 1082 | 0.49 |
| Abidjan | 2293538 | 5.35444 | -4.00167 | 6321017 | 2495 | 1039 | 0.39 |
| Sydney | 2147714 | -33.86785 | 151.20732 | 5638830 | 4171 | 1126 | 0.11 |
| Singapore | 1880252 | 1.28967 | 103.85007 | 5638700 | 2729 | 1094 | 0.46 |
| Melbourne | 2158177 | -37.814 | 144.96332 | 5435590 | 4373 | 1128 | 0.32 |
| Dar es Salaam | 160263 | -6.82349 | 39.26951 | 5383728 | 3016 | 1049 | 0.62 |
| Saint Petersburg | 498817 | 59.93863 | 30.31413 | 5351935 | 362 | 1072 | 0.47 |
| Bangkok | 1609350 | 13.75398 | 100.50144 | 5104476 | 2218 | 1096 | 0.01 |
| Santiago | 3871336 | -33.45694 | -70.64827 | 4837295 | 4108 | 1026 | 0.21 |
| Cape Town | 3369157 | -33.92584 | 18.42322 | 4772846 | 4133 | 1045 | 0.18 |
| Chennai | 1264527 | 13.08784 | 80.27847 | 4681087 | 2212 | 1092 | 0.34 |
| Kolkata | 1275004 | 22.56263 | 88.36304 | 4631392 | 1909 | 1091 | 0.47 |
| Kabul | 1138958 | 34.52813 | 69.17233 | 4434550 | 1393 | 1081 | 0.31 |
| Nairobi | 184745 | -1.28333 | 36.81667 | 4397073 | 2812 | 1050 | 0.12 |
| Lanzhou | 1804430 | 36.05701 | 103.83987 | 4359446 | 1301 | 1099 | 0.46 |
| Bamako | 2460596 | 12.60915 | -7.97522 | 4227569 | 2187 | 1038 | 0.42 |
| Riyadh | 108410 | 24.68773 | 46.72185 | 4205961 | 1795 | 1084 | 0.45 |
| Ürümqi | 1529102 | 43.80096 | 87.60046 | 4054000 | 990 | 1079 | 0.34 |
| Addis Ababa | 344979 | 9.02497 | 38.74689 | 3860000 | 2404 | 1052 | 0.44 |
| Los Angeles | 5368361 | 34.05223 | -118.24368 | 3820914 | 1340 | 1005 | 0.28 |
| Dubai | 292223 | 25.07725 | 55.30927 | 3790000 | 1797 | 1086 | 0.50 |
| Casablanca | 2553604 | 33.58831 | -7.61138 | 3665954 | 1371 | 1056 | 0.24 |
| Berlin | 2950159 | 52.52437 | 13.41053 | 3426354 | 561 | 1068 | 0.44 |
| Madrid | 3117735 | 40.4165 | -3.70256 | 3255944 | 1067 | 1065 | 0.30 |
| Surabaya | 1625822 | -7.24917 | 112.75083 | 3018022 | 3140 | 1118 | 0.50 |
| Caracas | 3646738 | 10.48801 | -66.87919 | 3000000 | 2273 | 1021 | 0.30 |
| Kyiv | 703448 | 50.45466 | 30.5238 | 2952301 | 669 | 1073 | 0.47 |
| Buenos Aires | 3435910 | -34.61315 | -58.37723 | 2891082 | 4111 | 1028 | 0.45 |
| Quito | 3652462 | -0.22985 | -78.52495 | 2781641 | 2779 | 1023 | 0.35 |
| Brisbane | 2174003 | -27.46794 | 153.02809 | 2780063 | 3865 | 1125 | 0.46 |
| Osaka | 1853909 | 34.69379 | 135.50107 | 2753862 | 1412 | 1108 | 0.35 |
| Salvador | 3450554 | -12.97563 | -38.49096 | 2711840 | 3301 | 1035 | 0.25 |
| Chicago | 4887398 | 41.85003 | -87.65005 | 2664452 | 1043 | 1009 | 0.25 |
| Dakar | 2253354 | 14.6937 | -17.44406 | 2646503 | 2083 | 1037 | 0.54 |
| Mogadishu | 53654 | 2.03711 | 45.34375 | 2587183 | 2610 | 1051 | 0.68 |
| Fortaleza | 3399415 | -3.71722 | -38.54306 | 2400000 | 2893 | 1036 | 0.07 |
| Perth | 2063523 | -31.95224 | 115.8614 | 2384371 | 4058 | 1120 | 0.48 |
| Algiers | 2507480 | 36.73225 | 3.08746 | 2364230 | 1273 | 1057 | 0.29 |
| Rome | 3169070 | 41.89193 | 12.51133 | 2318895 | 1072 | 1062 | 0.59 |
| Houston | 4699066 | 29.76328 | -95.36327 | 2314157 | 1550 | 1013 | 0.45 |
| Lubumbashi | 922704 | -11.66089 | 27.47938 | 2221925 | 3217 | 1043 | 0.28 |
| Manaus | 3663517 | -3.10194 | -60.025 | 2219580 | 2887 | 1033 | 0.28 |
| Brasília | 3469058 | -15.77972 | -47.92972 | 2207718 | 3400 | 1031 | 0.27 |
| Santo Domingo | 3492908 | 18.47186 | -69.89232 | 2201941 | 1966 | 1020 | 0.50 |
| Havana | 3553478 | 23.13302 | -82.38304 | 2163824 | 1758 | 1018 | 0.21 |
| Paris | 2988507 | 48.85341 | 2.3488 | 2138551 | 762 | 1064 | 0.11 |
| La Paz | 3911925 | -16.5 | -68.15 | 2004652 | 3394 | 1025 | 0.12 |
| Tashkent | 1512569 | 41.26465 | 69.21627 | 1978028 | 1088 | 1080 | 0.40 |
| Khartoum | 379252 | 15.55177 | 32.53241 | 1974647 | 2097 | 1053 | 0.29 |
| Sapporo | 2128295 | 43.06667 | 141.35 | 1973832 | 1006 | 1106 | 0.41 |
| Sanaa | 71137 | 15.35452 | 44.20646 | 1937451 | 2202 | 1085 | 0.56 |
| Montreal | 6077243 | 45.50884 | -73.58781 | 1762949 | 843 | 1010 | 0.22 |
| Vienna | 2761369 | 48.20849 | 16.37208 | 1691468 | 766 | 1063 | 0.16 |
| Novosibirsk | 1496747 | 55.02259 | 82.93175 | 1612833 | 581 | 1078 | 0.49 |
| Kisangani | 212730 | 0.51528 | 25.19099 | 1602144 | 2707 | 1042 | 0.28 |
| Manila | 1701668 | 14.6042 | 120.9822 | 1600000 | 2224 | 1113 | 0.34 |
| Auckland | 2193733 | -36.84853 | 174.76349 | 1547200 | 4279 | 1131 | 0.30 |
| Astana | 1526273 | 51.1801 | 71.44598 | 1544142 | 680 | 1077 | 0.24 |
| Harare | 890299 | -17.82772 | 31.05337 | 1542813 | 3525 | 1047 | 0.39 |
| Stockholm | 2673730 | 59.32938 | 18.06871 | 1515017 | 358 | 1070 | 0.60 |
| Belém | 3405870 | -1.45583 | -48.50444 | 1499641 | 2788 | 1034 | 0.41 |
| Yekaterinburg | 1486209 | 56.85733 | 60.61529 | 1495066 | 473 | 1076 | 0.30 |
| Asunción | 3439389 | -25.28646 | -57.647 | 1482200 | 3805 | 1029 | 0.29 |
| Makassar | 1622786 | -5.14861 | 119.43194 | 1474393 | 3039 | 1116 | 0.51 |
| Adelaide | 2078025 | -34.92866 | 138.59863 | 1469163 | 4269 | 1127 | 0.43 |
| N'Djamena | 2427123 | 12.10672 | 15.0444 | 1359526 | 2296 | 1054 | 0.35 |
| Antananarivo | 1070940 | -18.91368 | 47.53613 | 1349501 | 3529 | 1048 | 0.44 |
| Tripoli | 2210247 | 32.88743 | 13.18733 | 1302947 | 1377 | 1058 | 0.32 |
| Copenhagen | 2618425 | 55.67594 | 12.56553 | 1153615 | 459 | 1069 | 0.50 |
| Monterrey | 3995465 | 25.68435 | -100.31721 | 1135512 | 1651 | 1014 | 0.39 |
| Dublin | 2964574 | 53.33306 | -6.24889 | 1024027 | 556 | 1066 | 0.39 |
| Edmonton | 5946768 | 53.55014 | -113.46871 | 1010899 | 525 | 1007 | 0.11 |
| Guatemala City | 3598132 | 14.64072 | -90.51327 | 994938 | 2164 | 1016 | 0.48 |
| Cebu City | 1717512 | 10.31672 | 123.89071 | 965332 | 2327 | 1114 | 0.37 |
| Lhasa | 1280737 | 29.65 | 91.1 | 867900 | 1603 | 1090 | 0.47 |
| Ulaanbaatar | 2028462 | 47.90771 | 106.88324 | 844818 | 792 | 1101 | 0.31 |
| San Francisco | 5391959 | 37.77493 | -122.41942 | 827526 | 1135 | 1004 | 0.54 |
| Winnipeg | 6183235 | 49.8844 | -97.14704 | 749607 | 632 | 1008 | 0.50 |
| Denver | 5419384 | 39.73915 | -104.9847 | 729019 | 1038 | 1006 | 0.49 |
| Athens | 264371 | 37.98376 | 23.72784 | 664046 | 1176 | 1061 | 0.28 |
| Vancouver | 6173331 | 49.24966 | -123.11934 | 662248 | 726 | 1003 | 0.42 |
| Helsinki | 658225 | 60.16952 | 24.93545 | 658864 | 259 | 1071 | 0.32 |
| Banjarmasin | 1650213 | -3.31987 | 114.59075 | 657663 | 2937 | 1115 | 0.50 |
| Colombo | 1248991 | 6.93548 | 79.84868 | 648034 | 2519 | 1093 | 0.44 |
| Irkutsk | 2023469 | 52.29566 | 104.29076 | 623869 | 587 | 1100 | 0.47 |
| Khabarovsk | 2022890 | 48.46204 | 135.0971 | 618150 | 800 | 1105 | 0.15 |
| Porto Velho | 3662762 | -8.76194 | -63.90389 | 548952 | 3090 | 1032 | 0.29 |
| Atlanta | 4180439 | 33.749 | -84.38798 | 510823 | 1349 | 1012 | 0.38 |
| Miami | 4164138 | 25.77427 | -80.19366 | 487014 | 1657 | 1019 | 0.17 |
| Panama City | 3703443 | 8.9936 | -79.51973 | 408168 | 2371 | 1017 | 0.25 |
| Windhoek | 3352136 | -22.55941 | 17.08323 | 386219 | 3725 | 1044 | 0.44 |
| Arkhangelsk | 581049 | 64.5461 | 40.55183 | 349742 | 161 | 1075 | 0.34 |
| Anchorage | 5879400 | 61.21806 | -149.90028 | 289600 | 209 | 1001 | 0.24 |
| Port Moresby | 2088122 | -9.47723 | 147.15089 | 283733 | 3150 | 1123 | 0.35 |
| Hobart | 2163355 | -42.87936 | 147.32941 | 254930 | 4578 | 1129 | 0.29 |
| Yakutsk | 2013159 | 62.03114 | 129.72288 | 235600 | 289 | 1104 | 0.37 |
| Townsville | 2146142 | -19.26639 | 146.80569 | 201313 | 3659 | 1124 | 0.68 |
| Comodoro Rivadavia | 3860443 | -45.86256 | -67.494 | 140850 | 4618 | 1027 | 0.21 |
| Darwin | 2073124 | -12.46113 | 130.84185 | 139902 | 3349 | 1122 | 0.45 |
| Dunedin | 2191562 | -45.87416 | 170.50361 | 132800 | 4686 | 1130 | 0.09 |
| Tamanrasset | 2478216 | 22.785 | 5.52278 | 81752 | 1783 | 1055 | 0.32 |
| Whitehorse | 6180550 | 60.71611 | -135.05375 | 28201 | 213 | 1002 | 0.48 |
| Alice Springs | 2077895 | -23.69748 | 133.88362 | 25912 | 3758 | 1121 | 0.02 |
| Port Hedland | 2063042 | -20.31215 | 118.61059 | 15298 | 3651 | 1119 | 0.33 |

### Ferries for six players (added by hand, 25 December 2026)

A ferry has one owner, so the board had too few: three between the Americas and Europe or Africa, now ten; two from Asia or Africa straight to Australia, now six (and the way by New Guinea); two to Japan, now three; one to Madagascar, now two. 34 ferries in all, at the usual price and fee. No ferry can cross the Pacific: the board ends there on both sides. "By" names ports between; the ship was not direct.

| New ferry | Hexes | Ship | Source |
|---|---|---|---|
| Halifax–Glasgow | 21 | former steamer route, from 1928 in winter: Halifax was the winter port of the Athenia on the line from Glasgow | https://pier21.ca/immigration-records/ship-arrival-database?page=177 |
| Norfolk–Le Havre | 24 | former steamer route, 1932-1937: Baltimore Mail Line, from Hamburg by Le Havre to Norfolk and Baltimore | https://www.ggarchives.com/OT/SteamshipLines/BaltimoreMailLine.html |
| Miami–Vigo | 24 | former steamer route by Tenerife and Madeira, 1966: Santa Maria; stands for Port Everglades, Fort Lauderdale, beside Miami | https://lastoceanliners.com/schedule/companhia-colonial?s=Santa+Maria~CCN |
| Caracas–Cádiz | 23 | former steamer route by the Canary Islands, 1966: Montserrat and Begoña; stands for La Guaira, the port of Caracas | https://lastoceanliners.com/schedule/spanish-line?s=Montserrat~SPA |
| Belém–Lisbon | 19 | former steamer route by Madeira, 1926: Hildebrand of the Booth Line, Lisbon, Madeira, Pará, Manaus | https://www.timetableimages.com/maritime/images/booth.htm |
| Salvador–Lagos | 16 | two voyages by steamer, about 1890: the Biafra of the African Steamship Company carried returning emigrants from Bahia; given up in 1891 | https://escholarship.org/uc/item/32n6w9dx |
| Rio Grande–Cape Town | 21 | former steamer route by Santos and Rio de Janeiro, 1938: Rio de Janeiro Maru and Buenos Aires Maru of the OSK Line, outward from Cape Town | https://www.timetableimages.com/maritime/images/osk.htm |
| Durban–Perth | 24 | former steamer route Durban-Fremantle, 1939-1940: Dominion Monarch, Ceramic, Nestor, Ulysses; Fremantle is the port of Perth | https://timetableimages.com/maritime/images/shaw.htm |
| Durban–Melbourne | 35 | former cargo and passenger route, 1968-1969: Straat Le Maire and Straat Luzon of Royal Interocean Lines, freighters with passenger accommodation | https://www.timetableimages.com/maritime/images/ril.htm |
| Surabaya–Darwin | 6 | former steamer route, 1934-1936: Marella and Merkur of Burns Philp | https://www.timetableimages.com/maritime/images/burns.htm |
| Tokyo–Sydney | 28 | former steamer route by Nagoya and Brisbane, 1963: Tjiluwah and Tjiwangi of Royal Interocean Lines | https://www.timetableimages.com/maritime/images/ril.htm |
| Dar es Salaam–Mahajanga | 5 | former steamer route, 1930: Messageries Maritimes, Mombasa, Zanzibar, Dar es Salaam, Majunga; some voyages by the Comoros | https://www.timetableimages.com/maritime/images/mm.htm |

New ports, with the positions of GeoNames. As for the towns, a port whose hex is sea stands on the nearest land hex beside it.

| Port | GeoNames | Lat | Lon | Hex | Off |
|---|---|---|---|---|---|
| Glasgow | 2648579 | 55.86515 | -4.25763 | 455 | 0.32 |
| Le Havre | 3003796 | 49.49346 | 0.10785 | 761 | 0.53 |
| Halifax | 6324729 | 44.64269 | -63.57688 | 846 | 0.56 |
| Vigo | 3105976 | 42.23282 | -8.72264 | 1066 | 0.69 |
| Lisbon | 2267057 | 38.72509 | -9.1498 | 1167 | 0.20 |
| Cádiz | 2520600 | 36.52672 | -6.2891 | 1168 | 0.84 |
| Norfolk | 4776222 | 36.84681 | -76.28522 | 1250 | 0.30 |
| Mahajanga | 1062663 | -15.71667 | 46.31667 | 3427 | 0.44 |
| Durban | 1007311 | -29.8579 | 31.0292 | 3933 | 0.50 |
| Rio Grande | 3451138 | -32.035 | -52.09861 | 4010 | 0.66 |

## Europe (large)

51x53 hexes. Generated map, not an official sheet. 90 km from hex to hex. Ferries: Holyhead-Dublin: ferry, running; Cork-Roscoff: ferry, running, March to November; Plymouth-Santander: ferry, running, March to November; Newcastle-Amsterdam: ferry Newcastle-IJmuiden, running; Barcelona-Palma: ferry, running; Barcelona-Rome: ferry Barcelona-Civitavecchia, running; Marseille-Ajaccio: ferry, running; Rome-Cagliari: ferry from Civitavecchia, running; Naples-Palermo: ferry, running; Palermo-Cagliari: ferry, running; Bari-Tirana: ferry Bari-Durrës, running; Split-Ancona: ferry, running; Athens-Heraklion: ferry from Piraeus, running; Stockholm-Helsinki: ferry, running; Stockholm-Riga: ferry, suspended, last sailing in 2020; Helsinki-Tallinn: ferry, running; Copenhagen-Oslo: ferry, running; Gdańsk-Stockholm: ferry Gdańsk-Nynäshamn, running. Broad water stands for a strait; not every one has a bridge or tunnel in reality.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'europe-l': C(name='Europe (large)', box=[-10.5, 35.0, 40.0, 70.5], km=90, n=118, serial=1, home='europe', rk=4, near=0.9, townland=0.2, starts=['London', 'Paris', 'Madrid', 'Rome', 'Stockholm', 'Warsaw', 'Belgrade', 'Moscow', 'Saint Petersburg'], runs=[('Any city in northern Europe', ['Copenhagen', 'Aarhus', 'Gothenburg', 'Oslo', 'Bergen', 'Trondheim', 'Tromsø', 'Narvik', 'Luleå', 'Sundsvall', 'Stockholm', 'Helsinki', 'Kuopio', 'Oulu', 'Tallinn', 'Riga', 'Vilnius']), ('Any city in western Europe', ['Dublin', 'Cork', 'Belfast', 'Glasgow', 'Aberdeen', 'Newcastle', 'Manchester', 'Birmingham', 'Plymouth', 'London', 'Amsterdam', 'Brussels', 'Paris', 'Caen', 'Limoges', 'Nantes', 'Bordeaux', 'Toulouse', 'Lyon', 'Strasbourg', 'Marseille', 'Ajaccio']), ('Any city in southern Europe', ['Lisbon', 'Porto', 'A Coruña', 'Bilbao', 'Madrid', 'Zaragoza', 'Barcelona', 'Valencia', 'Palma', 'Málaga', 'Seville', 'Turin', 'Milan', 'Venice', 'Florence', 'Rome', 'Naples', 'Bari', 'Palermo', 'Catania', 'Cagliari']), ('Any city in central Europe', ['Hamburg', 'Berlin', 'Cologne', 'Frankfurt', 'Munich', 'Leipzig', 'Bern', 'Vienna', 'Prague', 'Budapest', 'Debrecen', 'Warsaw', 'Gdańsk', 'Rostock', 'Poznań', 'Kraków', 'Wrocław', 'Graz']), ('Any city in south-eastern Europe', ['Zagreb', 'Split', 'Sarajevo', 'Belgrade', 'Skopje', 'Tirana', 'Sofia', 'Varna', 'Bucharest', 'Cluj-Napoca', 'Galaţi', 'Thessaloniki', 'Athens', 'Heraklion']), ('Any city in eastern Europe', ['Saint Petersburg', 'Murmansk', 'Arkhangelsk', 'Petrozavodsk', 'Vologda', 'Syktyvkar', 'Moscow', 'Smolensk', 'Nizhny Novgorod', 'Kazan', 'Kirov', 'Izhevsk', 'Saratov', 'Voronezh', 'Volgograd', 'Rostov-on-Don', 'Krasnodar', 'Minsk', 'Gomel', 'Kyiv', 'Lviv', 'Kharkiv', 'Dnipro', 'Odesa', 'Chisinau', 'Sevastopol'])], must=['Copenhagen', 'Aarhus', 'Gothenburg', 'Oslo', 'Bergen', 'Trondheim', 'Tromsø', 'Narvik', 'Luleå', 'Sundsvall', 'Stockholm', 'Helsinki', 'Kuopio', 'Oulu', 'Tallinn', 'Riga', 'Vilnius', 'Dublin', 'Cork', 'Belfast', 'Glasgow', 'Aberdeen', 'Newcastle', 'Manchester', 'Birmingham', 'Plymouth', 'London', 'Amsterdam', 'Brussels', 'Paris', 'Caen', 'Limoges', 'Nantes', 'Bordeaux', 'Toulouse', 'Lyon', 'Strasbourg', 'Marseille', 'Ajaccio', 'Lisbon', 'Porto', 'A Coruña', 'Bilbao', 'Madrid', 'Zaragoza', 'Barcelona', 'Valencia', 'Palma', 'Málaga', 'Seville', 'Turin', 'Milan', 'Venice', 'Florence', 'Rome', 'Naples', 'Bari', 'Palermo', 'Catania', 'Cagliari', 'Hamburg', 'Berlin', 'Cologne', 'Frankfurt', 'Munich', 'Leipzig', 'Bern', 'Vienna', 'Prague', 'Budapest', 'Debrecen', 'Warsaw', 'Gdańsk', 'Rostock', 'Poznań', 'Kraków', 'Wrocław', 'Graz', 'Zagreb', 'Split', 'Sarajevo', 'Belgrade', 'Skopje', 'Tirana', 'Sofia', 'Varna', 'Bucharest', 'Cluj-Napoca', 'Galaţi', 'Thessaloniki', 'Athens', 'Heraklion', 'Saint Petersburg', 'Murmansk', 'Arkhangelsk', 'Petrozavodsk', 'Vologda', 'Syktyvkar', 'Moscow', 'Smolensk', 'Nizhny Novgorod', 'Kazan', 'Kirov', 'Izhevsk', 'Saratov', 'Voronezh', 'Volgograd', 'Rostov-on-Don', 'Krasnodar', 'Minsk', 'Gomel', 'Kyiv', 'Lviv', 'Kharkiv', 'Dnipro', 'Odesa', 'Chisinau', 'Sevastopol'], sea=[('Holyhead', 'Dublin'), ('Cork', 'Roscoff'), ('Plymouth', 'Santander'), ('Newcastle', 'Amsterdam'), ('Barcelona', 'Palma'), ('Barcelona', 'Rome'), ('Marseille', 'Ajaccio'), ('Rome', 'Cagliari'), ('Naples', 'Palermo'), ('Palermo', 'Cagliari'), ('Bari', 'Durrës'), ('Split', 'Ancona'), ('Athens', 'Heraklion'), ('Stockholm', 'Helsinki'), ('Stockholm', 'Riga'), ('Helsinki', 'Tallinn'), ('Copenhagen', 'Oslo'), ('Gdańsk', 'Nynäshamn')], ferrynotes=['Holyhead-Dublin: ferry, running', 'Cork-Roscoff: ferry, running, March to November', 'Plymouth-Santander: ferry, running, March to November', 'Newcastle-Amsterdam: ferry Newcastle-IJmuiden, running', 'Barcelona-Palma: ferry, running', 'Barcelona-Rome: ferry Barcelona-Civitavecchia, running', 'Marseille-Ajaccio: ferry, running', 'Rome-Cagliari: ferry from Civitavecchia, running', 'Naples-Palermo: ferry, running', 'Palermo-Cagliari: ferry, running', 'Bari-Tirana: ferry Bari-Durrës, running', 'Split-Ancona: ferry, running', 'Athens-Heraklion: ferry from Piraeus, running', 'Stockholm-Helsinki: ferry, running', 'Stockholm-Riga: ferry, suspended, last sailing in 2020', 'Helsinki-Tallinn: ferry, running', 'Copenhagen-Oslo: ferry, running', 'Gdańsk-Stockholm: ferry Gdańsk-Nynäshamn, running'], rise=[(51.12, 1.3), (42.2, 9.2)], sink=[(59.87, 25.9), (59.1, 10.74)], rivers=23, rivermax=25, river=['Rhine', 'Vistula', 'Dnipro', 'Loire', 'Po', 'Danube', 'Volga', 'Rhône', 'Don', 'Elbe', 'Oder', 'Tajo', 'Seine', 'Ebro'], dry=['Pechora', 'Kama', 'Vychegda'], two=99, rename={'Newcastle upon Tyne': 'Newcastle', 'Frankfurt am Main': 'Frankfurt'}),` Then corrected by hand after the reviews, with the script in `world/europe-l/`.

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Moscow | 524901 | 55.75204 | 37.61781 | 10381222 | 1061 | 1108 | 0.14 |
| London | 2643743 | 51.50853 | -0.12574 | 8961989 | 1442 | 1010 | 0.40 |
| Saint Petersburg | 498817 | 59.93863 | 30.31413 | 5351935 | 851 | 1097 | 0.35 |
| Berlin | 2950159 | 52.52437 | 13.41053 | 3426354 | 1401 | 1069 | 0.47 |
| Madrid | 3117735 | 40.4165 | -3.70256 | 3255944 | 2150 | 1029 | 0.27 |
| Kyiv | 703448 | 50.45466 | 30.5238 | 2952301 | 1516 | 1117 | 0.13 |
| Rome | 3169070 | 41.89193 | 12.51133 | 2318895 | 2216 | 1039 | 0.47 |
| Paris | 2988507 | 48.85341 | 2.3488 | 2138551 | 1647 | 1014 | 0.32 |
| Hamburg | 2911298 | 53.55073 | 9.99302 | 1973896 | 1348 | 1067 | 0.26 |
| Bucharest | 683506 | 44.43225 | 26.10626 | 1877155 | 1973 | 1057 | 0.29 |
| Minsk | 625144 | 53.90019 | 27.56653 | 1742124 | 1309 | 1094 | 0.40 |
| Budapest | 3054643 | 47.49835 | 19.04045 | 1741041 | 1763 | 1060 | 0.48 |
| Warsaw | 756135 | 52.22977 | 21.01178 | 1702139 | 1458 | 1074 | 0.30 |
| Vienna | 2761369 | 48.20849 | 16.37208 | 1691468 | 1709 | 1061 | 0.53 |
| Barcelona | 3128760 | 41.38879 | 2.15899 | 1686208 | 2156 | 1032 | 0.49 |
| Stockholm | 2673730 | 59.32938 | 18.06871 | 1515017 | 945 | 1082 | 0.43 |
| Munich | 2867714 | 48.13743 | 11.57549 | 1505005 | 1757 | 1063 | 0.47 |
| Kharkiv | 706483 | 49.98177 | 36.25475 | 1421125 | 1470 | 1116 | 0.19 |
| Milan | 3173435 | 45.46427 | 9.18951 | 1371498 | 1907 | 1042 | 0.30 |
| Belgrade | 792680 | 44.80401 | 20.46513 | 1273651 | 1968 | 1047 | 0.35 |
| Nizhny Novgorod | 520555 | 56.32867 | 44.00205 | 1259013 | 911 | 1106 | 0.34 |
| Kazan | 551487 | 55.78874 | 49.12214 | 1243500 | 864 | 1105 | 0.26 |
| Prague | 3067696 | 50.08804 | 14.42076 | 1165581 | 1605 | 1071 | 0.49 |
| Birmingham | 2655603 | 52.48142 | -1.89983 | 1157603 | 1339 | 1008 | 0.21 |
| Copenhagen | 2618425 | 55.67594 | 12.56553 | 1153615 | 1196 | 1077 | 0.23 |
| Sofia | 727011 | 42.69751 | 23.32415 | 1152556 | 2124 | 1053 | 0.44 |
| Rostov-on-Don | 501175 | 47.21997 | 39.70769 | 1130305 | 1626 | 1112 | 0.34 |
| Oslo | 3143244 | 59.91273 | 10.74609 | 1082575 | 889 | 1080 | 0.30 |
| Voronezh | 472045 | 51.66833 | 39.19204 | 1047549 | 1318 | 1109 | 0.13 |
| Cologne | 2886242 | 50.93333 | 6.95 | 1024621 | 1498 | 1066 | 0.44 |
| Dublin | 2964574 | 53.33306 | -6.24889 | 1024027 | 1234 | 1002 | 0.26 |
| Brussels | 2800866 | 50.85045 | 4.34878 | 1019022 | 1496 | 1012 | 0.37 |
| Volgograd | 472757 | 48.71378 | 44.4976 | 1013533 | 1425 | 1111 | 0.42 |
| Lviv | 702550 | 49.83826 | 24.02324 | 986000 | 1613 | 1118 | 0.24 |
| Dnipro | 709930 | 48.46664 | 35.04066 | 975000 | 1622 | 1115 | 0.39 |
| Naples | 3172394 | 40.85216 | 14.26811 | 909048 | 2269 | 1038 | 0.23 |
| Odesa | 698740 | 46.48572 | 30.74383 | 907000 | 1773 | 1120 | 0.40 |
| Krasnodar | 542420 | 45.04534 | 38.98178 | 899541 | 1780 | 1113 | 0.18 |
| Marseille | 2995469 | 43.29695 | 5.38107 | 877215 | 2057 | 1020 | 0.19 |
| Turin | 3165524 | 45.07049 | 7.68682 | 847287 | 1957 | 1041 | 0.22 |
| Saratov | 498677 | 51.54048 | 45.9901 | 844858 | 1221 | 1110 | 0.07 |
| Valencia | 2509954 | 39.47391 | -0.37966 | 824340 | 2255 | 1030 | 0.43 |
| Kraków | 3094802 | 50.06143 | 19.93658 | 816614 | 1610 | 1073 | 0.21 |
| Riga | 456172 | 56.946 | 24.10589 | 742572 | 1102 | 1092 | 0.28 |
| Amsterdam | 2759794 | 52.37403 | 4.88969 | 741636 | 1394 | 1011 | 0.35 |
| Sarajevo | 3191281 | 43.84864 | 18.35644 | 696731 | 2068 | 1046 | 0.52 |
| Zaragoza | 3104324 | 41.65606 | -0.87734 | 686986 | 2101 | 1031 | 0.39 |
| Seville | 2510911 | 37.38283 | -5.97317 | 686741 | 2351 | 1027 | 0.15 |
| Wrocław | 3081368 | 51.10286 | 17.03006 | 672545 | 1557 | 1072 | 0.47 |
| Athens | 264371 | 37.98376 | 23.72784 | 664046 | 2482 | 1050 | 0.34 |
| Zagreb | 3186886 | 45.81444 | 15.97798 | 663592 | 1913 | 1044 | 0.19 |
| Helsinki | 658225 | 60.16952 | 24.93545 | 658864 | 847 | 1090 | 0.50 |
| Frankfurt | 2925533 | 50.11552 | 8.68417 | 650000 | 1601 | 1065 | 0.29 |
| Palermo | 2523920 | 38.1166 | 13.3636 | 648260 | 2472 | 1035 | 0.11 |
| Izhevsk | 554840 | 56.85225 | 53.19862 | 648213 | 712 | 1103 | 0.48 |
| Chisinau | 618426 | 47.00902 | 28.85938 | 635994 | 1771 | 1119 | 0.09 |
| Glasgow | 2648579 | 55.86515 | -4.25763 | 626410 | 1083 | 1004 | 0.40 |
| Gothenburg | 2711537 | 57.70716 | 11.96679 | 608462 | 1043 | 1081 | 0.41 |
| Málaga | 2514256 | 36.72016 | -4.42034 | 592346 | 2403 | 1028 | 0.38 |
| Manchester | 2643123 | 53.48095 | -2.23743 | 568996 | 1237 | 1007 | 0.37 |
| Sevastopol | 694423 | 44.60795 | 33.52134 | 547820 | 1878 | 1114 | 0.47 |
| Vilnius | 593116 | 54.68916 | 25.2798 | 542366 | 1257 | 1093 | 0.34 |
| Poznań | 3088171 | 52.40692 | 16.92993 | 536151 | 1455 | 1075 | 0.36 |
| Lyon | 2996944 | 45.74906 | 4.84789 | 520774 | 1853 | 1018 | 0.50 |
| Lisbon | 2267057 | 38.72509 | -9.1498 | 517802 | 2195 | 1026 | 0.17 |
| Toulouse | 2972315 | 43.60426 | 1.44367 | 511684 | 2002 | 1021 | 0.15 |
| Kirov | 548408 | 58.59809 | 49.65783 | 507155 | 659 | 1102 | 0.41 |
| Leipzig | 2879139 | 51.33962 | 12.37129 | 504971 | 1502 | 1070 | 0.14 |
| Gomel | 627907 | 52.4345 | 30.9754 | 501193 | 1363 | 1095 | 0.37 |
| Gdańsk | 3099434 | 54.35227 | 18.64912 | 487371 | 1303 | 1076 | 0.49 |
| Skopje | 785842 | 41.99646 | 21.43141 | 474889 | 2173 | 1048 | 0.44 |
| Palma | 2512989 | 39.56939 | 2.65024 | 438234 | 2308 | 1033 | 0.20 |
| Tirana | 3183875 | 41.32744 | 19.81866 | 418495 | 2222 | 1049 | 0.53 |
| Tallinn | 588409 | 59.43696 | 24.75353 | 394024 | 950 | 1091 | 1.00 |
| Florence | 3176959 | 43.77925 | 11.24626 | 367150 | 2062 | 1040 | 0.17 |
| Arkhangelsk | 581049 | 64.5461 | 40.55183 | 349742 | 395 | 1100 | 0.36 |
| Belfast | 2655984 | 54.59682 | -5.92541 | 348005 | 1133 | 1003 | 0.34 |
| Bilbao | 3128026 | 43.26271 | -2.92528 | 347342 | 1998 | 1023 | 0.43 |
| Smolensk | 491687 | 54.77826 | 32.05088 | 330025 | 1210 | 1096 | 0.41 |
| Nantes | 2990969 | 47.21725 | -1.55336 | 325070 | 1694 | 1016 | 0.30 |
| Varna | 726050 | 43.21912 | 27.91024 | 318737 | 2077 | 1055 | 0.41 |
| Thessaloniki | 734077 | 40.64072 | 22.93493 | 317778 | 2277 | 1052 | 0.06 |
| Bari | 3182351 | 41.12066 | 16.86982 | 316491 | 2271 | 1037 | 0.35 |
| Vologda | 472459 | 59.2239 | 39.88398 | 312420 | 805 | 1107 | 0.45 |
| Catania | 2525068 | 37.49223 | 15.07041 | 311584 | 2524 | 1036 | 0.10 |
| Graz | 2778067 | 47.06733 | 15.44197 | 303270 | 1810 | 1062 | 0.40 |
| Newcastle | 2641673 | 54.97328 | -1.61396 | 300125 | 1136 | 1006 | 0.46 |
| Murmansk | 524305 | 68.96778 | 33.09922 | 295374 | 186 | 1099 | 0.27 |
| Bergen | 3161732 | 60.39299 | 5.32415 | 294029 | 835 | 1079 | 0.53 |
| Cluj-Napoca | 681290 | 46.76667 | 23.6 | 286598 | 1817 | 1058 | 0.27 |
| Aarhus | 2624652 | 56.15674 | 10.21076 | 285273 | 1144 | 1078 | 0.19 |
| Petrozavodsk | 509820 | 61.78491 | 34.34691 | 279190 | 649 | 1098 | 0.53 |
| Strasbourg | 2973783 | 48.58392 | 7.74553 | 274845 | 1702 | 1013 | 0.20 |
| Bordeaux | 3031582 | 44.84124 | -0.58046 | 265328 | 1898 | 1022 | 0.40 |
| Plymouth | 2640194 | 50.37153 | -4.14305 | 260203 | 1439 | 1009 | 0.55 |
| Porto | 2735943 | 41.1485 | -8.61097 | 252687 | 2044 | 1025 | 0.34 |
| A Coruña | 3119841 | 43.37135 | -8.396 | 250438 | 1891 | 1024 | 0.25 |
| Syktyvkar | 485239 | 61.66393 | 50.8163 | 245083 | 453 | 1101 | 0.50 |
| Cork | 2965140 | 51.89797 | -8.47061 | 224004 | 1282 | 1001 | 0.36 |
| Galaţi | 677697 | 45.43687 | 28.05028 | 217851 | 1873 | 1056 | 0.42 |
| Trondheim | 3133880 | 63.43049 | 10.39506 | 216518 | 635 | 1084 | 0.23 |
| Oulu | 643492 | 65.01236 | 25.46816 | 216066 | 489 | 1088 | 0.38 |
| Debrecen | 721472 | 47.53167 | 21.62444 | 202402 | 1765 | 1059 | 0.24 |
| Aberdeen | 2657832 | 57.14369 | -2.09814 | 198590 | 983 | 1005 | 0.53 |
| Rostock | 2844588 | 54.0887 | 12.14049 | 198293 | 1298 | 1068 | 0.22 |
| Split | 3190261 | 43.50891 | 16.43915 | 149830 | 2067 | 1045 | 0.35 |
| Cagliari | 2525473 | 39.23054 | 9.11917 | 149257 | 2366 | 1034 | 0.25 |
| Limoges | 2998286 | 45.83362 | 1.24759 | 141176 | 1850 | 1017 | 0.38 |
| Heraklion | 261745 | 35.32787 | 25.14341 | 137154 | 2636 | 1051 | 0.39 |
| Kuopio | 650224 | 62.89238 | 27.67703 | 125462 | 645 | 1089 | 0.49 |
| Bern | 2661552 | 46.94809 | 7.44744 | 121631 | 1804 | 1064 | 0.41 |
| Caen | 3029241 | 49.18585 | -0.35912 | 110624 | 1594 | 1015 | 0.42 |
| Luleå | 604490 | 65.58415 | 22.15465 | 77832 | 437 | 1087 | 0.52 |
| Sundsvall | 2670781 | 62.39129 | 17.3063 | 57606 | 689 | 1083 | 0.38 |
| Ajaccio | 3038334 | 41.91886 | 8.73812 | 54364 | 2162 | 1019 | 0.42 |
| Venice | 3164603 | 45.43713 | 12.33265 | 51298 | 1961 | 1043 | 0.43 |
| Tromsø | 3133895 | 69.6489 | 18.95508 | 41915 | 180 | 1086 | 0.42 |
| Narvik | 3144987 | 68.43838 | 17.4272 | 14141 | 281 | 1085 | 0.23 |
| Samara | 499099 | 53.20767 | 50.13553 | 1163399 | 1019 | 1104 | 0.17 |
| Istanbul | 745044 | 41.01384 | 28.94966 | 15701602 | 2180 | 1054 | 0.48 |

## Europe

36x38 hexes. Generated map, not an official sheet. 126 km from hex to hex. Ferries: Civitavecchia (Rome)-Cagliari, ferry, running; Civitavecchia (Rome)-Palermo, ferry, running.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others).

Settings: `'europe': C(name='Europe', box=[-10.5,35,40,70.5], km=126, n=44, home='europe', rk=4, rivers=23, rivermax=25, river=['Rhine', 'Vistula', 'Dnipro', 'Loire', 'Po'], dry=['Don', 'Rhône', 'Seine'], starts=['Moscow', 'Saint Petersburg', 'Kyiv', 'Belgrade', 'Copenhagen', 'Paris', 'Marseille'], rise=[(55.77, 12.5), (54.7, 9.6), (39.3, 16.25), (38.6, 16.3)], ferrynotes=['Civitavecchia (Rome)-Cagliari, ferry, running', 'Civitavecchia (Rome)-Palermo, ferry, running'], must=['Copenhagen', 'Cologne', 'Amsterdam', 'Milan', 'Vienna', 'Budapest', 'Cagliari', 'Palermo', 'Glasgow', 'Marseille'], skip=['Reykjavík', 'Nizhniy Novgorod']),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Moscow | 524901 | 55.75204 | 37.61781 | 10381222 | 533 | 41, 42, 43 | 0.16 |
| London | 2643743 | 51.50853 | -0.12574 | 8961989 | 730 | 22, 23, 24 | 0.49 |
| Saint Petersburg | 498817 | 59.93863 | 30.31413 | 5351935 | 420 | 12, 13 | 0.13 |
| Berlin | 2950159 | 52.52437 | 13.41053 | 3426354 | 737 | 32 | 0.40 |
| Madrid | 3117735 | 40.4165 | -3.70256 | 3255944 | 1085 | 65 | 0.39 |
| Kyiv | 703448 | 50.45466 | 30.5238 | 2952301 | 782 | 35 | 0.39 |
| Rome | 3169070 | 41.89193 | 12.51133 | 2318895 | 1096 | 62 | 0.41 |
| Paris | 2988507 | 48.85341 | 2.3488 | 2138551 | 838 | 25 | 0.37 |
| Hamburg | 2911298 | 53.55073 | 9.99302 | 1973896 | 663 | 31 | 0.44 |
| Bucharest | 683506 | 44.43225 | 26.10626 | 1877155 | 996 | 52 | 0.43 |
| Minsk | 625144 | 53.90019 | 27.56653 | 1742124 | 636 | 34 | 0.41 |
| Budapest | 3054643 | 47.49835 | 19.04045 | 1741041 | 920 | 55 | 0.41 |
| Warsaw | 756135 | 52.22977 | 21.01178 | 1702139 | 741 | 33 | 0.31 |
| Vienna | 2761369 | 48.20849 | 16.37208 | 1691468 | 883 | 56 | 0.30 |
| Barcelona | 3128760 | 41.38879 | 2.15899 | 1686208 | 1089 | 64 | 0.40 |
| Stockholm | 2673730 | 59.32938 | 18.06871 | 1515017 | 487 | 15 | 0.45 |
| Munich | 2867714 | 48.13743 | 11.57549 | 1505005 | 880 | 61 | 0.12 |
| Kharkiv | 706483 | 49.98177 | 36.25475 | 1421125 | 750 | 36 | 0.22 |
| Milan | 3173435 | 45.46427 | 9.18951 | 1371498 | 986 | 61 | 0.40 |
| Belgrade | 792680 | 44.80401 | 20.46513 | 1273651 | 993 | 54 | 0.28 |
| Kazan | 551487 | 55.78874 | 49.12214 | 1243500 | 466 | 44 | 0.45 |
| Prague | 3067696 | 50.08804 | 14.42076 | 1165581 | 810 | 56 | 0.44 |
| Copenhagen | 2618425 | 55.67594 | 12.56553 | 1153615 | 593 | 31 | 0.44 |
| Sofia | 727011 | 42.69751 | 23.32415 | 1152556 | 1067 | 54 | 0.24 |
| Oslo | 3143244 | 59.91273 | 10.74609 | 1082575 | 448 | 16 | 0.04 |
| Cologne | 2886242 | 50.93333 | 6.95 | 1024621 | 769 | 26 | 0.12 |
| Dublin | 2964574 | 53.33306 | -6.24889 | 1024027 | 618 | 21 | 0.36 |
| Volgograd | 472757 | 48.71378 | 44.4976 | 1013533 | 718 | 45 | 0.36 |
| Lviv | 702550 | 49.83826 | 24.02324 | 986000 | 815 | 33 | 0.09 |
| Krasnodar | 542420 | 45.04534 | 38.98178 | 899541 | 897 | 46 | 0.46 |
| Marseille | 2995469 | 43.29695 | 5.38107 | 877215 | 1020 | 64 | 0.53 |
| Riga | 456172 | 56.946 | 24.10589 | 742572 | 562 | 14 | 0.37 |
| Amsterdam | 2759794 | 52.37403 | 4.88969 | 741636 | 696 | 26 | 0.25 |
| Athens | 264371 | 37.98376 | 23.72784 | 664046 | 1248 | 53 | 0.07 |
| Helsinki | 658225 | 60.16952 | 24.93545 | 658864 | 418 | 14 | 0.43 |
| Palermo | 2523920 | 38.1166 | 13.3636 | 648260 | 1241 | 63 | 0.29 |
| Chisinau | 618426 | 47.00902 | 28.85938 | 635994 | 890 | 51 | 0.29 |
| Glasgow | 2648579 | 55.86515 | -4.25763 | 626410 | 548 | 21 | 0.27 |
| Málaga | 2514256 | 36.72016 | -4.42034 | 592346 | 1228 | 66 | 0.30 |
| Sevastopol | 694423 | 44.60795 | 33.52134 | 547820 | 929 | 51 | 0.78 |
| Lisbon | 2267057 | 38.72509 | -9.1498 | 517802 | 1117 | 66 | 0.35 |
| Arkhangelsk | 581049 | 64.5461 | 40.55183 | 349742 | 207 | 11 | 0.20 |
| Murmansk | 524305 | 68.96778 | 33.09922 | 295374 | 96 | 11 | 0.45 |
| Cagliari | 2525473 | 39.23054 | 9.11917 | 149257 | 1201 | 63 | 0.37 |

## Italy

42x53 hexes. Generated map, not an official sheet. 26 km from hex to hex. Ferries: Civitavecchia-Olbia, ferry, running; Palermo-Cagliari, ferry, running.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright. River courses: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'italy': C(name='Italy', box=[6.5,36.5,18.6,47.1], km=26, n=43, home=['ITA','SMR','VAT'], rk=8, starts=['Rome', 'Milan', 'Naples', 'Bologna', 'Bari', 'Genoa'], hills=.31, small=1, must=['Venice', 'Civitavecchia', 'Catanzaro', 'Siracusa'], skip=['Licata'], sea=[('Civitavecchia', 'Olbia'), ('Palermo', 'Cagliari')], rise=[(45.8046, 13.5329)], runs=[('Any eastern seaport', ['Trieste', 'Venice', 'Rimini', 'Ancona', 'Pescara', 'Bari', 'Taranto', 'Lecce', 'Messina', 'Catania', 'Syracuse']), ('Any western seaport', ['Genoa', 'La Spezia', 'Livorno', 'Civitavecchia', 'Naples', 'Sassari', 'Marsala']), ('Any southern seaport', ['Naples', 'Cagliari', 'Palermo', 'Gela', 'Syracuse'])], ferrynotes=['Civitavecchia-Olbia, ferry, running', 'Palermo-Cagliari, ferry, running'], river=['Po', 'Adige', 'Tevere', 'Ticino', 'Arno'], dry=['Dora Baltea', 'Mincio', 'Ofanto'], rivers=22, credit='River courses: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.', course=[('Arno', 7, [(43.507,11.636),(43.556,11.544),(43.644,11.454),(43.771,11.456),(43.792,11.386),(43.765,11.283),(43.767,11.254),(43.771,11.247),(43.773,11.241),(43.783,11.212),(43.782,11.072),(43.723,10.944),(43.72,10.807),(43.661,10.677),(43.709,10.409),(43.716,10.402),(43.68,10.275)])]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Rome | 3169070 | 41.89193 | 12.51133 | 2318895 | 1113 | 42, 43, 44, 45 | 0.38 |
| Milan | 3173435 | 45.46427 | 9.18951 | 1371498 | 347 | 16, 21, 22 | 0.34 |
| Naples | 3172394 | 40.85216 | 14.26811 | 909048 | 1328 | 51 | 0.19 |
| Turin | 3165524 | 45.07049 | 7.68682 | 847287 | 426 | 23 | 0.24 |
| Palermo | 2523920 | 38.1166 | 13.3636 | 648260 | 1913 | 63 | 0.39 |
| Genoa | 3176219 | 44.40478 | 8.94439 | 580097 | 555 | 25 | 0.31 |
| Bologna | 3181928 | 44.49381 | 11.33875 | 394843 | 563 | 31 | 0.45 |
| Florence | 3176959 | 43.77925 | 11.24626 | 367150 | 730 | 32 | 0.44 |
| Bari | 3182351 | 41.12066 | 16.86982 | 316491 | 1252 | 53 | 0.32 |
| Catania | 2525068 | 37.49223 | 15.07041 | 311584 | 2003 | 61 | 0.48 |
| Verona | 3164527 | 45.43854 | 10.9938 | 258031 | 352 | 14 | 0.31 |
| Messina | 2524170 | 38.19394 | 15.55256 | 219948 | 1879 | 56 | 0.15 |
| Trieste | 3165185 | 45.64953 | 13.77678 | 204338 | 318 | 11 | 0.30 |
| Brescia | 3181554 | 45.53558 | 10.21472 | 200423 | 350 | 14 | 0.30 |
| Taranto | 3165926 | 40.46438 | 17.24707 | 198585 | 1380 | 54 | 0.42 |
| Parma | 3171457 | 44.79935 | 10.32618 | 198292 | 518 | 15 | 0.47 |
| Livorno | 3174659 | 43.54427 | 10.32615 | 157017 | 770 | 26 | 0.33 |
| Cagliari | 2525473 | 39.23054 | 9.11917 | 149257 | 1647 | 65 | 0.21 |
| Rimini | 3169361 | 44.05755 | 12.56528 | 148688 | 650 | 34 | 0.35 |
| Foggia | 3176885 | 41.45845 | 15.55188 | 137032 | 1206 | 52 | 0.39 |
| Syracuse | 2523083 | 37.07542 | 15.28664 | 121605 | 2130 | 62 | 0.41 |
| Perugia | 3171180 | 43.1122 | 12.38878 | 120137 | 860 | 33 | 0.26 |
| Pescara | 3171168 | 42.4584 | 14.20283 | 119554 | 991 | 35 | 0.47 |
| Terni | 3165771 | 42.56335 | 12.64329 | 111189 | 945 | 36 | 0.52 |
| Bolzano | 3181913 | 46.49067 | 11.33982 | 107436 | 143 | 13 | 0.35 |
| Piacenza | 3171058 | 45.05242 | 9.69342 | 103607 | 432 | 15 | 0.17 |
| Arezzo | 3182884 | 43.46276 | 11.88068 | 100734 | 775 | 33 | 0.35 |
| Udine | 3165072 | 46.0693 | 13.23715 | 100170 | 232 | 12 | 0.38 |
| La Spezia | 3175081 | 44.103 | 9.82375 | 93288 | 642 | 26 | 0.18 |
| Alessandria | 3183299 | 44.90924 | 8.61007 | 92104 | 470 | 24 | 0.41 |
| Sassari | 3167096 | 40.72586 | 8.55552 | 91895 | 1309 | 66 | 0.42 |
| Ancona | 3183089 | 43.60717 | 13.5103 | 89994 | 780 | 34 | 0.57 |
| Lecce | 3174953 | 40.35481 | 18.17244 | 80695 | 1425 | 54 | 0.46 |
| Catanzaro | 2525059 | 38.88247 | 16.60086 | 78970 | 1714 | 55 | 0.43 |
| Marsala | 2524245 | 37.7992 | 12.4367 | 77915 | 1953 | 64 | 0.64 |
| Latina | 3175058 | 41.46614 | 12.9043 | 76305 | 1198 | 46 | 0.12 |
| Gela | 2524653 | 37.07381 | 14.24038 | 75001 | 2084 | 62 | 0.56 |
| Grosseto | 3175786 | 42.76296 | 11.10941 | 60922 | 940 | 41 | 0.44 |
| Olbia | 3172087 | 40.92337 | 9.49802 | 60345 | 1271 | 66 | 0.45 |
| Potenza | 3170027 | 40.64175 | 15.80794 | 56433 | 1375 | 52 | 0.34 |
| Venice | 3164603 | 45.43713 | 12.33265 | 51298 | 356 | 12 | 0.37 |
| Civitavecchia | 3178587 | 42.09325 | 11.79674 | 47543 | 1068 | 41 | 0.16 |
| Sanremo | 3167777 | 43.81725 | 7.7772 | 47043 | 678 | 24 | 0.07 |

## Japan and Korea

44x46 hexes. Generated map, not an official sheet. 42 km from hex to hex. Ferries: Hakodate-Aomori; Tomakomai-Hachinohe; Mokpo-Jeju; Busan-Fukuoka; Gangneung-Matsue stands for Donghae-Sakaiminato, run by DBS from 2009 to 2019.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'japan-korea': C(name='Japan and Korea', box=[124.5,31,143.9,45.6], km=42, n=46, near=.9, home=['JPN','KOR','PRK'], rk=7, starts=['Seoul', 'Osaka', 'Hiroshima', 'Daejeon', 'Nagoya'], two=99, hills=.34, must=['Osaka', 'Kyoto', 'Fukuoka', 'Shimonoseki', 'Hiroshima', 'Matsuyama', 'Kochi', 'Kumamoto', 'Nagasaki', 'Kanazawa', 'Shizuoka', 'Wonsan'], rise=[(33.97, 130.93)], sink=[(41.5, 141.15)], sea=[('Hakodate', 'Aomori'), ('Tomakomai', 'Hachinohe'), ('Mokpo', 'Jeju City'), ('Busan', 'Fukuoka'), ('Gangneung', 'Matsue')], ferrynotes=['Hakodate-Aomori', 'Tomakomai-Hachinohe', 'Mokpo-Jeju', 'Busan-Fukuoka', 'Gangneung-Matsue stands for Donghae-Sakaiminato, run by DBS from 2009 to 2019'], runs=[('Any city in Hokkaido', ['Sapporo', 'Asahikawa', 'Kushiro', 'Hakodate']), ('Any city in Kyushu', ['Fukuoka', 'Oita', 'Nagasaki', 'Kumamoto', 'Miyazaki', 'Kagoshima'])]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Seoul | 1835848 | 37.566 | 126.9784 | 10349312 | 1106 | 54, 55, 56, 61 | 0.33 |
| Tokyo | 1850147 | 35.6895 | 139.69171 | 9733276 | 1397 | 21, 22, 23 | 0.30 |
| Busan | 1838524 | 35.10168 | 129.03004 | 3285147 | 1419 | 46 | 0.62 |
| Pyongyang | 1871859 | 39.03385 | 125.75432 | 3222000 | 884 | 63 | 0.41 |
| Osaka | 1853909 | 34.69379 | 135.50107 | 2753862 | 1521 | 32 | 0.42 |
| Daegu | 1835329 | 35.87102 | 128.60121 | 2365523 | 1330 | 51 | 0.27 |
| Nagoya | 1856057 | 35.18147 | 136.90641 | 2332176 | 1479 | 26 | 0.44 |
| Sapporo | 2128295 | 43.06667 | 141.35 | 1973832 | 388 | 12 | 0.44 |
| Fukuoka | 1863967 | 33.6 | 130.41667 | 1612392 | 1641 | 41 | 0.24 |
| Kyoto | 1857910 | 35.02107 | 135.75385 | 1463723 | 1477 | 31 | 0.38 |
| Daejeon | 1835235 | 36.35022 | 127.3848 | 1441203 | 1239 | 52 | 0.43 |
| Gwangju | 1841811 | 35.15472 | 126.91556 | 1401235 | 1414 | 45 | 0.01 |
| Hiroshima | 1862415 | 34.4 | 132.45 | 1200754 | 1557 | 34 | 0.43 |
| Sendai | 2111149 | 38.26667 | 140.86667 | 1096704 | 1047 | 14 | 0.36 |
| Niigata | 1855431 | 37.92259 | 139.04125 | 797591 | 1088 | 15 | 0.16 |
| Kumamoto | 1858421 | 32.80589 | 130.69181 | 738907 | 1774 | 42 | 0.26 |
| Okayama | 1854383 | 34.65 | 133.93333 | 724691 | 1517 | 33 | 0.26 |
| Shizuoka | 1851717 | 34.98333 | 138.38333 | 693389 | 1482 | 25 | 0.33 |
| Kagoshima | 1860827 | 31.56667 | 130.55 | 595049 | 1905 | 43 | 0.42 |
| Hamhung | 1877449 | 39.91833 | 127.53639 | 559056 | 800 | 65 | 0.45 |
| Utsunomiya | 1849053 | 36.56667 | 139.88333 | 518757 | 1266 | 16 | 0.18 |
| Matsuyama | 1926099 | 33.83916 | 132.76574 | 511192 | 1646 | 35 | 0.29 |
| Jeju City | 1846266 | 33.50972 | 126.52194 | 488844 | 1632 | 44 | 0.30 |
| Oita | 1854487 | 33.23333 | 131.6 | 477715 | 1688 | 36 | 0.41 |
| Kanazawa | 1860243 | 36.6 | 136.61667 | 466029 | 1259 | 25 | 0.20 |
| Nagasaki | 1856177 | 32.75 | 129.88333 | 409118 | 1772 | 42 | 0.22 |
| Miyazaki | 1856717 | 31.91667 | 131.41667 | 401339 | 1907 | 43 | 0.45 |
| Takasaki | 1851002 | 36.33333 | 139.01667 | 372973 | 1308 | 24 | 0.52 |
| Nagano | 1856215 | 36.65 | 138.18333 | 372760 | 1262 | 24 | 0.22 |
| Iwaki | 2112539 | 37.05 | 140.88333 | 357309 | 1180 | 16 | 0.30 |
| Asahikawa | 2130629 | 43.77063 | 142.36489 | 333530 | 257 | 11 | 0.47 |
| Wonju | 1833105 | 37.35139 | 127.94528 | 332849 | 1108 | 53 | 0.41 |
| Kochi | 1859146 | 33.55 | 133.53333 | 332059 | 1692 | 35 | 0.45 |
| Wonsan | 1866923 | 39.15278 | 127.44361 | 329207 | 888 | 65 | 0.15 |
| Chongjin | 2044757 | 41.79556 | 129.77583 | 327000 | 541 | 66 | 0.12 |
| Akita | 2113126 | 39.71667 | 140.11667 | 307672 | 826 | 14 | 0.33 |
| Aomori | 2130658 | 40.81667 | 140.73333 | 298394 | 694 | 13 | 0.36 |
| Sinuiju | 2040893 | 40.10056 | 124.39806 | 288112 | 706 | 64 | 0.30 |
| Hakodate | 2130188 | 41.77583 | 140.73667 | 275730 | 563 | 13 | 0.36 |
| Shimonoseki | 1852225 | 33.95548 | 130.93713 | 265684 | 1599 | 36 | 0.46 |
| Haeju | 1877615 | 38.04056 | 125.71472 | 222396 | 1016 | 62 | 0.42 |
| Kanggye | 2043572 | 40.96946 | 126.58523 | 209530 | 623 | 64 | 0.48 |
| Gangneung | 1843137 | 37.75266 | 128.87239 | 208161 | 1110 | 53 | 0.55 |
| Kimchaek | 2045220 | 40.60611 | 128.78194 | 207299 | 715 | 66 | 0.33 |
| Matsue | 1857550 | 35.48333 | 133.05 | 203616 | 1427 | 33 | 0.39 |
| Kushiro | 2129376 | 42.975 | 144.37472 | 167875 | 349 | 11 | 0.43 |

## Mexico and the Caribbean

57x39 hexes. Generated map, not an official sheet. 94 km from hex to hex. Ferries: La Paz-Mazatlán and Santo Domingo-San Juan, ferries, running; Havana-Progreso (Mérida), former steamer route, 1911-1940; Kingston-Colón (Panama City), former steamer route, 1912-1941; Port-au-Prince-Kingston, former steamer route, 1934; Santiago de Cuba-Santo Domingo, former steamer route, about 1891-1927.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others).

Settings: `'mexico-caribbean': C(name='Mexico and the Caribbean', box=[-113.8,7.2,-66,33.9], km=94, n=43, home=['MEX','GTM','BLZ','SLV','HND','NIC','CRI','PAN','CUB','JAM','HTI','DOM','PRI'], rk=6, starts=['Mexico City', 'Monterrey', 'Veracruz', 'Mérida', 'Guatemala City', 'Santiago de Cuba'], hills=.38, rivers=21, river=['Rio Grande', 'Balsas', 'Lerma', 'Ro Grande de Santiago', 'Usumacinta', 'Grijalva'], dry=['Verde', 'Moctezuma', 'San Pedro', 'San Juan'], runs=[('Any western seaport', ['Tijuana', 'La Paz', 'Mazatlán', 'Acapulco'])], must=['Guadalajara', 'Veracruz', 'Tijuana', 'Guatemala City', 'Tegucigalpa', 'San Salvador', 'San Pedro Sula', 'Belize City', 'La Paz', 'Mazatlán', 'Morelia'], skip=['Uruapan', 'Chetumal', 'Cabo San Lucas', 'Ciudad Acuña', 'Heroica Matamoros', 'Tapachula de Córdova y Ordóñez'], two=99, rise=[(9.17, -79.1)], ferrynotes=['La Paz-Mazatlán and Santo Domingo-San Juan, ferries, running', 'Havana-Progreso (Mérida), former steamer route, 1911-1940', 'Kingston-Colón (Panama City), former steamer route, 1912-1941', 'Port-au-Prince-Kingston, former steamer route, 1934', 'Santiago de Cuba-Santo Domingo, former steamer route, about 1891-1927'], sea=[('Havana', 'Progreso'), ('La Paz', 'Mazatlán'), ('Kingston', 'Colón'), ('Port-au-Prince', 'Kingston'), ('Santiago de Cuba', 'Santo Domingo'), ('Santo Domingo', 'San Juan')]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Mexico City | 3530597 | 19.42847 | -99.12766 | 12294193 | 1272 | 32, 33, 34, 35 | 0.50 |
| Santo Domingo | 3492908 | 18.47186 | -69.89232 | 2201941 | 1247 | 64, 65 | 0.47 |
| Havana | 3553478 | 23.13302 | -82.38304 | 2163824 | 1005 | 55, 56 | 0.47 |
| Tijuana | 3981609 | 32.5027 | -117.00371 | 1922523 | 58 | 11 | 0.35 |
| Ciudad Juárez | 4013708 | 31.72024 | -106.46084 | 1512450 | 240 | 13 | 0.50 |
| Guadalajara | 4005539 | 20.67738 | -103.34749 | 1385629 | 1096 | 31 | 0.31 |
| Port-au-Prince | 3718426 | 18.54349 | -72.33881 | 1234742 | 1302 | 63 | 0.22 |
| Mérida | 3523349 | 20.967 | -89.62318 | 1201000 | 1169 | 53 | 0.54 |
| Monterrey | 3995465 | 25.68435 | -100.31721 | 1135512 | 758 | 23 | 0.41 |
| Guatemala City | 3598132 | 14.64072 | -90.51327 | 994938 | 1624 | 43 | 0.52 |
| Managua | 3617763 | 12.13282 | -86.2504 | 973087 | 1856 | 44 | 0.56 |
| Kingston | 3489854 | 17.99702 | -76.79358 | 937700 | 1353 | 62 | 0.49 |
| Chihuahua | 4014338 | 28.63528 | -106.08889 | 925762 | 467 | 14 | 0.43 |
| Cancún | 3531673 | 21.17429 | -86.84656 | 888797 | 1114 | 54 | 0.31 |
| Tegucigalpa | 3600949 | 14.0818 | -87.20681 | 850848 | 1684 | 51 | 0.16 |
| Hermosillo | 4004898 | 29.08874 | -110.96677 | 812229 | 405 | 15 | 0.26 |
| Culiacán | 4012176 | 24.80209 | -107.39421 | 808416 | 750 | 16 | 0.14 |
| San Pedro Sula | 3601782 | 15.50585 | -88.02588 | 801259 | 1569 | 52 | 0.14 |
| Morelia | 3995402 | 19.70078 | -101.18443 | 743275 | 1212 | 26 | 0.22 |
| Torreón | 3981254 | 25.54389 | -103.41898 | 735340 | 754 | 22 | 0.44 |
| San Luis Potosí | 3985606 | 22.15234 | -100.97135 | 722772 | 1042 | 26 | 0.42 |
| Acapulco | 3533462 | 16.84942 | -99.90891 | 658609 | 1442 | 36 | 0.59 |
| Tuxtla Gutiérrez | 3515001 | 16.75357 | -93.11578 | 604147 | 1449 | 42 | 0.33 |
| Reynosa | 3520339 | 26.08005 | -98.28456 | 589466 | 703 | 24 | 0.47 |
| Santiago de Cuba | 3536729 | 20.02287 | -75.82171 | 555865 | 1184 | 62 | 0.19 |
| San Salvador | 3583361 | 13.68935 | -89.18718 | 525990 | 1739 | 43 | 0.36 |
| Durango | 4011743 | 24.02032 | -104.65756 | 518709 | 867 | 21 | 0.39 |
| Veracruz | 3514783 | 19.18095 | -96.1429 | 428323 | 1275 | 41 | 0.28 |
| San Juan | 4568127 | 18.46633 | -66.10572 | 418140 | 1251 | 66 | 0.38 |
| Nuevo Laredo | 3522551 | 27.47629 | -99.51639 | 416055 | 588 | 24 | 0.36 |
| Panama City | 3703443 | 8.9936 | -79.51973 | 408168 | 2035 | 46 | 0.55 |
| Mazatlán | 3996322 | 23.22163 | -106.41885 | 381583 | 865 | 21 | 0.45 |
| Camagüey | 3566067 | 21.38083 | -77.91694 | 347562 | 1124 | 61 | 0.42 |
| San José | 3621849 | 9.93388 | -84.08489 | 335007 | 1973 | 45 | 0.53 |
| Ciudad Victoria | 3530580 | 23.74061 | -99.14364 | 332100 | 930 | 25 | 0.48 |
| Ciudad Obregón | 4013704 | 27.48642 | -109.94079 | 329404 | 520 | 15 | 0.27 |
| Coatzacoalcos | 3530517 | 18.14905 | -94.4447 | 310698 | 1391 | 41 | 0.52 |
| Tampico | 3516355 | 22.28519 | -97.87777 | 309003 | 988 | 25 | 0.52 |
| Nogales | 4004886 | 31.30862 | -110.94217 | 264782 | 235 | 12 | 0.31 |
| Oaxaca | 3522507 | 17.06025 | -96.72544 | 255029 | 1445 | 36 | 0.17 |
| Santa Clara | 3537906 | 22.40711 | -79.96581 | 250512 | 1008 | 61 | 0.46 |
| La Paz | 4000900 | 24.14231 | -110.31316 | 250141 | 804 | 16 | 0.43 |
| Belize City | 3582677 | 17.49952 | -88.19756 | 65222 | 1398 | 52 | 0.37 |

## The Middle East

43x41 hexes. Generated map, not an official sheet. 98 km from hex to hex. Ferries: Bandar Abbas-Dubai: stands for Bandar Abbas-Sharjah, present state unclear; Mersin-Nicosia: stands for Mersin-Famagusta, present state unclear.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others).

Settings: `'middle-east': C(ferrynotes=['Bandar Abbas-Dubai: stands for Bandar Abbas-Sharjah, present state unclear', 'Mersin-Nicosia: stands for Mersin-Famagusta, present state unclear'], name='The Middle East', box=[25.0,11.54,63.0,41.74], km=98, n=46, home=['TUR','SYR','LBN','ISR','PSX','JOR','IRQ','IRN','KWT','SAU','BHR','QAT','ARE','OMN','YEM','EGY','CYP','CYN'], rk=6, starts=['Ankara', 'Damascus', 'Baghdad', 'Tehran', 'Riyadh', 'Dubai'], must=['Istanbul', 'Damascus', 'Tel Aviv', 'Dubai', 'Doha', 'Kuwait City', 'Aden', 'Cairo', 'Alexandria', 'Aleppo', 'Nicosia', 'Bandar Abbas', 'Samsun', 'Adana'], sea=[('Bandar Abbas', 'Dubai'), ('Mersin', 'Famagusta')], rise=[(27.27, 56.28)]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Istanbul | 745044 | 41.01384 | 28.94966 | 15701602 | 51 | 24, 25, 26, 31 | 0.23 |
| Cairo | 360630 | 30.06263 | 31.24967 | 9606916 | 697 | 12, 13 | 0.44 |
| Baghdad | 98182 | 33.34058 | 44.40088 | 7216000 | 538 | 41, 42 | 0.37 |
| Tehran | 112931 | 35.69439 | 51.42151 | 7153309 | 415 | 45 | 0.46 |
| Alexandria | 361058 | 31.20176 | 29.91582 | 5263542 | 610 | 14 | 0.41 |
| Jeddah | 105343 | 21.49012 | 39.18624 | 4697000 | 1220 | 63 | 0.49 |
| Riyadh | 108410 | 24.68773 | 46.72185 | 4205961 | 1013 | 56 | 0.54 |
| Dubai | 292223 | 25.07725 | 55.30927 | 3790000 | 979 | 54 | 0.29 |
| Ankara | 323786 | 39.91987 | 32.85427 | 3517182 | 140 | 32 | 0.13 |
| Izmir | 311046 | 38.41273 | 27.13838 | 2938292 | 178 | 23 | 0.23 |
| Mashhad | 124665 | 36.29807 | 59.60567 | 2307177 | 336 | 46 | 0.05 |
| Aleppo | 170063 | 36.20124 | 37.16117 | 2098210 | 359 | 21 | 0.08 |
| Sanaa | 71137 | 15.35452 | 44.20646 | 1937451 | 1526 | 65 | 0.53 |
| Diyarbakir | 316541 | 37.91363 | 40.21721 | 1833684 | 276 | 34 | 0.16 |
| Adana | 325363 | 36.98615 | 35.32531 | 1816750 | 314 | 21 | 0.16 |
| Mosul | 99072 | 36.335 | 43.11889 | 1683000 | 364 | 35 | 0.45 |
| Damascus | 170654 | 33.5102 | 36.29128 | 1569394 | 530 | 16 | 0.40 |
| Isfahan | 418863 | 32.65246 | 51.67462 | 1547164 | 587 | 44 | 0.30 |
| Kayseri | 308464 | 38.73222 | 35.48528 | 1452458 | 228 | 33 | 0.35 |
| Konya | 306571 | 37.87135 | 32.48464 | 1433861 | 269 | 22 | 0.45 |
| Tabriz | 113646 | 38.08 | 46.2919 | 1424641 | 281 | 36 | 0.35 |
| Antalya | 323777 | 36.90812 | 30.69556 | 1335002 | 267 | 22 | 0.50 |
| Medina | 109223 | 24.46861 | 39.61417 | 1300000 | 1049 | 62 | 0.46 |
| Dammam | 110336 | 26.43442 | 50.10326 | 1252523 | 930 | 55 | 0.08 |
| Shiraz | 115019 | 29.61031 | 52.53113 | 1249942 | 760 | 44 | 0.39 |
| Aden | 415189 | 12.77957 | 45.03852 | 1079670 | 1699 | 65 | 0.09 |
| Ahvaz | 144448 | 31.31901 | 48.6842 | 841145 | 670 | 43 | 0.46 |
| Muscat | 287286 | 23.58413 | 58.40778 | 797000 | 1068 | 53 | 0.23 |
| Erzurum | 315368 | 39.90861 | 41.27694 | 767848 | 147 | 34 | 0.50 |
| Buraydah | 107304 | 26.32599 | 43.97497 | 745353 | 924 | 61 | 0.34 |
| Tabuk | 101628 | 28.3998 | 36.57151 | 667000 | 788 | 62 | 0.28 |
| Kermanshah | 128226 | 34.31417 | 47.065 | 621100 | 497 | 36 | 0.44 |
| Hail | 106281 | 27.52188 | 41.69073 | 605930 | 879 | 61 | 0.32 |
| Mukalla | 78754 | 14.54248 | 49.12424 | 594951 | 1575 | 66 | 0.49 |
| Kerman | 128234 | 30.28321 | 57.07879 | 577514 | 679 | 52 | 0.50 |
| Zahedan | 1159301 | 29.4963 | 60.8629 | 551980 | 726 | 51 | 0.25 |
| Asyut | 359783 | 27.18096 | 31.18368 | 528669 | 825 | 11 | 0.35 |
| Tel Aviv | 293397 | 32.08088 | 34.78057 | 432892 | 571 | 15 | 0.29 |
| Samsun | 740264 | 41.27976 | 36.3361 | 394050 | 57 | 33 | 0.36 |
| Khamis Mushait | 105072 | 18.3 | 42.73333 | 387553 | 1396 | 64 | 0.25 |
| Aswan | 359792 | 24.09082 | 32.89942 | 379774 | 1042 | 11 | 0.42 |
| Bandar Abbas | 141681 | 27.1865 | 56.2808 | 352173 | 850 | 52 | 0.38 |
| Doha | 290030 | 25.28545 | 51.53096 | 344939 | 975 | 55 | 0.30 |
| Nicosia | 146268 | 35.17284 | 33.35397 | 200452 | 398 | 15 | 0.18 |
| Salalah | 286621 | 17.01505 | 54.09237 | 163140 | 1451 | 66 | 0.26 |
| Kuwait City | 285787 | 29.367 | 47.97429 | 60064 | 756 | 43 | 0.35 |

## New Zealand

44x70 hexes. Generated map, not an official sheet. 24 km from hex to hex. Ferries: Wellington-Picton, ferry, running; New Plymouth-Nelson, former steamer route (the Hawea, in service 1875-1888).

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'new-zealand': C(name='New Zealand', box=[167.0,-47.2,178.6,-34.3], km=24, n=36, home=['NZL'], rk=9, two=99, hills=.5, must=['Tauranga','Rotorua','Westport','Te Anau','Taumarunui'], skip=['Katikati','Whitianga','Waihi Beach','Tuakau','Pokeno','Paraparaumu'], sea=[('Wellington','Picton'),('New Plymouth','Nelson')], ferrynotes=['Wellington-Picton, ferry, running','New Plymouth-Nelson, former steamer route (the Hawea, in service 1875-1888)'], starts=['Auckland','Wellington','Christchurch','New Plymouth','Nelson'], open=[(-41.84, 174.03), (-42.03, 173.89), (-42.22, 173.75), (-42.40, 173.60), (-42.59, 173.46)], runs=[('Northland',['Whangarei','Kerikeri','Dargaville']),('East Cape and Hawke\'s Bay',['Gisborne','Whakatane','Hastings']),('Taranaki',['New Plymouth','Hawera','Whanganui']),('West Coast',['Greymouth','Westport']),('Southern Lakes',['Queenstown','Wanaka','Te Anau']),('Far South',['Invercargill','Gore'])]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Auckland | 2193733 | -36.84853 | 174.76349 | 1547200 | 601 | 13, 14, 15, 16 | 0.56 |
| Christchurch | 2192362 | -43.53333 | 172.63333 | 419200 | 2177 | 52, 53 | 0.31 |
| Wellington | 2179537 | -41.28664 | 174.77557 | 381900 | 1656 | 43, 44 | 0.15 |
| Hamilton | 2190324 | -37.78333 | 175.28333 | 192100 | 823 | 22 | 0.39 |
| Tauranga | 2208032 | -37.68611 | 176.16667 | 161000 | 826 | 23 | 0.10 |
| Dunedin | 2191562 | -45.87416 | 170.50361 | 132800 | 2742 | 61 | 0.44 |
| Palmerston North | 2185018 | -40.35636 | 175.61113 | 90500 | 1440 | 41 | 0.38 |
| New Plymouth | 2186239 | -39.06667 | 174.08333 | 90100 | 1126 | 34 | 0.20 |
| Hastings | 2190224 | -39.6381 | 176.84918 | 88300 | 1312 | 31 | 0.48 |
| Rotorua | 6241325 | -38.13874 | 176.24516 | 65901 | 914 | 24 | 0.49 |
| Invercargill | 2189529 | -46.4 | 168.35 | 58000 | 2867 | 63 | 0.18 |
| Nelson | 2186280 | -41.27078 | 173.28404 | 54400 | 1651 | 46 | 0.09 |
| Whangarei | 6230919 | -35.73167 | 174.32391 | 50900 | 335 | 12 | 0.30 |
| Whanganui | 2179670 | -39.93333 | 175.05 | 49200 | 1350 | 36 | 0.28 |
| Gisborne | 2206854 | -38.65333 | 178.00417 | 38100 | 1052 | 26 | 0.49 |
| Blenheim | 6243926 | -41.51603 | 173.9528 | 29800 | 1698 | 45 | 0.34 |
| Timaru | 2181133 | -44.39672 | 171.25364 | 29300 | 2348 | 55 | 0.62 |
| Masterton | 2206890 | -40.95972 | 175.6575 | 28900 | 1571 | 42 | 0.46 |
| Taupo | 2181742 | -38.68333 | 176.08333 | 27000 | 1045 | 32 | 0.31 |
| Ashburton | 6217081 | -43.89834 | 171.73011 | 21600 | 2262 | 54 | 0.32 |
| Whakatane | 2208330 | -37.95855 | 176.98545 | 18602 | 917 | 25 | 0.34 |
| Waikanae | 2180320 | -40.88333 | 175.06667 | 13600 | 1569 | 42 | 0.19 |
| Wanaka | 2184707 | -44.7 | 169.15 | 13200 | 2474 | 66 | 0.47 |
| Gore | 6201424 | -46.10282 | 168.94357 | 13050 | 2781 | 62 | 0.17 |
| Oamaru | 6215045 | -45.09758 | 170.97087 | 13000 | 2523 | 56 | 0.48 |
| Hawera | 2206359 | -39.59167 | 174.28333 | 10700 | 1259 | 35 | 0.05 |
| Queenstown | 6204696 | -45.03023 | 168.66271 | 10442 | 2516 | 65 | 0.47 |
| Greymouth | 2206895 | -42.46667 | 171.2 | 9419 | 1908 | 51 | 0.39 |
| Kerikeri | 2188874 | -35.22676 | 173.94739 | 8380 | 246 | 11 | 0.52 |
| Thames | 2208333 | -37.13832 | 175.54011 | 7136 | 691 | 21 | 0.38 |
| Warkworth | 2179639 | -36.4 | 174.66667 | 6960 | 512 | 21 | 0.22 |
| Alexandra | 6207905 | -45.24837 | 169.37008 | 5830 | 2606 | 65 | 0.47 |
| Dargaville | 2191911 | -35.93333 | 173.88333 | 5170 | 378 | 11 | 0.39 |
| Taumarunui | 6234582 | -38.87823 | 175.2602 | 4950 | 1087 | 33 | 0.44 |
| Westport | 2206900 | -41.75262 | 171.6037 | 4600 | 1778 | 51 | 0.56 |
| Te Anau | 2181625 | -45.41667 | 167.71667 | 2910 | 2645 | 64 | 0.35 |

## North America (large)

61x65 hexes. Generated map, not an official sheet. 130 km from hex to hex. Ferries: Sydney-Channel-Port aux Basques: ferry North Sydney-Port aux Basques, running all year; Miami-Havana: former steamer route, 1934 to about 1960, not in the war years; Havana-Mérida: former steamer route Havana-Progreso, in timetables of 1916, 1921, 1933 and 1939-1940; New York City-Santiago de Cuba: former steamer route, in timetables of 1916, 1922, 1933-1936 and 1939; Santiago de Cuba-Santo Domingo: former steamer route, 1927; Santiago de Cuba-Kingston: former steamer route, in a timetable of 1922; Kingston-Panama City: former steamer route Kingston-Colón, in timetables of 1912-1941; Santo Domingo-San Juan: ferry, running; La Paz-Mazatlán: ferry, running; Seattle-Seward: former steamer route by Ketchikan, Juneau and other ports, in timetables of 1915-1954, ended in 1954.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'north-america-l': C(name='North America (large)', box=[-150, 7, -52, 66], km=130, n=118, serial=1, lone=0, home='namerica', rk=2, rivers=23.5, river=['Mississippi', 'Missouri', 'Ohio', 'Columbia', 'Rio Grande', 'Colorado', 'Yukon', 'Mackenzie', 'St. Lawrence', 'Saskatchewan', 'Fraser'], dry=['Nelson', 'Arkansas', 'Tennessee', 'La Grande', 'La Grande Riviére', 'Back'], near=0.9, two=99, starts=['Toronto', 'New York City', 'Montréal', 'Omaha', 'Houston', 'Mexico City', 'Guatemala City', 'Denver', 'Billings', 'Winnipeg'], ferrynotes=[], runs=[('Any city in Canada or Alaska', ['Fairbanks', 'Anchorage', 'Whitehorse', 'Yellowknife', 'Prince Rupert', 'Prince George', 'Fort St. John', 'Vancouver', 'Kelowna', 'Calgary', 'Edmonton', 'Fort McMurray', 'Saskatoon', 'Regina', 'Winnipeg', 'Thompson', 'Thunder Bay', 'Timmins', 'Sudbury', 'Toronto', 'Ottawa', 'Montréal', 'Québec', 'Sept-Îles', 'Labrador City', 'Moncton', 'Halifax', 'Sydney', "St. John's", 'Corner Brook']), ('Any city in the western United States', ['Seattle', 'Portland', 'Spokane', 'Boise', 'Reno', 'San Francisco', 'Fresno', 'Los Angeles', 'Las Vegas', 'Salt Lake City', 'Phoenix', 'Tucson', 'Albuquerque', 'Denver', 'Billings', 'Missoula', 'Medford']), ('Any city in the central United States', ['Bismarck', 'Fargo', 'Rapid City', 'Minneapolis', 'Duluth', 'Omaha', 'Des Moines', 'Kansas City', 'Wichita', 'Oklahoma City', 'Amarillo', 'Midland', 'Dallas', 'San Antonio', 'Houston', 'Little Rock', 'St. Louis', 'Chicago', 'New Orleans', 'Memphis']), ('Any city in the eastern United States', ['Detroit', 'Indianapolis', 'Cincinnati', 'Cleveland', 'Pittsburgh', 'Boston', 'New York City', 'Washington', 'Norfolk', 'Charlotte', 'Nashville', 'Atlanta', 'Birmingham', 'Savannah', 'Jacksonville', 'Tampa', 'Miami']), ('Any city in Mexico', ['Tijuana', 'Hermosillo', 'Ciudad Juárez', 'Chihuahua', 'La Paz', 'Mazatlán', 'Torreón', 'Monterrey', 'Tampico', 'Zacatecas', 'Guadalajara', 'Mexico City', 'Veracruz', 'Acapulco', 'Oaxaca', 'Villahermosa', 'Mérida', 'Cancún']), ('Any city in Central America or the Caribbean', ['Belize City', 'Guatemala City', 'San Salvador', 'San Pedro Sula', 'Tegucigalpa', 'Managua', 'San José', 'David', 'Panama City', 'Havana', 'Camagüey', 'Santiago de Cuba', 'Kingston', 'Cap-Haïtien', 'Santo Domingo', 'San Juan'])], must=['Fairbanks', 'Anchorage', 'Whitehorse', 'Yellowknife', 'Prince Rupert', 'Prince George', 'Fort St. John', 'Vancouver', 'Kelowna', 'Calgary', 'Edmonton', 'Fort McMurray', 'Saskatoon', 'Regina', 'Winnipeg', 'Thompson', 'Thunder Bay', 'Timmins', 'Sudbury', 'Toronto', 'Ottawa', 'Montréal', 'Québec', 'Sept-Îles', 'Labrador City', 'Moncton', 'Halifax', 'Sydney', "St. John's", 'Corner Brook', 'Seattle', 'Portland', 'Spokane', 'Boise', 'Reno', 'San Francisco', 'Fresno', 'Los Angeles', 'Las Vegas', 'Salt Lake City', 'Phoenix', 'Tucson', 'Albuquerque', 'Denver', 'Billings', 'Missoula', 'Medford', 'Bismarck', 'Fargo', 'Rapid City', 'Minneapolis', 'Duluth', 'Omaha', 'Des Moines', 'Kansas City', 'Wichita', 'Oklahoma City', 'Amarillo', 'Midland', 'Dallas', 'San Antonio', 'Houston', 'Little Rock', 'St. Louis', 'Chicago', 'New Orleans', 'Memphis', 'Detroit', 'Indianapolis', 'Cincinnati', 'Cleveland', 'Pittsburgh', 'Boston', 'New York City', 'Washington', 'Norfolk', 'Charlotte', 'Nashville', 'Atlanta', 'Birmingham', 'Savannah', 'Jacksonville', 'Tampa', 'Miami', 'Tijuana', 'Hermosillo', 'Ciudad Juárez', 'Chihuahua', 'La Paz', 'Mazatlán', 'Torreón', 'Monterrey', 'Tampico', 'Zacatecas', 'Guadalajara', 'Mexico City', 'Veracruz', 'Acapulco', 'Oaxaca', 'Villahermosa', 'Mérida', 'Cancún', 'Belize City', 'Guatemala City', 'San Salvador', 'San Pedro Sula', 'Tegucigalpa', 'Managua', 'San José', 'David', 'Panama City', 'Havana', 'Camagüey', 'Santiago de Cuba', 'Kingston', 'Cap-Haïtien', 'Santo Domingo', 'San Juan'], sea=[('North Sydney', 'Channel-Port aux Basques'), ('Miami', 'Havana'), ('Havana', 'Progreso'), ('New York City', 'Santiago de Cuba'), ('Santiago de Cuba', 'Santo Domingo'), ('Santiago de Cuba', 'Kingston'), ('Kingston', 'Colón'), ('Santo Domingo', 'San Juan'), ('La Paz', 'Mazatlán'), ('Seattle', 'Anchorage')], rise=[(28.8, -113.9)], sink=[(28.2, -112.2), (26.5, -110.8), (30.9, -114.0)], course=[('St. Lawrence', 2, [(44.2, -76.45), (44.5, -75.79), (45.0, -74.71), (45.17, -74.4), (45.26, -74.0), (45.42, -73.8), (45.43, -73.6), (45.44, -73.56), (45.52, -73.54), (45.6, -73.5), (45.68, -73.46), (45.77, -73.4), (45.99, -73.2), (46.13, -73.0), (46.22, -72.8), (46.29, -72.6), (46.41, -72.4), (46.54, -72.2), (46.6, -72.0), (46.66, -71.8), (46.73, -71.4), (46.75, -71.3), (46.78, -71.24), (46.79, -71.22), (46.8, -71.2), (46.83, -71.18), (46.845, -71.16), (46.855, -71.14), (46.86, -71.04), (46.87, -70.98), (46.91, -70.9), (46.99, -70.8), (47.24, -70.4), (47.61, -70.0), (48.01, -69.6), (48.36, -69.2), (48.64, -68.8), (48.81, -68.4), (48.99, -68.0)])], rivermax=27, hills=0.27),` Then corrected by hand after the reviews, with the script in `world/north-america-l/`.

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Mexico City | 3530597 | 19.42847 | -99.12766 | 12294193 | 3203 | 1108 | 0.22 |
| New York City | 5128581 | 40.71427 | -74.00597 | 8804190 | 1754 | 1077 | 0.51 |
| Los Angeles | 5368361 | 34.05223 | -118.24368 | 3820914 | 2213 | 1043 | 0.32 |
| Toronto | 6167865 | 43.65333 | -79.38389 | 2794356 | 1629 | 1011 | 0.53 |
| Chicago | 4887398 | 41.85003 | -87.65005 | 2664452 | 1806 | 1060 | 0.28 |
| Houston | 4699066 | 29.76328 | -95.36327 | 2314157 | 2595 | 1066 | 0.52 |
| Santo Domingo | 3492908 | 18.47186 | -69.89232 | 2201941 | 3043 | 1091 | 0.19 |
| Havana | 3553478 | 23.13302 | -82.38304 | 2163824 | 2910 | 1086 | 0.47 |
| Tijuana | 3981609 | 32.5027 | -117.00371 | 1922523 | 2336 | 1121 | 0.26 |
| Montréal | 6077243 | 45.50884 | -73.58781 | 1762949 | 1448 | 1009 | 0.32 |
| Phoenix | 5308655 | 33.44838 | -112.07404 | 1650070 | 2339 | 1045 | 0.46 |
| San Antonio | 4726206 | 29.42412 | -98.49363 | 1526656 | 2593 | 1065 | 0.17 |
| Ciudad Juárez | 4013708 | 31.72024 | -106.46084 | 1512450 | 2465 | 1119 | 0.34 |
| Guadalajara | 4005539 | 20.67738 | -103.34749 | 1385629 | 3138 | 1111 | 0.24 |
| Dallas | 4684888 | 32.78306 | -96.80667 | 1326087 | 2411 | 1064 | 0.30 |
| Calgary | 5913490 | 51.05011 | -114.08529 | 1306784 | 1242 | 1028 | 0.23 |
| Mérida | 3523349 | 20.967 | -89.62318 | 1201000 | 3088 | 1103 | 0.44 |
| Monterrey | 3995465 | 25.68435 | -100.31721 | 1135512 | 2836 | 1113 | 0.25 |
| Ottawa | 6094817 | 45.41117 | -75.69812 | 1017449 | 1508 | 1010 | 0.30 |
| Edmonton | 5946768 | 53.55014 | -113.46871 | 1010899 | 1121 | 1027 | 0.24 |
| Jacksonville | 4160021 | 30.33218 | -81.65565 | 1009833 | 2483 | 1083 | 0.55 |
| Guatemala City | 3598132 | 14.64072 | -90.51327 | 994938 | 3454 | 1100 | 0.29 |
| Managua | 3617763 | 12.13282 | -86.2504 | 973087 | 3580 | 1096 | 0.30 |
| Kingston | 3489854 | 17.99702 | -76.79358 | 937700 | 3160 | 1092 | 0.35 |
| Chihuahua | 4014338 | 28.63528 | -106.08889 | 925762 | 2648 | 1118 | 0.17 |
| Charlotte | 4460243 | 35.22709 | -80.84313 | 911311 | 2178 | 1080 | 0.35 |
| Cancún | 3531673 | 21.17429 | -86.84656 | 888797 | 3029 | 1102 | 0.42 |
| Indianapolis | 4259418 | 39.76838 | -86.15804 | 887642 | 1929 | 1071 | 0.47 |
| Tegucigalpa | 3600949 | 14.0818 | -87.20681 | 850848 | 3457 | 1097 | 0.45 |
| San Francisco | 5391959 | 37.77493 | -122.41942 | 827526 | 1967 | 1041 | 0.11 |
| Hermosillo | 4004898 | 29.08874 | -110.96677 | 812229 | 2584 | 1120 | 0.22 |
| San Pedro Sula | 3601782 | 15.50585 | -88.02588 | 801259 | 3395 | 1098 | 0.37 |
| Seattle | 5809844 | 47.60621 | -122.33207 | 780995 | 1359 | 1031 | 0.42 |
| Winnipeg | 6183235 | 49.8844 | -97.14704 | 749607 | 1373 | 1015 | 0.40 |
| Torreón | 3981254 | 25.54389 | -103.41898 | 735340 | 2833 | 1114 | 0.37 |
| Denver | 5419384 | 39.73915 | -104.9847 | 729019 | 1979 | 1035 | 0.38 |
| Washington | 4140963 | 38.89511 | -77.03637 | 689545 | 1875 | 1078 | 0.41 |
| Nashville | 4644585 | 36.16589 | -86.78444 | 689447 | 2174 | 1069 | 0.55 |
| Oklahoma City | 4544349 | 35.46756 | -97.51643 | 681054 | 2228 | 1050 | 0.35 |
| Vancouver | 6173331 | 49.24966 | -123.11934 | 662248 | 1237 | 1030 | 0.66 |
| Acapulco | 3533462 | 16.84942 | -99.90891 | 658609 | 3385 | 1107 | 0.50 |
| Boston | 4930956 | 42.35843 | -71.05977 | 653833 | 1634 | 1076 | 0.22 |
| Portland | 5746545 | 45.52345 | -122.67621 | 652503 | 1541 | 1038 | 0.51 |
| Detroit | 4990729 | 42.33143 | -83.04575 | 645705 | 1749 | 1072 | 0.47 |
| Las Vegas | 5506956 | 36.17497 | -115.13722 | 641903 | 2154 | 1044 | 0.29 |
| Memphis | 4641239 | 35.14953 | -90.04898 | 633104 | 2233 | 1062 | 0.11 |
| Albuquerque | 5454711 | 35.08449 | -106.65114 | 564559 | 2221 | 1047 | 0.48 |
| Santiago de Cuba | 3536729 | 20.02287 | -75.82171 | 555865 | 3038 | 1088 | 0.25 |
| Tucson | 5318313 | 32.22174 | -110.92648 | 542629 | 2401 | 1046 | 0.43 |
| Fresno | 5350937 | 36.74773 | -119.77237 | 542107 | 2029 | 1042 | 0.41 |
| Québec | 6325494 | 46.81228 | -71.21454 | 531902 | 1327 | 1008 | 0.52 |
| San Salvador | 3583361 | 13.68935 | -89.18718 | 525990 | 3516 | 1099 | 0.21 |
| Atlanta | 4180439 | 33.749 | -84.38798 | 510823 | 2298 | 1081 | 0.54 |
| Miami | 4164138 | 25.77427 | -80.19366 | 487014 | 2729 | 1085 | 0.28 |
| Omaha | 5074472 | 41.25626 | -95.94043 | 486051 | 1923 | 1054 | 0.54 |
| Kansas City | 4393217 | 39.09973 | -94.57857 | 475378 | 2046 | 1052 | 0.48 |
| Halifax | 6324729 | 44.64269 | -63.57688 | 471559 | 1393 | 1004 | 0.50 |
| Veracruz | 3514783 | 19.18095 | -96.1429 | 428323 | 3205 | 1105 | 0.28 |
| San Juan | 4568127 | 18.46633 | -66.10572 | 418140 | 2986 | 1090 | 0.43 |
| Tampa | 4174757 | 27.94752 | -82.45843 | 414547 | 2605 | 1084 | 0.28 |
| Minneapolis | 5037649 | 44.97997 | -93.26384 | 410939 | 1620 | 1058 | 0.50 |
| Panama City | 3703443 | 8.9936 | -79.51973 | 408168 | 3708 | 1093 | 0.38 |
| Wichita | 4281730 | 37.69224 | -97.33754 | 396119 | 2106 | 1051 | 0.28 |
| Mazatlán | 3996322 | 23.22163 | -106.41885 | 381583 | 2953 | 1115 | 0.15 |
| Cleveland | 5150529 | 41.4995 | -81.69541 | 365379 | 1810 | 1073 | 0.22 |
| New Orleans | 4335045 | 29.95465 | -90.07507 | 362701 | 2538 | 1067 | 0.19 |
| Villahermosa | 3514670 | 17.98625 | -92.93928 | 353577 | 3268 | 1104 | 0.45 |
| Camagüey | 3566067 | 21.38083 | -77.91694 | 347562 | 2976 | 1087 | 0.31 |
| San José | 3621849 | 9.93388 | -84.08489 | 335007 | 3704 | 1095 | 0.20 |
| Cincinnati | 4508722 | 39.12711 | -84.51439 | 311097 | 1992 | 1070 | 0.47 |
| Tampico | 3516355 | 22.28519 | -97.87777 | 309003 | 3020 | 1109 | 0.29 |
| Pittsburgh | 5206379 | 40.44062 | -79.99589 | 304391 | 1873 | 1074 | 0.47 |
| Anchorage | 5879400 | 61.21806 | -149.90028 | 289600 | 254 | 1022 | 0.38 |
| St. Louis | 4407066 | 38.62727 | -90.19789 | 279695 | 2049 | 1061 | 0.35 |
| Saskatoon | 6141256 | 52.13238 | -106.66892 | 266141 | 1246 | 1018 | 0.41 |
| Reno | 5511077 | 39.52963 | -119.8138 | 264165 | 1907 | 1040 | 0.47 |
| Oaxaca | 3522507 | 17.06025 | -96.72544 | 255029 | 3327 | 1106 | 0.32 |
| La Paz | 4000900 | 24.14231 | -110.31316 | 250141 | 2888 | 1117 | 0.43 |
| Norfolk | 4776222 | 36.84681 | -76.28522 | 238005 | 1998 | 1079 | 0.27 |
| Boise | 5586437 | 43.6135 | -116.20345 | 235684 | 1666 | 1037 | 0.41 |
| Spokane | 5811696 | 47.65966 | -117.42908 | 229447 | 1422 | 1032 | 0.31 |
| Regina | 6119109 | 50.45008 | -104.6178 | 226404 | 1308 | 1017 | 0.39 |
| Salt Lake City | 5780993 | 40.76078 | -111.89105 | 215548 | 1852 | 1036 | 0.47 |
| Des Moines | 4853828 | 41.60054 | -93.60911 | 214133 | 1864 | 1053 | 0.07 |
| Little Rock | 4119403 | 34.74648 | -92.28959 | 202591 | 2292 | 1063 | 0.38 |
| Amarillo | 5516233 | 35.222 | -101.8313 | 198645 | 2225 | 1049 | 0.50 |
| Birmingham | 4049979 | 33.52066 | -86.80249 | 196357 | 2296 | 1068 | 0.28 |
| Sudbury | 5964700 | 46.49 | -80.99001 | 166004 | 1505 | 1012 | 0.20 |
| Savannah | 4221552 | 32.08354 | -81.09983 | 147780 | 2362 | 1082 | 0.42 |
| Kelowna | 5990579 | 49.88307 | -119.48568 | 144576 | 1300 | 1029 | 0.52 |
| Cap-Haïtien | 3728474 | 19.75938 | -72.19815 | 134815 | 2981 | 1089 | 0.48 |
| Midland | 5526337 | 31.99735 | -102.07791 | 132524 | 2407 | 1048 | 0.54 |
| Zacatecas | 3979844 | 22.76843 | -102.58141 | 129011 | 3016 | 1112 | 0.54 |
| Fargo | 5059163 | 46.87719 | -96.7898 | 118523 | 1556 | 1057 | 0.26 |
| Billings | 5640350 | 45.78329 | -108.50069 | 117116 | 1611 | 1034 | 0.30 |
| St. John's | 6324733 | 47.56494 | -52.70931 | 110525 | 970 | 1001 | 0.40 |
| Thunder Bay | 6166142 | 48.38202 | -89.25018 | 108843 | 1438 | 1014 | 0.46 |
| Sydney | 6354908 | 46.1351 | -60.1831 | 105968 | 1211 | 1003 | 0.23 |
| Duluth | 5024719 | 46.78327 | -92.10658 | 86110 | 1559 | 1059 | 0.25 |
| Moncton | 6076211 | 46.09454 | -64.7965 | 86106 | 1331 | 1005 | 0.45 |
| David | 3711668 | 8.42729 | -82.43085 | 82907 | 3766 | 1094 | 0.42 |
| Medford | 5740099 | 42.32652 | -122.87559 | 79805 | 1662 | 1039 | 0.45 |
| Prince George | 6113365 | 53.9166 | -122.75301 | 78943 | 994 | 1025 | 0.38 |
| Bismarck | 5688025 | 46.80833 | -100.78374 | 75092 | 1554 | 1056 | 0.12 |
| Rapid City | 5768233 | 44.08054 | -103.23101 | 73569 | 1736 | 1055 | 0.31 |
| Missoula | 5666639 | 46.87215 | -113.994 | 71022 | 1486 | 1033 | 0.44 |
| Fort McMurray | 5955895 | 56.72676 | -111.38103 | 66573 | 939 | 1019 | 0.25 |
| Belize City | 3582677 | 17.49952 | -88.19756 | 65222 | 3272 | 1101 | 0.43 |
| Timmins | 6166739 | 48.46686 | -81.33312 | 41788 | 1382 | 1013 | 0.39 |
| Fairbanks | 5861897 | 64.83778 | -147.71639 | 32325 | 73 | 1021 | 0.36 |
| Sept-Îles | 6144312 | 50.20011 | -66.38208 | 28534 | 1084 | 1006 | 0.38 |
| Whitehorse | 6180550 | 60.71611 | -135.05375 | 28201 | 503 | 1023 | 0.27 |
| Fort St. John | 5955960 | 56.24988 | -120.85292 | 21465 | 874 | 1026 | 0.40 |
| Yellowknife | 6185377 | 62.45411 | -114.37248 | 20340 | 572 | 1020 | 0.31 |
| Corner Brook | 5927969 | 48.95001 | -57.95202 | 19316 | 1029 | 1002 | 0.48 |
| Prince Rupert | 6113406 | 54.31507 | -130.32098 | 14708 | 929 | 1024 | 0.41 |
| Thompson | 6165406 | 55.7435 | -97.85579 | 13678 | 1007 | 1016 | 0.24 |
| Labrador City | 5994839 | 52.94626 | -66.91137 | 7220 | 961 | 1007 | 0.16 |
| Buffalo | 5110629 | 42.88645 | -78.87837 | 258071 | 1690 | 1075 | 0.50 |
| Culiacán | 4012176 | 24.80209 | -107.39421 | 808416 | 2891 | 1116 | 0.46 |
| León | 3998655 | 21.12183 | -101.68253 | 1579803 | 3079 | 1110 | 0.43 |

## North America

38x41 hexes. Generated map, not an official sheet. 165 km from hex to hex. Ferries: Miami-Havana, former steamer route, 1935-1950; New York-Santiago de Cuba, former steamer route, in timetables of 1916, 1922, 1933-1936 and 1939.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others).

Settings: `'north-america': C(name='North America', box=[-121, 7, -65, 56.6], km=165, n=44, lone=0, home='namerica', rk=2, rivers=22.5, river=['Mississippi', 'Missouri', 'Ohio', 'Columbia', 'Rio Grande', 'Colorado'], dry=['Nelson', 'Arkansas', 'Tennessee'], must=['New York City', 'Los Angeles', 'Seattle', 'Miami', 'Guadalajara', 'San Francisco', 'Atlanta', 'Detroit', 'Minneapolis', 'Boston', 'Montréal', 'Calgary', 'Edmonton', 'Regina', 'Salt Lake City', 'San José', 'Havana', 'Santiago de Cuba'], skip=['Santo Domingo', "St. John's", 'Willemstad', 'Oranjestad', 'San Juan', 'Kingston'], sea=[('Miami', 'Havana'), ('New York City', 'Santiago de Cuba')], rise=[(8.4, -81.0), (8.5, -82.5), (9.0, -79.9)], sink=[(28.2, -112.2), (26.5, -110.8), (30.9, -114.0), (31.45, -114.55)], two=99, ferrynotes=['Miami-Havana, former steamer route, 1935-1950', 'New York-Santiago de Cuba, former steamer route, in timetables of 1916, 1922, 1933-1936 and 1939'], starts=['Mexico City', 'New York City', 'Chicago', 'Houston', 'Toronto', 'Atlanta', 'Phoenix'], runs=[('Pacific Coast', ['Seattle', 'San Francisco', 'Los Angeles']), ('Central America', ['Guatemala City', 'San José', 'Panama City']), ('Atlantic Coast', ['Halifax', 'Boston', 'New York City']), ('Canadian Prairies', ['Calgary', 'Edmonton', 'Regina', 'Winnipeg']), ('Gulf Coast', ['Houston', 'New Orleans', 'Mérida']), ('Cuba', ['Havana', 'Santiago de Cuba'])]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Mexico City | 3530597 | 19.42847 | -99.12766 | 12294193 | 1155 | 44, 45, 46, 51 | 0.47 |
| New York City | 5128581 | 40.71427 | -74.00597 | 8804190 | 522 | 14, 15, 16 | 0.07 |
| Los Angeles | 5368361 | 34.05223 | -118.24368 | 3820914 | 650 | 33 | 0.38 |
| Toronto | 6167865 | 43.65333 | -79.38389 | 2794356 | 443 | 13 | 0.21 |
| Chicago | 4887398 | 41.85003 | -87.65005 | 2664452 | 515 | 23 | 0.09 |
| Houston | 4699066 | 29.76328 | -95.36327 | 2314157 | 891 | 65 | 0.41 |
| Havana | 3553478 | 23.13302 | -82.38304 | 2163824 | 1089 | 61 | 0.63 |
| Montréal | 6077243 | 45.50884 | -73.58781 | 1762949 | 369 | 12 | 0.48 |
| Phoenix | 5308655 | 33.44838 | -112.07404 | 1650070 | 692 | 35 | 0.52 |
| Ciudad Juárez | 4013708 | 31.72024 | -106.46084 | 1512450 | 771 | 36 | 0.43 |
| Guadalajara | 4005539 | 20.67738 | -103.34749 | 1385629 | 1114 | 43 | 0.41 |
| Dallas | 4684888 | 32.78306 | -96.80667 | 1326087 | 777 | 66 | 0.43 |
| Calgary | 5913490 | 51.05011 | -114.08529 | 1306784 | 199 | 26 | 0.30 |
| Mérida | 3523349 | 20.967 | -89.62318 | 1201000 | 1161 | 52 | 0.55 |
| Monterrey | 3995465 | 25.68435 | -100.31721 | 1135512 | 1002 | 42 | 0.47 |
| Edmonton | 5946768 | 53.55014 | -113.46871 | 1010899 | 124 | 26 | 0.07 |
| Jacksonville | 4160021 | 30.33218 | -81.65565 | 1009833 | 861 | 62 | 0.41 |
| Guatemala City | 3598132 | 14.64072 | -90.51327 | 994938 | 1312 | 53 | 0.48 |
| Chihuahua | 4014338 | 28.63528 | -106.08889 | 925762 | 885 | 41 | 0.48 |
| Charlotte | 4460243 | 35.22709 | -80.84313 | 911311 | 709 | 63 | 0.45 |
| Tegucigalpa | 3600949 | 14.0818 | -87.20681 | 850848 | 1352 | 54 | 0.30 |
| San Francisco | 5391959 | 37.77493 | -122.41942 | 827526 | 535 | 32 | 0.37 |
| Hermosillo | 4004898 | 29.08874 | -110.96677 | 812229 | 844 | 36 | 0.23 |
| Culiacán | 4012176 | 24.80209 | -107.39421 | 808416 | 998 | 41 | 0.18 |
| Seattle | 5809844 | 47.60621 | -122.33207 | 780995 | 234 | 31 | 0.55 |
| Winnipeg | 6183235 | 49.8844 | -97.14704 | 749607 | 282 | 25 | 0.44 |
| Denver | 5419384 | 39.73915 | -104.9847 | 729019 | 582 | 34 | 0.54 |
| Washington | 4140963 | 38.89511 | -77.03637 | 689545 | 597 | 21 | 0.47 |
| Boston | 4930956 | 42.35843 | -71.05977 | 653833 | 447 | 11 | 0.34 |
| Detroit | 4990729 | 42.33143 | -83.04575 | 645705 | 517 | 22 | 0.49 |
| Memphis | 4641239 | 35.14953 | -90.04898 | 633104 | 704 | 64 | 0.48 |
| Louisville | 4299276 | 38.25424 | -85.75941 | 624444 | 631 | 22 | 0.45 |
| Tuxtla Gutiérrez | 3515001 | 16.75357 | -93.11578 | 604147 | 1272 | 53 | 0.32 |
| Santiago de Cuba | 3536729 | 20.02287 | -75.82171 | 555865 | 1131 | 56 | 0.28 |
| Atlanta | 4180439 | 33.749 | -84.38798 | 510823 | 745 | 63 | 0.22 |
| Miami | 4164138 | 25.77427 | -80.19366 | 487014 | 976 | 62 | 0.15 |
| Halifax | 6324729 | 44.64269 | -63.57688 | 471559 | 337 | 11 | 0.50 |
| Minneapolis | 5037649 | 44.97997 | -93.26384 | 410939 | 436 | 24 | 0.27 |
| Panama City | 3703443 | 8.9936 | -79.51973 | 408168 | 1472 | 55 | 0.19 |
| Wichita | 4281730 | 37.69224 | -97.33754 | 396119 | 624 | 66 | 0.53 |
| New Orleans | 4335045 | 29.95465 | -90.07507 | 362701 | 894 | 64 | 0.53 |
| San José | 3621849 | 9.93388 | -84.08489 | 335007 | 1469 | 55 | 0.27 |
| Regina | 6119109 | 50.45008 | -104.6178 | 226404 | 242 | 25 | 0.32 |
| Salt Lake City | 5780993 | 40.76078 | -111.89105 | 215548 | 503 | 34 | 0.37 |

## Oceania

59x49 hexes. Generated map, not an official sheet. 128 km from hex to hex. Ferries: Melbourne-Devonport, ferry 1985-2022, now from Geelong; Wellington-Christchurch (Lyttelton), former steamer route, 1895-1976; Port Moresby-Cairns, former steamer route, 1939; Brisbane-Port Moresby, former steamer route, 1972-1974; Lae-Kokopo (Rabaul) by Salamaua, former steamer route, 1934; Kokopo-Honiara, stands for Rabaul-Tulagi by the Shortland Islands, former steamer route, mid-1920s; Sydney-Nouméa, former steamer route, 1882-1939; Nouméa-Port Vila, former steamer route, 1904-1939; Nouméa-Suva, former steamer route, 1920s; Sydney-Auckland, former steamer route, 1933-1962; Auckland-Suva, former steamer route, 1936-1968.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'oceania': C(name='Oceania', box=[113,-47,180,-2], km=128, n=42, home='oceania', rk=5, starts=['Sydney', 'Brisbane', 'Adelaide', 'Auckland'], two=99, sea=[('Melbourne', 'Devonport'), ('Wellington', 'Christchurch'), ('Port Moresby', 'Cairns'), ('Brisbane', 'Port Moresby'), ('Lae', 'Kokopo'), ('Kokopo', 'Honiara'), ('Sydney', 'Nouméa'), ('Nouméa', 'Port Vila'), ('Nouméa', 'Suva'), ('Sydney', 'Auckland'), ('Auckland', 'Suva')], ferrynotes=['Melbourne-Devonport, ferry 1985-2022, now from Geelong', 'Wellington-Christchurch (Lyttelton), former steamer route, 1895-1976', 'Port Moresby-Cairns, former steamer route, 1939', 'Brisbane-Port Moresby, former steamer route, 1972-1974', 'Lae-Kokopo (Rabaul) by Salamaua, former steamer route, 1934', 'Kokopo-Honiara, stands for Rabaul-Tulagi by the Shortland Islands, former steamer route, mid-1920s', 'Sydney-Nouméa, former steamer route, 1882-1939', 'Nouméa-Port Vila, former steamer route, 1904-1939', 'Nouméa-Suva, former steamer route, 1920s', 'Sydney-Auckland, former steamer route, 1933-1962', 'Auckland-Suva, former steamer route, 1936-1968'], runs=[('Any city in Western Australia', ['Perth', 'Albany', 'Geraldton', 'Kalgoorlie', 'Esperance', 'Karratha', 'Newman', 'Broome']), ('Any seaport in southern Australia', ['Albany', 'Esperance', 'Adelaide', 'Melbourne', 'Hobart'])], hills=.26, must=['Suva', 'Nouméa', 'Honiara', 'Kokopo', 'Wellington'], sink=[(-41.0, 174.5), (-41.6, 174.5)], rise=[(-35.5, 173.9)], skip=['Arawa', 'New Plymouth']),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Sydney | 2147714 | -33.86785 | 151.20732 | 5638830 | 1861 | 34, 35, 36, 41 | 0.56 |
| Melbourne | 2158177 | -37.814 | 144.96332 | 5435590 | 2152 | 25, 26, 31 | 0.47 |
| Brisbane | 2174003 | -27.46794 | 153.02809 | 2780063 | 1509 | 43 | 0.32 |
| Perth | 2063523 | -31.95224 | 115.8614 | 2384371 | 1953 | 13 | 0.38 |
| Auckland | 2193733 | -36.84853 | 174.76349 | 1547200 | 2231 | 62 | 0.41 |
| Adelaide | 2078025 | -34.92866 | 138.59863 | 1469163 | 1970 | 22 | 0.19 |
| Christchurch | 2192362 | -43.53333 | 172.63333 | 419200 | 2582 | 65 | 0.56 |
| Wellington | 2179537 | -41.28664 | 174.77557 | 381900 | 2526 | 64 | 0.37 |
| Canberra | 2172517 | -35.28346 | 149.12807 | 367752 | 1978 | 33 | 0.38 |
| Port Moresby | 2088122 | -9.47723 | 147.15089 | 283733 | 442 | 51 | 0.32 |
| Hobart | 2163355 | -42.87936 | 147.32941 | 254930 | 2448 | 24 | 0.46 |
| Townsville | 2146142 | -19.26639 | 146.80569 | 201313 | 1032 | 45 | 0.09 |
| Cairns | 2172797 | -16.92366 | 145.76613 | 153075 | 913 | 46 | 0.42 |
| Darwin | 2073124 | -12.46113 | 130.84185 | 139902 | 664 | 16 | 0.42 |
| Dunedin | 2191562 | -45.87416 | 170.50361 | 132800 | 2698 | 66 | 0.63 |
| Nouméa | 2139521 | -22.27407 | 166.44884 | 93060 | 1284 | 56 | 0.32 |
| Hastings | 2190224 | -39.6381 | 176.84918 | 88300 | 2468 | 63 | 0.46 |
| Mackay | 2159220 | -21.15345 | 149.16554 | 84333 | 1152 | 45 | 0.19 |
| Rockhampton | 2151437 | -23.38032 | 150.50595 | 81021 | 1271 | 44 | 0.08 |
| Coffs Harbour | 2171085 | -30.29626 | 153.11351 | 78759 | 1686 | 42 | 0.23 |
| Suva | 2198148 | -18.13683 | 178.42531 | 77366 | 1176 | 61 | 0.06 |
| Lae | 2092740 | -6.72333 | 146.99611 | 76255 | 266 | 52 | 0.41 |
| Bundaberg | 2173323 | -24.86621 | 152.3479 | 73747 | 1390 | 44 | 0.48 |
| Honiara | 2108502 | -9.43333 | 159.95 | 56298 | 513 | 55 | 0.39 |
| Dubbo | 2168305 | -32.24295 | 148.60484 | 43516 | 1801 | 42 | 0.21 |
| Geraldton | 2070998 | -28.77897 | 114.61459 | 38595 | 1775 | 12 | 0.23 |
| Port Vila | 2135171 | -17.73648 | 168.31366 | 35901 | 1050 | 56 | 0.24 |
| Albany | 2077963 | -35.02692 | 117.88369 | 35053 | 2073 | 12 | 0.66 |
| Mildura | 2157698 | -34.18551 | 142.16251 | 34565 | 1914 | 32 | 0.14 |
| Mount Hagen | 2090409 | -5.85746 | 144.23058 | 33623 | 204 | 53 | 0.47 |
| Kalgoorlie | 2068823 | -30.74614 | 121.4742 | 29072 | 1839 | 11 | 0.43 |
| Kokopo | 2093685 | -4.3432 | 152.26867 | 26273 | 152 | 54 | 0.35 |
| Alice Springs | 2077895 | -23.69748 | 133.88362 | 25912 | 1317 | 21 | 0.26 |
| Mount Gambier | 2156643 | -37.8318 | 140.77919 | 25591 | 2090 | 23 | 0.58 |
| Griffith | 2164422 | -34.28853 | 146.05093 | 20569 | 1917 | 32 | 0.08 |
| Mount Isa | 2065594 | -20.72523 | 139.49727 | 18317 | 1144 | 21 | 0.42 |
| Wewak | 2083537 | -3.54964 | 143.63229 | 18230 | 85 | 53 | 0.24 |
| Karratha | 6620339 | -20.73765 | 116.84629 | 17013 | 1244 | 14 | 0.30 |
| Daru | 2098329 | -9.07786 | 143.20893 | 15214 | 380 | 52 | 0.73 |
| Broome | 2075720 | -17.95538 | 122.23922 | 14660 | 1012 | 15 | 0.48 |
| Esperance | 2071860 | -33.85919 | 121.89164 | 13883 | 1958 | 11 | 0.52 |
| Newman | 2064768 | -23.35644 | 119.73553 | 12316 | 1424 | 14 | 0.54 |

## Russia

49x26 hexes. Generated map, not an official sheet. 156 km from hex to hex.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'russia': C(name='Russia', box=[27, 48.5, 144.5, 71.5], km=156, n=32, home=['RUS'], skip=['Kaliningrad','Chernyakhovsk','Sovetsk','Gusev','Baltiysk','Svetlogorsk', 'Magadan'], must=['Vladivostok', 'Bratsk'], rk=3, hills=.26, river=['Yenisey', 'Volga', 'Ob', 'Lena', 'Amur'], dry=['Ural', 'Ertis', 'Selenga', 'Daugava'], rivers=22, rivermax=26, runs=[('Any of the five largest cities', ['Moscow', 'Saint Petersburg', 'Novosibirsk', 'Yekaterinburg', 'Kazan'])], starts=['Moscow', 'Rostov-on-Don', 'Kazan', 'Yekaterinburg', 'Omsk', 'Tyumen']),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Moscow | 524901 | 55.75204 | 37.61781 | 10381222 | 545 | 21, 22, 23, 24 | 0.49 |
| Saint Petersburg | 498817 | 59.93863 | 30.31413 | 5351935 | 349 | 15, 16 | 0.36 |
| Novosibirsk | 1496747 | 55.02259 | 82.93175 | 1612833 | 1003 | 54 | 0.12 |
| Yekaterinburg | 1486209 | 56.85733 | 60.61529 | 1495066 | 799 | 46 | 0.43 |
| Nizhny Novgorod | 520555 | 56.32867 | 44.00205 | 1259013 | 645 | 36 | 0.30 |
| Kazan | 551487 | 55.78874 | 49.12214 | 1243500 | 745 | 42 | 0.31 |
| Omsk | 1496153 | 54.99244 | 73.36859 | 1172070 | 950 | 53 | 0.47 |
| Samara | 499099 | 53.20767 | 50.13553 | 1163399 | 842 | 43 | 0.23 |
| Rostov-on-Don | 501175 | 47.21997 | 39.70769 | 1130305 | 885 | 26 | 0.39 |
| Ufa | 479561 | 54.74306 | 55.96779 | 1120547 | 845 | 45 | 0.14 |
| Krasnoyarsk | 1502026 | 56.03742 | 92.93136 | 1090811 | 958 | 55 | 0.40 |
| Voronezh | 472045 | 51.66833 | 39.19204 | 1047549 | 740 | 25 | 0.40 |
| Volgograd | 472757 | 48.71378 | 44.4976 | 1013533 | 888 | 34 | 0.44 |
| Saratov | 498677 | 51.54048 | 45.9901 | 844858 | 840 | 35 | 0.07 |
| Tyumen | 1488754 | 57.15222 | 65.52722 | 768358 | 849 | 51 | 0.15 |
| Irkutsk | 2023469 | 52.29566 | 104.29076 | 623869 | 1061 | 61 | 0.25 |
| Khabarovsk | 2022890 | 48.46204 | 135.0971 | 618150 | 830 | 65 | 0.26 |
| Vladivostok | 2013348 | 43.10562 | 131.87353 | 604901 | 1075 | 64 | 0.52 |
| Makhachkala | 532096 | 42.97782 | 47.50027 | 596356 | 1181 | 32 | 0.39 |
| Orenburg | 515003 | 51.76712 | 55.09883 | 564773 | 942 | 44 | 0.39 |
| Astrakhan | 580497 | 46.34968 | 48.04076 | 533925 | 1035 | 33 | 0.25 |
| Kirov | 548408 | 58.59809 | 49.65783 | 507155 | 648 | 41 | 0.11 |
| Arkhangelsk | 581049 | 64.5461 | 40.55183 | 349742 | 354 | 14 | 0.24 |
| Chita | 2025339 | 52.04311 | 113.49171 | 349005 | 1016 | 62 | 0.41 |
| Sochi | 491422 | 43.59699 | 39.72477 | 327608 | 982 | 31 | 0.35 |
| Surgut | 1490624 | 61.25757 | 73.41775 | 300367 | 706 | 52 | 0.31 |
| Murmansk | 524305 | 68.96778 | 33.09922 | 295374 | 110 | 13 | 0.41 |
| Bratsk | 2051523 | 56.1325 | 101.61417 | 256600 | 912 | 56 | 0.52 |
| Yakutsk | 2013159 | 62.03114 | 129.72288 | 235600 | 478 | 66 | 0.47 |
| Blagoveshchensk | 2026609 | 50.27593 | 127.52637 | 225091 | 875 | 63 | 0.34 |
| Norilsk | 1497337 | 69.3535 | 88.2027 | 140800 | 417 | 11 | 0.18 |
| Vorkuta | 1486910 | 67.50867 | 64.0667 | 80039 | 459 | 12 | 0.42 |

## South America (large)

48x78 hexes. Generated map, not an official sheet. 115 km from hex to hex. Ferries: Buenos Aires-Montevideo: ferry, running; Belém-Macapá: river passenger ship, running; Puerto Montt-Puerto Natales: ferry by Puerto Edén, running.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others).

Settings: `'south-america-l': C(name='South America (large)', box=[-82, -55.5, -34, 13], km=115, n=123, serial=1, home='samerica', rk=3, hills=0.27, rivers=22, river=['Amazonas', 'Paraná', 'Orinoco', 'Magdalena', 'São Francisco', 'Madeira', 'Tocantins', 'Uruguay', 'Paranaíba', 'Colorado'], dry=['Grande', 'Negro'], near=0.8, starts=['São Paulo', 'Buenos Aires', 'Santiago', 'Lima', 'Bogotá', 'Caracas', 'Manaus', 'Asunción', 'Recife', 'Brasília'], runs=[('Any city from the Guianas to Ecuador', ['Cayenne', 'Paramaribo', 'Georgetown', 'Ciudad Guayana', 'Puerto Ayacucho', 'Barcelona', 'Caracas', 'Barquisimeto', 'Mérida', 'Maracaibo', 'Barranquilla', 'Montería', 'Medellín', 'Bucaramanga', 'Bogotá', 'San José del Guaviare', 'Leticia', 'Florencia', 'Cali', 'Quito', 'Guayaquil']), ('Any city in Peru or Bolivia', ['Piura', 'Trujillo', 'Tarapoto', 'Iquitos', 'Pucallpa', 'Huánuco', 'Lima', 'Ica', 'Arequipa', 'Cusco', 'Puerto Maldonado', 'Riberalta', 'Trinidad', 'Santa Cruz de la Sierra', 'Tarija', 'Sucre', 'Cochabamba', 'La Paz']), ('Any city in Chile or Argentina', ['Arica', 'Iquique', 'Antofagasta', 'Copiapó', 'La Serena', 'Santiago', 'Concepción', 'Temuco', 'Puerto Montt', 'Coyhaique', 'Punta Arenas', 'Ushuaia', 'Río Gallegos', 'Puerto San Julián', 'Comodoro Rivadavia', 'Trelew', 'Viedma', 'Neuquén', 'Bahía Blanca', 'Santa Rosa', 'Mar del Plata', 'Buenos Aires', 'Rosario', 'Córdoba', 'San Luis', 'Mendoza', 'La Rioja', 'San Miguel de Tucumán', 'Salta', 'Resistencia', 'Posadas']), ('Any city from Paraguay to South Brazil', ['Filadelfia', 'Asunción', 'Ciudad del Este', 'Paysandú', 'Montevideo', 'Pelotas', 'Porto Alegre', 'Santa Maria', 'Chapecó', 'Florianópolis', 'Curitiba', 'Londrina']), ('Any city in eastern Brazil', ['São Paulo', 'Ribeirão Preto', 'Uberlândia', 'Belo Horizonte', 'Rio de Janeiro', 'Vitória', 'Montes Claros', 'Barreiras', 'Vitória da Conquista', 'Salvador', 'Aracaju', 'Maceió', 'Recife', 'Natal', 'Fortaleza', 'Juazeiro do Norte', 'Petrolina', 'Teresina', 'São Luís', 'Imperatriz']), ('Any city in northern or western Brazil', ['Belém', 'Macapá', 'Altamira', 'Santarém', 'Itaituba', 'Manaus', 'Boa Vista', 'Tefé', 'Cruzeiro do Sul', 'Rio Branco', 'Porto Velho', 'Vilhena', 'Sinop', 'Cuiabá', 'Corumbá', 'Campo Grande', 'Três Lagoas', 'Barra do Garças', 'Goiânia', 'Brasília', 'Palmas'])], must=['Cayenne', 'Paramaribo', 'Georgetown', 'Ciudad Guayana', 'Puerto Ayacucho', 'Barcelona', 'Caracas', 'Barquisimeto', 'Mérida', 'Maracaibo', 'Barranquilla', 'Montería', 'Medellín', 'Bucaramanga', 'Bogotá', 'San José del Guaviare', 'Leticia', 'Florencia', 'Cali', 'Quito', 'Guayaquil', 'Piura', 'Trujillo', 'Tarapoto', 'Iquitos', 'Pucallpa', 'Huánuco', 'Lima', 'Ica', 'Arequipa', 'Cusco', 'Puerto Maldonado', 'Riberalta', 'Trinidad', 'Santa Cruz de la Sierra', 'Tarija', 'Sucre', 'Cochabamba', 'La Paz', 'Arica', 'Iquique', 'Antofagasta', 'Copiapó', 'La Serena', 'Santiago', 'Concepción', 'Temuco', 'Puerto Montt', 'Coyhaique', 'Punta Arenas', 'Ushuaia', 'Río Gallegos', 'Puerto San Julián', 'Comodoro Rivadavia', 'Trelew', 'Viedma', 'Neuquén', 'Bahía Blanca', 'Santa Rosa', 'Mar del Plata', 'Buenos Aires', 'Rosario', 'Córdoba', 'San Luis', 'Mendoza', 'La Rioja', 'San Miguel de Tucumán', 'Salta', 'Resistencia', 'Posadas', 'Filadelfia', 'Asunción', 'Ciudad del Este', 'Paysandú', 'Montevideo', 'Pelotas', 'Porto Alegre', 'Santa Maria', 'Chapecó', 'Florianópolis', 'Curitiba', 'Londrina', 'São Paulo', 'Ribeirão Preto', 'Uberlândia', 'Belo Horizonte', 'Rio de Janeiro', 'Vitória', 'Montes Claros', 'Barreiras', 'Vitória da Conquista', 'Salvador', 'Aracaju', 'Maceió', 'Recife', 'Natal', 'Fortaleza', 'Juazeiro do Norte', 'Petrolina', 'Teresina', 'São Luís', 'Imperatriz', 'Belém', 'Macapá', 'Altamira', 'Santarém', 'Itaituba', 'Manaus', 'Boa Vista', 'Tefé', 'Cruzeiro do Sul', 'Rio Branco', 'Porto Velho', 'Vilhena', 'Sinop', 'Cuiabá', 'Corumbá', 'Campo Grande', 'Três Lagoas', 'Barra do Garças', 'Goiânia', 'Brasília', 'Palmas'], sea=[('Buenos Aires', 'Montevideo'), ('Belém', 'Macapá'), ('Puerto Montt', 'Puerto Natales')], ferrynotes=['Buenos Aires-Montevideo: ferry, running', 'Belém-Macapá: river passenger ship, running', 'Puerto Montt-Puerto Natales: ferry by Puerto Edén, running'], sink=[(9.8, -71.5)], rise=[]),` Then corrected by hand after the reviews, with the script in `world/south-america-l/`.

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| São Paulo | 3448439 | -23.5475 | -46.63611 | 12400232 | 2001 | 1083 | 0.49 |
| Lima | 3936456 | -12.04318 | -77.02824 | 7737002 | 1350 | 1028 | 0.44 |
| Bogotá | 3688689 | 4.60971 | -74.08175 | 7674366 | 439 | 1015 | 0.32 |
| Rio de Janeiro | 3451190 | -22.90642 | -43.18223 | 6747815 | 1957 | 1087 | 0.15 |
| Santiago | 3871336 | -33.45694 | -70.64827 | 4837295 | 2509 | 1045 | 0.53 |
| Caracas | 3646738 | 10.48801 | -66.87919 | 3000000 | 111 | 1007 | 0.28 |
| Buenos Aires | 3435910 | -34.61315 | -58.37723 | 2891082 | 2567 | 1061 | 0.45 |
| Quito | 3652462 | -0.22985 | -78.52495 | 2781641 | 723 | 1020 | 0.13 |
| Guayaquil | 3657509 | -2.19616 | -79.88621 | 2723665 | 866 | 1021 | 0.47 |
| Belo Horizonte | 3470127 | -19.92083 | -43.93778 | 2721564 | 1812 | 1086 | 0.24 |
| Salvador | 3450554 | -12.97563 | -38.49096 | 2711840 | 1482 | 1092 | 0.47 |
| Fortaleza | 3399415 | -3.71722 | -38.54306 | 2400000 | 954 | 1097 | 0.30 |
| Cali | 3687925 | 3.43054 | -76.5199 | 2392877 | 533 | 1019 | 0.25 |
| Manaus | 3663517 | -3.10194 | -60.025 | 2219580 | 837 | 1108 | 0.38 |
| Brasília | 3469058 | -15.77972 | -47.92972 | 2207718 | 1569 | 1122 | 0.23 |
| Córdoba | 3860259 | -31.40648 | -64.18853 | 2106734 | 2370 | 1063 | 0.12 |
| La Paz | 3911925 | -16.5 | -68.15 | 2004652 | 1598 | 1039 | 0.40 |
| Medellín | 3674962 | 6.245 | -75.57151 | 1999979 | 390 | 1013 | 0.46 |
| Curitiba | 3464975 | -25.42778 | -49.27306 | 1948626 | 2095 | 1081 | 0.46 |
| Santa Cruz de la Sierra | 3904906 | -17.78629 | -63.18117 | 1831434 | 1651 | 1035 | 0.19 |
| Maracaibo | 3633009 | 10.64232 | -71.61089 | 1752602 | 106 | 1010 | 0.29 |
| Recife | 3390760 | -8.05389 | -34.88111 | 1653461 | 1198 | 1095 | 0.31 |
| Goiânia | 3462377 | -16.67861 | -49.25389 | 1536097 | 1615 | 1121 | 0.44 |
| Belém | 3405870 | -1.45583 | -48.50444 | 1499641 | 753 | 1103 | 0.71 |
| Porto Alegre | 3452925 | -30.03283 | -51.23019 | 1488252 | 2334 | 1077 | 0.70 |
| Asunción | 3439389 | -25.28646 | -57.647 | 1482200 | 2040 | 1072 | 0.09 |
| Montevideo | 3441575 | -34.90328 | -56.18816 | 1270737 | 2521 | 1075 | 0.74 |
| Barquisimeto | 3648522 | 10.0647 | -69.35703 | 1240714 | 156 | 1008 | 0.18 |
| Barranquilla | 3689147 | 10.96854 | -74.78132 | 1206319 | 103 | 1011 | 0.11 |
| Arequipa | 3947322 | -16.39899 | -71.53747 | 1195700 | 1595 | 1030 | 0.39 |
| Trujillo | 3691175 | -8.11599 | -79.02998 | 1067700 | 1155 | 1023 | 0.49 |
| Maceió | 3395981 | -9.66583 | -35.73528 | 1031597 | 1293 | 1094 | 0.10 |
| Ciudad Guayana | 3645528 | 8.35122 | -62.64102 | 978202 | 211 | 1004 | 0.49 |
| Rosario | 3838583 | -32.94682 | -60.63932 | 948312 | 2469 | 1062 | 0.32 |
| São Luís | 3388368 | -2.52972 | -44.30278 | 917237 | 853 | 1101 | 0.31 |
| Campo Grande | 3467747 | -20.44278 | -54.64639 | 906092 | 1802 | 1118 | 0.39 |
| Natal | 3394023 | -5.795 | -35.20944 | 896708 | 1102 | 1096 | 0.24 |
| Teresina | 3386496 | -5.08917 | -42.80194 | 871126 | 999 | 1100 | 0.44 |
| Cochabamba | 3919968 | -17.38195 | -66.15995 | 841276 | 1600 | 1038 | 0.49 |
| Barcelona | 3648559 | 10.1384 | -64.68769 | 815141 | 161 | 1006 | 0.56 |
| Uberlândia | 3445831 | -18.91861 | -48.27722 | 754954 | 1712 | 1085 | 0.27 |
| Ribeirão Preto | 3451328 | -21.1775 | -47.81028 | 698642 | 1857 | 1084 | 0.17 |
| Aracaju | 3471872 | -10.91111 | -37.07167 | 664908 | 1339 | 1093 | 0.34 |
| Piura | 3693528 | -5.18192 | -80.65715 | 630000 | 1009 | 1022 | 0.18 |
| Cuiabá | 3465038 | -15.59611 | -56.09667 | 618124 | 1513 | 1116 | 0.23 |
| Mar del Plata | 3430863 | -38.00042 | -57.5562 | 593337 | 2712 | 1060 | 0.25 |
| Londrina | 3458449 | -23.31028 | -51.16278 | 581382 | 1950 | 1082 | 0.18 |
| Bucaramanga | 3688465 | 7.125 | -73.11895 | 581130 | 297 | 1014 | 0.48 |
| Porto Velho | 3662762 | -8.76194 | -63.90389 | 548952 | 1170 | 1113 | 0.25 |
| San Miguel de Tucumán | 3836873 | -26.81601 | -65.21051 | 548866 | 2130 | 1067 | 0.48 |
| Salta | 3838233 | -24.80645 | -65.41999 | 520683 | 2033 | 1068 | 0.34 |
| Macapá | 3396016 | 0.03889 | -51.06639 | 512902 | 702 | 1104 | 0.62 |
| Florianópolis | 3463237 | -27.59667 | -48.54917 | 508826 | 2191 | 1080 | 0.36 |
| Montería | 3674453 | 8.75081 | -75.87823 | 490935 | 245 | 1012 | 0.44 |
| Montes Claros | 3456814 | -16.735 | -43.86167 | 437601 | 1620 | 1089 | 0.37 |
| Cusco | 3941584 | -13.53188 | -71.96701 | 428450 | 1402 | 1031 | 0.48 |
| Boa Vista | 3664980 | 2.81972 | -60.67333 | 419652 | 549 | 1109 | 0.48 |
| Rio Branco | 3662574 | -9.97472 | -67.81 | 419452 | 1214 | 1112 | 0.27 |
| Petrolina | 3392242 | -9.39861 | -40.50083 | 418444 | 1240 | 1099 | 0.20 |
| Antofagasta | 3899539 | -23.65094 | -70.39752 | 401096 | 1980 | 1042 | 0.35 |
| Vitória da Conquista | 3444914 | -14.86611 | -40.83944 | 396613 | 1527 | 1091 | 0.43 |
| Iquitos | 3696183 | -3.74814 | -73.2529 | 377609 | 920 | 1025 | 0.44 |
| Santarém | 3389353 | -2.44306 | -54.70833 | 360871 | 795 | 1106 | 0.51 |
| Pelotas | 3454244 | -31.76997 | -52.34101 | 336150 | 2380 | 1076 | 0.37 |
| Pucallpa | 3693345 | -8.37915 | -74.55387 | 326040 | 1160 | 1026 | 0.21 |
| Vitória | 3444924 | -20.31944 | -40.33778 | 312656 | 1815 | 1088 | 0.53 |
| Palmas | 3474574 | -10.16745 | -48.32766 | 306296 | 1281 | 1123 | 0.46 |
| Posadas | 3429886 | -27.39184 | -55.92379 | 305874 | 2185 | 1070 | 0.49 |
| Juazeiro do Norte | 3397147 | -7.21306 | -39.31528 | 305531 | 1145 | 1098 | 0.35 |
| Ciudad del Este | 3439101 | -25.5036 | -54.65067 | 301815 | 2043 | 1073 | 0.44 |
| Mérida | 3632308 | 8.57899 | -71.16922 | 300000 | 250 | 1009 | 0.35 |
| Bahía Blanca | 3865086 | -38.7176 | -62.26545 | 299101 | 2756 | 1058 | 0.11 |
| Resistencia | 3429577 | -27.46363 | -58.98665 | 290793 | 2135 | 1069 | 0.45 |
| Chapecó | 3466296 | -27.09639 | -52.61833 | 282648 | 2140 | 1079 | 0.42 |
| Ica | 3938527 | -14.07538 | -75.73422 | 282407 | 1447 | 1029 | 0.46 |
| Imperatriz | 3398269 | -5.52639 | -47.49167 | 273110 | 994 | 1102 | 0.27 |
| Santa Maria | 3450083 | -29.68417 | -53.80694 | 271735 | 2283 | 1078 | 0.22 |
| Puerto Montt | 3874960 | -41.4693 | -72.94237 | 245902 | 2940 | 1048 | 0.24 |
| Arica | 3899361 | -18.47552 | -70.30058 | 241653 | 1692 | 1040 | 0.05 |
| Temuco | 3870011 | -38.73628 | -72.59738 | 238129 | 2797 | 1047 | 0.42 |
| Georgetown | 3378644 | 6.80448 | -58.15527 | 235017 | 311 | 1003 | 0.63 |
| Neuquén | 3843123 | -38.95078 | -68.0592 | 231198 | 2800 | 1057 | 0.28 |
| Sucre | 3903987 | -19.03332 | -65.26274 | 224838 | 1697 | 1037 | 0.45 |
| Sinop | 6318696 | -11.86417 | -55.5025 | 223780 | 1322 | 1115 | 0.39 |
| Paramaribo | 3383330 | 5.86638 | -55.16682 | 223757 | 362 | 1002 | 0.28 |
| Concepción | 3893894 | -36.82699 | -73.04977 | 223574 | 2700 | 1046 | 0.21 |
| Iquique | 3887127 | -20.21326 | -70.15027 | 199587 | 1788 | 1041 | 0.25 |
| Huánuco | 3696417 | -9.92882 | -76.23989 | 196627 | 1254 | 1027 | 0.30 |
| La Rioja | 3848950 | -29.41328 | -66.85637 | 178872 | 2272 | 1066 | 0.23 |
| Barreiras | 3470583 | -12.15278 | -44.99 | 171634 | 1380 | 1090 | 0.12 |
| San Luis | 3837056 | -33.2914 | -66.32467 | 169947 | 2464 | 1064 | 0.52 |
| Florencia | 3682426 | 1.61549 | -75.60412 | 168346 | 630 | 1018 | 0.29 |
| Tarija | 3903320 | -21.53549 | -64.72956 | 159269 | 1842 | 1036 | 0.30 |
| La Serena | 3884373 | -29.90591 | -71.25014 | 154521 | 2317 | 1044 | 0.40 |
| Três Lagoas | 3446098 | -20.78765 | -51.70338 | 143523 | 1805 | 1119 | 0.17 |
| Comodoro Rivadavia | 3860443 | -45.86256 | -67.494 | 140850 | 3137 | 1054 | 0.46 |
| Altamira | 3407882 | -3.20333 | -52.20639 | 138749 | 845 | 1105 | 0.44 |
| Itaituba | 3397967 | -4.27611 | -55.98361 | 135369 | 937 | 1107 | 0.40 |
| Copiapó | 3893656 | -27.36737 | -70.33219 | 129280 | 2173 | 1043 | 0.35 |
| Puerto Ayacucho | 3629710 | 5.66049 | -67.58343 | 125840 | 398 | 1005 | 0.31 |
| Punta Arenas | 3874787 | -53.16282 | -70.90922 | 117430 | 3568 | 1050 | 0.24 |
| Mendoza | 3844421 | -32.88946 | -68.84582 | 114893 | 2462 | 1065 | 0.39 |
| Vilhena | 3924679 | -12.74056 | -60.14583 | 109651 | 1366 | 1114 | 0.29 |
| Santa Rosa | 3835994 | -36.61617 | -64.28991 | 102860 | 2658 | 1059 | 0.33 |
| Riberalta | 3906466 | -11.01026 | -66.05257 | 99070 | 1264 | 1033 | 0.29 |
| Corumbá | 3465342 | -19.00917 | -57.65333 | 98751 | 1704 | 1117 | 0.44 |
| Trelew | 3833883 | -43.24895 | -65.30505 | 97915 | 2994 | 1055 | 0.55 |
| Río Gallegos | 3838859 | -51.6253 | -69.25229 | 95796 | 3473 | 1052 | 0.32 |
| Cruzeiro do Sul | 3664464 | -7.62759 | -72.67756 | 89072 | 1113 | 1111 | 0.07 |
| Puerto Maldonado | 3931470 | -12.58946 | -69.19948 | 85024 | 1357 | 1032 | 0.28 |
| Trinidad | 3902377 | -14.83223 | -64.90335 | 84259 | 1505 | 1034 | 0.45 |
| Paysandú | 3441243 | -32.3171 | -58.08072 | 81550 | 2424 | 1074 | 0.32 |
| Tefé | 3661944 | -3.36841 | -64.72054 | 79278 | 881 | 1110 | 0.29 |
| Cayenne | 3382160 | 4.9381 | -52.33455 | 61550 | 413 | 1001 | 0.53 |
| Barra do Garças | 3470709 | -15.89 | -52.25667 | 61135 | 1565 | 1120 | 0.29 |
| Ushuaia | 3833367 | -54.81084 | -68.31591 | 56825 | 3617 | 1051 | 0.37 |
| San José del Guaviare | 3828545 | 2.56799 | -72.63972 | 52815 | 585 | 1016 | 0.50 |
| Viedma | 3832899 | -40.81519 | -63.0004 | 48940 | 2900 | 1056 | 0.44 |
| Leticia | 3676623 | -4.21079 | -69.93944 | 48144 | 876 | 1017 | 0.80 |
| Coyhaique | 3894426 | -45.57524 | -72.06619 | 45787 | 3182 | 1049 | 0.51 |
| Filadelfia | 3867291 | -22.33936 | -60.03157 | 19927 | 1893 | 1071 | 0.47 |
| Puerto San Julián | 3840082 | -49.30696 | -67.7298 | 6143 | 3329 | 1053 | 0.22 |
| Tarapoto | 3691474 | -6.50139 | -76.36556 | 0 | 1062 | 1024 | 0.08 |

## South America

41x67 hexes. Generated map, not an official sheet. 134 km from hex to hex.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others).

Settings: `'south-america': C(name='South America', box=[-82,-55.5,-34,13], km=134, n=42, home='samerica', rk=3, starts=['São Paulo', 'Buenos Aires', 'Santiago', 'Lima', 'Bogotá', 'Caracas', 'Belém'], hills=.27, rivers=20, river=['Orinoco', 'Madeira', 'São Francisco'], must=['Buenos Aires', 'Montevideo', 'Lima', 'Guayaquil', 'Ica', 'Antofagasta', 'Recife', 'Comodoro Rivadavia', 'Punta Arenas'], skip=['Boa Vista', 'Palmas', 'Paramaribo', 'Cayenne'], sink=[(-34.65, -57.6)], runs=[('North-East Brazil', ['São Luís', 'Fortaleza', 'Recife', 'Salvador'])], norun=['Brazil', 'Any city in Brazil']),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| São Paulo | 3448439 | -23.5475 | -46.63611 | 12400232 | 1463 | 46, 51, 52 | 0.44 |
| Lima | 3936456 | -12.04318 | -77.02824 | 7737002 | 989 | 24, 25 | 0.36 |
| Bogotá | 3688689 | 4.60971 | -74.08175 | 7674366 | 334 | 14, 15 | 0.50 |
| Rio de Janeiro | 3451190 | -22.90642 | -43.18223 | 6747815 | 1426 | 44, 45 | 0.57 |
| Santiago | 3871336 | -33.45694 | -70.64827 | 4837295 | 1856 | 64 | 0.54 |
| Caracas | 3646738 | 10.48801 | -66.87919 | 3000000 | 95 | 12 | 0.39 |
| Buenos Aires | 3435910 | -34.61315 | -58.37723 | 2891082 | 1864 | 61 | 0.49 |
| Quito | 3652462 | -0.22985 | -78.52495 | 2781641 | 535 | 21 | 0.35 |
| Guayaquil | 3657509 | -2.19616 | -79.88621 | 2723665 | 616 | 22 | 0.28 |
| Belo Horizonte | 3470127 | -19.92083 | -43.93778 | 2721564 | 1343 | 43 | 0.50 |
| Salvador | 3450554 | -12.97563 | -38.49096 | 2711840 | 1061 | 41 | 0.50 |
| Fortaleza | 3399415 | -3.71722 | -38.54306 | 2400000 | 692 | 35 | 0.64 |
| Cali | 3687925 | 3.43054 | -76.5199 | 2392877 | 373 | 16 | 0.20 |
| Manaus | 3663517 | -3.10194 | -60.025 | 2219580 | 633 | 33 | 0.16 |
| Brasília | 3469058 | -15.77972 | -47.92972 | 2207718 | 1135 | 42 | 0.28 |
| Córdoba | 3860259 | -31.40648 | -64.18853 | 2106734 | 1738 | 62 | 0.16 |
| La Paz | 3911925 | -16.5 | -68.15 | 2004652 | 1160 | 31 | 0.18 |
| Curitiba | 3464975 | -25.42778 | -49.27306 | 1948626 | 1503 | 55 | 0.42 |
| Santa Cruz de la Sierra | 3904906 | -17.78629 | -63.18117 | 1831434 | 1205 | 31 | 0.35 |
| Maracaibo | 3633009 | 10.64232 | -71.61089 | 1752602 | 91 | 13 | 0.45 |
| Recife | 3390760 | -8.05389 | -34.88111 | 1653461 | 900 | 36 | 0.17 |
| Belém | 3405870 | -1.45583 | -48.50444 | 1499641 | 561 | 34 | 0.43 |
| Porto Alegre | 3452925 | -30.03283 | -51.23019 | 1488252 | 1706 | 55 | 0.43 |
| Asunción | 3439389 | -25.28646 | -57.647 | 1482200 | 1497 | 54 | 0.49 |
| Montevideo | 3441575 | -34.90328 | -56.18816 | 1270737 | 1866 | 56 | 0.25 |
| Barranquilla | 3689147 | 10.96854 | -74.78132 | 1206319 | 88 | 13 | 0.26 |
| Arequipa | 3947322 | -16.39899 | -71.53747 | 1195700 | 1157 | 26 | 0.47 |
| Trujillo | 3691175 | -8.11599 | -79.02998 | 1067700 | 823 | 23 | 0.62 |
| Ciudad Guayana | 3645528 | 8.35122 | -62.64102 | 978202 | 180 | 11 | 0.29 |
| São Luís | 3388368 | -2.52972 | -44.30278 | 917237 | 646 | 34 | 0.41 |
| Campo Grande | 3467747 | -20.44278 | -54.64639 | 906092 | 1335 | 53 | 0.49 |
| Cuiabá | 3465038 | -15.59611 | -56.09667 | 618124 | 1128 | 53 | 0.33 |
| Porto Velho | 3662762 | -8.76194 | -63.90389 | 548952 | 835 | 32 | 0.46 |
| San Miguel de Tucumán | 3836873 | -26.81601 | -65.21051 | 548866 | 1573 | 63 | 0.29 |
| Antofagasta | 3899539 | -23.65094 | -70.39752 | 401096 | 1445 | 63 | 0.34 |
| Iquitos | 3696183 | -3.74814 | -73.2529 | 377609 | 663 | 23 | 0.43 |
| Santarém | 3389353 | -2.44306 | -54.70833 | 360871 | 597 | 33 | 0.18 |
| Ica | 3938527 | -14.07538 | -75.73422 | 282407 | 1072 | 26 | 0.14 |
| Puerto Montt | 3874960 | -41.4693 | -72.94237 | 245902 | 2143 | 65 | 0.30 |
| Georgetown | 3378644 | 6.80448 | -58.15527 | 235017 | 266 | 11 | 0.60 |
| Comodoro Rivadavia | 3860443 | -45.86256 | -67.494 | 140850 | 2310 | 65 | 0.60 |
| Punta Arenas | 3874787 | -53.16282 | -70.90922 | 117430 | 2596 | 66 | 0.22 |

## South Asia

49x49 hexes. Generated map, not an official sheet. 84 km from hex to hex. Ferries: Thoothukudi-Colombo: ran in 2011; Nagapattinam-Jaffna: stands for Nagapattinam-Kankesanthurai, running.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others).

Settings: `'south-asia': C(ferrynotes=['Thoothukudi-Colombo: ran in 2011', 'Nagapattinam-Jaffna: stands for Nagapattinam-Kankesanthurai, running'], name='South Asia', box=[60.5,5.8,97.5,37], km=84, n=44, home=['IND','PAK','BGD','NPL','BTN','LKA','AFG'], rk=5, starts=['Lahore', 'Delhi', 'Mumbai', 'Ahmedabad', 'Kolkata', 'Hyderabad', 'Bengaluru'], runs=[('Any city in Sri Lanka', ['Colombo', 'Jaffna'])], rivers=21, river=['Brahmaputra', 'Godävari'], dry=['Sutlej'], must=['Islamabad', 'Peshawar', 'Kandahar', 'Kochi', 'Jaffna'], skip=['Dera Ismail Khan', 'Muzaffarabad', 'Tirunelveli'], sea=[('Thoothukudi', 'Colombo'), ('Nagapattinam', 'Jaffna')]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Lahore | 1172451 | 31.558 | 74.35071 | 13004135 | 459 | 21, 22 | 0.51 |
| Mumbai | 1275339 | 19.07283 | 72.88261 | 12691836 | 1389 | 54, 55 | 0.45 |
| Karachi | 1174872 | 24.8608 | 67.0104 | 11624219 | 940 | 11, 12 | 0.37 |
| Delhi | 1273294 | 28.65195 | 77.23149 | 11034555 | 708 | 26, 31 | 0.30 |
| Dhaka | 1185241 | 23.7104 | 90.40744 | 10356500 | 1067 | 36, 41 | 0.51 |
| Bengaluru | 1277333 | 12.97194 | 77.59369 | 8495492 | 1884 | 64 | 0.50 |
| Hyderabad | 1269843 | 17.38405 | 78.45636 | 6993262 | 1542 | 61 | 0.07 |
| Ahmedabad | 1279233 | 23.02579 | 72.58727 | 6357693 | 1094 | 52 | 0.46 |
| Peshawar | 1168197 | 34.008 | 71.57849 | 4758762 | 261 | 16 | 0.52 |
| Chennai | 1264527 | 13.08784 | 80.27847 | 4681087 | 1888 | 63 | 0.42 |
| Kolkata | 1275004 | 22.56263 | 88.36304 | 4631392 | 1162 | 43 | 0.35 |
| Surat | 1255364 | 21.19594 | 72.83023 | 4591246 | 1241 | 53 | 0.14 |
| Kabul | 1138958 | 34.52813 | 69.17233 | 4434550 | 209 | 15 | 0.52 |
| Chattogram | 1205733 | 22.3384 | 91.83168 | 3920222 | 1118 | 42 | 0.56 |
| Jaipur | 1269515 | 26.91962 | 75.78781 | 3046163 | 804 | 25 | 0.54 |
| Kanpur | 1267995 | 26.46523 | 80.34975 | 2823249 | 858 | 32 | 0.36 |
| Nagpur | 1262180 | 21.14631 | 79.08491 | 2405665 | 1249 | 46 | 0.24 |
| Multan | 1169825 | 30.19679 | 71.47824 | 2169915 | 554 | 23 | 0.15 |
| Indore | 1269743 | 22.71792 | 75.8333 | 1994397 | 1147 | 51 | 0.23 |
| Bhopal | 1275841 | 23.25469 | 77.40289 | 1798218 | 1100 | 51 | 0.31 |
| Patna | 1260086 | 25.59408 | 85.13563 | 1684297 | 914 | 33 | 0.47 |
| Quetta | 1167528 | 30.18414 | 67.00141 | 1565546 | 549 | 13 | 0.24 |
| Madurai | 1264521 | 9.919 | 78.11953 | 1465625 | 2081 | 65 | 0.34 |
| Kathmandu | 1283240 | 27.70169 | 85.3206 | 1442271 | 766 | 34 | 0.17 |
| Aurangabad | 1278149 | 19.87757 | 75.34226 | 1175116 | 1342 | 53 | 0.22 |
| Varanasi | 1253405 | 25.31668 | 83.01041 | 1164404 | 960 | 33 | 0.49 |
| Vijayawada | 1253184 | 16.50745 | 80.6466 | 1143232 | 1594 | 62 | 0.43 |
| Ranchi | 1258526 | 23.34316 | 85.3094 | 1120374 | 1110 | 44 | 0.29 |
| Jabalpur | 1269633 | 23.16697 | 79.95006 | 1081677 | 1103 | 45 | 0.42 |
| Visakhapatnam | 1253102 | 17.68009 | 83.20161 | 1063178 | 1500 | 62 | 0.59 |
| Jodhpur | 1268865 | 26.26841 | 73.00594 | 1056191 | 850 | 24 | 0.42 |
| Rangpur | 1185188 | 25.74664 | 89.25166 | 1031388 | 918 | 35 | 0.54 |
| Raipur | 1258980 | 21.23333 | 81.63333 | 1027264 | 1252 | 45 | 0.05 |
| Solapur | 1256436 | 17.67152 | 75.91044 | 997281 | 1539 | 56 | 0.46 |
| Guwahati | 1271476 | 26.1844 | 91.7458 | 962334 | 872 | 35 | 0.24 |
| Hubballi | 1269920 | 15.34776 | 75.13378 | 943788 | 1685 | 56 | 0.31 |
| Bhubaneswar | 1275817 | 20.27241 | 85.83385 | 885363 | 1307 | 44 | 0.40 |
| Colombo | 1248991 | 6.93548 | 79.84868 | 648034 | 2328 | 66 | 0.13 |
| Kochi | 1273874 | 9.93988 | 76.26022 | 633553 | 2079 | 65 | 0.44 |
| Islamabad | 1176615 | 33.72148 | 73.04329 | 601600 | 312 | 16 | 0.39 |
| Herat | 1140026 | 34.34817 | 62.19967 | 574300 | 202 | 14 | 0.35 |
| Sukkur | 1164408 | 27.70323 | 68.85889 | 563851 | 747 | 24 | 0.29 |
| Kandahar | 1138336 | 31.61332 | 65.71013 | 523300 | 401 | 13 | 0.39 |
| Jaffna | 1242833 | 9.66845 | 80.00742 | 169102 | 2132 | 66 | 0.22 |

## South-East Asia

33x40 hexes. Generated map, not an official sheet. 112 km from hex to hex. Ferries: Bandar Lampung–Jakarta stands for Bakauheni–Merak; Cebu–Cagayan de Oro, Balikpapan–Palu, Malacca–Dumai and Surabaya–Banjarmasin are running; Jakarta–Pontianak: passenger ship by Belitung, running; Sandakan–Zamboanga: irregular; George Town–Medan (Belawan): former ferry; Ho Chi Minh City–Manila: former steamer route Saigon–Manila, 1966.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'south-east-asia': C(name='South-East Asia', box=[93.5,-9.8,127,24.5], km=112,  n=40, home=['MMR','THA','LAO','KHM','VNM','MYS','SGP','IDN','BRN','PHL'], lone=0, islet=8, rk=5, hills=.24, starts=['Medan', 'Jakarta', 'Singapore', 'Ho Chi Minh City', 'Surabaya', 'Bangkok', 'Manila'], skip=['Dili', 'Kendari', 'Miri', 'Malang'], must=['Surat Thani', 'Naga', 'Tacloban', 'Ho Chi Minh City', 'Hat Yai', 'Phnom Penh', 'Palu', 'George Town', 'Manila', 'Cebu City', 'Makassar', 'Manado', 'Denpasar', 'Zamboanga', 'Sandakan', 'Chiang Mai', 'Surabaya', 'Bandar Seri Begawan', 'Nakhon Ratchasima'], rise=[(-0.25, 119.85), (1.15, 124.5), (7.4, 122.1), (7.9, 122.6), (0.5, 120.0), (0.7, 120.8), (0.7, 121.6), (0.7, 122.4), (0.6, 123.2), (0.7, 124.0), (12.8, 124.0), (12.2, 125.0), (11.2, 124.6), (-6.3, 106.1), (-8.3, 114.2)], two=99, ferrynotes=['Bandar Lampung–Jakarta stands for Bakauheni–Merak', 'Cebu–Cagayan de Oro, Balikpapan–Palu, Malacca–Dumai and Surabaya–Banjarmasin are running', 'Jakarta–Pontianak: passenger ship by Belitung, running', 'Sandakan–Zamboanga: irregular', 'George Town–Medan (Belawan): former ferry', 'Ho Chi Minh City–Manila: former steamer route Saigon–Manila, 1966'], river=['Mekong','Ayeyarwady','Hong'], dry=['Chao Phraya', 'Irrawaddy Delta','Salween'], rivers=21, sea=[('Ho Chi Minh City', 'Manila'), ('Bandar Lampung', 'Jakarta'), ('Cebu City', 'Cagayan de Oro'), ('Balikpapan', 'Palu'), ('George Town', 'Medan'), ('Malacca', 'Dumai'), ('Jakarta', 'Pontianak'), ('Surabaya', 'Banjarmasin'), ('Sandakan', 'Zamboanga')], sink=[(2.25, 101.25), (1.3, 102.6), (1.6, 101.95), (0.85, 103.2)]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Ho Chi Minh City | 1566083 | 10.82302 | 106.62965 | 14002598 | 541 | 23, 24, 25, 26 | 0.33 |
| Jakarta | 1642911 | -6.21462 | 106.84513 | 8540121 | 1167 | 44, 45 | 0.46 |
| Hanoi | 1581130 | 21.0245 | 105.84117 | 8053663 | 144 | 16, 21 | 0.14 |
| Singapore | 1880252 | 1.28967 | 103.85007 | 5638700 | 868 | 41 | 0.62 |
| Bangkok | 1609350 | 13.75398 | 100.50144 | 5104476 | 403 | 13 | 0.31 |
| Yangon | 1298824 | 16.80528 | 96.15611 | 4477638 | 299 | 12 | 0.45 |
| Surabaya | 1625822 | -7.24917 | 112.75083 | 3018022 | 1239 | 51 | 0.47 |
| Medan | 1214520 | 3.58333 | 98.66667 | 2486283 | 797 | 34 | 0.24 |
| Davao | 1715348 | 7.07306 | 125.61278 | 1848947 | 691 | 62 | 0.42 |
| Palembang | 1633070 | -2.91673 | 104.7458 | 1801367 | 1067 | 43 | 0.46 |
| Semarang | 1627896 | -6.99306 | 110.42083 | 1694740 | 1204 | 46 | 0.47 |
| Manila | 1701668 | 14.6042 | 120.9822 | 1600000 | 389 | 66 | 0.27 |
| Phnom Penh | 1821306 | 11.56245 | 104.91601 | 1573544 | 506 | 31 | 0.45 |
| Makassar | 1622786 | -5.14861 | 119.43194 | 1474393 | 1148 | 54 | 0.60 |
| Kuala Lumpur | 1735161 | 3.1412 | 101.68653 | 1453975 | 832 | 35 | 0.47 |
| Da Nang | 1583992 | 16.06778 | 108.22083 | 1276000 | 344 | 22 | 0.35 |
| Mandalay | 1311874 | 21.97473 | 96.08359 | 1208099 | 102 | 11 | 0.53 |
| Zamboanga | 1679432 | 6.91028 | 122.07389 | 1018849 | 688 | 63 | 0.15 |
| Cebu City | 1717512 | 10.31672 | 123.89071 | 965332 | 558 | 64 | 0.44 |
| Padang | 1633419 | -0.94924 | 100.35427 | 942938 | 963 | 36 | 0.23 |
| Naypyidaw | 6611854 | 19.745 | 96.12972 | 925000 | 167 | 11 | 0.49 |
| Vientiane | 1651944 | 17.96667 | 102.6 | 840940 | 273 | 15 | 0.42 |
| Vinh | 1562798 | 18.67337 | 105.69232 | 790000 | 242 | 15 | 0.48 |
| Balikpapan | 1650527 | -1.26753 | 116.82887 | 695287 | 979 | 55 | 0.63 |
| Pontianak | 1630789 | -0.03194 | 109.325 | 686019 | 939 | 42 | 0.40 |
| Denpasar | 1645528 | -8.65 | 115.21667 | 670210 | 1275 | 52 | 0.22 |
| Banjarmasin | 1650213 | -3.31987 | 114.59075 | 657663 | 1077 | 53 | 0.42 |
| Nha Trang | 1572151 | 12.24507 | 109.19432 | 579000 | 477 | 22 | 0.28 |
| Manado | 1636544 | 1.48218 | 124.84892 | 458582 | 889 | 61 | 0.37 |
| Sandakan | 1734052 | 5.8402 | 118.1179 | 439050 | 750 | 56 | 0.47 |
| Palu | 1633034 | -0.90833 | 119.87083 | 389959 | 982 | 55 | 0.37 |
| Banda Aceh | 1215502 | 5.54167 | 95.33333 | 267962 | 728 | 33 | 0.60 |
| Tacloban | 1684712 | 11.24333 | 125.00472 | 259353 | 525 | 65 | 0.12 |
| Hat Yai | 1610780 | 7.00836 | 100.47668 | 191696 | 667 | 32 | 0.38 |
| Naga | 1698829 | 13.61917 | 123.18139 | 174931 | 425 | 65 | 0.39 |
| George Town | 1735106 | 5.41123 | 100.33543 | 158336 | 732 | 32 | 0.46 |
| Surat Thani | 1150515 | 9.14011 | 99.33311 | 132040 | 566 | 33 | 0.51 |
| Chiang Mai | 1153671 | 18.79038 | 98.98468 | 127240 | 236 | 14 | 0.49 |
| Nakhon Ratchasima | 1608529 | 14.97066 | 102.10196 | 126391 | 371 | 14 | 0.10 |
| Bandar Seri Begawan | 1820906 | 4.89035 | 114.94006 | 64409 | 779 | 56 | 0.53 |

## Southern Africa

36x39 hexes. Generated map, not an official sheet. 92 km from hex to hex.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others).

Settings: `'southern-africa': C(name='Southern Africa', box=[11.5,-35,41,-8], km=92, n=40, home=['ZAF','NAM','BWA','ZWE','ZMB','MOZ','MWI','LSO','SWZ','AGO'], rk=6, rivers=20, river=['Zambezi', 'Orange', 'Limpopo', 'Okavango'], dry=['Shire'], starts=['Johannesburg', 'Durban', 'Beira', 'Bulawayo', 'Bloemfontein'], must=['Bloemfontein', 'Walvis Bay']),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Johannesburg | 993800 | -26.20227 | 28.04363 | 9418183 | 919 | 46, 51, 52, 53 | 0.21 |
| Cape Town | 3369157 | -33.92584 | 18.42322 | 4772846 | 1306 | 65, 66 | 0.19 |
| Durban | 1007311 | -29.8579 | 31.0292 | 3338026 | 1103 | 55, 56 | 0.33 |
| Luanda | 2240449 | -8.83682 | 13.23432 | 2776168 | 74 | 16 | 0.48 |
| Lusaka | 909137 | -15.40669 | 28.28713 | 2212301 | 380 | 31 | 0.13 |
| Harare | 890299 | -17.82772 | 31.05337 | 1542813 | 491 | 26 | 0.47 |
| Maputo | 1040652 | -25.96553 | 32.58322 | 1254837 | 924 | 44 | 0.15 |
| Lilongwe | 927967 | -13.96692 | 33.78725 | 1115815 | 315 | 34 | 0.43 |
| Gqeberha | 964420 | -33.96109 | 25.61494 | 1050078 | 1313 | 63 | 0.13 |
| Blantyre | 931755 | -15.78499 | 35.00854 | 902588 | 423 | 35 | 0.47 |
| Nampula | 1033356 | -15.11646 | 39.2666 | 770379 | 393 | 36 | 0.24 |
| Beira | 1052373 | -19.84361 | 34.83889 | 687764 | 639 | 42 | 0.43 |
| Kitwe | 911148 | -12.80243 | 28.21323 | 665961 | 236 | 32 | 0.35 |
| Bulawayo | 894701 | -20.15 | 28.58333 | 665952 | 632 | 25 | 0.32 |
| Lubango | 3347762 | -14.91717 | 13.4925 | 600751 | 363 | 14 | 0.17 |
| Huambo | 3348313 | -12.77611 | 15.73917 | 595304 | 257 | 13 | 0.27 |
| Bloemfontein | 1018725 | -29.12107 | 26.214 | 556637 | 1061 | 61 | 0.25 |
| Benguela | 3351663 | -12.57674 | 13.40268 | 555124 | 254 | 15 | 0.27 |
| East London | 1006984 | -33.01529 | 27.91162 | 478676 | 1243 | 62 | 0.68 |
| Malanje | 2239862 | -9.54015 | 16.34096 | 455000 | 78 | 21 | 0.21 |
| Newcastle | 971421 | -27.75796 | 29.9318 | 404838 | 993 | 54 | 0.33 |
| Saurimo | 145531 | -9.66078 | 20.39155 | 393000 | 83 | 22 | 0.30 |
| Windhoek | 3352136 | -22.55941 | 17.08323 | 386219 | 728 | 11 | 0.56 |
| Quelimane | 1028434 | -17.87861 | 36.88833 | 349842 | 534 | 41 | 0.07 |
| Luena | 3347719 | -11.78333 | 19.91667 | 273675 | 190 | 22 | 0.29 |
| Polokwane | 965289 | -23.90449 | 29.46885 | 272461 | 813 | 45 | 0.32 |
| Menongue | 3347353 | -14.6585 | 17.69099 | 251178 | 331 | 13 | 0.31 |
| Mzuzu | 925475 | -11.46556 | 34.02071 | 249564 | 206 | 33 | 0.55 |
| Gaborone | 933773 | -24.65451 | 25.90859 | 246325 | 845 | 45 | 0.14 |
| Pemba | 1028918 | -12.97395 | 40.51775 | 232932 | 286 | 36 | 0.36 |
| George | 1002145 | -33.963 | 22.46173 | 188580 | 1310 | 64 | 0.08 |
| Kasama | 912764 | -10.21289 | 31.18084 | 179636 | 131 | 33 | 0.20 |
| Livingstone | 910111 | -17.84194 | 25.85425 | 178361 | 485 | 24 | 0.41 |
| Maxixe | 1039536 | -23.85972 | 35.34722 | 126408 | 820 | 43 | 0.24 |
| Ondjiva | 3346821 | -17.06667 | 15.73333 | 121537 | 473 | 12 | 0.22 |
| Mongu | 906054 | -15.24835 | 23.12741 | 111450 | 374 | 23 | 0.18 |
| Maun | 933366 | -19.98333 | 23.41667 | 85350 | 626 | 24 | 0.49 |
| Rundu | 3353383 | -17.91796 | 19.77314 | 75180 | 514 | 12 | 0.40 |
| Walvis Bay | 3359638 | -22.9575 | 14.50528 | 73598 | 760 | 11 | 0.22 |
| Upington | 945945 | -28.44776 | 21.25612 | 71373 | 1020 | 64 | 0.51 |

## Sweden (small)

28x58 hexes. Generated map, not an official sheet. 31 km from hex to hex. Ferries: Nynäshamn-Visby; Oskarshamn-Visby. Best with 4 players; one player should start in Sundsvall.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'sweden': C(banks=1, name='Sweden (small)', box=[10.8,55.2,24.3,69], km=31, n=36, home=['SWE'], rk=8, rivers=22, river=['Gta lv', 'Indalsälven', 'Dalälven', 'ngermanlven', 'Lule lv', 'Tornelven', 'Klarlven'], dry=['Skelleftelven', 'Kalix', 'Motala strm', 'Stora Lule lv'], course=[('Indalsälven', 9, [(63.293, 14.484), (63.325, 14.638), (63.33, 14.883), (63.215, 15.392), (63.18, 15.586), (63.167, 15.765), (63.164, 15.93), (63.153, 16.162), (63.152, 16.352), (63.102, 16.47), (63.048, 16.607), (62.959, 16.686), (62.88, 16.638), (62.77, 16.718), (62.689, 16.837), (62.644, 16.969), (62.548, 17.152), (62.513, 17.32), (62.536, 17.406)]), ('Dalälven', 6, [(61.698, 13.178), (61.636, 13.271), (61.572, 13.357), (61.521, 13.521), (61.487, 13.657), (61.414, 13.717), (61.326, 13.736), (61.273, 13.847), (61.265, 14.004), (61.156, 14.124), (60.997, 14.552), (60.93, 14.613), (60.867, 14.785), (60.832, 14.937), (60.754, 14.953), (60.705, 15.072), (60.636, 15.014), (60.574, 15.11), (60.542, 15.244), (60.542, 15.411), (60.471, 15.508), (60.417, 15.627), (60.405, 15.797), (60.419, 15.951), (60.356, 16.068), (60.279, 16.051), (60.2, 16.029), (60.141, 16.167), (60.122, 16.323), (60.177, 16.488), (60.193, 16.656), (60.207, 16.807), (60.278, 16.86), (60.313, 16.994), (60.37, 17.131), (60.416, 17.273), (60.459, 17.4), (60.532, 17.452), (60.605, 17.451), (60.641, 17.459)]), ('Lule lv', 7, [(67.001, 19.797), (66.928, 19.819), (66.843, 19.843), (66.769, 19.996), (66.737, 20.179), (66.687, 20.338), (66.618, 20.427), (66.543, 20.504), (66.477, 20.613), (66.409, 20.704), (66.339, 20.774), (66.265, 20.87), (66.162, 20.908), (66.083, 20.96), (66.018, 21.038), (65.989, 21.21), (65.918, 21.293), (65.857, 21.443), (65.828, 21.627), (65.763, 21.716), (65.728, 21.764)])], lakes=2, straits='all', rename={'Gothenburg': 'Göteborg'}, note='Best with 4 players; one player should start in Sundsvall.', ferrynotes=['Nynäshamn-Visby', 'Oskarshamn-Visby'], hills=.3, hring=8, hfloor=.1, hloc=14, small=1, starts=['Stockholm', 'Gothenburg', 'Linköping', 'Sundsvall'], sea=[('Nynäshamn', 'Visby'), ('Oskarshamn', 'Visby')], must=['Stockholm', 'Nynäshamn', 'Linköping', 'Norrköping', 'Malmö', 'Helsingborg', 'Gothenburg', 'Borås', 'Mora', 'Sveg', 'Hudiksvall', 'Luleå', 'Haparanda', 'Gällivare', 'Kiruna', 'Lycksele', 'Arvidsjaur'], skip=['Trelleborg', 'Uddevalla'], rise=[(57.2, 17.0), (56.88, 16.7), (56.73, 16.7), (56.45, 16.55)], runs=[('Norway', 'Norway'), ('Finland', 'Finland'), ('Denmark', 'Denmark'), ('Lapland', ['Kiruna', 'Gällivare', 'Arvidsjaur', 'Lycksele']), ('West Coast', ['Gothenburg', 'Halmstad', 'Helsingborg']), ('Baltic Coast', ['Norrköping', 'Kalmar', 'Karlskrona'])]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Stockholm | 2673730 | 59.32938 | 18.06871 | 1515017 | 1135 | 33, 34, 35, 36 | 0.36 |
| Göteborg | 2711537 | 57.70716 | 11.96679 | 608462 | 1291 | 54, 55, 56 | 0.38 |
| Malmö | 2692969 | 55.60587 | 13.00073 | 362133 | 1544 | 46 | 0.26 |
| Uppsala | 2666199 | 59.85882 | 17.63889 | 177074 | 1078 | 32 | 0.10 |
| Linköping | 2694762 | 58.41086 | 15.62157 | 166673 | 1242 | 63 | 0.13 |
| Örebro | 2686657 | 59.27412 | 15.2066 | 155989 | 1157 | 65 | 0.54 |
| Umeå | 602150 | 63.82842 | 20.25972 | 130224 | 634 | 16 | 0.43 |
| Västerås | 2664454 | 59.61617 | 16.55276 | 127799 | 1103 | 31 | 0.44 |
| Jönköping | 2702979 | 57.78145 | 14.15618 | 112766 | 1295 | 62 | 0.47 |
| Helsingborg | 2706767 | 56.04673 | 12.69437 | 104250 | 1516 | 51 | 0.50 |
| Norrköping | 2688368 | 58.59419 | 16.1826 | 93765 | 1215 | 64 | 0.38 |
| Luleå | 604490 | 65.58415 | 22.15465 | 77832 | 413 | 13 | 0.43 |
| Gävle | 2712414 | 60.67452 | 17.14174 | 74884 | 993 | 25 | 0.55 |
| Borås | 2720501 | 57.72101 | 12.9401 | 71700 | 1293 | 53 | 0.48 |
| Växjö | 2663536 | 56.87767 | 14.80906 | 71282 | 1408 | 44 | 0.44 |
| Halmstad | 2708365 | 56.67446 | 12.85676 | 70480 | 1432 | 52 | 0.12 |
| Karlskrona | 2701713 | 56.16156 | 15.58661 | 66675 | 1493 | 43 | 0.41 |
| Karlstad | 2701680 | 59.3793 | 13.50357 | 61492 | 1126 | 66 | 0.41 |
| Sundsvall | 2670781 | 62.39129 | 17.3063 | 57606 | 769 | 24 | 0.51 |
| Östersund | 2685750 | 63.1792 | 14.63566 | 49806 | 681 | 22 | 0.15 |
| Trollhättan | 2667303 | 58.28365 | 12.28864 | 48573 | 1236 | 61 | 0.19 |
| Borlänge | 2720383 | 60.4858 | 15.43714 | 41955 | 1018 | 26 | 0.53 |
| Kristianstad | 2699310 | 56.03129 | 14.15242 | 39762 | 1519 | 45 | 0.27 |
| Kalmar | 2702261 | 56.66157 | 16.36163 | 38408 | 1439 | 43 | 0.25 |
| Skellefteå | 602913 | 64.75067 | 20.95279 | 35516 | 523 | 14 | 0.32 |
| Örnsköldsvik | 2686469 | 63.29091 | 18.71525 | 32493 | 688 | 21 | 0.40 |
| Visby | 2662689 | 57.64089 | 18.29602 | 23402 | 1331 | 42 | 0.37 |
| Kiruna | 605155 | 67.85572 | 20.22513 | 17037 | 157 | 11 | 0.19 |
| Hudiksvall | 2704613 | 61.72744 | 17.10558 | 16081 | 853 | 24 | 0.27 |
| Nynäshamn | 2687636 | 58.90337 | 17.94793 | 14532 | 1190 | 41 | 0.49 |
| Mora | 2691400 | 61.00704 | 14.54316 | 12602 | 932 | 23 | 0.14 |
| Gällivare | 606086 | 67.13387 | 20.65278 | 10362 | 242 | 11 | 0.19 |
| Lycksele | 2693347 | 64.59537 | 18.67351 | 8545 | 547 | 15 | 0.51 |
| Haparanda | 605859 | 65.83549 | 24.13676 | 6679 | 387 | 12 | 0.26 |
| Arvidsjaur | 2725136 | 65.59033 | 19.16682 | 4655 | 408 | 15 | 0.28 |
| Sveg | 2670061 | 62.03407 | 14.36577 | 2543 | 820 | 23 | 0.14 |

## United States

45x32 hexes. Generated map, not an official sheet. 113 km from hex to hex. Best with 3 or 4 players.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others).

Settings: `'usa': C(name='United States', box=[-121.4,24.3,-71.5,50.1], km=113, n=41, home=['USA'], rk=2, note='Best with 3 or 4 players.', near=1.1, must=['New York City','Philadelphia','Washington','Los Angeles','San Diego','Pittsburgh','Cincinnati','Reno','San Francisco','Buffalo','Tampa','Bismarck','Spokane','Kansas City','Omaha'], skip=['Virginia Beach','Fresno','Columbus','Indianapolis','Lubbock'], rise=[(32.72,-117.16)], hold=[(39.10,-120.95),(39.33,-120.18)], sink=[(48.2,-122.8),(48.25,-123.5)], river=['Missouri','Mississippi','Columbia','Ohio','Rio Grande','Colorado'], rivers=23, dry=['Arkansas','Madison','Tennessee','Allegheny','Sacramento','St. Lawrence','Nelson','Holston','Klamath','Fraser'], hills=.2, starts=['Denver','Dallas','Kansas City','Chicago','Atlanta','Washington'], runs=[('Canada','Canada'), ('Mexico','Mexico'), ('Any Atlantic seaport',['Boston','New York City','Jacksonville','Miami']), ('Any Gulf seaport',['Tampa','New Orleans','Houston']), ('Any Pacific seaport',['Seattle','Portland','San Francisco','Los Angeles','San Diego']), ('Any Great Lakes port',['Chicago','Detroit','Buffalo'])], course=[('Mississippi',1,[(47.433,-94.094),(47.013,-93.285),(46.739,-93.443),(46.553,-93.717),(46.574,-94.04),(46.229,-94.408),(45.456,-94.105),(45.269,-93.562),(45.233,-93.494),(45.22,-93.437),(45.149,-93.32),(45.106,-93.288),(45.039,-93.293),(45.022,-93.285),(44.999,-93.27),(44.979,-93.252),(44.97,-93.235),(44.961,-93.224),(44.901,-93.203),(44.901,-93.174),(44.95,-93.09),(44.874,-93.031),(44.801,-93.01),(44.778,-92.882),(44.76,-92.868),(43.919,-91.295),(42.792,-91.08),(42.655,-90.703),(42.116,-90.17),(41.605,-90.346),(41.383,-91.055),(40.982,-90.949),(40.581,-91.401),(40.221,-91.518),(39.736,-91.375),(39.279,-90.774),(38.921,-90.658),(38.944,-90.375),(38.926,-90.282),(38.883,-90.184),(38.857,-90.144),(38.83,-90.127),(38.787,-90.152),(38.744,-90.198),(38.627,-90.18),(38.543,-90.264),(38.431,-90.315),(38.369,-90.363),(38.3,-90.382),(37.679,-89.523),(37.198,-89.464),(37.12,-89.402),(37.091,-89.387),(37.063,-89.394),(37.014,-89.327),(37.0,-89.275),(37.026,-89.273),(37.071,-89.309),(37.081,-89.302),(37.083,-89.26),(37.045,-89.246),(37.022,-89.209),(36.989,-89.197),(36.981,-89.188),(36.978,-89.177),(36.987,-89.144),(36.98,-89.124),(36.962,-89.119),(36.918,-89.126),(36.877,-89.126),(36.839,-89.153),(36.761,-89.133),(36.665,-89.181),(36.452,-89.479),(36.556,-89.57),(35.896,-89.674),(35.495,-90.017),(35.453,-90.022),(35.369,-90.115),(35.301,-90.118),(35.189,-90.085),(35.148,-90.085),(35.123,-90.106),(35.13,-90.178),(35.076,-90.197),(35.048,-90.222),(35.012,-90.313),(34.965,-90.271),(34.923,-90.272),(34.889,-90.306),(34.74,-90.554),(34.425,-90.594),(33.69,-91.226),(32.923,-91.072),(32.644,-91.166),(32.324,-90.91),(31.841,-91.351),(30.997,-91.662),(30.757,-91.582),(30.752,-91.369),(30.518,-91.209),(30.196,-91.148),(30.012,-90.825),(30.042,-90.476),(30.009,-90.466),(29.997,-90.408),(29.948,-90.354),(29.972,-90.246),(29.938,-90.194),(29.949,-90.14),(29.926,-90.122),(29.922,-90.106),(29.924,-90.096),(29.935,-90.068),(29.953,-90.057),(29.956,-90.048),(29.954,-90.025),(29.927,-89.937),(29.884,-89.914),(29.875,-89.927),(29.884,-89.974),(29.786,-90.024),(29.764,-90.024),(29.704,-89.971),(29.656,-89.956),(29.634,-89.894),(29.202,-89.272),(28.935,-89.414)]),('Ohio',3,[(40.626,-80.623),(39.629,-80.875),(39.271,-81.683),(38.937,-81.764),(38.874,-81.902),(39.003,-82.058),(38.443,-82.332),(38.419,-82.589),(38.752,-82.898),(38.619,-83.152),(38.631,-83.671),(38.865,-84.228),(38.92,-84.248),(38.95,-84.283),(39.017,-84.307),(39.057,-84.408),(39.102,-84.444),(39.111,-84.466),(39.105,-84.509),(39.074,-84.595),(39.077,-84.637),(39.143,-84.721),(39.144,-84.742),(39.062,-84.873),(39.029,-84.871),(38.974,-84.823),(38.92,-84.878),(38.901,-84.849),(38.893,-84.784),(38.861,-84.799),(38.726,-85.455),(38.553,-85.415),(37.97,-86.051),(38.195,-86.383),(37.854,-86.625),(37.995,-86.819),(37.789,-87.118),(37.946,-87.427),(37.975,-87.608),(37.825,-87.657),(37.932,-87.909),(37.664,-88.157),(37.491,-88.091),(37.385,-88.489),(37.072,-88.484),(37.22,-88.907),(37.228,-88.956),(37.209,-89.044),(37.175,-89.089),(37.062,-89.179),(37.012,-89.158),(36.98,-89.124),(36.962,-89.119),(36.918,-89.126),(36.877,-89.126),(36.839,-89.153),(36.761,-89.133),(36.665,-89.181),(36.452,-89.479),(36.556,-89.57),(36.264,-89.561),(36.247,-89.695)]),('Missouri',1,[(47.732,-109.688),(47.814,-108.941),(47.635,-108.648),(47.597,-107.962),(47.464,-107.875),(47.656,-107.627),(47.764,-106.728),(48.07,-106.354),(48.157,-104.86),(47.983,-103.855),(48.144,-103.585),(48.024,-103.467),(48.16,-102.968),(48.019,-102.566),(47.839,-102.64),(47.806,-102.313),(47.611,-102.224),(47.563,-101.418),(47.293,-101.339),(47.293,-101.043),(47.115,-100.937),(47.057,-100.892),(46.978,-100.933),(46.899,-100.904),(46.835,-100.817),(46.812,-100.813),(46.776,-100.835),(46.755,-100.827),(46.732,-100.774),(46.702,-100.777),(46.68,-100.76),(46.626,-100.627),(46.573,-100.575),(46.487,-100.578),(46.151,-100.635),(45.713,-100.321),(45.573,-100.483),(45.256,-100.28),(44.838,-100.451),(44.811,-100.728),(44.487,-100.584),(44.264,-99.916),(44.127,-99.864),(44.21,-99.597),(43.986,-99.36),(43.685,-99.468),(43.473,-99.296),(42.872,-98.243),(42.782,-97.98),(42.884,-97.276),(42.497,-96.398),(41.599,-96.078),(41.55,-96.082),(41.538,-96.061),(41.551,-96.02),(41.541,-95.996),(41.48,-96.001),(41.465,-95.931),(41.402,-95.935),(41.338,-95.958),(41.318,-95.879),(41.309,-95.87),(41.289,-95.885),(41.271,-95.906),(41.266,-95.917),(41.224,-95.925),(41.208,-95.924),(41.176,-95.853),(41.167,-95.876),(41.106,-95.863),(41.065,-95.882),(41.043,-95.865),(41.012,-95.871),(40.982,-95.838),(40.914,-95.828),(40.311,-95.65),(40.033,-95.408),(39.821,-94.882),(39.55,-95.111),(39.327,-94.901),(39.287,-94.879),(39.259,-94.835),(39.217,-94.83),(39.208,-94.811),(39.173,-94.724),(39.173,-94.663),(39.159,-94.653),(39.153,-94.613),(39.144,-94.611),(39.132,-94.625),(39.124,-94.622),(39.118,-94.601),(39.121,-94.578),(39.13,-94.558),(39.142,-94.543),(39.147,-94.526),(39.124,-94.465),(39.154,-94.416),(39.165,-94.369),(39.214,-94.328),(39.231,-94.291),(39.223,-94.253),(39.155,-94.122),(39.225,-93.393),(39.406,-93.193),(39.217,-92.854),(39.002,-92.897),(38.819,-90.133)]),('Columbia',3,[(49.802,-118.092),(49.506,-118.123),(49.327,-117.659),(49.033,-117.621),(48.746,-118.062),(47.852,-118.351),(47.932,-118.948),(48.131,-119.087),(48.009,-119.652),(48.095,-119.778),(47.516,-120.286),(47.225,-119.997),(46.678,-119.913),(46.734,-119.471),(46.038,-118.938),(45.715,-120.363),(45.622,-121.155),(45.721,-121.793),(45.578,-122.225),(45.566,-122.261),(45.587,-122.342),(45.588,-122.426),(45.622,-122.54),(45.614,-122.595),(45.626,-122.673),(45.649,-122.722),(45.679,-122.748),(45.782,-122.753),(45.82,-122.78),(45.863,-122.776),(46.183,-123.092),(46.24,-124.07)]),('Rio Grande',4,[(35.739,-106.266),(35.373,-106.517),(35.308,-106.587),(35.252,-106.6),(35.212,-106.649),(35.156,-106.69),(35.116,-106.696),(35.081,-106.673),(35.062,-106.669),(35.04,-106.67),(34.98,-106.69),(34.939,-106.677),(34.868,-106.717),(34.83,-106.709),(34.743,-106.745),(33.818,-106.868),(32.859,-107.305),(32.072,-106.685),(31.836,-106.601),(31.812,-106.553),(31.759,-106.494),(31.755,-106.474),(31.759,-106.43),(31.746,-106.393),(31.718,-106.359),(31.649,-106.313),(31.58,-106.287),(31.484,-106.216),(30.611,-104.935),(29.589,-104.445),(29.029,-103.387),(28.997,-103.124),(29.229,-102.86),(29.737,-102.692),(29.894,-102.322),(29.779,-101.406),(29.116,-100.67),(28.277,-100.276),(27.589,-99.516),(27.057,-99.463),(26.423,-99.107),(26.076,-98.224),(26.031,-97.661),(25.855,-97.426),(25.966,-97.139)]),('Colorado',5,[(35.631,-114.645),(34.879,-114.617),(34.293,-114.119),(33.964,-114.516),(33.321,-114.724),(32.855,-114.461),(32.191,-115.18),(31.966,-115.035)])]),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| New York City | 5128581 | 40.71427 | -74.00597 | 8804190 | 489 | 62, 63, 64, 65 | 0.45 |
| Los Angeles | 5368361 | 34.05223 | -118.24368 | 3820914 | 815 | 16, 21 | 0.39 |
| Chicago | 4887398 | 41.85003 | -87.65005 | 2664452 | 523 | 52, 53 | 0.25 |
| Houston | 4699066 | 29.76328 | -95.36327 | 2314157 | 1148 | 36 | 0.40 |
| Phoenix | 5308655 | 33.44838 | -112.07404 | 1650070 | 909 | 23 | 0.47 |
| Philadelphia | 4560349 | 39.95238 | -75.16362 | 1573916 | 578 | 61 | 0.41 |
| San Antonio | 4726206 | 29.42412 | -98.49363 | 1526656 | 1145 | 35 | 0.56 |
| San Diego | 5391811 | 32.71571 | -117.16472 | 1404452 | 905 | 22 | 0.26 |
| Dallas | 4684888 | 32.78306 | -96.80667 | 1326087 | 1012 | 34 | 0.14 |
| Jacksonville | 4160021 | 30.33218 | -81.65565 | 1009833 | 1115 | 43 | 0.43 |
| Charlotte | 4460243 | 35.22709 | -80.84313 | 911311 | 845 | 44 | 0.27 |
| San Francisco | 5391959 | 37.77493 | -122.41942 | 827526 | 587 | 15 | 0.19 |
| Seattle | 5809844 | 47.60621 | -122.33207 | 780995 | 95 | 11 | 0.26 |
| Denver | 5419384 | 39.73915 | -104.9847 | 729019 | 646 | 25 | 0.40 |
| Washington | 4140963 | 38.89511 | -77.03637 | 689545 | 622 | 56 | 0.50 |
| Nashville | 4644585 | 36.16589 | -86.78444 | 689447 | 840 | 46 | 0.40 |
| Oklahoma City | 4544349 | 35.46756 | -97.51643 | 681054 | 876 | 33 | 0.21 |
| El Paso | 5520993 | 31.75872 | -106.48693 | 678815 | 1004 | 24 | 0.47 |
| Boston | 4930956 | 42.35843 | -71.05977 | 653833 | 400 | 66 | 0.49 |
| Portland | 5746545 | 45.52345 | -122.67621 | 652503 | 184 | 11 | 0.46 |
| Detroit | 4990729 | 42.33143 | -83.04575 | 645705 | 482 | 54 | 0.15 |
| Las Vegas | 5506956 | 36.17497 | -115.13722 | 641903 | 728 | 14 | 0.57 |
| Memphis | 4641239 | 35.14953 | -90.04898 | 633104 | 882 | 46 | 0.11 |
| Albuquerque | 5454711 | 35.08449 | -106.65114 | 564559 | 869 | 24 | 0.51 |
| Atlanta | 4180439 | 33.749 | -84.38798 | 510823 | 932 | 45 | 0.11 |
| Miami | 4164138 | 25.77427 | -80.19366 | 487014 | 1341 | 42 | 0.48 |
| Omaha | 5074472 | 41.25626 | -95.94043 | 486051 | 563 | 32 | 0.42 |
| Kansas City | 4393217 | 39.09973 | -94.57857 | 475378 | 698 | 32 | 0.35 |
| Tampa | 4174757 | 27.94752 | -82.45843 | 414547 | 1204 | 42 | 0.54 |
| Minneapolis | 5037649 | 44.97997 | -93.26384 | 410939 | 384 | 31 | 0.48 |
| New Orleans | 4335045 | 29.95465 | -90.07507 | 362701 | 1152 | 41 | 0.23 |
| Cincinnati | 4508722 | 39.12711 | -84.51439 | 311097 | 661 | 51 | 0.34 |
| Pittsburgh | 5206379 | 40.44062 | -79.99589 | 304391 | 575 | 55 | 0.50 |
| St. Louis | 4407066 | 38.62727 | -90.19789 | 279695 | 702 | 51 | 0.45 |
| Reno | 5511077 | 39.52963 | -119.8138 | 264165 | 545 | 15 | 0.45 |
| Buffalo | 5110629 | 42.88645 | -78.87837 | 258071 | 439 | 55 | 0.36 |
| Boise | 5586437 | 43.6135 | -116.20345 | 235684 | 368 | 12 | 0.34 |
| Spokane | 5811696 | 47.65966 | -117.42908 | 229447 | 143 | 12 | 0.09 |
| Salt Lake City | 5780993 | 40.76078 | -111.89105 | 215548 | 551 | 13 | 0.36 |
| Billings | 5640350 | 45.78329 | -108.50069 | 117116 | 284 | 26 | 0.37 |
| Bismarck | 5688025 | 46.80833 | -100.78374 | 75092 | 289 | 26 | 0.35 |

## West Africa

47x29 hexes. Generated map, not an official sheet. 80 km from hex to hex.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'west-africa': C(name='West Africa', box=[-17.8, 2.2, 16, 19.5], km=80, n=42, rivers=21, home=['SEN','GMB','GNB','GIN','SLE','LBR','CIV','GHA','TGO','BEN','NGA','NER','BFA','MLI','MRT','CMR'], rk=5, starts=['Lagos', 'Abidjan', 'Kano', 'Port Harcourt', 'Niamey', 'Kumasi'], runs=[('Chad', 'Chad'), ('Gabon', 'Gabon'), ('Any western seaport', ['Nouakchott', 'Dakar', 'Bissau', 'Conakry', 'Freetown']), ('Any city in Mali', ['Bamako', 'Kayes', 'Mopti', 'Gao']), ('Any city in Niger', ['Niamey', 'Agadez']), ('Any city in Ivory Coast', ['Abidjan', 'Bouaké', 'Daloa', 'Korhogo', 'San-Pédro'])], hills=.2, must=['Freetown', 'Douala', 'Yaoundé', 'Conakry', 'Lomé']),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| Lagos | 2332459 | 6.45407 | 3.39467 | 15388000 | 1016 | 33, 34, 35, 36 | 0.51 |
| Abidjan | 2293538 | 5.35444 | -4.00167 | 6321017 | 1099 | 25, 26 | 0.50 |
| Kano | 2335204 | 12.00012 | 8.51672 | 4910000 | 600 | 52, 53 | 0.32 |
| Bamako | 2460596 | 12.60915 | -7.97522 | 4227569 | 530 | 21 | 0.45 |
| Abuja | 2352778 | 9.05785 | 7.49508 | 2690000 | 833 | 55 | 0.31 |
| Dakar | 2253354 | 14.6937 | -17.44406 | 2646503 | 330 | 12 | 0.66 |
| Kumasi | 2298890 | 6.68848 | -1.62443 | 2544530 | 1009 | 31 | 0.28 |
| Ouagadougou | 2357048 | 12.36566 | -1.53388 | 2415266 | 586 | 43 | 0.39 |
| Lomé | 2365267 | 6.12874 | 1.22154 | 2188376 | 1060 | 32 | 0.19 |
| Port Harcourt | 2324774 | 4.77742 | 7.0134 | 2120000 | 1162 | 61 | 0.24 |
| Accra | 2306104 | 5.55602 | -0.1969 | 1963264 | 1105 | 32 | 0.28 |
| Conakry | 2422465 | 9.53795 | -13.67729 | 1928389 | 758 | 14 | 0.29 |
| Kaduna | 2335727 | 10.52641 | 7.43879 | 1850000 | 739 | 54 | 0.23 |
| Benin City | 2347283 | 6.33815 | 5.62575 | 1782000 | 1066 | 56 | 0.44 |
| Monrovia | 2274895 | 6.30054 | -10.7969 | 1542549 | 996 | 15 | 0.47 |
| Douala | 2232593 | 4.04827 | 9.70428 | 1338082 | 1212 | 62 | 0.50 |
| Niamey | 2440485 | 13.51366 | 2.1098 | 1323691 | 497 | 45 | 0.35 |
| Yaoundé | 2220957 | 3.86667 | 11.51667 | 1299369 | 1215 | 63 | 0.29 |
| Nouakchott | 2377450 | 18.08581 | -15.9785 | 1184530 | 97 | 11 | 0.31 |
| Touba | 2244322 | 14.86229 | -15.87532 | 1120824 | 332 | 13 | 0.49 |
| Maiduguri | 2331447 | 11.84692 | 13.15712 | 1110000 | 606 | 66 | 0.46 |
| Ilorin | 2337639 | 8.49664 | 4.54214 | 1080000 | 877 | 41 | 0.30 |
| Sokoto | 2322911 | 13.06269 | 5.24322 | 1040000 | 548 | 46 | 0.19 |
| Jos | 2335953 | 9.92849 | 8.89212 | 1040000 | 789 | 54 | 0.44 |
| Enugu | 2343279 | 6.44132 | 7.49883 | 950000 | 1021 | 56 | 0.48 |
| Bobo-Dioulasso | 2362344 | 11.18064 | -4.29489 | 904920 | 677 | 22 | 0.39 |
| Bouaké | 2290956 | 7.69385 | -5.03031 | 832371 | 910 | 23 | 0.42 |
| Freetown | 2409306 | 8.48714 | -13.2356 | 802639 | 853 | 14 | 0.72 |
| Gombe | 2340451 | 10.28969 | 11.16729 | 560000 | 744 | 65 | 0.25 |
| Tamale | 2294877 | 9.40079 | -0.8393 | 464316 | 822 | 42 | 0.25 |
| Yola | 2318044 | 9.20839 | 12.48146 | 460000 | 840 | 65 | 0.33 |
| Korhogo | 2286304 | 9.45803 | -5.62961 | 440926 | 815 | 23 | 0.41 |
| Bissau | 2374775 | 11.86357 | -15.59767 | 439704 | 567 | 13 | 0.34 |
| Daloa | 2290486 | 6.87735 | -6.45022 | 421871 | 1002 | 24 | 0.23 |
| Bamenda | 2234974 | 5.9597 | 10.14597 | 420445 | 1073 | 62 | 0.46 |
| San-Pédro | 2282006 | 4.74851 | -6.6363 | 390654 | 1143 | 24 | 0.33 |
| Ngaoundéré | 2224827 | 7.32765 | 13.58472 | 238196 | 983 | 64 | 0.40 |
| Kankan | 2419992 | 10.38542 | -9.30568 | 221428 | 716 | 16 | 0.26 |
| Kayes | 2455518 | 14.44776 | -11.44393 | 194716 | 385 | 16 | 0.32 |
| Mopti | 2453348 | 14.4843 | -4.18296 | 186187 | 441 | 44 | 0.48 |
| Agadez | 2448085 | 16.97333 | 7.99111 | 149549 | 223 | 51 | 0.35 |
| Gao | 2457163 | 16.27167 | -0.04472 | 133110 | 306 | 44 | 0.45 |

## Western Europe

37x46 hexes. Generated map, not an official sheet. 66 km from hex to hex. Ferries: Holyhead-Dublin, ferry, running; Marseille-Ajaccio, ferry, running; Naples-Palermo, ferry, running.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Settings: `'western-europe': C(name='Western Europe', box=[-10,36,17,58.8], km=66, n=42, home=['FRA','DEU','ESP','PRT','GBR','IRL','BEL','NLD','LUX','CHE','AUT','ITA','DNK','AND','MCO','LIE'], skip=['Aberdeen', 'Almería', 'Brest', 'Plymouth', 'A Coruña', 'Gijón', 'Oviedo'], sea=[('Holyhead', 'Dublin'), ('Marseille', 'Ajaccio'), ('Naples', 'Palermo')], rise=[(51.13, 1.31), (38.36, 15.85), (55.77, 12.5)], rivers=22, rk=5, river=['Elbe', 'Thames', 'Po', 'Loire', 'Rhine', 'Rhône', 'Danube', 'Seine', 'Ebro'], dry=['Oder', 'Tevere', 'Mur'], course=[('Rhine', 4, [(47.545, 7.683), (47.653, 7.55), (47.783, 7.525), (47.892, 7.568), (48.003, 7.618), (48.115, 7.578), (48.239, 7.676), (48.342, 7.75), (48.454, 7.757), (48.583, 7.801), (48.677, 7.895), (48.76, 8.009), (48.904, 8.147), (48.988, 8.262), (49.109, 8.357), (49.232, 8.387), (49.376, 8.498), (49.491, 8.45), (49.61, 8.4), (49.722, 8.406), (49.832, 8.384), (49.959, 8.335), (50.044, 8.213), (50.018, 8.048), (49.973, 7.878), (50.064, 7.765), (50.167, 7.693), (50.25, 7.579), (50.364, 7.606), (50.425, 7.463), (50.567, 7.269), (50.67, 7.197), (50.764, 7.089), (50.855, 6.986), (50.973, 6.989), (51.069, 6.894), (51.161, 6.798), (51.262, 6.722), (51.377, 6.675), (51.487, 6.688), (51.577, 6.592), (51.669, 6.492), (51.76, 6.385), (51.854, 6.084), (51.87, 5.904), (51.894, 5.719), (51.901, 5.543), (51.818, 5.374), (51.816, 5.181), (51.824, 4.985), (51.803, 4.79), (51.719, 4.676), (51.708, 4.403), (51.801, 4.16), (51.844, 4.078)]), ('Rhin', 4, [(47.545, 7.683), (47.653, 7.55)]), ('Rhein', 4, [(47.545, 7.683), (47.653, 7.55)]), ('Waal', 4, [(51.801, 4.16), (51.844, 4.078)]), ('Donau', 2, [(48.433, 10.036), (48.456, 10.197), (48.498, 10.37), (48.601, 10.571), (48.666, 10.709), (48.733, 10.884), (48.747, 11.38), (48.774, 11.605), (48.835, 11.749), (48.918, 11.881), (48.986, 12.032), (49.019, 12.22), (48.971, 12.413), (48.902, 12.554), (48.88, 12.748), (48.846, 12.911), (48.767, 13.027), (48.674, 13.115), (48.609, 13.26), (48.582, 13.425), (48.566, 13.624), (48.468, 13.801), (48.423, 13.959), (48.329, 14.049), (48.316, 14.24), (48.266, 14.396), (48.244, 14.565), (48.206, 14.819), (48.209, 14.988), (48.218, 15.155), (48.244, 15.324), (48.366, 15.412), (48.427, 15.608), (48.409, 15.811), (48.359, 16.094), (48.384, 16.255), (48.281, 16.372), (48.185, 16.487), (48.129, 16.75), (48.155, 16.914), (48.145, 17.133), (48.061, 17.206)]), ('Rhône', 6, [(46.205, 6.133), (46.139, 5.968), (46.05, 5.824), (45.933, 5.841), (45.811, 5.792), (45.713, 5.713), (45.72, 5.547), (45.831, 5.433), (45.8, 5.273), (45.827, 5.118), (45.816, 4.947), (45.745, 4.824), (45.618, 4.8), (45.515, 4.855), (45.402, 4.755), (45.299, 4.812), (45.158, 4.827), (45.033, 4.853), (44.885, 4.869), (44.795, 4.778), (44.658, 4.789), (44.475, 4.703), (44.276, 4.658), (44.169, 4.721), (44.066, 4.8), (43.937, 4.771), (43.709, 4.616), (43.579, 4.695)]), ('Rhne', 6, [(46.205, 6.133), (46.139, 5.968)]), ('Loire', 5, [(46.519, 3.839), (46.61, 3.743), (46.701, 3.653), (46.8, 3.537), (46.842, 3.366), (46.941, 3.251), (46.973, 3.084), (47.088, 3.029), (47.203, 2.993), (47.312, 2.904), (47.42, 2.929), (47.543, 2.844), (47.626, 2.74), (47.766, 2.459), (47.795, 2.301), (47.865, 2.141), (47.901, 1.976), (47.853, 1.73), (47.743, 1.617), (47.66, 1.459), (47.572, 1.31), (47.489, 1.201), (47.401, 0.906), (47.409, 0.708), (47.381, 0.545), (47.324, 0.409), (47.243, 0.211), (47.248, 0.01), (47.315, -0.144), (47.389, -0.274), (47.417, -0.456), (47.403, -0.618), (47.396, -0.836), (47.383, -1.001), (47.376, -1.165), (47.253, -1.461), (47.196, -1.63), (47.211, -1.735)]), ('Seine', 4, [(48.239, 4.145), (48.335, 4.067), (48.445, 3.94), (48.529, 3.831), (48.549, 3.655), (48.501, 3.505), (48.461, 3.332), (48.428, 3.169), (48.382, 2.863), (48.484, 2.762), (48.524, 2.605), (48.605, 2.488), (48.715, 2.426), (48.834, 2.391), (48.853, 2.227), (48.948, 2.33), (48.89, 2.163), (49.0, 2.093), (48.981, 1.814), (49.014, 1.648), (49.077, 1.514), (49.174, 1.387), (49.223, 1.233), (49.315, 1.089), (49.44, 1.09), (49.356, 0.952), (49.473, 0.929), (49.513, 0.774), (49.445, 0.634), (49.494, 0.493)])], ferrynotes=['Holyhead-Dublin, ferry, running', 'Marseille-Ajaccio, ferry, running', 'Naples-Palermo, ferry, running'], runs=[('Southern Italy and Sicily', ['Naples', 'Bari', 'Palermo']), ('Portugal and Andalusia', ['Porto', 'Lisbon', 'Sevilla']), ('Scotland and Ireland', ['Edinburgh', 'Belfast', 'Dublin']), ('Poland', 'Poland'), ('Czech Republic', 'Czech Republic'), ('Slovenia', 'Slovenia')], starts=['London', 'Paris', 'Berlin', 'Munich', 'Milan', 'Toulouse'], must=['Ajaccio', 'Belfast', 'Turin', 'Venice', 'Florence', 'Bolzano', 'Sassari', 'Munich', 'Sevilla', 'Bordeaux', 'Porto', 'Aarhus', 'Milan', 'Bilbao']),`

| Town | GeoNames | Lat | Lon | Population | Hex | Numbers | Off |
|---|---|---|---|---|---|---|---|
| London | 2643743 | 51.50853 | -0.12574 | 8961989 | 569 | 14, 15, 16, 21 | 0.06 |
| Berlin | 2950159 | 52.52437 | 13.41053 | 3426354 | 472 | 31, 32 | 0.52 |
| Madrid | 3117735 | 40.4165 | -3.70256 | 3255944 | 1341 | 63, 64 | 0.21 |
| Rome | 3169070 | 41.89193 | 12.51133 | 2318895 | 1250 | 43 | 0.11 |
| Paris | 2988507 | 48.85341 | 2.3488 | 2138551 | 757 | 53 | 0.25 |
| Hamburg | 2911298 | 53.55073 | 9.99302 | 1973896 | 431 | 25 | 0.29 |
| Vienna | 2761369 | 48.20849 | 16.37208 | 1691468 | 773 | 33 | 0.39 |
| Barcelona | 3128760 | 41.38879 | 2.15899 | 1686208 | 1311 | 56 | 0.17 |
| Munich | 2867714 | 48.13743 | 11.57549 | 1505005 | 804 | 34 | 0.23 |
| Milan | 3173435 | 45.46427 | 9.18951 | 1371498 | 987 | 36 | 0.53 |
| Birmingham | 2655603 | 52.48142 | -1.89983 | 1157603 | 493 | 13 | 0.21 |
| Copenhagen | 2618425 | 55.67594 | 12.56553 | 1153615 | 249 | 26 | 0.39 |
| Cologne | 2886242 | 50.93333 | 6.95 | 1024621 | 614 | 24 | 0.16 |
| Dublin | 2964574 | 53.33306 | -6.24889 | 1024027 | 415 | 12 | 0.13 |
| Brussels | 2800866 | 50.85045 | 4.34878 | 1019022 | 611 | 23 | 0.39 |
| Naples | 3172394 | 40.85216 | 14.26811 | 909048 | 1326 | 44 | 0.49 |
| Marseille | 2995469 | 43.29695 | 5.38107 | 877215 | 1167 | 51 | 0.09 |
| Turin | 3165524 | 45.07049 | 7.68682 | 847287 | 1059 | 36 | 0.48 |
| Valencia | 2509954 | 39.47391 | -0.37966 | 824340 | 1419 | 61 | 0.40 |
| Amsterdam | 2759794 | 52.37403 | 4.88969 | 741636 | 500 | 22 | 0.42 |
| Zaragoza | 3104324 | 41.65606 | -0.87734 | 686986 | 1271 | 62 | 0.29 |
| Seville | 2510911 | 37.38283 | -5.97317 | 686741 | 1560 | 65 | 0.51 |
| Frankfurt am Main | 2925533 | 50.11552 | 8.68417 | 650000 | 690 | 24 | 0.36 |
| Palermo | 2523920 | 38.1166 | 13.3636 | 648260 | 1511 | 45 | 0.43 |
| Leeds | 2644688 | 53.79648 | -1.54785 | 536280 | 383 | 13 | 0.48 |
| Lyon | 2996944 | 45.74906 | 4.84789 | 520774 | 982 | 52 | 0.33 |
| Lisbon | 2267057 | 38.72509 | -9.1498 | 517802 | 1444 | 66 | 0.44 |
| Edinburgh | 2650225 | 55.95206 | -3.19648 | 514990 | 234 | 11 | 0.16 |
| Toulouse | 2972315 | 43.60426 | 1.44367 | 511684 | 1126 | 55 | 0.49 |
| Zurich | 2657896 | 47.36667 | 8.55 | 415367 | 875 | 35 | 0.49 |
| Florence | 3176959 | 43.77925 | 11.24626 | 367150 | 1138 | 42 | 0.46 |
| Belfast | 2655984 | 54.59682 | -5.92541 | 348005 | 305 | 12 | 0.40 |
| Bilbao | 3128026 | 43.26271 | -2.92528 | 347342 | 1157 | 62 | 0.21 |
| Nantes | 2990969 | 47.21725 | -1.55336 | 325070 | 863 | 54 | 0.23 |
| Bari | 3182351 | 41.12066 | 16.86982 | 316491 | 1293 | 44 | 0.30 |
| Aarhus | 2624652 | 56.15674 | 10.21076 | 285273 | 247 | 26 | 0.48 |
| Bordeaux | 3031582 | 44.84124 | -0.58046 | 265328 | 1049 | 55 | 0.38 |
| Porto | 2735943 | 41.1485 | -8.61097 | 252687 | 1261 | 66 | 0.10 |
| Bolzano | 3181913 | 46.49067 | 11.33982 | 107436 | 915 | 41 | 0.46 |
| Sassari | 3167096 | 40.72586 | 8.55552 | 91895 | 1357 | 46 | 0.30 |
| Ajaccio | 3038334 | 41.91886 | 8.73812 | 54364 | 1283 | 46 | 0.43 |
| Venice | 3164603 | 45.43713 | 12.33265 | 51298 | 991 | 41 | 0.40 |

## Earth (huge)

205x102 hexes. Generated map, not an official sheet. 160 km from hex to hex at 35 degrees; plain cylindrical map, true at 35 degrees.

Made with Natural Earth. Places: GeoNames (CC BY 4.0). Heights: Mapzen terrain tiles (SRTM, GMTED2010, ETOPO1 and others). River banks: © OpenStreetMap contributors (ODbL), openstreetmap.org/copyright.

Hand corrections after generation (latitude, longitude): SINK [(58.1, 7.8), (55.61, -6.24), (59.35, 24.5), (59.35, 26.24), (59.35, 28.0), (59.35, 29.76), (46.0, 36.6), (8.27, -80.0), (21.98, 87.71), (3.29, 99.12), (48.14, -69.46), (49.38, -68.59), (49.38, -66.83), (48.14, -123.9), (13.26, 42.93), (12.01, 43.8), (28.21, 34.15), (25.71, 55.22), (25.71, 56.98), (-34.08, -57.17), (-54.02, -71.22), (-41.56, 174.63)]; RISE [(9.5, -80.9), (53.1, -4.5), (34.4, 33.3), (35.7, 25.4), (-9.2, 120.2), (-9.2, 123.7), (-9.2, 125.5), (-17.53, -149.57), (9.52, -77.37), (21.98, -77.37), (-6.68, 109.66), (-0.45, 121.07), (13.26, 121.95), (48.14, 143.02), (37.74, -25.67), (35.9, 14.5), (16.24, -61.53)]; HILL [(23.2, 120.5)]; MOVE {'Dhaka': (24.5, 91.3), 'Wellington': (-40.31, 175.51), 'Medan': (3.29, 97.37), 'Djibouti': (12.01, 42.05), 'Dubai': (24.47, 54.34)}; JOIN [(-9.6, 123.2, 1.1), (-7, 112.5, 1.6), (-8, 138.5, 1.5), (-1, -50, 3), (54.5, -64, 2.5)]; LINKS [(45.6, -61.4, 1.3), (33.5, 132, 1.6), (34.5, 135, 1.5), (41.3, 140.8, 1), (11.4, 124.1, 0.6), (-7, 113, 1), (56, -5.6, 1), (41, 29, 1.5), (40.2, 26.6, 1.2), (55.6, 12, 1.6)]; UNBLOCK ['11430_11636']; OPEN [(40.6, 9.2), (39.4, 9.2)]; AT {'Tallinn EE': (58.1, 25.36), 'Wellington NZ': (-40.31, 175.51), 'Picton NZ': (-41.56, 172.9), 'Holyhead GB': (53.1, -4.5), 'Newcastle upon Tyne GB': (54.4, -1.9), 'Suez EG': (29.45, 33.2)}; OUT ['San Antonio', 'Tyumen', 'Chiang Mai', 'Whitehorse', 'Magadan']; ADD [('Athens', 'Heraklion', 261745), ('Palermo', 'Cagliari', 2525473), ('Adana', 'Nicosia', 146268)]; NAMES {'Montreal': 'Montréal', 'Yùmén': 'Yumen'}; LINES {'Ohio': (40.44, -80.0)}; RIVER_ON ['9545_9749', '9544_9545', '9339_9545', '9339_9340', '7937_7938', '4153_4358', '4154_4358', '4154_4359', '4155_4359', '4155_4360', '4155_4156', '3950_4156', '3951_4156', '3951_4157', '3951_3952']; RIVER_OFF ['9545_9750', '7936_7937', '7937_8142'].

Settings: `'earth-huge': C(name='Earth (huge)', box=[-170, -55.6, 190, 70.9], flat=35, km=40030.17 * 0.8191520443 / 205, serial=1, home='all', hills=.26, rivers=24, rivermax=30, rk=2, lakerank=2, river=['Amazonas', 'Nile', 'Congo', 'Mississippi', 'Missouri', 'Yangtze', 'Huang', 'Volga', 'Danube', 'Ganges', 'Brahmaputra', 'Indus', 'Mekong', 'Ob', 'Irtysh', 'Yenisey', 'Lena', 'Amur', 'Niger', 'Zambezi', 'Orinoco', 'Paraná', 'Mackenzie', 'Dnipro', 'Rhine', 'Euphrates', 'Tigris', 'Yukon', 'Orange', 'Murray', 'Darling', 'Colorado', 'Rio Grande', 'Columbia'], dry=[], by='CONTINENT', starts=['London'], two=99, near=.5, townland=.25, straits='all', course=OLD['earth'].get('course', []), rename={}, runs=[('Any city in Europe', ['London', 'Paris'])])}`

Desert: the desert areas of Natural Earth, without town hexes, their neighbours and river banks. Straits without a bridge, tunnel or causeway cannot be built across.

### Ferries

"In sailing lists" means that a shipping line called at the two ports one after the other, in the timetables on the page given. The ferries marked "round" go round the edge of the board and need the wrap rule.

| Ferry | Real ports | What it is | Source |
|---|---|---|---|
| Halifax–Glasgow | Halifax - Glasgow; by Greenock, the port below Glasgow | former steamer route, in sailing lists of 1929-1964 | https://www.timetableimages.com/maritime/images/cun.htm |
| Québec–Glasgow | Quebec - Glasgow; by Greenock, the port below Glasgow | former steamer route, in sailing lists of 1953-1967 | https://www.timetableimages.com/maritime/images/cp.htm |
| Halifax–Cobh | Halifax - Cobh | former steamer route, in sailing lists of 1934-1959 | https://www.timetableimages.com/maritime/images/cun.htm |
| New York–Southampton | New York City - Southampton | liner Queen Mary 2, running | https://en.wikipedia.org/wiki/RMS_Queen_Mary_2 |
| Norfolk–Le Havre | Norfolk - Le Havre | former steamer route, 1932-1937 | https://www.ggarchives.com/OT/SteamshipLines/BaltimoreMailLine.html |
| New York–Gibraltar | New York City - Gibraltar | former steamer route, in sailing lists of 1910-1951 | https://www.timetableimages.com/maritime/images/ael.htm |
| Boston–Ponta Delgada | Boston - Ponta Delgada; the Azores | former steamer route, in sailing lists of 1933-1938 | https://www.timetableimages.com/maritime/images/italia.htm |
| Ponta Delgada–Lisbon | Ponta Delgada - Lisbon; the Azores | former steamer route, in sailing lists of 1933-1971 | https://www.timetableimages.com/maritime/images/italia.htm |
| Havana–Vigo | Havana - Vigo | former steamer route, in sailing lists of 1925-1926 | https://www.timetableimages.com/maritime/images/cgt.htm |
| Pointe-à-Pitre–Bordeaux | Pointe-a-Pitre - Bordeaux | former steamer route, in sailing lists of 1926-1933 | https://www.timetableimages.com/maritime/images/cgt.htm |
| Caracas–Las Palmas | La Guaira - Santa Cruz de Tenerife | former steamer route, in sailing lists of 1953-1968 | https://www.timetableimages.com/maritime/images/ccn.htm |
| Belém–Lisbon | Belem - Lisbon; Booth Line by Madeira | former steamer route, in sailing lists of 1926 | https://www.timetableimages.com/maritime/images/booth.htm |
| Reykjavík–Edinburgh | Reykjavik - Edinburgh; Leith, the port of Edinburgh | former steamer route, in sailing lists of 1955-1965 | https://www.timetableimages.com/maritime/images/eimskip.htm |
| Reykjavík–Copenhagen | Reykjavik - Copenhagen | former steamer route by Leith, in sailing lists of 1955 and 1965 | https://www.timetableimages.com/maritime/images/eimskip.htm |
| Recife–Las Palmas | Recife - Las Palmas de Gran Canaria | former steamer route, in sailing lists of 1933-1953 | https://www.timetableimages.com/maritime/images/rml.htm |
| Rio de Janeiro–Dakar | Rio de Janeiro - Dakar | former steamer route, in sailing lists of 1928-1955 | https://www.timetableimages.com/maritime/images/italia.htm |
| Rio de Janeiro–Cape Town | Rio de Janeiro - Cape Town | former steamer route, in sailing lists of 1937-1968 | https://www.timetableimages.com/maritime/images/ril.htm |
| Buenos Aires–Cape Town | Buenos Aires - Cape Town | former steamer route, in sailing lists of 1937-1938 | https://www.timetableimages.com/maritime/images/osk.htm |
| Port of Spain–Cape Town | Port of Spain - Cape Town | former steamer route, in sailing lists of 1935-1937 | https://www.timetableimages.com/maritime/images/farrell.htm |
| New Orleans–Cape Town | New Orleans - Cape Town | former steamer route, in sailing lists of 1937 | https://www.timetableimages.com/maritime/images/farrell.htm |
| New Orleans–Rio de Janeiro | New Orleans - Rio de Janeiro | former steamer route, in sailing lists of 1933-1950 | https://www.timetableimages.com/maritime/images/delta.htm |
| New York–San Juan | New York City - San Juan | former steamer route, in sailing lists of 1923-1970 | https://www.timetableimages.com/maritime/images/porto.htm |
| San Juan–Santo Domingo | San Juan - Santo Domingo | former steamer route, in sailing lists of 1953-1967 | https://www.timetableimages.com/maritime/images/cte.htm |
| Pointe-à-Pitre–Fort-de-France | Pointe-a-Pitre - Fort-de-France | former steamer route, in sailing lists of 1930-1952 | https://www.timetableimages.com/maritime/images/cgt.htm |
| Port of Spain–Caracas | Port of Spain - La Guaira | former steamer route, in sailing lists of 1907-1974 | https://www.timetableimages.com/maritime/images/alcoa.htm |
| Port of Spain–Georgetown | Port of Spain - Georgetown | former steamer route, in sailing lists of 1936-1962 | https://www.timetableimages.com/maritime/images/alcoa.htm |
| Fort-de-France–Port of Spain | Fort-de-France - Port of Spain | former steamer route, in sailing lists of 1926-1933 | https://www.timetableimages.com/maritime/images/cgt.htm |
| Miami–Havana | Miami - Havana | former steamer route, 1934 to about 1960 | https://en.wikipedia.org/wiki/SS_Florida_(1931) |
| New Orleans–Havana | New Orleans - Havana | former steamer route, in sailing lists of 1916-1953 | https://www.timetableimages.com/maritime/images/ufc.htm |
| Mérida–Havana | Progreso - Havana | former steamer route, in timetables of 1916-1940 | https://www.timetableimages.com/maritime/images/cml.htm |
| Santiago de Cuba–Kingston | Santiago de Cuba - Kingston | former steamer route, in sailing lists of 1922 | https://www.timetableimages.com/maritime/images/ufc.htm |
| Santiago de Cuba–Santo Domingo | Santiago de Cuba - Santo Domingo | former steamer route, about 1891-1927 | https://cubamemorias.com/?p=8971 |
| Kingston–Panama City | Kingston - Colon | former steamer route, in sailing lists of 1907-1964 | https://www.timetableimages.com/maritime/images/ufc.htm |
| Santo Domingo–Caracas | Santo Domingo - La Guaira | former steamer route, in sailing lists of 1949-1967 | https://www.timetableimages.com/maritime/images/alcoa.htm |
| Seattle–Anchorage | Seattle - Seward | former steamer route by Ketchikan and Juneau, in timetables of 1915-1954 | https://www.timetableimages.com/maritime/images/alaska.htm |
| Los Angeles–Panama City | Los Angeles - Panama City; Balboa, the port of Panama City | former steamer route, in sailing lists of 1924-1973 | https://www.timetableimages.com/maritime/images/apl.htm |
| Panama City–Lima | Panama City - Callao; Balboa, the port of Panama City | former steamer route, in sailing lists of 1923-1963 | https://www.timetableimages.com/maritime/images/psn.htm |
| Lima–Santiago | Callao - Valparaiso | former steamer route, in sailing lists of 1941-1978 | https://www.timetableimages.com/maritime/images/csav.htm |
| Puerto Montt–Punta Arenas | Puerto Montt - Punta Arenas | former steamer route, in sailing lists of 1930-1936 | https://www.timetableimages.com/maritime/images/psn.htm |
| North Sydney–Port aux Basques | North Sydney - Channel-Port aux Basques | ferry, running | https://en.wikipedia.org/wiki/Marine_Atlantic |
| North Sydney–Placentia | North Sydney - Placentia | ferry, running in summer | https://en.wikipedia.org/wiki/Marine_Atlantic |
| San Francisco–Honolulu | San Francisco - Honolulu | former steamer route, in sailing lists of 1911-1972 | https://www.timetableimages.com/maritime/images/apl.htm |
| Los Angeles–Honolulu | Los Angeles - Honolulu | former steamer route, in sailing lists of 1930-1972 | https://www.timetableimages.com/maritime/images/apl.htm |
| Vancouver–Honolulu | Vancouver - Honolulu | former steamer route, in sailing lists of 1926-1972 | https://www.timetableimages.com/maritime/images/po.htm |
| San Francisco–Papeete | San Francisco - Papeete | former steamer route, in sailing lists of 1913-1934 | https://www.timetableimages.com/maritime/images/union.htm |
| Panama City–Papeete | Panama City - Papeete; Balboa, the port of Panama City | former steamer route, in sailing lists of 1914 | https://www.timetableimages.com/maritime/images/mm.htm |
| Vancouver–Tokyo (round) | Vancouver - Yokohama | former steamer route, in sailing lists of 1928-1935 | https://www.timetableimages.com/maritime/images/bfl.htm |
| Seattle–Tokyo (round) | Seattle - Yokohama | former steamer route, in sailing lists of 1912-1957 | https://www.timetableimages.com/maritime/images/nyk.htm |
| San Francisco–Tokyo (round) | San Francisco - Yokohama | former steamer route, in sailing lists of 1935 | https://www.timetableimages.com/maritime/images/aml.htm |
| Honolulu–Tokyo (round) | Honolulu - Yokohama | former steamer route, in sailing lists of 1923-1972 | https://www.timetableimages.com/maritime/images/apl.htm |
| Honolulu–Osaka (round) | Honolulu - Kobe | former steamer route, in sailing lists of 1924-1958 | https://www.timetableimages.com/maritime/images/apl.htm |
| Honolulu–Suva (round) | Honolulu - Suva | former steamer route, in sailing lists of 1926-1972 | https://www.timetableimages.com/maritime/images/cal.htm |
| Papeete–Suva (round) | Papeete - Suva | former steamer route, in sailing lists of 1914 | https://www.timetableimages.com/maritime/images/mm.htm |
| Panama City–Suva (round) | Panama City - Suva | former steamer route, in sailing lists of 1937-1938 | https://www.timetableimages.com/maritime/images/nzs.htm |
| Sydney–Auckland | Sydney - Auckland | former steamer route, in sailing lists of 1926-1974 | https://www.timetableimages.com/maritime/images/po.htm |
| Sydney–Wellington | Sydney - Wellington | former steamer route, in sailing lists of 1913-1970 | https://www.timetableimages.com/maritime/images/union.htm |
| Melbourne–Bluff | Melbourne - Bluff | former steamer route by Hobart, from 1882 for about 15 years | https://en.wikipedia.org/wiki/Horseshoe_run |
| Wellington–Picton | Wellington - Picton | ferry, running | https://www.interislander.co.nz/ |
| Wellington–Christchurch | Wellington - Lyttelton | former steamer route, in sailing lists of 1926-1970 | https://www.timetableimages.com/maritime/images/nzs.htm |
| Auckland–Suva | Auckland - Suva | former steamer route, in sailing lists of 1926-1974 | https://www.timetableimages.com/maritime/images/po.htm |
| Sydney–Hobart | Sydney - Hobart | former steamer route, in sailing lists of 1959-1971 | https://www.timetableimages.com/maritime/images/orient.htm |
| Sydney–Suva | Sydney - Suva | former steamer route, in sailing lists of 1925-1970 | https://www.timetableimages.com/maritime/images/matson.htm |
| Sydney–Nouméa | Sydney - Noumea | former steamer route, in sailing lists of 1914-1963 | https://www.timetableimages.com/maritime/images/mm.htm |
| Nouméa–Port Vila | Noumea - Port-Vila | former steamer route, in sailing lists of 1914-1938 | https://www.timetableimages.com/maritime/images/mm.htm |
| Port Vila–Suva | Port-Vila - Suva | former steamer route, in sailing lists of 1930 | https://www.timetableimages.com/maritime/images/mm.htm |
| Melbourne–Devonport | Melbourne - Devonport | ferry, 1985-2022, now from Geelong | https://en.wikipedia.org/wiki/Spirit_of_Tasmania |
| Sydney–Honiara | Sydney - Honiara; Tulagi, the old capital, across the strait from Honiara | stands for Sydney-Tulagi, former steamer route, 1900 and 1910s | https://www.solomonencyclopaedia.net/biogs/E000321b.htm |
| Townsville–Kokopo | Townsville - Kokopo; Rabaul, beside Kokopo | former steamer route, in sailing lists of 1936 | https://www.timetableimages.com/maritime/images/ea.htm |
| Brisbane–Port Moresby | Brisbane - Port Moresby | former steamer route, in sailing lists of 1965-1972 | https://www.timetableimages.com/maritime/images/china.htm |
| Lae–Kokopo | Lae - Kokopo | former steamer route by Salamaua, 1934 | https://pacificislandsmonthly.com/issues/1933-12-21-nla.obj-310934486.html |
| Kokopo–Honiara | Kokopo - Honiara | stands for Rabaul-Tulagi, former steamer route, mid-1920s | https://press-files.anu.edu.au/downloads/press/n5664/html/ch02.xhtml |
| Darwin–Surabaya | Darwin - Surabaya | former steamer route, in sailing lists of 1934-1935 | https://www.timetableimages.com/maritime/images/burns.htm |
| Brisbane–Hong Kong | Brisbane - Hong Kong | former steamer route, in sailing lists of 1960-1968 | https://www.timetableimages.com/maritime/images/icsn.htm |
| Brisbane–Manila | Brisbane - Manila | former steamer route, 1965 | https://www.timetableimages.com/maritime/images/ea.htm |
| Brisbane–Tokyo | Brisbane - Yokohama | former steamer route, in sailing lists of 1965 | https://www.timetableimages.com/maritime/images/china.htm |
| Perth–Singapore | Perth - Singapore; Fremantle, the port of Perth | former steamer route, in sailing lists of 1959-1977 | https://www.timetableimages.com/maritime/images/po.htm |
| Perth–Colombo | Perth - Colombo | former steamer route, in sailing lists of 1914-1972 | https://www.timetableimages.com/maritime/images/orient.htm |
| Perth–Port Louis | Perth - Port Louis | former steamer route, in sailing lists of 1968-1971 | https://www.timetableimages.com/maritime/images/chand.htm |
| Perth–Durban | Perth - Durban | former steamer route, in sailing lists of 1927-1972 | https://www.timetableimages.com/maritime/images/shaw.htm |
| Perth–Cape Town | Perth - Cape Town | former steamer route, in sailing lists of 1954-1974 | https://www.timetableimages.com/maritime/images/shaw.htm |
| Adelaide–Cape Town | Adelaide - Cape Town | former steamer route, in sailing lists of no date | https://www.timetableimages.com/maritime/images/orient.htm |
| Melbourne–Durban | Melbourne - Durban | former steamer route, in sailing lists of 1968 | https://www.timetableimages.com/maritime/images/ril.htm |
| Port Louis–Durban | Port Louis - Durban | former steamer route, in sailing lists of 1938-1970 | https://www.timetableimages.com/maritime/images/ril.htm |
| Port Louis–Mombasa | Port Louis - Mombasa | former steamer route, in sailing lists of 1968 | https://www.timetableimages.com/maritime/images/ril.htm |
| Port Louis–George Town | Port Louis - George Town | former steamer route, in sailing lists of 1966-1968 | https://www.timetableimages.com/maritime/images/ril.htm |
| Toamasina–Port Louis | Toamasina - Port Louis | former steamer route by Réunion, in sailing lists of 1914-1938 | https://www.timetableimages.com/maritime/images/mm.htm |
| Mahajanga–Dar es Salaam | Mahajanga - Dar es Salaam | former steamer route by the Comoros, in the timetable of 1930 | https://www.timetableimages.com/maritime/images/mm.htm |
| Antsiranana–Maputo | Antsiranana - Maputo | former steamer route by ports of Madagascar, in the timetable of 1914 | https://www.timetableimages.com/maritime/images/mm.htm |
| Durban–Colombo | Durban - Colombo | former steamer route, in sailing lists of 1937-1972 | https://www.timetableimages.com/maritime/images/osk.htm |
| Mombasa–Mumbai | Mombasa - Mumbai | former steamer route, from 1947 | https://www.trains-worldexpresses.com/webships/600/627.htm |
| Aden–Mombasa | Aden - Mombasa | former steamer route, in sailing lists of 1925-1962 | https://www.timetableimages.com/maritime/images/ucl.htm |
| Aden–Mumbai | Aden - Mumbai | former steamer route, in sailing lists of 1926-1965 | https://www.timetableimages.com/maritime/images/po.htm |
| Aden–Karachi | Aden - Karachi | former steamer route, in sailing lists of 1960-1966 | https://www.timetableimages.com/maritime/images/scindia.htm |
| Aden–Colombo | Aden - Colombo | former steamer route, in sailing lists of 1914-1957 | https://www.timetableimages.com/maritime/images/triest.htm |
| Djibouti–Aden | Djibouti - Aden | former steamer route, in sailing lists of 1914-1950 | https://www.timetableimages.com/maritime/images/kml.htm |
| Port Sudan–Aden | Port Sudan - Aden | former steamer route, in sailing lists of 1925-1957 | https://www.timetableimages.com/maritime/images/ucl.htm |
| Jeddah–Port Sudan | Jeddah - Port Sudan | former steamer route, in sailing lists of 1936-1950 | https://www.timetableimages.com/maritime/images/kml.htm |
| Port Sudan–Suez | Port Sudan - Suez | former steamer route, in sailing lists of 1929-1957 | https://www.timetableimages.com/maritime/images/ucl.htm |
| Mumbai–Muscat | Mumbai - Muscat | former steamer route by Karachi, 1947-1982 | https://en.wikipedia.org/wiki/MV_Dwarka |
| Bandar Abbas–Dubai | Bandar Abbas - Dubai | stands for Bandar Abbas-Khor Fakkan, ferry, present state unclear | https://gulfnews.com/uae/new-ferry-service-links-uae-iran-1.396397 |
| Nagapattinam–Jaffna | Nagapattinam - Jaffna | ferry since 2023, with pauses | https://www.dtnext.in/news/tamilnadu/passenger-ferry-service-between-nagapattinam-and-sri-lanka-to-resume-from-march-6 |
| Colombo–George Town | Colombo - George Town | former steamer route, in sailing lists of 1912-1968 | https://www.timetableimages.com/maritime/images/po.htm |
| Chennai–George Town | Chennai - George Town | former steamer route Madras-Penang, until 1985 | https://andamansaravanan.blogspot.com/2012/07/nostalgic-account-of-big-indian-ocean.html |
| Kolkata–Yangon | Kolkata - Yangon | former steamer route, in sailing lists of 1959 | https://www.timetableimages.com/maritime/images/bi.htm |
| Yangon–George Town | Yangon - George Town | former steamer route, in sailing lists of 1959 | https://www.timetableimages.com/maritime/images/bi.htm |
| George Town–Medan | George Town - Medan | former ferry to Belawan, the port of Medan, years not found | https://www.travel-penang-malaysia.com/ferry-penang-medan.html |
| Singapore–Jakarta | Singapore - Jakarta | former steamer route, in sailing lists of 1926-1938 | https://www.timetableimages.com/maritime/images/kpm.htm |
| Bandar Lampung–Jakarta | Bandar Lampung - Jakarta | stands for Bakauheni-Merak, ferry, running | https://www.metrotvnews.com/read/NrWC8gjj-arus-balik-h2-91657-penumpang-menyeberang-dari-bakauheni-ke-merak |
| Jakarta–Pontianak | Jakarta - Pontianak | passenger ship by Belitung, running | https://www.detik.com/kalimantan/bisnis/d-8083067/jadwal-km-kelimutu-september-2025-lintas-kalimantan-sumatera-dan-jawa |
| Surabaya–Banjarmasin | Surabaya - Banjarmasin | ferry, running | https://www.metrotvnews.com/read/bD2Cwwxv-h-5-lebaran-2026-ribuan-pemudik-berlayar-dari-banjarmasin-ke-jawa |
| Surabaya–Makassar | Surabaya - Makassar | passenger ship, running | https://www.metrotvnews.com/read/k8oCQz2J-jadwal-lengkap-km-labobar-juli-2026-simak-rute-dan-waktu-singgah-di-20-pelabuhan |
| Balikpapan–Makassar | Balikpapan - Makassar | former steamer route, in sailing lists of 1929-1938 | https://www.timetableimages.com/maritime/images/jcjl.htm |
| Manila–Makassar | Manila - Makassar | former steamer route, in sailing lists of 1929-1933 | https://www.timetableimages.com/maritime/images/jcjl.htm |
| Makassar–Ambon | Makassar - Ambon | passenger ship by Bau-Bau, running | https://en.wikipedia.org/wiki/Pelni |
| Makassar–Kupang | Makassar - Kupang | passenger ship by Maumere, running | https://en.wikipedia.org/wiki/Pelni |
| Surabaya–Kupang | Surabaya - Kupang | passenger ship by Denpasar and Bima, running | https://en.wikipedia.org/wiki/Pelni |
| Ambon–Sorong | Ambon - Sorong | passenger ship, running | https://en.wikipedia.org/wiki/Pelni |
| Manado–Sorong | Bitung - Sorong; Bitung, the port of Manado | passenger ship by Ternate, running | https://en.wikipedia.org/wiki/Pelni |
| Ambon–Merauke | Ambon - Merauke | passenger ship by Tual and Timika, running | https://en.wikipedia.org/wiki/Pelni |
| Manado–Davao | Manado - Davao | former steamer route, in sailing lists of 1930 | https://www.timetableimages.com/maritime/images/nyk.htm |
| Sandakan–Zamboanga | Sandakan - Zamboanga | ferry, irregular | https://newswav.com/article/zamboanga-sandakan-ferry-service-resumes-A2610_BOdv3f |
| Cebu–Cagayan de Oro | Cebu City - Cagayan de Oro | ferry, running | https://pamasahe.com/posts/trans-asia-shipping-lines-releases-sailing-schedule-for-june-1-to-7-2026 |
| Manila–Cebu | Manila - Cebu City | former steamer route, in sailing lists of 1938-1957 | https://www.timetableimages.com/maritime/images/aml.htm |
| Manila–Davao | Manila - Davao | former steamer route, in sailing lists of 1926-1930 | https://www.timetableimages.com/maritime/images/nyk.htm |
| Manila–Singapore | Manila - Singapore | former steamer route, in sailing lists of 1924-1968 | https://www.timetableimages.com/maritime/images/apl.htm |
| Saigon–Manila | Ho Chi Minh City - Manila | former steamer route, 1966 | https://lastoceanliners.com/schedule/messageries-maritimes?s=Cambodge~MES |
| Hong Kong–Manila | Hong Kong - Manila | former steamer route, in sailing lists of 1912-1972 | https://www.timetableimages.com/maritime/images/apl.htm |
| Hong Kong–Taipei | Hong Kong - Keelung; Keelung, the port of Taipei | former steamer route, in sailing lists of 1922-1972 | https://www.timetableimages.com/maritime/images/ea.htm |
| Xiamen–Taipei | Xiamen - Keelung | ferry, 2018 | https://www.cna.com.tw/news/acn/201802060430.aspx |
| Beihai–Haikou | Beihai - Haikou | ferry, running | https://en.wikivoyage.org/wiki/Beihai |
| Zhanjiang–Haikou | Zhanjiang - Haikou | train ferry, running | https://en.wikipedia.org/wiki/Guangdong%E2%80%93Hainan_railway |
| Taipei–Naha | Keelung - Naha | former steamer route, in sailing lists of 1933 | https://www.timetableimages.com/maritime/images/osk.htm |
| Hong Kong–Naha | Hong Kong - Naha | former steamer route, in sailing lists of 1968 | https://www.timetableimages.com/maritime/images/ril.htm |
| Busan–Naha | Busan - Naha | former steamer route, in sailing lists of 1968 | https://www.timetableimages.com/maritime/images/ril.htm |
| Busan–Fukuoka | Busan - Fukuoka | ferry, running | https://en.wikipedia.org/wiki/Camellia_Line |
| Busan–Osaka | Busan - Osaka; Kobe, beside Osaka | former steamer route, in sailing lists of 1965-1968 | https://www.timetableimages.com/maritime/images/china.htm |
| Shanghai–Osaka | Shanghai - Osaka | ferry, passenger service suspended in December 2025 | https://english.shanghai.gov.cn/en-Latest-WhatsNew/20250717/0e925af320c24c7794f02fe904d35b79.html |
| Shanghai–Fukuoka | Shanghai - Nagasaki | former steamer route, in sailing lists of 1922-1938 | https://www.timetableimages.com/maritime/images/cp.htm |
| Dalian–Osaka | Dalian - Osaka; Kobe, beside Osaka | former steamer route, in sailing lists of 1923-1929 | https://www.timetableimages.com/maritime/images/osk.htm |
| Donghae–Sakaiminato | Donghae City - Sakaiminato | ferry, by a timetable of 2023 | https://koreakonsult.com/easternDreamCruise_eng.html |
| Vladivostok–Donghae | Vladivostok - Donghae City | ferry, by a timetable of 2023 | https://koreakonsult.com/easternDreamCruise_eng.html |
| Korsakov–Wakkanai | Korsakov - Wakkanai | ferry, 1923-1945 and to 2015, suspended since 2019 | https://en.wikipedia.org/wiki/Port_of_Wakkanai |
| Vanino–Korsakov | Vanino - Kholmsk | train ferry, running | https://en.wikipedia.org/wiki/Vanino%E2%80%93Kholmsk_train_ferry |
| Vladivostok–Petropavlovsk | Vladivostok - Petropavlovsk-Kamchatsky | former Soviet passenger line, years not found | https://www.vokrugsveta.ru/travels/zhiteli-kamchatki-s-teplotoi-vspominayut-te-vremena-na-dalnem-vostoke-rossii-vozobnovlyayut-sovetskie-kruizy-id6507016/ |
| London–Calais | Dover - Calais | ferry, running | https://en.wikipedia.org/wiki/Port_of_Dover |
| Dublin–Holyhead | Dublin - Holyhead | ferry, running | https://www.ferryhopper.com/en/ferry-routes/direct/dublin-holyhead |
| Cobh–Roscoff | Cork - Roscoff | ferry, running, March to November | https://www.ferryhopper.com/en/ferry-routes/direct/cork-roscoff |
| Newcastle–Bergen | Newcastle upon Tyne - Bergen | former steamer route, in sailing lists of 1936-1954 | https://www.timetableimages.com/maritime/images/bergen.htm |
| Newcastle–Amsterdam | Newcastle upon Tyne - IJmuiden | ferry, running | https://www.ferryhopper.com/en/ferry-routes/direct/newcastle-amsterdam |
| Copenhagen–Oslo | Copenhagen - Oslo | ferry, running | https://gonordiccruiseline.com/preparing-for-your-trip/sailing-schedule/ |
| Gdańsk–Stockholm | Gdansk - Nynäshamn | ferry, running | https://www.ferryhopper.com/en/ferry-routes/direct/nynashamn-gdansk |
| Stockholm–Riga | Stockholm - Riga | ferry, last sailing in 2020 | https://www.ferryhopper.com/en/ferry-routes/direct/stockholm-riga |
| Stockholm–Helsinki | Stockholm - Helsinki | ferry, running | https://www.ferryhopper.com/en/ferry-routes/direct/stockholm-helsinki |
| Helsinki–Tallinn | Helsinki - Tallinn | ferry, running | https://www.ferryhopper.com/en/ferry-routes/direct/tallinn-helsinki |
| Marseille–Algiers | Marseille - Algiers | ferry, running | https://www.ferryhopper.com/fr/ferry-routes/direct/marseille-algiers |
| Marseille–Tunis | Marseille - Tunis | former steamer route, in sailing lists of 1927-1968 | https://www.timetableimages.com/maritime/images/cgt.htm |
| Marseille–Alexandria | Marseille - Alexandria | former steamer route, in sailing lists of 1914-1950 | https://www.timetableimages.com/maritime/images/mm.htm |
| Barcelona–Rome | Barcelona - Civitavecchia | ferry, running | https://www.ferryhopper.com/en/ferry-routes/direct/barcelona-civitavecchia |
| Rome–Cagliari | Civitavecchia - Cagliari; Civitavecchia, the port of Rome | ferry, running | https://www.ferryhopper.com/en/ferry-routes/direct/civitavecchia-cagliari |
| Cagliari–Palermo | Cagliari - Palermo | ferry, running | https://www.ferryhopper.com/en/ferry-routes/direct/cagliari-palermo |
| Athens–Heraklion | Piraeus - Irakleion; Piraeus, the port of Athens | ferry, running | https://www.ferryhopper.com/en/ferry-routes/direct/athens-to-heraklion |
| Athens–Nicosia | Piraeus - Larnaca; Larnaca, the port of Nicosia | former steamer route, in sailing lists of 1983-1989 | https://www.timetableimages.com/maritime/images/black.htm |
| Tel Aviv–Nicosia | Haifa - Larnaca; Haifa for Tel Aviv, Larnaca for Nicosia | former steamer route, in sailing lists of 1936-1962 | https://www.timetableimages.com/maritime/images/tml.htm |
| Naples–Palermo | Naples - Palermo | ferry, running | https://www.ferryhopper.com/en/ferry-routes/direct/ferry-naples-palermo-traghetti |
| Naples–Alexandria | Naples - Alexandria | former steamer route, in sailing lists of 1924-1968 | https://www.timetableimages.com/maritime/images/apl.htm |
| Valletta–Tripoli | Valletta - Tripoli | former steamer route, in sailing lists of 1936 | https://www.timetableimages.com/maritime/images/tirren.htm |
| Siracusa–Valletta | Siracusa - Valletta | former steamer route, in sailing lists of 1936 | https://www.timetableimages.com/maritime/images/tirren.htm |
| Athens–Alexandria | Piraeus - Alexandria | former steamer route, in sailing lists of 1930-1969 | https://www.timetableimages.com/maritime/images/adria.htm |
| Athens–Izmir | Piraeus - Izmir | former steamer route, in sailing lists of 1930-1974 | https://www.timetableimages.com/maritime/images/tml.htm |
| Bari–Durrës | Bari - Durres | ferry, running | https://www.ferryhopper.com/en/ferry-routes/direct/bari-durres |
| Gibraltar–Tangier | Gibraltar - Tangier | former steamer route, in sailing lists of 1937-1966 | https://www.timetableimages.com/maritime/images/ucl.htm |
| Casablanca–Las Palmas | Casablanca - Las Palmas de Gran Canaria | former steamer route, in sailing lists of 1938-1966 | https://www.timetableimages.com/maritime/images/frais.htm |
| Casablanca–Dakar | Casablanca - Dakar | former steamer route, in sailing lists of 1937-1972 | https://www.timetableimages.com/maritime/images/frais.htm |
| Odesa–Constanța | Odesa - Constanta | former steamer route, in sailing lists of 1965-1969 | https://www.timetableimages.com/maritime/images/black.htm |
| Baku–Türkmenbaşy | Baku - Turkmenbasy | ferry from the port of Alat, running | https://www.trend.az/business/4210586.html |
| Abidjan–Pointe-Noire | Abidjan - Pointe-Noire | former steamer route, in sailing lists of 1966 | https://www.timetableimages.com/maritime/images/ncp.htm |
| Lagos–Cape Town | Lagos - Cape Town | former steamer route, in sailing lists of 1968 | https://www.timetableimages.com/maritime/images/ril.htm |

### Towns

| Town | GeoNames | Lat | Lon | Population | Hex | Number |
|---|---|---|---|---|---|---|
| Anchorage | 5879400 | 61.21806 | -149.90028 | 289600 | 1651 | 1 |
| Fairbanks | 5861897 | 64.83778 | -147.71639 | 32325 | 1037 | 2 |
| Prince George | 6113365 | 53.9166 | -122.75301 | 78943 | 2691 | 3 |
| Vancouver | 6173331 | 49.24966 | -123.11934 | 662248 | 3511 | 4 |
| Seattle | 5809844 | 47.60621 | -122.33207 | 780995 | 3717 | 5 |
| Boise | 5586437 | 43.6135 | -116.20345 | 235684 | 4540 | 6 |
| San Francisco | 5391959 | 37.77493 | -122.41942 | 827526 | 5357 | 7 |
| Los Angeles | 5368361 | 34.05223 | -118.24368 | 3820914 | 5974 | 8 |
| Phoenix | 5308655 | 33.44838 | -112.07404 | 1650070 | 6183 | 9 |
| Salt Lake City | 5780993 | 40.76078 | -111.89105 | 215548 | 4953 | 10 |
| Denver | 5419384 | 39.73915 | -104.9847 | 729019 | 5161 | 11 |
| El Paso | 5520993 | 31.75872 | -106.48693 | 678815 | 6390 | 12 |
| Dallas | 4684888 | 32.78306 | -96.80667 | 1326087 | 6191 | 13 |
| Houston | 4699066 | 29.76328 | -95.36327 | 2314157 | 6807 | 14 |
| New Orleans | 4335045 | 29.95465 | -90.07507 | 362701 | 6810 | 15 |
| Memphis | 4641239 | 35.14953 | -90.04898 | 633104 | 5785 | 16 |
| Kansas City | 4393217 | 39.09973 | -94.57857 | 475378 | 5167 | 17 |
| Rapid City | 5768233 | 44.08054 | -103.23101 | 73569 | 4342 | 18 |
| Billings | 5640350 | 45.78329 | -108.50069 | 117116 | 4135 | 19 |
| Calgary | 5913490 | 51.05011 | -114.08529 | 1306784 | 3312 | 20 |
| Edmonton | 5946768 | 53.55014 | -113.46871 | 1010899 | 2902 | 21 |
| Yellowknife | 6185377 | 62.45411 | -114.37248 | 20340 | 1261 | 22 |
| Saskatoon | 6141256 | 52.13238 | -106.66892 | 266141 | 3110 | 23 |
| Winnipeg | 6183235 | 49.8844 | -97.14704 | 749607 | 3526 | 24 |
| Fargo | 5059163 | 46.87719 | -96.7898 | 118523 | 3936 | 25 |
| Minneapolis | 5037649 | 44.97997 | -93.26384 | 410939 | 4348 | 26 |
| Chicago | 4887398 | 41.85003 | -87.65005 | 2664452 | 4761 | 27 |
| St. Louis | 4407066 | 38.62727 | -90.19789 | 279695 | 5375 | 28 |
| Cincinnati | 4508722 | 39.12711 | -84.51439 | 311097 | 5173 | 29 |
| Atlanta | 4180439 | 33.749 | -84.38798 | 510823 | 5993 | 30 |
| Jacksonville | 4160021 | 30.33218 | -81.65565 | 1009833 | 6610 | 31 |
| Miami | 4164138 | 25.77427 | -80.19366 | 487014 | 7431 | 32 |
| Washington | 4140963 | 38.89511 | -77.03637 | 689545 | 5177 | 33 |
| New York | 5128581 | 40.71427 | -74.00597 | 8804190 | 4974 | 34 |
| Boston | 4930956 | 42.35843 | -71.05977 | 653833 | 4771 | 35 |
| Detroit | 4990729 | 42.33143 | -83.04575 | 645705 | 4764 | 36 |
| Toronto | 6167865 | 43.65333 | -79.38389 | 2794356 | 4561 | 37 |
| Timmins | 6166739 | 48.46686 | -81.33312 | 41788 | 3740 | 38 |
| Thunder Bay | 6166142 | 48.38202 | -89.25018 | 108843 | 3736 | 39 |
| Churchill | 5922111 | 58.76811 | -94.16674 | 899 | 2093 | 40 |
| Montréal | 6077243 | 45.50884 | -73.58781 | 1762949 | 4155 | 41 |
| Sept-Îles | 6144312 | 50.20011 | -66.38208 | 28534 | 3339 | 42 |
| Halifax | 6324729 | 44.64269 | -63.57688 | 471559 | 4365 | 43 |
| St. John's | 6324733 | 47.56494 | -52.70931 | 110525 | 3961 | 44 |
| Honolulu | 5856195 | 21.30694 | -157.85833 | 350964 | 8001 | 45 |
| Hermosillo | 4004898 | 29.08874 | -110.96677 | 812229 | 6798 | 46 |
| La Paz (Mexico) | 4000900 | 24.14231 | -110.31316 | 250141 | 7618 | 47 |
| Chihuahua | 4014338 | 28.63528 | -106.08889 | 925762 | 7006 | 48 |
| Monterrey | 3995465 | 25.68435 | -100.31721 | 1135512 | 7419 | 49 |
| Mazatlán | 3996322 | 23.22163 | -106.41885 | 381583 | 7826 | 50 |
| Guadalajara | 4005539 | 20.67738 | -103.34749 | 1385629 | 8238 | 51 |
| Mexico City | 3530597 | 19.42847 | -99.12766 | 12294193 | 8445 | 52 |
| Villahermosa | 3514670 | 17.98625 | -92.93928 | 353577 | 8654 | 53 |
| Mérida | 3523349 | 20.967 | -89.62318 | 1201000 | 8246 | 54 |
| Guatemala City | 3598132 | 14.64072 | -90.51327 | 994938 | 9270 | 55 |
| Managua | 3617763 | 12.13282 | -86.2504 | 973087 | 9682 | 56 |
| Panama City | 3703443 | 8.9936 | -79.51973 | 408168 | 10096 | 57 |
| Kingston | 3489854 | 17.99702 | -76.79358 | 937700 | 8663 | 58 |
| Havana | 3553478 | 23.13302 | -82.38304 | 2163824 | 7840 | 59 |
| Santiago de Cuba | 3536729 | 20.02287 | -75.82171 | 555865 | 8253 | 60 |
| Santo Domingo | 3492908 | 18.47186 | -69.89232 | 2201941 | 8667 | 61 |
| San Juan | 4568127 | 18.46633 | -66.10572 | 418140 | 8669 | 62 |
| Fort-de-France | 3570675 | 14.60365 | -61.07418 | 89995 | 9286 | 63 |
| Port of Spain | 3573890 | 10.66668 | -61.51889 | 49031 | 9902 | 64 |
| Caracas | 3646738 | 10.48801 | -66.87919 | 3000000 | 9898 | 65 |
| Barranquilla | 3689147 | 10.96854 | -74.78132 | 1206319 | 9894 | 66 |
| Medellín | 3674962 | 6.245 | -75.57151 | 1999979 | 10508 | 67 |
| Bogotá | 3688689 | 4.60971 | -74.08175 | 7674366 | 10919 | 68 |
| Quito | 3652462 | -0.22985 | -78.52495 | 2781641 | 11736 | 69 |
| Trujillo | 3691175 | -8.11599 | -79.02998 | 1067700 | 12966 | 70 |
| Lima | 3936456 | -12.04318 | -77.02824 | 7737002 | 13583 | 71 |
| Arequipa | 3947322 | -16.39899 | -71.53747 | 1195700 | 14406 | 72 |
| Iquitos | 3696183 | -3.74814 | -73.2529 | 377609 | 12355 | 73 |
| Rio Branco | 3662574 | -9.97472 | -67.81 | 419452 | 13382 | 74 |
| Porto Velho | 3662762 | -8.76194 | -63.90389 | 548952 | 13180 | 75 |
| Manaus | 3663517 | -3.10194 | -60.025 | 2219580 | 12157 | 76 |
| Boa Vista | 3664980 | 2.81972 | -60.67333 | 419652 | 11132 | 77 |
| Ciudad Guayana | 3645528 | 8.35122 | -62.64102 | 978202 | 10311 | 78 |
| Georgetown | 3378644 | 6.80448 | -58.15527 | 235017 | 10518 | 79 |
| Cayenne | 3382160 | 4.9381 | -52.33455 | 61550 | 10931 | 80 |
| Belém | 3405870 | -1.45583 | -48.50444 | 1499641 | 11959 | 81 |
| Santarém | 3389353 | -2.44306 | -54.70833 | 360871 | 12160 | 82 |
| São Luís | 3388368 | -2.52972 | -44.30278 | 917237 | 12166 | 83 |
| Fortaleza | 3399415 | -3.71722 | -38.54306 | 2400000 | 12375 | 84 |
| Recife | 3390760 | -8.05389 | -34.88111 | 1653461 | 12991 | 85 |
| Salvador | 3450554 | -12.97563 | -38.49096 | 2711840 | 13809 | 86 |
| Palmas | 3474574 | -10.16745 | -48.32766 | 306296 | 13394 | 87 |
| Brasília | 3469058 | -15.77972 | -47.92972 | 2207718 | 14214 | 88 |
| Belo Horizonte | 3470127 | -19.92083 | -43.93778 | 2721564 | 15036 | 89 |
| Rio de Janeiro | 3451190 | -22.90642 | -43.18223 | 6747815 | 15446 | 90 |
| São Paulo | 3448439 | -23.5475 | -46.63611 | 12400232 | 15650 | 91 |
| Porto Alegre | 3452925 | -30.03283 | -51.23019 | 1488252 | 16672 | 92 |
| Campo Grande | 3467747 | -20.44278 | -54.64639 | 906092 | 15030 | 93 |
| Cuiabá | 3465038 | -15.59611 | -56.09667 | 618124 | 14209 | 94 |
| Santa Cruz | 3904906 | -17.78629 | -63.18117 | 1831434 | 14615 | 95 |
| La Paz | 3911925 | -16.5 | -68.15 | 2004652 | 14408 | 96 |
| Antofagasta | 3899539 | -23.65094 | -70.39752 | 401096 | 15431 | 97 |
| Salta | 3838233 | -24.80645 | -65.41999 | 520683 | 15844 | 98 |
| Asunción | 3439389 | -25.28646 | -57.647 | 1482200 | 15848 | 99 |
| Córdoba | 3860259 | -31.40648 | -64.18853 | 2106734 | 16870 | 100 |
| Buenos Aires | 3435910 | -34.61315 | -58.37723 | 2891082 | 17283 | 101 |
| Bahía Blanca | 3865086 | -38.7176 | -62.26545 | 299101 | 18101 | 102 |
| Neuquén | 3843123 | -38.95078 | -68.0592 | 231198 | 18098 | 103 |
| Santiago | 3871336 | -33.45694 | -70.64827 | 4837295 | 17071 | 104 |
| Concepción | 3893894 | -36.82699 | -73.04977 | 223574 | 17685 | 105 |
| Puerto Montt | 3874960 | -41.4693 | -72.94237 | 245902 | 18505 | 106 |
| Comodoro Rivadavia | 3860443 | -45.86256 | -67.494 | 140850 | 19328 | 107 |
| Punta Arenas | 3874787 | -53.16282 | -70.90922 | 117430 | 20351 | 108 |
| Reykjavík | 3413829 | 64.13548 | -21.89541 | 118918 | 1109 | 109 |
| Dublin | 2964574 | 53.33306 | -6.24889 | 1024027 | 2963 | 110 |
| Glasgow | 2648579 | 55.86515 | -4.25763 | 626410 | 2554 | 111 |
| London | 2643743 | 51.50853 | -0.12574 | 8961989 | 3171 | 112 |
| Paris | 2988507 | 48.85341 | 2.3488 | 2138551 | 3788 | 113 |
| Bordeaux | 3031582 | 44.84124 | -0.58046 | 265328 | 4401 | 114 |
| Lisbon | 2267057 | 38.72509 | -9.1498 | 517802 | 5216 | 115 |
| Madrid | 3117735 | 40.4165 | -3.70256 | 3255944 | 5014 | 116 |
| Barcelona | 3128760 | 41.38879 | 2.15899 | 1686208 | 4812 | 117 |
| Marseille | 2995469 | 43.29695 | 5.38107 | 877215 | 4610 | 118 |
| Milan | 3173435 | 45.46427 | 9.18951 | 1371498 | 4202 | 119 |
| Rome | 3169070 | 41.89193 | 12.51133 | 2318895 | 4818 | 120 |
| Palermo | 2523920 | 38.1166 | 13.3636 | 648260 | 5434 | 121 |
| Cagliari | 2525473 | 39.23054 | 9.11917 | 149257 | 5226 | 122 |
| Athens | 264371 | 37.98376 | 23.72784 | 664046 | 5440 | 123 |
| Heraklion | 261745 | 35.32787 | 25.14341 | 137154 | 5851 | 124 |
| Sofia | 727011 | 42.69751 | 23.32415 | 1152556 | 4620 | 125 |
| Bucharest | 683506 | 44.43225 | 26.10626 | 1877155 | 4416 | 126 |
| Belgrade | 792680 | 44.80401 | 20.46513 | 1273651 | 4413 | 127 |
| Vienna | 2761369 | 48.20849 | 16.37208 | 1691468 | 3796 | 128 |
| Munich | 2867714 | 48.13743 | 11.57549 | 1505005 | 3793 | 129 |
| Amsterdam | 2759794 | 52.37403 | 4.88969 | 741636 | 3174 | 130 |
| Berlin | 2950159 | 52.52437 | 13.41053 | 3426354 | 2974 | 131 |
| Warsaw | 756135 | 52.22977 | 21.01178 | 1702139 | 3183 | 132 |
| Copenhagen | 2618425 | 55.67594 | 12.56553 | 1153615 | 2564 | 133 |
| Bergen | 3161732 | 60.39299 | 5.32415 | 294029 | 1740 | 134 |
| Oslo | 3143244 | 59.91273 | 10.74609 | 1082575 | 1947 | 135 |
| Stockholm | 2673730 | 59.32938 | 18.06871 | 1515017 | 1951 | 136 |
| Trondheim | 3133880 | 63.43049 | 10.39506 | 216518 | 1332 | 137 |
| Luleå | 604490 | 65.58415 | 22.15465 | 77832 | 929 | 138 |
| Tromsø | 3133895 | 69.6489 | 18.95508 | 41915 | 312 | 139 |
| Murmansk | 524305 | 68.96778 | 33.09922 | 295374 | 320 | 140 |
| Helsinki | 658225 | 60.16952 | 24.93545 | 658864 | 1751 | 141 |
| Riga | 456172 | 56.946 | 24.10589 | 742572 | 2365 | 142 |
| Minsk | 625144 | 53.90019 | 27.56653 | 1742124 | 2777 | 143 |
| Kyiv | 703448 | 50.45466 | 30.5238 | 2952301 | 3394 | 144 |
| Odesa | 698740 | 46.48572 | 30.74383 | 907000 | 4009 | 145 |
| Kharkiv | 706483 | 49.98177 | 36.25475 | 1421125 | 3397 | 146 |
| Moscow | 524901 | 55.75204 | 37.61781 | 10381222 | 2578 | 147 |
| St Petersburg | 498817 | 59.93863 | 30.31413 | 5351935 | 1754 | 148 |
| Arkhangelsk | 581049 | 64.5461 | 40.55183 | 349742 | 1144 | 149 |
| Nizhny Novgorod | 520555 | 56.32867 | 44.00205 | 1259013 | 2376 | 150 |
| Rostov | 501175 | 47.21997 | 39.70769 | 1130305 | 4014 | 151 |
| Volgograd | 472757 | 48.71378 | 44.4976 | 1013533 | 3812 | 152 |
| Kazan | 551487 | 55.78874 | 49.12214 | 1243500 | 2585 | 153 |
| Perm | 511196 | 58.01046 | 56.25017 | 982419 | 2179 | 154 |
| Ukhta | 479411 | 63.56904 | 53.69141 | 102187 | 1357 | 155 |
| Vorkuta | 1486910 | 67.50867 | 64.0667 | 80039 | 543 | 156 |
| Tangier | 2530335 | 35.76727 | -5.79975 | 1035141 | 5833 | 157 |
| Casablanca | 2553604 | 33.58831 | -7.61138 | 3665954 | 6242 | 158 |
| Agadir | 2561668 | 30.42018 | -9.59815 | 698310 | 6651 | 159 |
| Las Palmas | 2515270 | 28.10178 | -15.41573 | 383516 | 7058 | 160 |
| Nouakchott | 2377450 | 18.08581 | -15.9785 | 1184530 | 8698 | 161 |
| Dakar | 2253354 | 14.6937 | -17.44406 | 2646503 | 9312 | 162 |
| Conakry | 2422465 | 9.53795 | -13.67729 | 1928389 | 10133 | 163 |
| Monrovia | 2274895 | 6.30054 | -10.7969 | 1542549 | 10545 | 164 |
| Abidjan | 2293538 | 5.35444 | -4.00167 | 6321017 | 10754 | 165 |
| Bamako | 2460596 | 12.60915 | -7.97522 | 4227569 | 9522 | 166 |
| Ouagadougou | 2357048 | 12.36566 | -1.53388 | 2415266 | 9730 | 167 |
| Accra | 2306104 | 5.55602 | -0.1969 | 1963264 | 10756 | 168 |
| Lagos | 2332459 | 6.45407 | 3.39467 | 15388000 | 10553 | 169 |
| Kano | 2335204 | 12.00012 | 8.51672 | 4910000 | 9736 | 170 |
| Niamey | 2440485 | 13.51366 | 2.1098 | 1323691 | 9528 | 171 |
| Timbuktu | 2449067 | 16.77348 | -3.00742 | 84208 | 8909 | 172 |
| Agadez | 2448085 | 16.97333 | 7.99111 | 149549 | 8916 | 173 |
| Tamanghasset | 2478216 | 22.785 | 5.52278 | 81752 | 7890 | 174 |
| In Salah | 6930641 | 27.19678 | 2.47913 | 32518 | 7272 | 175 |
| Algiers | 2507480 | 36.73225 | 3.08746 | 2364230 | 5633 | 176 |
| Tunis | 2464470 | 36.81897 | 10.16579 | 693210 | 5637 | 177 |
| Tripoli | 2210247 | 32.88743 | 13.18733 | 1302947 | 6459 | 178 |
| Sabha | 2212775 | 27.03766 | 14.42832 | 149329 | 7279 | 179 |
| Benghazi | 88319 | 32.11486 | 20.06859 | 757490 | 6463 | 180 |
| Cairo | 360630 | 30.06263 | 31.24967 | 9606916 | 6879 | 181 |
| Aswan | 359792 | 24.09082 | 32.89942 | 379774 | 7700 | 182 |
| Port Sudan | 377039 | 19.61745 | 37.21644 | 489725 | 8522 | 183 |
| Khartoum | 379252 | 15.55177 | 32.53241 | 1974647 | 9135 | 184 |
| El Fasher | 379555 | 13.62793 | 25.34936 | 252609 | 9541 | 185 |
| Juba | 373303 | 4.85165 | 31.58247 | 450000 | 10979 | 186 |
| Addis Ababa | 344979 | 9.02497 | 38.74689 | 3860000 | 10163 | 187 |
| Djibouti | 223817 | 11.58901 | 43.14503 | 626512 | 9755 | 188 |
| Mogadishu | 53654 | 2.03711 | 45.34375 | 2587183 | 11397 | 189 |
| Asmara | 343300 | 15.33805 | 38.93184 | 563930 | 9139 | 190 |
| N'Djamena | 2427123 | 12.10672 | 15.0444 | 1359526 | 9740 | 191 |
| Bangui | 2389853 | 4.36122 | 18.55496 | 812407 | 10972 | 192 |
| Yaoundé | 2220957 | 3.86667 | 11.51667 | 1299369 | 11173 | 193 |
| Libreville | 2399697 | 0.39241 | 9.45356 | 846090 | 11582 | 194 |
| Pointe-Noire | 2255414 | -4.77609 | 11.86352 | 1032000 | 12608 | 195 |
| Kinshasa | 2314302 | -4.32758 | 15.31357 | 16000000 | 12405 | 196 |
| Kisangani | 212730 | 0.51528 | 25.19099 | 1602144 | 11591 | 197 |
| Kananga | 214481 | -5.89624 | 22.41659 | 1271704 | 12614 | 198 |
| Kampala | 232422 | 0.31628 | 32.58219 | 1680600 | 11595 | 199 |
| Nairobi | 184745 | -1.28333 | 36.81667 | 4397073 | 12008 | 200 |
| Mombasa | 186301 | -4.05466 | 39.66359 | 1208333 | 12419 | 201 |
| Dar es Salaam | 160263 | -6.82349 | 39.26951 | 5383728 | 12829 | 202 |
| Mwanza | 152224 | -2.51667 | 32.9 | 1104521 | 12210 | 203 |
| Mbeya | 154380 | -8.9 | 33.45 | 541603 | 13236 | 204 |
| Lubumbashi | 922704 | -11.66089 | 27.47938 | 2221925 | 13642 | 205 |
| Luanda | 2240449 | -8.83682 | 13.23432 | 2776168 | 13224 | 206 |
| Huambo | 3348313 | -12.77611 | 15.73917 | 595304 | 13840 | 207 |
| Windhoek | 3352136 | -22.55941 | 17.08323 | 386219 | 15481 | 208 |
| Keetmanshoop | 3356264 | -26.57654 | 18.13359 | 23049 | 16097 | 209 |
| Cape Town | 3369157 | -33.92584 | 18.42322 | 4772846 | 17327 | 210 |
| Gqeberha | 964420 | -33.96109 | 25.61494 | 1050078 | 17331 | 211 |
| Durban | 1007311 | -29.8579 | 31.0292 | 3338026 | 16514 | 212 |
| Johannesburg | 993800 | -26.20227 | 28.04363 | 9418183 | 16103 | 213 |
| Kimberley | 990930 | -28.73226 | 24.76232 | 142089 | 16511 | 214 |
| Maun | 933366 | -19.98333 | 23.41667 | 85350 | 15074 | 215 |
| Lusaka | 909137 | -15.40669 | 28.28713 | 2212301 | 14257 | 216 |
| Harare | 890299 | -17.82772 | 31.05337 | 1542813 | 14669 | 217 |
| Bulawayo | 894701 | -20.15 | 28.58333 | 665952 | 15077 | 218 |
| Maputo | 1040652 | -25.96553 | 32.58322 | 1254837 | 16105 | 219 |
| Beira | 1052373 | -19.84361 | 34.83889 | 687764 | 15081 | 220 |
| Blantyre | 931755 | -15.78499 | 35.00854 | 902588 | 14261 | 221 |
| Nampula | 1033356 | -15.11646 | 39.2666 | 770379 | 14263 | 222 |
| Antsiranana | 1069129 | -12.31732 | 49.29188 | 136959 | 13859 | 223 |
| Mahajanga | 1062663 | -15.71667 | 46.31667 | 260556 | 14268 | 224 |
| Antananarivo | 1070940 | -18.91368 | 47.53613 | 1349501 | 14884 | 225 |
| Toliara | 1055429 | -23.35 | 43.66667 | 178725 | 15496 | 226 |
| Port Louis | 934154 | -20.16194 | 57.49889 | 155226 | 15094 | 227 |
| Istanbul | 745044 | 41.01384 | 28.94966 | 15701602 | 5033 | 228 |
| Izmir | 311046 | 38.41273 | 27.13838 | 2938292 | 5442 | 229 |
| Ankara | 323786 | 39.91987 | 32.85427 | 3517182 | 5240 | 230 |
| Adana | 325363 | 36.98615 | 35.32531 | 1816750 | 5651 | 231 |
| Nicosia | 146268 | 35.17284 | 33.35397 | 200452 | 6060 | 232 |
| Tbilisi | 611717 | 41.69143 | 44.83412 | 1331485 | 4837 | 233 |
| Baku | 587084 | 40.37767 | 49.89201 | 2351300 | 5249 | 234 |
| Tabriz | 113646 | 38.08 | 46.2919 | 1424641 | 5453 | 235 |
| Mosul | 99072 | 36.335 | 43.11889 | 1683000 | 5861 | 236 |
| Tel Aviv | 293397 | 32.08088 | 34.78057 | 432892 | 6471 | 237 |
| Tabuk | 101628 | 28.3998 | 36.57151 | 667000 | 7087 | 238 |
| Medina | 109223 | 24.46861 | 39.61417 | 1300000 | 7704 | 239 |
| Jeddah | 105343 | 21.49012 | 39.18624 | 4697000 | 8319 | 240 |
| Sanaa | 71137 | 15.35452 | 44.20646 | 1937451 | 9142 | 241 |
| Aden | 415189 | 12.77957 | 45.03852 | 1079670 | 9552 | 242 |
| Mukalla | 78754 | 14.54248 | 49.12424 | 594951 | 9349 | 243 |
| Salalah | 286621 | 17.01505 | 54.09237 | 163140 | 8942 | 244 |
| Muscat | 287286 | 23.58413 | 58.40778 | 797000 | 7920 | 245 |
| Dubai | 292223 | 25.07725 | 55.30927 | 3790000 | 7712 | 246 |
| Riyadh | 108410 | 24.68773 | 46.72185 | 4205961 | 7708 | 247 |
| Kuwait City | 285787 | 29.367 | 47.97429 | 60064 | 6888 | 248 |
| Baghdad | 98182 | 33.34058 | 44.40088 | 7216000 | 6272 | 249 |
| Isfahan | 418863 | 32.65246 | 51.67462 | 1547164 | 6276 | 250 |
| Shiraz | 115019 | 29.61031 | 52.53113 | 1249942 | 6891 | 251 |
| Bandar Abbas | 141681 | 27.1865 | 56.2808 | 352173 | 7303 | 252 |
| Tehran | 112931 | 35.69439 | 51.42151 | 7153309 | 5866 | 253 |
| Mashhad | 124665 | 36.29807 | 59.60567 | 2307177 | 5665 | 254 |
| Herat | 1140026 | 34.34817 | 62.19967 | 574300 | 6076 | 255 |
| Kabul | 1138958 | 34.52813 | 69.17233 | 4434550 | 6080 | 256 |
| Yekaterinburg | 1486209 | 56.85733 | 60.61529 | 1495066 | 2386 | 257 |
| Orenburg | 515003 | 51.76712 | 55.09883 | 564773 | 3202 | 258 |
| Atyrau | 610529 | 47.1048 | 51.88427 | 290700 | 4021 | 259 |
| Aktau | 610612 | 43.66105 | 51.17392 | 147443 | 4636 | 260 |
| Bukhara | 1217662 | 39.77026 | 64.43069 | 280187 | 5258 | 261 |
| Tashkent | 1512569 | 41.26465 | 69.21627 | 1978028 | 5056 | 262 |
| Qyzylorda | 1519922 | 44.85278 | 65.50917 | 354800 | 4438 | 263 |
| Almaty | 1526384 | 43.25249 | 76.9115 | 1977011 | 4650 | 264 |
| Astana | 1526273 | 51.1801 | 71.44598 | 1544142 | 3417 | 265 |
| Omsk | 1496153 | 54.99244 | 73.36859 | 1172070 | 2803 | 266 |
| Surgut | 1490624 | 61.25757 | 73.41775 | 300367 | 1573 | 267 |
| Novy Urengoy | 1496511 | 66.08333 | 76.63333 | 94212 | 960 | 268 |
| Norilsk | 1497337 | 69.3535 | 88.2027 | 140800 | 351 | 269 |
| Novosibirsk | 1496747 | 55.02259 | 82.93175 | 1612833 | 2604 | 270 |
| Krasnoyarsk | 1502026 | 56.03742 | 92.93136 | 1090811 | 2609 | 271 |
| Bratsk | 2051523 | 56.1325 | 101.61417 | 256600 | 2409 | 272 |
| Irkutsk | 2023469 | 52.29566 | 104.29076 | 623869 | 3230 | 273 |
| Ulaanbaatar | 2028462 | 47.90771 | 106.88324 | 844818 | 3847 | 274 |
| Khovd | 1516048 | 48.00556 | 91.64194 | 29800 | 3839 | 275 |
| Dalandzadgad | 2032007 | 43.57083 | 104.425 | 24863 | 4666 | 276 |
| Choibalsan | 2032054 | 48.07257 | 114.53264 | 44835 | 3852 | 277 |
| Chita | 2025339 | 52.04311 | 113.49171 | 349005 | 3236 | 278 |
| Tynda | 2014718 | 55.14941 | 124.73676 | 37335 | 2628 | 279 |
| Mirny | 2019951 | 62.53528 | 113.96111 | 40308 | 1596 | 280 |
| Yakutsk | 2013159 | 62.03114 | 129.72288 | 235600 | 1605 | 281 |
| Khabarovsk | 2022890 | 48.46204 | 135.0971 | 618150 | 3863 | 282 |
| Blagoveshchensk | 2026609 | 50.27593 | 127.52637 | 225091 | 3449 | 283 |
| Vladivostok | 2013348 | 43.10562 | 131.87353 | 604901 | 4682 | 284 |
| Korsakov | 2124286 | 46.63406 | 142.78288 | 35091 | 4072 | 285 |
| Petropavlovsk | 2122104 | 53.06393 | 158.62751 | 181216 | 3057 | 286 |
| Sapporo | 2128295 | 43.06667 | 141.35 | 1973832 | 4687 | 287 |
| Tokyo | 1850147 | 35.6895 | 139.69171 | 9733276 | 5916 | 288 |
| Osaka | 1853909 | 34.69379 | 135.50107 | 2753862 | 6118 | 289 |
| Fukuoka | 1863967 | 33.6 | 130.41667 | 1612392 | 6321 | 290 |
| Naha | 1856035 | 26.213 | 127.67851 | 317625 | 7549 | 291 |
| Busan | 1838524 | 35.10168 | 129.03004 | 3285147 | 5910 | 292 |
| Seoul | 1835848 | 37.566 | 126.9784 | 10349312 | 5499 | 293 |
| Shenyang | 2034937 | 41.79222 | 123.43278 | 9070093 | 4881 | 294 |
| Harbin | 2037013 | 45.75 | 126.65 | 10009854 | 4269 | 295 |
| Hailar | 2037078 | 49.2 | 119.7 | 211066 | 3649 | 296 |
| Beijing | 1816670 | 39.9075 | 116.39723 | 18960744 | 5287 | 297 |
| Hohhot | 2036892 | 40.81056 | 111.65222 | 3446100 | 5080 | 298 |
| Jinan | 1805753 | 36.66833 | 116.99722 | 8352574 | 5698 | 299 |
| Shanghai | 1796236 | 31.22222 | 121.45806 | 24874500 | 6726 | 300 |
| Taipei | 1668341 | 25.05306 | 121.52639 | 7871900 | 7750 | 301 |
| Hong Kong | 1819729 | 22.27832 | 114.17469 | 7396076 | 8156 | 302 |
| Nanning | 1799869 | 22.81667 | 108.31667 | 5977185 | 7948 | 303 |
| Haikou | 1809078 | 20.03421 | 110.34651 | 3001600 | 8564 | 304 |
| Wuhan | 1791247 | 30.58333 | 114.26667 | 13739000 | 6722 | 305 |
| Zhengzhou | 1784658 | 34.75778 | 113.64861 | 6650532 | 6106 | 306 |
| Xi’an | 1790630 | 34.25833 | 108.92861 | 12952907 | 6103 | 307 |
| Guiyang | 1809461 | 26.58333 | 106.71667 | 4506134 | 7332 | 308 |
| Kunming | 1804651 | 25.03889 | 102.71833 | 5950578 | 7535 | 309 |
| Chengdu | 1815286 | 30.66667 | 104.06667 | 20937757 | 6716 | 310 |
| Lanzhou | 1804430 | 36.05701 | 103.83987 | 4359446 | 5896 | 311 |
| Golmud | 8550486 | 36.4293 | 94.82463 | 31941 | 5685 | 312 |
| Lhasa | 1280737 | 29.65 | 91.1 | 867900 | 6913 | 313 |
| Yumen | 13535802 | 40.29145 | 97.04541 | 15612 | 5072 | 314 |
| Hami | 1529484 | 42.83393 | 93.50601 | 246373 | 4660 | 315 |
| Ürümqi | 1529102 | 43.80096 | 87.60046 | 4054000 | 4451 | 316 |
| Kashgar | 1280849 | 39.46718 | 75.98675 | 506640 | 5264 | 317 |
| Hotan | 1281019 | 37.10927 | 79.93433 | 408894 | 5677 | 318 |
| Lahore | 1172451 | 31.558 | 74.35071 | 13004135 | 6493 | 319 |
| Quetta | 1167528 | 30.18414 | 67.00141 | 1565546 | 6695 | 320 |
| Karachi | 1174872 | 24.8608 | 67.0104 | 11624219 | 7719 | 321 |
| Ahmedabad | 1279233 | 23.02579 | 72.58727 | 6357693 | 7928 | 322 |
| Delhi | 1273294 | 28.65195 | 77.23149 | 11034555 | 6905 | 323 |
| Lucknow | 1264733 | 26.83928 | 80.92313 | 2472011 | 7317 | 324 |
| Kathmandu | 1283240 | 27.70169 | 85.3206 | 1442271 | 7115 | 325 |
| Kolkata | 1275004 | 22.56263 | 88.36304 | 4631392 | 7937 | 326 |
| Dhaka | 1185241 | 23.7104 | 90.40744 | 10356500 | 7733 | 327 |
| Bhubaneswar | 1275817 | 20.27241 | 85.83385 | 885363 | 8345 | 328 |
| Nagpur | 1262180 | 21.14631 | 79.08491 | 2405665 | 8342 | 329 |
| Mumbai | 1275339 | 19.07283 | 72.88261 | 12691836 | 8543 | 330 |
| Hyderabad | 1269843 | 17.38405 | 78.45636 | 6993262 | 8956 | 331 |
| Visakhapatnam | 1253102 | 17.68009 | 83.20161 | 1063178 | 8754 | 332 |
| Chennai | 1264527 | 13.08784 | 80.27847 | 4681087 | 9572 | 333 |
| Goa | 1263494 | 15.38914 | 73.81491 | 102345 | 9159 | 334 |
| Kochi | 1273874 | 9.93988 | 76.26022 | 633553 | 9980 | 335 |
| Colombo | 1248991 | 6.93548 | 79.84868 | 648034 | 10597 | 336 |
| Mandalay | 1311874 | 21.97473 | 96.08359 | 1208099 | 8146 | 337 |
| Yangon | 1298824 | 16.80528 | 96.15611 | 4477638 | 8966 | 338 |
| Bangkok | 1609350 | 13.75398 | 100.50144 | 5104476 | 9584 | 339 |
| Vientiane | 1651944 | 17.96667 | 102.6 | 840940 | 8765 | 340 |
| Hanoi | 1581130 | 21.0245 | 105.84117 | 8053663 | 8357 | 341 |
| Da Nang | 1583992 | 16.06778 | 108.22083 | 1276000 | 9178 | 342 |
| Saigon | 1566083 | 10.82302 | 106.62965 | 14002598 | 9997 | 343 |
| Hat Yai | 1610780 | 7.00836 | 100.47668 | 191696 | 10608 | 344 |
| Kuala Lumpur | 1735161 | 3.1412 | 101.68653 | 1453975 | 11224 | 345 |
| Singapore | 1880252 | 1.28967 | 103.85007 | 5638700 | 11636 | 346 |
| Medan | 1214520 | 3.58333 | 98.66667 | 2486283 | 11222 | 347 |
| Padang | 1633419 | -0.94924 | 100.35427 | 942938 | 11838 | 348 |
| Palembang | 1633070 | -2.91673 | 104.7458 | 1801367 | 12251 | 349 |
| Jakarta | 1642911 | -6.21462 | 106.84513 | 8540121 | 12867 | 350 |
| Surabaya | 1625822 | -7.24917 | 112.75083 | 3018022 | 12871 | 351 |
| Kupang | 2057087 | -10.17083 | 123.60694 | 474801 | 13491 | 352 |
| Makassar | 1622786 | -5.14861 | 119.43194 | 1474393 | 12669 | 353 |
| Manado | 1636544 | 1.48218 | 124.84892 | 458582 | 11647 | 354 |
| Banjarmasin | 1650213 | -3.31987 | 114.59075 | 657663 | 12256 | 355 |
| Pontianak | 1630789 | -0.03194 | 109.325 | 686019 | 11843 | 356 |
| Balikpapan | 1650527 | -1.26753 | 116.82887 | 695287 | 12053 | 357 |
| Kota Kinabalu | 1733432 | 5.9749 | 116.0724 | 500421 | 10823 | 358 |
| Davao | 1715348 | 7.07306 | 125.61278 | 1848947 | 10623 | 359 |
| Cebu | 1717512 | 10.31672 | 123.89071 | 965332 | 10007 | 360 |
| Manila | 1701668 | 14.6042 | 120.9822 | 1600000 | 9390 | 361 |
| Ambon | 1651531 | -3.69583 | 128.18333 | 347288 | 12264 | 362 |
| Sorong | 1626542 | -0.87956 | 131.26104 | 219958 | 11856 | 363 |
| Jayapura | 2082600 | -2.53371 | 140.71813 | 410852 | 12271 | 364 |
| Merauke | 2082539 | -8.49958 | 140.40613 | 116864 | 13091 | 365 |
| Port Moresby | 2088122 | -9.47723 | 147.15089 | 283733 | 13300 | 366 |
| Lae | 2092740 | -6.72333 | 146.99611 | 76255 | 12890 | 367 |
| Kokopo | 2093685 | -4.3432 | 152.26867 | 26273 | 12483 | 368 |
| Honiara | 2108502 | -9.43333 | 159.95 | 56298 | 13308 | 369 |
| Port Vila | 2135171 | -17.73648 | 168.31366 | 35901 | 14747 | 370 |
| Nouméa | 2139521 | -22.27407 | 166.44884 | 93060 | 15566 | 371 |
| Suva | 2198148 | -18.13683 | 178.42531 | 77366 | 14753 | 372 |
| Papeete | 4033936 | -17.5347 | -149.56843 | 26357 | 14566 | 373 |
| Cairns | 2172797 | -16.92366 | 145.76613 | 153075 | 14529 | 374 |
| Rockhampton | 2151437 | -23.38032 | 150.50595 | 81021 | 15557 | 375 |
| Brisbane | 2174003 | -27.46794 | 153.02809 | 2780063 | 16378 | 376 |
| Sydney | 2147714 | -33.86785 | 151.20732 | 5638830 | 17402 | 377 |
| Melbourne | 2158177 | -37.814 | 144.96332 | 5435590 | 18014 | 378 |
| Hobart | 2163355 | -42.87936 | 147.32941 | 254930 | 18835 | 379 |
| Adelaide | 2078025 | -34.92866 | 138.59863 | 1469163 | 17600 | 380 |
| Broken Hill | 2173911 | -31.9652 | 141.4512 | 17456 | 16987 | 381 |
| Longreach | 2159630 | -23.44212 | 144.24921 | 3690 | 15553 | 382 |
| Mount Isa | 2065594 | -20.72523 | 139.49727 | 18317 | 15140 | 383 |
| Weipa | 2144209 | -12.62346 | 141.87883 | 2830 | 13912 | 384 |
| Darwin | 2073124 | -12.46113 | 130.84185 | 139902 | 13906 | 385 |
| Tennant Creek | 2060436 | -19.6497 | 134.19147 | 3080 | 14933 | 386 |
| Alice Springs | 2077895 | -23.69748 | 133.88362 | 25912 | 15753 | 387 |
| Coober Pedy | 2073985 | -29.01415 | 134.75495 | 2106 | 16573 | 388 |
| Ceduna | 2074685 | -32.1266 | 133.67271 | 2091 | 16983 | 389 |
| Kalgoorlie | 2068823 | -30.74614 | 121.4742 | 29072 | 16770 | 390 |
| Perth | 2063523 | -31.95224 | 115.8614 | 2384371 | 16973 | 391 |
| Geraldton | 2070998 | -28.77897 | 114.61459 | 38595 | 16562 | 392 |
| Newman | 2064768 | -23.35644 | 119.73553 | 12316 | 15539 | 393 |
| Port Hedland | 2063042 | -20.31215 | 118.61059 | 15298 | 15129 | 394 |
| Broome | 2075720 | -17.95538 | 122.23922 | 14660 | 14721 | 395 |
| Auckland | 2193733 | -36.84853 | 174.76349 | 1547200 | 17826 | 396 |
| Wellington | 2179537 | -41.28664 | 174.77557 | 381900 | 18441 | 397 |
| Christchurch | 2192362 | -43.53333 | 172.63333 | 419200 | 18849 | 398 |
| Dunedin | 2191562 | -45.87416 | 170.50361 | 132800 | 19258 | 399 |

### Ports

| Port | GeoNames | Lat | Lon | Hex |
|---|---|---|---|---|
| Tallinn | 588409 | 59.43696 | 24.75353 | 2161 |
| Edinburgh | 2650225 | 55.95206 | -3.19648 | 2555 |
| Newcastle | 2641673 | 54.97328 | -1.61396 | 2760 |
| Gdańsk | 3099434 | 54.35227 | 18.64912 | 2772 |
| Holyhead | 2646686 | 53.30621 | -4.63211 | 2964 |
| Cobh | 2965260, 2965140 | 51.85046 | -8.2948 | 3166 |
| Southampton | 2637487 | 50.90395 | -1.40428 | 3170 |
| Calais | 3029162 | 50.95194 | 1.85635 | 3378 |
| Le Havre | 3003796 | 49.49346 | 0.10785 | 3581 |
| Vanino | 2119932 | 49.09821 | 140.25207 | 3661 |
| Port aux Basques | 5919815 | 47.57286 | -59.13808 | 3753 |
| Placentia | 6105892 | 47.2332 | -53.96483 | 3756 |
| Roscoff | 2982809 | 48.72381 | -3.98709 | 3785 |
| Québec | 6325494 | 46.81228 | -71.21454 | 3951 |
| North Sydney | 6090698 | 46.20777 | -60.25489 | 4162 |
| Constanța | 680963 | 44.18073 | 28.63432 | 4417 |
| Wakkanai | 2127515 | 45.40944 | 141.67389 | 4482 |
| Vigo | 3105976 | 42.23282 | -8.72264 | 4806 |
| Durrës | 3185728 | 41.32355 | 19.45469 | 4822 |
| Naples | 3172394 | 40.85216 | 14.26811 | 5025 |
| Bari | 3182351 | 41.12066 | 16.86982 | 5026 |
| Türkmenbaşy | 601594 | 40.02216 | 52.95517 | 5252 |
| Dalian | 1814087 | 38.91222 | 121.60222 | 5291 |
| Ponta Delgada | 6941014 | 37.73952 | -25.66874 | 5412 |
| Siracusa | 2523083 | 37.07542 | 15.28664 | 5435 |
| Norfolk | 4776222 | 36.84681 | -76.28522 | 5587 |
| Gibraltar | 2411585 | 36.14474 | -5.35257 | 5628 |
| Donghae | 1892823 | 37.54389 | 129.10694 | 5704 |
| Valletta | 2562305 | 35.89968 | 14.5148 | 5845 |
| Sakaiminato | 1853174 | 35.53774 | 133.23094 | 6117 |
| Alexandria | 361058 | 31.20176 | 29.91582 | 6674 |
| Suez | 359796 | 29.97371 | 32.52627 | 6880 |
| Xiamen | 1790645 | 24.47979 | 118.08187 | 7748 |
| Beihai | 1816705 | 21.48349 | 109.11549 | 8153 |
| Zhanjiang | 1784990 | 21.23391 | 110.38749 | 8154 |
| Pointe-à-Pitre | 3578599 | 16.23638 | -61.53459 | 8876 |
| Nagapattinam | 1262260 | 10.76377 | 79.84313 | 9982 |
| Jaffna | 1242833 | 9.66845 | 80.00742 | 10392 |
| Zamboanga | 1679432 | 6.91028 | 122.07389 | 10417 |
| Cagayan de Oro | 1721080 | 8.48222 | 124.64722 | 10418 |
| George Town | 1735106 | 5.41123 | 100.33543 | 10814 |
| Sandakan | 1734052 | 5.8402 | 118.1179 | 10824 |
| Bandar Lampung | 1624917 | -5.42917 | 105.26111 | 12661 |
| Toamasina | 1053384 | -18.1492 | 49.40234 | 14679 |
| Townsville | 2146142 | -19.26639 | 146.80569 | 14940 |
| Devonport | 2168943 | -41.17695 | 146.35152 | 18630 |
| Picton | 6243776 | -41.29067 | 174.00801 | 18645 |
| Bluff | 2206939 | -46.6 | 168.33333 | 19462 |

## Ferries for enough players

Added on 2026-12-25, so that there are enough ferries for 4 players on small maps (up to 50 cities), 5 on medium maps (up to 100) and 6 on larger ones: that many to every landmass with three cities or more, and on islands with one or two cities as many as real routes and room at the port allow. Every ferry is a real route, running or former. "Stands for" means that the ship used another port on the same small island or beside the town. "By" names ports between. Many of the routes said to run today are known from booking sites, not from the operators' own timetables.

### Africa (large)

- Mombasa–Mahajanga: former steamer route by Zanzibar and Mayotte, Messageries Maritimes, timetables of 1914, 1926, 1930. https://www.timetableimages.com/maritime/images/mm.htm
- Djibouti–Antsiranana: former steamer route by Aden and Mahé, Messageries Maritimes, timetable of 1914. https://www.timetableimages.com/maritime/images/mm.htm
- Maputo–Toamasina: container shipping route (MOZEX2 of CMA CGM and Maersk, from May 2012, Toamasina then Maputo). https://www.marinelink.com/news/reshuffles-mozambique343935
- Durban–Toamasina: container shipping route, Safmarine and Maersk, 2004 (Toamasina then Durban). https://www.freightwaves.com/news/safmarine-maersk-add-indian-ocean-africa-midddle-east-link

### Asia

- Guangzhou–Tokyo: Hong Kong (stands on the board as Guangzhou)–Yokohama (port of Tokyo); former steamer or liner route, in sailing lists of 1961-1970. https://www.timetableimages.com/maritime/images/fesc.htm
- Nakhodka–Tokyo: Nakhodka–Yokohama (port of Tokyo); former steamer or liner route, in sailing lists of 1969-1970 (line opened in 1961). https://www.timetableimages.com/maritime/images/fesc.htm
- Taipei–Osaka: Keelung (port of Taipei)–Kobe (beside Osaka); former steamer or liner route, in sailing lists of 1965-1972. https://www.timetableimages.com/maritime/images/ea.htm
- Guangzhou–Taipei: Hong Kong (stands on the board as Guangzhou)–Keelung (port of Taipei); former steamer or liner route, in sailing lists of 1922-1972. https://www.timetableimages.com/maritime/images/ea.htm
- Shanghai–Taipei: Shanghai–Keelung (port of Taipei); former steamer or liner route, in sailing lists of 1922-1938. https://www.timetableimages.com/maritime/images/nyk.htm
- Guangzhou–Manila: Hong Kong (stands on the board as Guangzhou)–Manila; former steamer or liner route, in sailing lists of 1912-1972. https://www.timetableimages.com/maritime/images/apl.htm
- Singapore–Manila: Manila–Singapore; former steamer or liner route, in sailing lists of 1924-1966. https://www.timetableimages.com/maritime/images/apl.htm
- Manila–Tokyo: Manila–Yokohama (port of Tokyo); former steamer or liner route, in sailing lists of 1949-1960. https://www.timetableimages.com/maritime/images/apl.htm
- Jakarta–Pontianak: Jakarta–Pontianak; passenger ship by Belitung, running. https://www.detik.com/kalimantan/bisnis/d-8083067/jadwal-km-kelimutu-september-2025-lintas-kalimantan-sumatera-dan-jawa
- Balikpapan–Makassar: Balikpapan–Makassar; former steamer or liner route (and passenger ships of Pelni today), in sailing lists of 1929-1938. https://www.timetableimages.com/maritime/images/jcjl.htm
- Jakarta–Makassar: Jakarta–Makassar; passenger ship of Pelni (Ciremai, Labobar and others) by Surabaya, running, route list of January 2025. https://en.wikipedia.org/wiki/Pelni
- Denpasar–Makassar: Denpasar–Makassar; passenger ship of Pelni (Tilongkabila) by Bima and Labuan Bajo, running, route list of January 2025. https://en.wikipedia.org/wiki/Pelni
- Singapore–Kuching: Singapore–Kuching; former steamer route, the Vyner Brooke, 1928-1942. https://en.wikipedia.org/wiki/SS_Vyner_Brooke
New ports (GeoNames positions, nearest coastal land hex): Nakhodka 262, Pontianak 1474, Balikpapan 1477, Denpasar 1656, Kuching 1428

### Asia (large)

- Hong Kong–Tokyo: Hong Kong–Yokohama (port of Tokyo); former steamer or liner route, in sailing lists of 1961-1970. https://www.timetableimages.com/maritime/images/fesc.htm
- Nakhodka–Tokyo: Nakhodka–Yokohama (port of Tokyo); former steamer or liner route, in sailing lists of 1969-1970 (line opened in 1961). https://www.timetableimages.com/maritime/images/fesc.htm
- Taipei–Osaka: Keelung (port of Taipei)–Kobe (beside Osaka); former steamer or liner route, in sailing lists of 1965-1972. https://www.timetableimages.com/maritime/images/ea.htm
- Shanghai–Nagasaki: Shanghai–Nagasaki; former steamer or liner route, in sailing lists of 1928-1938. https://www.timetableimages.com/maritime/images/cp.htm
- Donghae–Sakaiminato: Donghae–Sakaiminato; former ferry (Eastern Dream), from 2009 until the pandemic. https://koreakonsult.com/easternDreamCruise_eng.html
- Manado–Davao: Manado–Davao; former steamer or liner route, in sailing lists of 1930. https://www.timetableimages.com/maritime/images/nyk.htm
- Manila–Sandakan: Sandakan–Manila; former steamer or liner route, in sailing lists of 1927. https://www.timetableimages.com/maritime/images/ea.htm
- Taipei–Manila: Keelung (port of Taipei)–Manila; former steamer or liner route, in sailing lists of 1923-1966. https://www.timetableimages.com/maritime/images/toyo.htm
- Singapore–Kuching: Singapore–Kuching; former steamer route, the Vyner Brooke, 1928-1942. https://en.wikipedia.org/wiki/SS_Vyner_Brooke
- Singapore–Kota Kinabalu: Singapore–Kota Kinabalu; former passenger and cargo route, the Kimanis of the Straits Steamship Company, 1980. https://www.csmonitor.com/1980/0303/030361.html (the page itself could not be opened by the reviewers, only quoted in a search result)
- Balikpapan–Makassar: Balikpapan–Makassar; former steamer or liner route (and passenger ships of Pelni today), in sailing lists of 1929-1938. https://www.timetableimages.com/maritime/images/jcjl.htm
- Jakarta–Makassar: Jakarta–Makassar; passenger ship of Pelni (Ciremai, Labobar and others) by Surabaya, running, route list of January 2025. https://en.wikipedia.org/wiki/Pelni
- Cebu City–Makassar: Cebu–Makassar; former steamer or liner route by Davao or Manado, in sailing lists of 1932-1938. https://www.timetableimages.com/maritime/images/kpm.htm
- Hong Kong–Taipei: Hong Kong–Keelung (port of Taipei); former steamer or liner route, in sailing lists of 1922-1972. https://www.timetableimages.com/maritime/images/ea.htm
- Shanghai–Taipei: Shanghai–Keelung (port of Taipei); former steamer or liner route, in sailing lists of 1922-1938. https://www.timetableimages.com/maritime/images/nyk.htm
- Xiamen–Kaohsiung: Xiamen–Kaohsiung; ferry Cosco Star, opened again in April 2019. https://xiamen.chinadaily.com.cn/2019-05/06/c_369164.htm
- Cebu City–Singapore: Cebu–Singapore; former steamer or liner route by Iloilo, in sailing lists of 1932-1957. https://www.timetableimages.com/maritime/images/aml.htm
New ports (GeoNames positions, nearest coastal land hex): Nakhodka 659, Nagasaki 1264, Sakaiminato 1064, Davao 2807, Kuching 3266, Kota Kinabalu 2935

### Australia

- Sydney–Hobart: ferry Empress of Australia, from 1965 to 1972. https://en.wikipedia.org/wiki/Bass_Strait_ferries
- Sydney–Burnie: the same ship and years; three crossings a fortnight from Sydney to Hobart, Bell Bay and Burnie together. https://en.wikipedia.org/wiki/Bass_Strait_ferries
- Port Welshpool–George Town: fast ferry Devil Cat, summers 1998-2002. https://en.wikipedia.org/wiki/Bass_Strait_ferries

### British Isles

- Swansea–Ringaskiddy: Swansea–Cork ferry (Ringaskiddy is the port of Cork), ran 1987–2006 and 2010–2011. https://en.wikipedia.org/wiki/Swansea_Cork_ferry
- Liverpool–Douglas: runs today. https://www.steam-packet.com/media/jwbfyben/2026-2027-timetable-summary-leaflet.pdf
- Douglas–Larne: runs today, seasonal; same leaflet.
- Douglas–Dublin: runs today, seasonal; same leaflet, and https://www.steam-packet.com/media/wrvmurej/all-sailings-iom-to-dublin-dublin-to-iom-nov-2024-may-2026.pdf

### Canada

- Sydney–Argentia: ferry North Sydney-Argentia, running in summer. https://en.wikipedia.org/wiki/Marine_Atlantic
- Halifax–St. John's: container ships of Oceanex, running weekly. https://sjpa-apsj.com/industries/container-shipping/
- Blanc-Sablon–St. Barbe: ferry, running. https://www.gov.nl.ca/ti/ferryservices/schedules/j-pollo/
- Cartwright–Lewisporte: ferry Sir Robert Bond, given up after the season of 2010. https://www.releases.gov.nl.ca/releases/2010/tw/1026n05.htm

### China and Taiwan

- Shanghai–Taipei: Shanghai-Keelung (the port of Taipei), former steamer route, the Taiping, 1948-1949. https://en.wikipedia.org/wiki/Taiping_(steamer) ; https://m.thepaper.cn/newsDetail_forward_1281209
- Hong Kong–Kaohsiung: former steamer route by Swatow and Amoy, Deli Maru of the OSK Line, 1933; container ships today. https://www.timetableimages.com/maritime/images/osk.htm ; https://fluentcargo.com/routes/kaohsiung-tw/hong-kong-hk

### Earth

- Hong Kong–Tokyo: Hong Kong–Yokohama (port of Tokyo); former steamer or liner route, in sailing lists of 1961-1970. https://www.timetableimages.com/maritime/images/fesc.htm
- Nakhodka–Tokyo: Nakhodka–Yokohama (port of Tokyo); former steamer or liner route, in sailing lists of 1969-1970 (line opened in 1961). https://www.timetableimages.com/maritime/images/fesc.htm
- Shanghai–Nagasaki: Shanghai–Nagasaki; former steamer or liner route, in sailing lists of 1928-1938. https://www.timetableimages.com/maritime/images/cp.htm
- Port Moresby–Manila: Port Moresby–Manila; former steamer or liner route, in sailing lists of 1965-1972. https://www.timetableimages.com/maritime/images/ea.htm
- Cebu City–Makassar: Cebu–Makassar; former steamer or liner route by Davao or Manado, in sailing lists of 1932-1938. https://www.timetableimages.com/maritime/images/kpm.htm
- Jakarta–Makassar: Jakarta–Makassar; passenger ship of Pelni by Surabaya, running, route list of January 2025. https://en.wikipedia.org/wiki/Pelni
- Jakarta–Pontianak: Jakarta–Pontianak; passenger ship by Belitung, running. https://www.detik.com/kalimantan/bisnis/d-8083067/jadwal-km-kelimutu-september-2025-lintas-kalimantan-sumatera-dan-jawa
- Singapore–Kota Kinabalu: Singapore–Kota Kinabalu; former passenger and cargo route, the Kimanis of the Straits Steamship Company, 1980. https://www.csmonitor.com/1980/0303/030361.html (the page itself could not be opened by the reviewers, only quoted in a search result)
- Sydney–Wellington: Sydney–Wellington; former steamer or liner route, in sailing lists of 1913-1970. https://www.timetableimages.com/maritime/images/union.htm
- Melbourne–Wellington: Melbourne–Wellington; former steamer or liner route, in sailing lists of 1926-1970. https://www.timetableimages.com/maritime/images/union.htm
- Hobart–Wellington: Hobart–Wellington; former steamer or liner route, in sailing lists of 1971. https://www.timetableimages.com/maritime/images/chand.htm
- Port Moresby–Auckland: Port Moresby–Auckland; former steamer or liner route by Port Vila and Nouméa, in sailing lists of 1938. https://www.timetableimages.com/maritime/images/kpm.htm
- Port Moresby–Brisbane: Port Moresby–Brisbane; former steamer or liner route, in sailing lists of 1965-1972. https://www.timetableimages.com/maritime/images/ea.htm
- Durban–Antananarivo: Durban–Toamasina (port of Antananarivo); former steamer or liner route, in sailing lists of 1935. https://www.timetableimages.com/maritime/images/kpm.htm
- Mombasa–Antananarivo: Mombasa–Toamasina (port of Antananarivo); former steamer or liner route by Zanzibar, in sailing lists of 1938. https://www.timetableimages.com/maritime/images/kpm.htm
- Aden–Antsiranana: Aden–Antsiranana; former steamer or liner route by Mahé, in sailing lists of 1914. https://www.timetableimages.com/maritime/images/mm.htm
- New Orleans–Santo Domingo: New Orleans–Santo Domingo; former steamer or liner route, in sailing lists of 1949-1956. https://www.timetableimages.com/maritime/images/alcoa.htm
- Veracruz–Santo Domingo: Veracruz–Santo Domingo; former steamer or liner route, both in the list of ports of 1967. https://www.timetableimages.com/maritime/images/cte.htm
- Vigo–Santo Domingo: Vigo–Santo Domingo; former steamer or liner route by San Juan, in sailing lists of 1963. https://www.timetableimages.com/maritime/images/cgt.htm
- Manila–Singapore: Manila–Singapore; former steamer or liner route, in sailing lists of 1924-1951. https://www.timetableimages.com/maritime/images/apl.htm
- Port Moresby–Jakarta: Port Moresby–Jakarta (Batavia); former steamer or liner route by Surabaya and Semarang, in sailing lists of 1938. https://www.timetableimages.com/maritime/images/kpm.htm
- New York City–Port-au-Prince: New York–Port-au-Prince; former steamer or liner route, in sailing lists of 1962-1965. https://www.timetableimages.com/maritime/images/grace.htm
New ports (GeoNames positions, nearest coastal land hex): Nakhodka 1003, Nagasaki 1411, Wellington 4483, Aden 2304, New Orleans 1450, Veracruz 1958, Pontianak 2731, Kota Kinabalu 2529, Port-au-Prince 1965

### Earth (huge)

- Port Moresby–Honiara: Port Moresby–Honiara; former steamer or liner route (cargo ships with passengers), in sailing lists of 1966. https://www.timetableimages.com/maritime/images/vnsm.htm
- Surabaya–Jayapura: Surabaya–Jayapura; passenger ship of Pelni (Gunung Dempo and others) by Makassar and Sorong, running, route list of January 2025. https://en.wikipedia.org/wiki/Pelni
- Singapore–Kuching: Singapore–Kuching; former steamer route, the Vyner Brooke, 1928-1942. https://en.wikipedia.org/wiki/SS_Vyner_Brooke
- Durban–Toamasina: Durban–Toamasina; former steamer or liner route, in sailing lists of 1935. https://www.timetableimages.com/maritime/images/kpm.htm
- Medan–Jakarta: Medan (Belawan)–Jakarta; passenger ship of Pelni (Kelud) by Batam, running, route list of January 2025. https://en.wikipedia.org/wiki/Pelni
- Colombo–Medan: Medan (Belawan)–Colombo; former steamer or liner route, in sailing lists of 1950-1954. https://www.timetableimages.com/maritime/images/rrl.htm
- Padang–Jakarta: Padang–Jakarta; passenger ship of Pelni, in timetables of about 1980-2000. https://www.trains-worldexpresses.com/webships/600/628.htm
- Heraklion–Alexandria: Heraklion–Alexandria; former steamer or liner route, in sailing lists of 1980. https://www.timetableimages.com/maritime/images/dfds.htm
- Heraklion–Tel Aviv: Heraklion–Haifa (for Tel Aviv); former steamer or liner route, in sailing lists of 1974. https://www.timetableimages.com/maritime/images/adria.htm
- Heraklion–Izmir: Heraklion–Izmir; former steamer or liner route, in sailing lists of 1974. https://www.timetableimages.com/maritime/images/adria.htm
- Naples–Heraklion: Heraklion–Naples; former steamer or liner route, in sailing lists of 1974. https://www.timetableimages.com/maritime/images/adria.htm
- Auckland–Nouméa: Nouméa–Auckland; former steamer or liner route, in sailing lists of 1938. https://www.timetableimages.com/maritime/images/kpm.htm
- Wellington–Papeete: Papeete–Wellington; former steamer or liner route by Rarotonga, in sailing lists of 1913-1932. https://www.timetableimages.com/maritime/images/union.htm
- Hobart–Bluff: Hobart–Bluff; former steamer route, Union Steam Ship Company, sailings of 1910. https://paperspast.natlib.govt.nz/newspapers/DOM19100919.2.84 (page not readable; other 1910 advertisements of the company, seen in search results, give Dunedin, Bluff and Hobart)
- Melbourne–Christchurch: Melbourne–Lyttelton (port of Christchurch); former steamer or liner route, in sailing lists of 1970. https://www.timetableimages.com/maritime/images/shaw.htm
- Dunedin–Wellington: Dunedin–Wellington; former steamer or liner route by Lyttelton, in sailing lists of 1926-1937. https://www.timetableimages.com/maritime/images/union.htm
- Reykjavík–Bergen: Reykjavík–Bergen; former steamer or liner route by Tórshavn, in sailing lists of 1936. https://www.timetableimages.com/maritime/images/bergen.htm
- Reykjavík–Hamburg: Reykjavík–Hamburg; former steamer or liner route by Tórshavn (cargo line), in sailing lists of 1990. https://www.timetableimages.com/maritime/images/eimskip.htm
- Boston–Cobh: former liner route, Cunard, in sailing lists of 1880-1934. https://www.timetableimages.com/maritime/images/cun.htm
- Liverpool–Dublin: Liverpool–Dublin; ferry, listed for booking. https://www.ferryhopper.com/en/ferry-routes/direct/liverpool-dublin
- Dublin–Roscoff: stands for Rosslare–Roscoff (Rosslare's nearest land hex is Dublin's); Irish Ferries until 2018, Brittany Ferries from 2020. https://fleet.ie/brittany-ferries-re-opens-the-rosslare-roscoff-link/
- Vladivostok–Korsakov: Vladivostok–Korsakov; former Soviet passenger line, in a timetable of 1971. https://www.trains-worldexpresses.com/webships/600/631.htm
- St. John's–Halifax: St. John's–Halifax; former steamer or liner route, in sailing lists of 1929-1958. https://www.timetableimages.com/maritime/images/fur.htm
- St. John's–Liverpool: St. John's–Liverpool; former steamer or liner route, in sailing lists of 1936-1958. https://www.timetableimages.com/maritime/images/fur.htm
- Naples–Cagliari: Naples–Cagliari; ferry, listed for booking. https://www.ferryhopper.com/en/ferry-routes/direct/naples-cagliari
- Barcelona–Porto Torres: Barcelona–Porto Torres; ferry, listed for booking. https://www.ferryhopper.com/en/ferry-routes/direct/barcelona-porto-torres
- Naples–Siracusa: stands for Naples–Catania, TTT Lines until April 2018. https://www.aferry.com/es-es/ttt-lines/
- Palermo–Tunis: Palermo–Tunis; ferry, listed for booking. https://www.ferryhopper.com/en/ferry-routes/direct/palermo-tunis
- Barcelona–Palermo: Barcelona–Palermo; former steamer or liner route, in sailing lists of 1952-1954. https://www.timetableimages.com/maritime/images/italia.htm
- Adana–Nicosia: Mersin–Famagusta (for Nicosia); ferry, timetable for April to October 2026. https://www.feribotseferleri.com.tr/en/mersin-gazimagusa
- Beirut–Nicosia: Beirut–Larnaca (port of Nicosia); former steamer or liner route, in sailing lists of 1914-1951. https://www.timetableimages.com/maritime/images/tml.htm
- Izmir–Nicosia: Izmir–Larnaca (port of Nicosia); former steamer or liner route, in sailing lists of 1962. https://www.timetableimages.com/maritime/images/tml.htm
- Cádiz–Las Palmas: Cádiz–Las Palmas; ferry, listed for booking. https://www.ferryhopper.com/en/ferry-routes/direct/cadiz-gran-canaria
- Lisbon–Las Palmas: Lisbon–Las Palmas; former steamer or liner route, in sailing lists of 1933-1964. https://www.timetableimages.com/maritime/images/ccn.htm
- Dakar–Las Palmas: Dakar–Las Palmas; former steamer or liner route, in sailing lists of 1938-1966. https://www.timetableimages.com/maritime/images/ncp.htm
- Osaka–Naha: Osaka–Naha; ferry, in timetables from the 1970s to 2008. https://www.trains-worldexpresses.com/webships/600/629.htm
- Fukuoka–Naha: Kagoshima–Naha (stands on the board as Fukuoka); ferry, running. https://en.japantravel.com/kagoshima/kagoshima-to-okinawa-ferry-services/1857
- Shanghai–Taipei: Shanghai–Keelung (port of Taipei); former steamer or liner route, in sailing lists of 1922-1938. https://www.timetableimages.com/maritime/images/nyk.htm
- Taipei–Fukuoka: Keelung (port of Taipei)–Moji (beside Fukuoka); former steamer route, OSK Line, 1933. https://www.timetableimages.com/maritime/images/osk.htm
- Hong Kong–Haikou: Haikou–Guangzhou (stands on the board as Hong Kong); former passenger ship, seen in the 1980s. https://www.trains-worldexpresses.com/webships/600/629.htm
- New Orleans–Santo Domingo: New Orleans–Santo Domingo; former steamer or liner route, in sailing lists of 1949-1956. https://www.timetableimages.com/maritime/images/alcoa.htm
- Veracruz–Santo Domingo: Veracruz–Santo Domingo; former steamer or liner route, both in the list of ports of 1967. https://www.timetableimages.com/maritime/images/cte.htm
- Havana–Kingston: Havana–Kingston; former steamer or liner route, in sailing lists of 1928-1938. https://www.timetableimages.com/maritime/images/psn.htm
- Cartagena–Kingston: Cartagena–Kingston; former steamer or liner route, in sailing lists of 1952-1967. https://www.timetableimages.com/maritime/images/cte.htm
- Caracas–Kingston: La Guaira (port of Caracas)–Kingston; former steamer or liner route, in sailing lists of 1947-1962. https://www.timetableimages.com/maritime/images/alcoa.htm
- San Juan–Caracas: San Juan–La Guaira (port of Caracas); former steamer or liner route, in sailing lists of 1953. https://www.timetableimages.com/maritime/images/cte.htm
- San Juan–Vigo: San Juan–Vigo; former steamer or liner route, in sailing lists of 1963. https://www.timetableimages.com/maritime/images/cte.htm
- San Juan–Veracruz: San Juan–Veracruz; former steamer or liner route, in sailing lists of 1963-1967. https://www.timetableimages.com/maritime/images/cte.htm
- Fort-de-France–Bordeaux: Fort-de-France–Bordeaux; former steamer or liner route by Guadeloupe, in sailing lists of 1926-1933. https://www.timetableimages.com/maritime/images/cgt.htm
- Cebu–Davao: Cebu–Davao; former steamer or liner route, in sailing lists of 1932. https://www.timetableimages.com/maritime/images/fur.htm
- Manado–Ambon: Manado (Bitung)–Ambon; passenger ship of Pelni (Nggapulu, Sangiang) by Ternate, running, route list of January 2025. https://en.wikipedia.org/wiki/Pelni
- Ambon–Kupang: Ambon–Kupang; passenger ship of Pelni (Sirimau) by Bau-Bau and Maumere, running, route list of January 2025. https://en.wikipedia.org/wiki/Pelni
- Darwin–Dili: cargo ships of Swire, Singapore–Dili–Darwin–Surabaya, from April 2023. https://www.swireshipping.com/information/?p=20520
- Brisbane–Kokopo: Brisbane–Rabaul (beside Kokopo); former steamer or liner route, in sailing lists of 1936-1972. https://www.timetableimages.com/maritime/images/ea.htm
- Brisbane–Honiara: Brisbane–Tulagi (the old capital, across the strait from Honiara); former steamer route, the Mindini of Burns Philp, from 1911. https://collections.sea.museum/objects/171492/ss-mindini-burns-philp--company
- Los Angeles–Papeete: Papeete–Los Angeles; former steamer or liner route, in sailing lists of 1963-1970. https://www.timetableimages.com/maritime/images/matson.htm
- Port Moresby–Port Vila: Port Moresby–Port Vila; former steamer or liner route, in sailing lists of 1938. https://www.timetableimages.com/maritime/images/kpm.htm
- Nouméa–Suva: Nouméa–Suva; former steamer or liner route, in sailing lists of 1914. https://www.timetableimages.com/maritime/images/mm.htm
- Townsville–Nouméa: Nouméa–Townsville; former steamer or liner route (cargo line), in sailing lists of no date. https://www.timetableimages.com/maritime/images/pitl.htm
- Melbourne–Hobart: Melbourne–Hobart; former steamer or liner route, in sailing lists of 1936-1960. https://www.timetableimages.com/maritime/images/orient.htm
- Singapore–Kota Kinabalu: Singapore–Kota Kinabalu; former passenger and cargo route, the Kimanis of the Straits Steamship Company, 1980. https://www.csmonitor.com/1980/0303/030361.html (the page itself could not be opened by the reviewers, only quoted in a search result)
- Kingston–Port-au-Prince: former steamer route, Grace Line, 1965. https://www.timetableimages.com/maritime/images/grace.htm
- Boston–St. John's: Boston–St. John's; former steamer or liner route by Halifax, in sailing lists of 1936-1958. https://www.timetableimages.com/maritime/images/fur.htm
- Vigo–Fort-de-France: Vigo–Fort-de-France; former steamer or liner route by Guadeloupe, in sailing lists of 1937-1952. https://www.timetableimages.com/maritime/images/cgt.htm
- Auckland–Kokopo: Rabaul (beside Kokopo)–Auckland; former steamer or liner route, in sailing lists of 1938. https://www.timetableimages.com/maritime/images/kpm.htm
- Port Vila–Auckland: Port Vila–Auckland; former steamer or liner route by Nouméa, in sailing lists of 1938. https://www.timetableimages.com/maritime/images/kpm.htm
- New Orleans–Port of Spain: New Orleans–Port of Spain; former steamer or liner route, in sailing lists of 1937. https://www.timetableimages.com/maritime/images/farrell.htm
- New York–Port of Spain: New York–Port of Spain; former steamer or liner route, in sailing lists of 1938-1949. https://www.timetableimages.com/maritime/images/mml.htm
- Manado–Cebu: Manado–Cebu; former steamer or liner route, in sailing lists of 1938. https://www.timetableimages.com/maritime/images/kpm.htm
- Mombasa–Antsiranana: Antsiranana–Mombasa; former steamer or liner route by Mahajanga and Zanzibar, in sailing lists of 1914-1933. https://www.timetableimages.com/maritime/images/mm.htm
- Toamasina–Maputo: Toamasina–Maputo (Lourenço Marques); former steamer or liner route, in sailing lists of 1938. https://www.timetableimages.com/maritime/images/kpm.htm
- Port Louis–Medan: Port Louis (Mauritius)–Medan (Belawan); former steamer or liner route, in sailing lists of 1938-1956. https://www.timetableimages.com/maritime/images/ril.htm
New ports (GeoNames positions, nearest coastal land hex): Kuching 11639, Cádiz 5423, Porto Torres 5022, Liverpool 2759, Cartagena 10098, Veracruz 8446, Hamburg 2766, Beirut 6267, Port-au-Prince 8666, Dili 13288

### Earth (small)

- Halifax–Glasgow: Halifax–Greenock/Glasgow; former steamer or liner route, in sailing lists of 1929-1964. https://www.timetableimages.com/maritime/images/cun.htm
- Miami–Lisbon: Port Everglades (beside Miami)–Lisbon; former steamer or liner route by Bermuda, in sailing lists of 1964-1972. https://www.timetableimages.com/maritime/images/po.htm
- Caracas–Bordeaux: La Guaira (port of Caracas)–Bordeaux; former steamer or liner route by Trinidad, Martinique and Guadeloupe, in sailing lists of 1926-1933. https://www.timetableimages.com/maritime/images/cgt.htm
- Belém–Lisbon: Belém–Lisbon; former steamer or liner route by Madeira, in sailing lists of 1926. https://www.timetableimages.com/maritime/images/booth.htm
- Buenos Aires–Cape Town: Buenos Aires–Cape Town; former steamer or liner route, in sailing lists of 1937-1938. https://www.timetableimages.com/maritime/images/osk.htm
- Hong Kong–Tokyo: Hong Kong–Yokohama (port of Tokyo); former steamer or liner route, in sailing lists of 1961-1970. https://www.timetableimages.com/maritime/images/fesc.htm
- Nakhodka–Tokyo: Nakhodka–Yokohama (port of Tokyo); former steamer or liner route, in sailing lists of 1969-1970 (line opened in 1961). https://www.timetableimages.com/maritime/images/fesc.htm
- Manila–Tokyo: Manila–Yokohama (port of Tokyo); former steamer or liner route, in sailing lists of 1949-1960. https://www.timetableimages.com/maritime/images/apl.htm
- Port Moresby–Manila: Port Moresby–Manila; former steamer or liner route, in sailing lists of 1965-1972. https://www.timetableimages.com/maritime/images/ea.htm
- Port Moresby–Sydney: Port Moresby–Sydney; former steamer or liner route, in sailing lists of 1938. https://www.timetableimages.com/maritime/images/kpm.htm
- Port Moresby–Auckland: Port Moresby–Auckland; former steamer or liner route by Port Vila and Nouméa, in sailing lists of 1938. https://www.timetableimages.com/maritime/images/kpm.htm
- Melbourne–Wellington: Melbourne–Wellington; former steamer or liner route, in sailing lists of 1926-1970. https://www.timetableimages.com/maritime/images/union.htm
- Sydney–Wellington: Sydney–Wellington; former steamer or liner route, in sailing lists of 1913-1970. https://www.timetableimages.com/maritime/images/union.htm
- Cairns–Auckland: Cairns–Auckland; former steamer or liner route, on the voyage from Auckland, Cairns optional, in sailing lists of 1968. https://www.timetableimages.com/maritime/images/ril.htm
- Dar es Salaam–Antsiranana: Dar es Salaam–Antsiranana; former steamer or liner route by the Comoros and Mahajanga, in sailing lists of 1930. https://www.timetableimages.com/maritime/images/mm.htm
- Durban–Antananarivo: Durban–Toamasina (port of Antananarivo); former steamer or liner route, in sailing lists of 1935. https://www.timetableimages.com/maritime/images/kpm.htm
- Mombasa–Antananarivo: Mombasa–Toamasina (port of Antananarivo); former steamer or liner route by Zanzibar, in sailing lists of 1938. https://www.timetableimages.com/maritime/images/kpm.htm
- Aden–Antsiranana: Aden–Antsiranana; former steamer or liner route by Mahé, in sailing lists of 1914. https://www.timetableimages.com/maritime/images/mm.htm
- Cebu City–Singapore: Cebu–Singapore; former steamer or liner route by Iloilo, in sailing lists of 1932-1957. https://www.timetableimages.com/maritime/images/aml.htm
- Jakarta–Jayapura: Jakarta–Jayapura; passenger ship of Pelni (Gunung Dempo, Dobonsolo, Ciremai) by Surabaya, Makassar and Sorong, running, route list of January 2025. https://en.wikipedia.org/wiki/Pelni
- Shanghai–Tokyo: Shanghai–Yokohama (port of Tokyo); former steamer or liner route, in sailing lists of 1929-1937. https://www.timetableimages.com/maritime/images/bi.htm
New ports (GeoNames positions, nearest coastal land hex): Halifax 359, Glasgow 235, Lisbon 506, Bordeaux 440, Belém 1247, Nakhodka 465, Wellington 2036, Melbourne 1963, Dar es Salaam 1399, Durban 1805, Mombasa 1330, Aden 992, Cebu City 1075, Jayapura 1350

### Europe

- Livorno–Palermo: runs today (Grimaldi). https://www.directferries.co.uk/ferry_to_palermo.htm
- Naples–Catania: ran until April 2018 (TTT Lines). https://www.aferry.com/es-es/ttt-lines/
- Palermo–Cagliari: runs today, weekly (Grimaldi). https://www.ferryscanner.com/en/ferry-schedules/italy/palermo
- Marseille–Porto Torres: ran, direct on summer weekends of 2016 (Corsica Linea); listings disagree on later years, no service now. https://www.aferry.com/en-gb/marseille-porto-torres/
- Barcelona–Porto Torres: runs today (Grimaldi). https://www.ferryhopper.com/en/ferries/italy/porto-torres

### Europe (large)

- Nice–Ajaccio: runs today (Corsica Ferries). https://openferry.com/fr/operators/corsica-ferries
- Livorno–Ajaccio: stands for Livorno–Bastia, runs today; Corsica is one hex. https://www.directferries.com/corsica_ferries.htm
- Ajaccio–Porto Torres: runs today (Corsica Ferries). https://www.visit-corsica.com/en/Plan-my-holiday/Transport/Travelling-by-ferry
- Livorno–Olbia: runs today (Moby, Grimaldi). https://www.ferryhopper.com/en/ferry-routes/direct/ferry-livorno-olbia-traghetti
- Barcelona–Porto Torres: as on Europe.
- Naples–Cagliari: runs today (Grimaldi). https://www.directferries.co.uk/naples_cagliari_ferry.htm
- Valencia–Palma: runs today (Baleària, GNV, Trasmed). https://www.ferryhopper.com/en/ferries/spain/palma-de-mallorca
- Dénia–Palma: runs today (Baleària). https://www.ferryhopper.com/en/ferries/spain/palma-de-mallorca
- Toulon–Palma: stands for Toulon–Alcúdia, runs today (Corsica Ferries); Mallorca is one hex. https://ferrygogo.com/destinations/mallorca/
- Gythio–Heraklion: stands for Gythio–Kissamos, runs today (Seajets); Crete is one hex. https://www.ferryhopper.com/en/ferry-routes/direct/kissamos-gythio
- Thessaloniki–Heraklion: ran in summer 2018 (Seajets), by Skiathos and the Cyclades. https://news.gtp.gr/2018/07/03/thessaloniki-ferry-link-sporades-cyclades-crete-takes-off/
- Bari–Heraklion: ran from the early 1980s to 1994 (Adriatica), Venice–Bari–Piraeus–Heraklion–Alexandria. https://www.adriaticandaegeanferries.com/adriatica/adeng.html

### Italy

- Livorno–Olbia, Naples–Cagliari: as on Europe (large).
- Genoa–Sassari: stands for Genoa–Porto Torres, the port of Sassari, same hex; runs today (GNV, Tirrenia). https://www.ferryhopper.com/en/ferry-routes/direct/ferry-genoa-porto-torres-traghetti

### Japan and Korea

- Busan–Shimonoseki: ferry, running daily. https://kampuferry.co.jp/yoyaku/en/index.html
- Otaru–Niigata: ferry of Shin Nihonkai Ferry, running. https://hokkaido-labo.com/en/hokkaido-ferry-otaru-hakodate-31060
- Kushiro–Tokyo: container ship once a week, in the list of the Port of Tokyo of 1 July 2024. https://www.kouwan.metro.tokyo.lg.jp/documents/d/kouwan/-6
- Wando–Jeju City: ferry, running. https://www.directferries.com/wando_jeju_ferry.htm
- Yeosu–Jeju City: ferry Gold Stella; in 2024 reported to end that March. https://m.seoul.co.kr/news/2024/02/09/20240209500015
- Busan–Jeju City: ferry New Star, ran until December 2022. https://news.knn.co.kr/news/article/150792

### Mexico and the Caribbean

- Havana–Veracruz: former steamer route, Ward Line, direct in the timetable of 1940-1941, by Progreso before. https://www.timetableimages.com/maritime/images/cml.htm
- Santiago de Cuba–Puerto Barrios: former steamer route, United Fruit, timetables of 1934-1939. https://www.timetableimages.com/maritime/images/ufc.htm
- Santiago de Cuba–Kingston: former steamer route, United Fruit, 1922. https://www.timetableimages.com/maritime/images/ufc.htm
- Kingston–Puerto Barrios: former steamer route, United Fruit, 1922. https://www.timetableimages.com/maritime/images/ufc.htm
- San Juan–Puerto Plata: former steamer route, Compañía Trasatlántica, 1953. https://www.timetableimages.com/maritime/images/cte.htm
- Havana–San Juan: former steamer route by Puerto Plata, Compañía Trasatlántica, 1953. https://www.timetableimages.com/maritime/images/cte.htm
- Veracruz–San Juan: former steamer route, Compañía Trasatlántica, 1963-1964. https://www.timetableimages.com/maritime/images/cte.htm

### New Zealand

- Wellington–Christchurch: Wellington-Lyttelton (the port of Christchurch), steamer express, 1895-1976. https://en.wikipedia.org/wiki/Union_Company
- Whanganui–Nelson: both ports served by the steamers of the Anchor Line of Nelson, 1880s and later; its notices of 1901 in the Grey River Argus list a sailing "Westport, Nelson and Wanganui" (seen in search results only, page not opened: Papers Past did not answer). https://en.wikipedia.org/wiki/Anchor_Shipping_and_Foundry_Company
- Napier–Dunedin: shipping route by Wellington and Lyttelton, Royal Interocean Lines, timetable of 1968-1969. https://www.timetableimages.com/maritime/images/ril.htm

### Nordic Countries

- Umeå–Vaasa: runs today (Wasaline). https://www.stenalinetravel.com/routes/umea-vasa
- Nynäshamn–Hanko: ran 1 February 2022 to 20 October 2023 (Stena Line). https://stenaline.com/media/stories/stena-line-sets-sail-to-finland/ ; end: https://en.portnews.ru/news/354596

### North America

- New Orleans–Havana: former steamer route, United Fruit, 1916-1952. https://www.timetableimages.com/maritime/images/ufc.htm
- Havana–Mérida: Havana-Progreso (the port of Mérida), former steamer route, Ward Line, 1911-1940. https://www.timetableimages.com/maritime/images/cml.htm
- Santiago de Cuba–Puerto Barrios: former steamer route, United Fruit, 1934-1939. https://www.timetableimages.com/maritime/images/ufc.htm

### North America (large)

- New Orleans–Havana: former steamer route, United Fruit, 1916-1952. https://www.timetableimages.com/maritime/images/ufc.htm
- Santiago de Cuba–Puerto Barrios: former steamer route, United Fruit, 1934-1939. https://www.timetableimages.com/maritime/images/ufc.htm
- Kingston–Port-au-Prince: former steamer route, Colombian Line, 1934. https://timetableimages.com/maritime/images/col.htm
- San Juan–Puerto Plata: former steamer route, Compañía Trasatlántica, 1953. https://www.timetableimages.com/maritime/images/cte.htm
- Jacksonville–San Juan: cargo ships, running, several a week. https://www.jaxport.com/ocean-carriers-investments-and-partnerships-keep-jacksonville-puerto-rico-trade-lane-strong/
- New Orleans–San Juan: former steamer route, Porto Rico Line, 1916; Alcoa, 1962. https://www.timetableimages.com/maritime/images/porto.htm ; https://www.timetableimages.com/maritime/images/alcoa.htm
- New York City–Cap-Haïtien: former steamer route, the Martinique of the Colombian Line, 1934-1935, direct homeward. https://timetableimages.com/maritime/images/col.htm
- New Orleans–Santo Domingo: former steamer route, Alcoa, 1949-1957. https://www.timetableimages.com/maritime/images/alcoa.htm
- New York City–Kingston: former steamer route, United Fruit, 1913-1941. https://www.timetableimages.com/maritime/images/ufc.htm

### Oceania

- Port Moresby–Honiara: Port Moresby–Honiara; former steamer or liner route (cargo ships with passengers), in sailing lists of 1966. https://www.timetableimages.com/maritime/images/vnsm.htm
- Port Moresby–Port Vila: Port Moresby–Port Vila; former steamer or liner route, in sailing lists of 1938. https://www.timetableimages.com/maritime/images/kpm.htm
- Wellington–Picton: Wellington–Picton; ferry, running. https://www.interislander.co.nz/
- Nouméa–Auckland: Nouméa–Auckland; former steamer or liner route, in sailing lists of 1938. https://www.timetableimages.com/maritime/images/kpm.htm
- Melbourne–Bluff: Melbourne–Bluff; former steamer or liner route, in sailing lists of 1926. https://www.timetableimages.com/maritime/images/union.htm
- Hobart–Bluff: Hobart–Bluff; former steamer route, Union Steam Ship Company, sailings of 1910. https://paperspast.natlib.govt.nz/newspapers/DOM19100919.2.84 (page not readable; other 1910 advertisements of the company, seen in search results, give Dunedin, Bluff and Hobart)
- Brisbane–Kokopo: Brisbane–Rabaul (beside Kokopo); former steamer or liner route, in sailing lists of 1936-1972. https://www.timetableimages.com/maritime/images/ea.htm
- Townsville–Kokopo: Townsville–Rabaul (beside Kokopo); former steamer or liner route, in sailing lists of 1936. https://www.timetableimages.com/maritime/images/ea.htm
- Sydney–Honiara: Sydney–Tulagi (the old capital, across the strait from Honiara); former steamer route, 1900 and 1910s. https://www.solomonencyclopaedia.net/biogs/E000321b.htm
- Brisbane–Honiara: Brisbane–Tulagi (the old capital, across the strait from Honiara); former steamer route, the Mindini of Burns Philp, from 1911. https://collections.sea.museum/objects/171492/ss-mindini-burns-philp--company
- Port Vila–Suva: Port Vila–Suva; former steamer or liner route, in sailing lists of 1930. https://www.timetableimages.com/maritime/images/mm.htm
- Sydney–Hobart: Sydney–Hobart; former steamer or liner route, in sailing lists of 1959-1971. https://www.timetableimages.com/maritime/images/orient.htm
- Hobart–Wellington: Hobart–Wellington; former steamer or liner route, in sailing lists of 1971. https://www.timetableimages.com/maritime/images/chand.htm
- Wellington–Suva: Wellington–Suva; former steamer or liner route, in sailing lists of 1962-1967. https://www.timetableimages.com/maritime/images/shaw.htm
- Port Vila–Auckland: Port Vila–Auckland; former steamer or liner route by Nouméa, in sailing lists of 1938. https://www.timetableimages.com/maritime/images/kpm.htm
New ports (GeoNames positions, nearest coastal land hex): Picton 2465, Bluff 2757

### South Asia

- Rameswaram–Talaimannar: ferry from Dhanushkodi until the cyclone of 1964, then from Rameswaram until about 1984. https://en.wikipedia.org/wiki/Boat_Mail_Express ; https://www.orfonline.org/expert-speak/india-lanka-ferry-service-is-still-on-rocky-seas
- Mumbai–Colombo: former steamer route, P&O, timetables of 1929-1955. https://www.timetableimages.com/maritime/images/bi.htm

### South-East Asia

- Singapore–Kuching: Singapore–Kuching; former steamer route, the Vyner Brooke, 1928-1942. https://en.wikipedia.org/wiki/SS_Vyner_Brooke
- Manila–Davao: Manila–Davao; former steamer or liner route (and ferries of 2GO today), in sailing lists of 1926-1932. https://www.timetableimages.com/maritime/images/nyk.htm
- Manila–Zamboanga: Manila–Zamboanga; former steamer or liner route (and ferries of 2GO today), in sailing lists of 1922-1935. https://www.timetableimages.com/maritime/images/nyk.htm
- Medan–Jakarta: Medan (Belawan)–Jakarta; passenger ship of Pelni (Kelud) by Batam, running, route list of January 2025. https://en.wikipedia.org/wiki/Pelni
- Surabaya–Makassar: Surabaya–Makassar; passenger ship of Pelni (Ciremai, Labobar and others), running, route list of January 2025. https://en.wikipedia.org/wiki/Pelni
- Semarang–Kumai: Semarang–Kumai; passenger ship of Pelni (Awu, Kelimutu), running, route list of January 2025. https://en.wikipedia.org/wiki/Pelni
- Balikpapan–Makassar: Balikpapan–Makassar; former steamer or liner route (and passenger ships of Pelni today), in sailing lists of 1929-1938. https://www.timetableimages.com/maritime/images/jcjl.htm
- Manado–Davao: Manado–Davao; former steamer or liner route, in sailing lists of 1930. https://www.timetableimages.com/maritime/images/nyk.htm
- Cebu City–Makassar: Cebu–Makassar; former steamer or liner route by Davao or Manado, in sailing lists of 1932-1938. https://www.timetableimages.com/maritime/images/kpm.htm
- Cebu City–Singapore: Cebu–Singapore; former steamer or liner route by Iloilo, in sailing lists of 1932-1957. https://www.timetableimages.com/maritime/images/aml.htm
New ports (GeoNames positions, nearest coastal land hex): Kuching 907, Kumai 1040

### Sweden (small)

- Västervik–Visby: runs today, summer (Destination Gotland). https://en.wikipedia.org/wiki/Destination_Gotland
- Grankullavik–Klintehamn: ran in 1973 (Gotlandia: Västervik, Klintehamn, Grankullavik). https://www.timetableimages.com/maritime/images/gotland.htm . Grankullavik is not in cities500; position from https://en.wikipedia.org/wiki/Grankullavik

### The Balkans

- Gythio–Kissamos: runs today (Seajets). https://www.ferryhopper.com/en/ferry-routes/direct/kissamos-gythio
- Athens–Chania: Piraeus–Chania, runs today. https://www.ferryhopper.com/en/ferry-routes/direct/chania-to-athens

### The Middle East (Cyprus is one hex, Nicosia)

- Alanya–Nicosia: stands for Alanya–Girne, ran in summer, last in 2019. https://www.aferry.com/en-ca/alanya/
- Haifa–Nicosia: stands for Haifa–Limassol; ships of ZIM 1954–1962. https://www.timetableimages.com/maritime/images/zim.htm
- Alexandria–Nicosia: stands for Alexandria–Limassol, ran 1948–1972 (Hellenic Mediterranean Lines). https://timetableimages.com/maritime/images/hml.htm

### Western Europe

- Nice–Ajaccio: as on Europe (large).
- Livorno–Bastia: runs today. https://www.directferries.com/corsica_ferries.htm
- Barcelona–Sassari: stands for Barcelona–Porto Torres, the port of Sassari, same hex; runs today. https://www.ferryhopper.com/en/ferries/italy/porto-torres
- Rome–Olbia: Civitavecchia–Olbia, runs today according to REAL-MAPS.md (Italy); not searched again.
