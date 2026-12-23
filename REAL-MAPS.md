# Real maps: sources and rules

How the Stockholm, Switzerland and Great Britain maps in `real-maps.js` were made.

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

## switzerland

- **Natural Earth 1:10m: land, minor_islands, lakes, lakes_europe, rivers_lake_centerlines, rivers_europe, admin_0_countries**: https://github.com/nvkelso/natural-earth-vector/tree/master/geojson. Licence: public domain. Attribution: Made with Natural Earth (optional).
- **SBB Passagierfrequenz (Ein- und Aussteigende an Bahnhöfen), year 2024, average daily traffic (DTV)**: https://data.sbb.ch/explore/dataset/passagierfrequenz/. Licence: SBB open data terms, https://data.sbb.ch/page/licence. Attribution: Source: data.sbb.ch.
- **Terrain Tiles (Tilezen/Mapzen, Terrarium PNG)**: https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png. Licence: open, per-source attribution: https://github.com/tilezen/joerd/blob/master/docs/attribution.md. Attribution: Mapzen terrain tiles. Europe terrain data produced using Copernicus data and information funded by the European Union - EU-DEM layers; global ETOPO1 terrain data U.S. National Oceanic and Atmospheric Administration; GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey.

- High ground: mean land elevation at least 1700 m (zoom 9 tiles).
- Spacing 2.8 hexes.
- Abroad: less than 40% of the land in the hex lies inside the Swiss border polygon (40% rather than 50% keeps narrow border strips such as Geneva connected). Town hexes are never abroad.

| Town | Source ID | Lat | Lon | Figure | Hex | Error km | Added together |
|---|---|---|---|---|---|---|---|
| Chur | uic:8509000 | 46.85308 | 9.52894 | 28500 | 523 | 2.999 |  |
| Klosters Platz | uic:8509068 | 46.86955 | 9.88085 | 3000 | 488 | 4.4 |  |
| St. Moritz | uic:8509253 | 46.49799 | 9.84585 | 4900 | 716 | 3.887 |  |
| Lugano | uic:8505300 | 46.00550 | 8.94700 | 30600 | 937 | 4.278 |  |
| Visp | uic:8501605 | 46.29403 | 7.88147 | 25300 | 776 | 3.842 |  |
| Sion | uic:8501506 | 46.22755 | 7.35920 | 13800 | 809 | 3.789 |  |
| Aigle | uic:8501400 | 46.31686 | 6.96368 | 11200 | 769 | 3.901 |  |
| Zweisimmen | uic:8507290 | 46.55348 | 7.37486 | 4500 | 657 | 4.296 |  |
| Spiez | uic:8507483 | 46.68640 | 7.68010 | 17700 | 584 | 1.498 |  |
| Meiringen | uic:8508308 | 46.72733 | 8.18425 | 4100 | 588 | 3.169 |  |
| Andermatt | uic:8505165 | 46.63689 | 8.59328 | 3100 | 630 | 2.751 |  |
| Luzern | uic:8505000 | 47.05018 | 8.31018 | 103500 | 399 | 4.921 |  |
| Zürich HB | uic:8503000 | 47.37818 | 8.54021 | 410700 | 249 | 3.132 |  |
| Rapperswil SG | uic:8503110 | 47.22489 | 8.81674 | 24600 | 327 | 4.805 |  |
| Glarus | uic:8503230 | 47.03992 | 9.07157 | 3100 | 406 | 5.213 |  |
| Buchs SG | uic:8509404 | 47.16841 | 9.47864 | 4900 | 370 | 4.389 |  |
| St. Gallen | uic:8506302 | 47.42318 | 9.36990 | 44500 | 217 | 3.561 |  |
| Kreuzlingen | uic:8506131 | 47.65255 | 9.16908 | 7600 | 102 | 2.27 |  |
| Schaffhausen | uic:8503424 | 47.69828 | 8.63276 | 24400 | 98 | 4.241 |  |
| Brugg AG | uic:8500309 | 47.48086 | 8.20884 | 22400 | 171 | 4.797 |  |
| Olten | uic:8500218 | 47.35193 | 7.90770 | 78900 | 244 | 2.95 |  |
| Basel SBB | uic:8500010 | 47.54741 | 7.58956 | 100500 | 166 | 4.587 |  |
| Porrentruy | uic:8500126 | 47.42092 | 7.08008 | 3200 | 199 | 2.523 |  |
| Solothurn | uic:8500207 | 47.20419 | 7.54269 | 15800 | 317 | 3.659 |  |
| Bern | uic:8507000 | 46.94883 | 7.43913 | 177800 | 430 | 4.837 |  |
| Fribourg/Freiburg | uic:8504100 | 46.80315 | 7.15105 | 30400 | 542 | 4.285 |  |
| Neuchâtel | uic:8504221 | 46.99673 | 6.93570 | 29400 | 388 | 8.643 |  |
| Yverdon-les-Bains | uic:8504200 | 46.78155 | 6.64094 | 19300 | 538 | 2.336 |  |
| Lausanne | uic:8501120 | 46.51679 | 6.62909 | 102800 | 651 | 4.885 |  |
| Genève | uic:8501008 | 46.21021 | 6.14245 | 80600 | 799 | 4.951 |  |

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
