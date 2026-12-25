'use strict';
// The places of the map picker, and which map belongs to which place. Edit this file to add a map to the picker.
//
// MAPS: 'name of the map': 'place'. Several maps of one place become its variants. A map that is not listed is still offered, under "Not on the globe".
// PLACES: id: [name, place it lies in, { iso, box }]. `iso` lists its countries (codes as in outline.js); `box` is west, south, east, north in degrees.
//   Either will do: a place with countries is clicked on its countries, one with only a box on a dashed frame. A place may lie in several others.
//   A place shows up as soon as it, or a place inside it, has a map.
(typeof window === 'undefined' ? globalThis : window).ATLAS = {
PLACES: {
  earth: ['Earth', '', { box: [-170, -56, 180, 78] }],

  europe: ['Europe', 'earth', { box: [-25, 34, 62, 72], iso: 'ALB AND AUT BEL BGR BIH BLR CHE CZE DEU DNK ESP EST FIN FRA GBR GRC HRV HUN IRL ISL ITA KOS LIE LTU LUX LVA MCO MDA MKD MLT MNE NLD NOR POL PRT ROU RUS SMR SRB SVK SVN SWE UKR VAT IMN JEY GGY FRO ALA GIB' }],
  westernEurope: ['Western Europe', 'europe', { box: [-11, 35, 18, 59], iso: 'FRA DEU ESP PRT GBR IRL BEL NLD LUX CHE ITA AUT DNK AND MCO LIE' }],
  nordic: ['Nordic countries', 'europe', { box: [4, 54, 32, 71.5], iso: 'DNK NOR SWE FIN ALA' }],
  sweden: ['Sweden', 'nordic', { iso: 'SWE' }],
  northSweden: ['Northern Sweden', 'sweden', { box: [11.5, 60.6, 24.2, 69.1] }],
  southSweden: ['South Sweden', 'sweden', { box: [10.9, 55.3, 19.2, 61.2] }],
  stockholm: ['Stockholm', 'southSweden', { box: [17.6, 59.1, 18.5, 59.6] }],
  britishIsles: ['British Isles', 'europe', { box: [-10.8, 49.8, 2, 59.5], iso: 'GBR IRL IMN' }],
  britain: ['Great Britain', 'britishIsles', { box: [-8, 49.8, 2, 59.5], iso: 'GBR' }],
  ireland: ['Ireland', 'britishIsles', { iso: 'IRL' }],
  scotland: ['Scotland', 'britain', { box: [-7.6, 54.6, -1.7, 58.8] }],
  centralScotland: ['Central Scotland', 'scotland', { box: [-4.8, 55.75, -2.4, 56.8] }],
  southScotland: ['South Scotland', 'scotland', { box: [-5.2, 54.6, -2, 56.1] }],
  englandMiddle: ['London to Liverpool', 'britain', { box: [-3.3, 51.2, 0.4, 54.1] }],
  lakeDistrict: ['Lake District', 'britain', { box: [-3.7, 54, -2.6, 55] }],
  yorkshire: ['Yorkshire', 'britain', { box: [-2.5, 53.3, 0.2, 54.7] }],
  walesCoal: ['South Wales Coalfield', 'britain', { box: [-3.6, 51.5, -2.9, 51.9] }],
  benelux: ['Benelux', 'europe', { iso: 'BEL NLD LUX' }],
  france: ['France', 'europe', { iso: 'FRA' }],
  germany: ['Germany', 'europe', { iso: 'DEU' }],
  southGermany: ['South Germany', 'germany', { box: [7.2, 47.3, 13.8, 50.5] }],
  bavaria: ['Bavaria', 'southGermany', { box: [9, 47.3, 13.8, 50.5] }],
  switzerland: ['Switzerland', 'europe', { iso: 'CHE' }],
  austria: ['Austria', 'europe', { iso: 'AUT' }],
  czechia: ['Czech Republic', 'europe', { iso: 'CZE' }],
  poland: ['Poland', 'europe', { iso: 'POL' }],
  belarus: ['Belarus', 'europe', { iso: 'BLR' }],
  ukraine: ['Ukraine and Moldova', 'europe', { iso: 'UKR MDA' }],
  iberia: ['Spain and Portugal', 'europe', { iso: 'ESP PRT AND' }],
  italy: ['Italy', 'europe', { iso: 'ITA SMR VAT' }],
  northItaly: ['Northern Italy', 'italy', { box: [6.7, 42.3, 14.3, 46.8] }],
  southItaly: ['Southern Italy', 'italy', { box: [12.1, 37.8, 18.6, 42.6] }],
  sardinia: ['Sardinia', 'italy', { box: [8, 38.8, 9.9, 41.3] }],
  balkans: ['The Balkans', 'europe', { box: [13, 34.8, 30, 48.6], iso: 'ALB BGR BIH GRC HRV HUN KOS MKD MNE ROU SRB SVN' }],

  russia: ['Russia', 'europe asia', { box: [27, 41, 180, 78], iso: 'RUS' }],
  europeanRussia: ['European Russia', 'russia', { box: [28, 43, 65, 69.5] }],

  asia: ['Asia', 'earth', { box: [26, -11, 150, 65], iso: 'AFG ARE ARM AZE BGD BHR BRN BTN CHN CYP GEO HKG IDN IND IRN IRQ ISR JOR JPN KAZ KGZ KHM KOR KWT LAO LBN LKA MAC MDV MMR MNG MYS NPL OMN PAK PHL PRK PSE QAT RUS SAU SGP SYR THA TJK TKM TLS TUR TWN UZB VNM YEM' }],
  middleEast: ['Middle East', 'asia', { box: [25, 12, 64, 43], iso: 'TUR SYR LBN ISR PSE JOR IRQ IRN KWT SAU BHR QAT ARE OMN YEM CYP' }],
  centralAsia: ['Central Asia', 'asia', { iso: 'KAZ KGZ TJK TKM UZB' }],
  southAsia: ['South Asia', 'asia', { iso: 'AFG PAK IND NPL BTN BGD LKA', box: [60, 5, 98, 39] }],
  sriLanka: ['Sri Lanka', 'southAsia', { iso: 'LKA' }],
  china: ['China and Taiwan', 'asia', { iso: 'CHN TWN HKG MAC' }],
  southEastAsia: ['South-East Asia', 'asia', { box: [92, -11, 141, 28], iso: 'MMR THA LAO KHM VNM MYS SGP BRN IDN PHL TLS' }],
  cambodia: ['Cambodia', 'southEastAsia', { iso: 'KHM' }],
  japanKorea: ['Japan and Korea', 'asia', { box: [124, 30, 146, 46], iso: 'JPN KOR PRK' }],
  centralJapan: ['Central Japan', 'japanKorea', { box: [133.8, 33.7, 141.1, 38.5] }],
  kanto: ['Tokyo and the Kanto Plain', 'centralJapan', { box: [138.3, 34.8, 141, 37] }],
  kyushu: ['Kyushu', 'japanKorea', { box: [129.3, 30.9, 132.2, 34.1] }],

  africa: ['Africa', 'earth', { box: [-19, -36, 53, 38], iso: 'AGO BDI BEN BFA BWA CAF CIV CMR COD COG COM CPV DJI DZA EGY ERI ESH ETH GAB GHA GIN GMB GNB GNQ KEN LBR LBY LSO MAR MDG MLI MOZ MRT MUS MWI NAM NER NGA RWA SDN SEN SLE SOL SOM SSD STP SWZ SYC TCD TGO TUN TZA UGA ZAF ZMB ZWE' }],
  westAfrica: ['West Africa', 'africa', { box: [-18, 4, 16, 25], iso: 'SEN GMB GNB GIN SLE LBR CIV MLI BFA GHA TGO BEN NER NGA MRT' }],
  nigeria: ['Nigeria', 'westAfrica', { iso: 'NGA' }],
  eastAfrica: ['East Africa', 'africa', { iso: 'KEN TZA UGA RWA BDI' }],
  nileDelta: ['Nile Delta', 'africa', { box: [29.6, 29.8, 32.8, 31.7] }],
  southernAfrica: ['Southern Africa', 'africa', { box: [11, -35, 41, -8], iso: 'ZAF LSO SWZ NAM BWA ZWE MOZ ZMB MWI AGO' }],
  southAfrica: ['South Africa', 'southernAfrica', { iso: 'ZAF LSO SWZ' }],

  northAmerica: ['North America', 'earth', { box: [-168, 7, -52, 72], iso: 'USA CAN MEX GTM BLZ SLV HND NIC CRI PAN CUB JAM HTI DOM BHS PRI TTO BRB LCA VCT GRD DMA ATG KNA GRL CYM TCA VIR VGB AIA MSR CUW ABW' }],
  canada: ['Canada', 'northAmerica', { box: [-141, 42, -52, 70], iso: 'CAN' }],
  usa: ['United States', 'northAmerica', { box: [-125, 24.5, -66.5, 49.5], iso: 'USA' }],
  westUsa: ['Western USA', 'usa', { box: [-125, 26, -87, 49.3] }],
  eastUsa: ['Eastern USA', 'usa', { box: [-92, 24.8, -69.5, 47] }],
  newEngland: ['New England', 'eastUsa', { box: [-78, 36.6, -69, 45] }],
  kentucky: ['Kentucky and Tennessee', 'eastUsa', { box: [-90.6, 34.6, -81, 39.3] }],
  washington: ['Washington', 'westUsa', { box: [-124.8, 45.4, -116.8, 49.1] }],
  caribbean: ['Mexico and the Caribbean', 'northAmerica', { box: [-118, 7, -59, 33], iso: 'MEX GTM BLZ SLV HND NIC CRI PAN CUB JAM HTI DOM BHS PRI TTO BRB LCA VCT GRD DMA ATG KNA' }],

  southAmerica: ['South America', 'earth', { box: [-83, -56, -34, 13], iso: 'ARG BOL BRA CHL COL ECU GUY PER PRY SUR URY VEN FLK' }],
  brazil: ['Brazil', 'southAmerica', { iso: 'BRA' }],

  oceania: ['Oceania', 'earth', { box: [112, -48, 180, 2], iso: 'AUS NZL PNG FJI SLB VUT NCL WSM TON' }],
  australia: ['Australia', 'oceania', { iso: 'AUS' }],
  newSouthWales: ['New South Wales', 'australia', { box: [140.9, -38, 153.8, -28] }],
  southEastAustralia: ['South-East Australia', 'australia', { box: [137.5, -39.3, 153.8, -27.3] }],
  westernAustralia: ['Western Australia', 'australia', { box: [114, -35.3, 122.5, -28] }],
  newZealand: ['New Zealand', 'oceania', { iso: 'NZL' }],
  otago: ['Otago and Southland', 'newZealand', { box: [166.3, -47, 171.4, -44.3] }]
},
MAPS: {
  'Earth': 'earth', 'Earth (small)': 'earth',
  'Europe': 'europe', 'Europe (large)': 'europe', 'Western Europe': 'westernEurope', 'Nordic Countries': 'nordic', 'Sweden': 'sweden', 'Sweden (small)': 'sweden', 'Northern Sweden': 'northSweden', 'South Sweden': 'southSweden', 'South Sweden (cards)': 'southSweden',
  'Stockholm': 'stockholm', 'Large Stockholm': 'stockholm', 'Greater Stockholm (warped)': 'stockholm', 'British Isles': 'britishIsles', 'Great Britain': 'britain', 'Ireland': 'ireland', 'Scotland': 'scotland', 'Central Scotland': 'centralScotland', 'South Scotland': 'southScotland',
  'Southern England (1979)': 'englandMiddle', 'London and Liverpool': 'englandMiddle', 'Lake District': 'lakeDistrict', 'Yorkshire': 'yorkshire', 'South Wales Coalfield (East)': 'walesCoal',
  'Benelux': 'benelux', 'France and Benelux': 'france', 'France (sheet FR)': 'france', 'Germany': 'germany', 'South Germany': 'southGermany', 'Bavaria': 'bavaria', 'Switzerland': 'switzerland', 'Austria': 'austria',
  'Czech Republic': 'czechia', 'Poland': 'poland', 'Belarus': 'belarus', 'Ukraine and Moldova': 'ukraine', 'Spain and Portugal': 'iberia', 'Italy': 'italy', 'Northern Italy': 'northItaly', 'Southern Italy': 'southItaly', 'Sardinia': 'sardinia', 'The Balkans': 'balkans',
  'Russia': 'russia', 'European Russia': 'europeanRussia',
  'Asia': 'asia', 'Asia (large)': 'asia', 'The Middle East': 'middleEast', 'Central Asia': 'centralAsia', 'South Asia': 'southAsia', 'Sri Lanka': 'sriLanka', 'China and Taiwan': 'china', 'South-East Asia': 'southEastAsia', 'Cambodia': 'cambodia',
  'Japan and Korea': 'japanKorea', 'Central Japan': 'centralJapan', 'Tokyo and the Kanto Plain': 'kanto', 'Kyushu': 'kyushu',
  'Africa': 'africa', 'Africa (continent)': 'africa', 'Africa (large)': 'africa', 'West Africa': 'westAfrica', 'Nigeria': 'nigeria', 'East Africa': 'eastAfrica', 'Nile Delta': 'nileDelta', 'Southern Africa': 'southernAfrica', 'South Africa (A)': 'southAfrica', 'South Africa (B)': 'southAfrica',
  'North America': 'northAmerica', 'North America (large)': 'northAmerica', 'Canada': 'canada', 'United States': 'usa', 'Western USA': 'westUsa', 'Eastern USA': 'eastUsa', 'New England': 'newEngland', 'Kentucky and Tennessee': 'kentucky', 'Washington': 'washington', 'Mexico and the Caribbean': 'caribbean',
  'South America': 'southAmerica', 'South America (large)': 'southAmerica', 'Brazil': 'brazil',
  'Oceania': 'oceania', 'Australia': 'australia', 'New South Wales': 'newSouthWales', 'South-East Australia': 'southEastAustralia', 'Western Australia': 'westernAustralia', 'New Zealand': 'newZealand', 'Otago and Southland': 'otago',
  'Canterbury': 'newZealand'
}
};
