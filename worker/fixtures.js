// Recorded fallback rounds, used when a live feed is down or no KV is bound. Three full puzzles, rotated by day.
const ports = (ids) => ids.map(([id, name]) => ({ id, name }));
export const FALLBACK = [
  [{ type: 'plane', pos: [48.2, 11.9], clues: { callsign: 'DLH4XK', aircraft: 'A320', altitudeFt: 36000, speedKt: 440, headingDeg: 85 }, answer: 'DE', source: 'recorded' },
   { type: 'quake', pos: [-20.4, -69.1], clues: { place: '45 km SW of Iquique, Chile', depthKm: 35, utc: '2026-11-02T04:18:00.000Z' }, answer: 4.6, source: 'recorded' },
   { type: 'ship', pos: [59.6, 23.5], clues: { name: 'FINNLADY', speedKn: 17.2, courseDeg: 80, shipType: 60, draughtM: 6.5 }, options: ports([['EETLL', 'Tallinn'], ['FIHEL', 'Helsinki'], ['SESTO', 'Stockholm'], ['DEKEL', 'Kiel']]), answer: 'FIHEL', source: 'recorded' }],
  [{ type: 'plane', pos: [36.5, -97.2], clues: { callsign: 'AAL2217', aircraft: 'B738', altitudeFt: 34000, speedKt: 455, headingDeg: 270 }, answer: 'US', source: 'recorded' },
   { type: 'quake', pos: [38.2, 142.4], clues: { place: '80 km E of Ishinomaki, Japan', depthKm: 28, utc: '2026-10-21T13:02:00.000Z' }, answer: 5.2, source: 'recorded' },
   { type: 'ship', pos: [55.1, 13.8], clues: { name: 'BALTIC CARRIER', speedKn: 12.4, courseDeg: 250, shipType: 70, draughtM: 8.1 }, options: ports([['DEROS', 'Rostock'], ['PLGDY', 'Gdynia'], ['LVRIX', 'Riga'], ['SEMMA', 'Malmö']]), answer: 'DEROS', source: 'recorded' }],
  [{ type: 'plane', pos: [-23.5, 133.0], clues: { callsign: 'QFA932', aircraft: 'B789', altitudeFt: 38000, speedKt: 480, headingDeg: 310 }, answer: 'AU', source: 'recorded' },
   { type: 'quake', pos: [-6.2, 130.5], clues: { place: 'Banda Sea', depthKm: 120, utc: '2026-11-18T22:40:00.000Z' }, answer: 5.8, source: 'recorded' },
   { type: 'ship', pos: [63.9, 21.2], clues: { name: 'BOTHNIA', speedKn: 11.0, courseDeg: 165, shipType: 70, draughtM: 6.0 }, options: ports([['FIVAA', 'Vaasa'], ['SELLA', 'Luleå'], ['FIOUL', 'Oulu'], ['FIRAU', 'Rauma']]), answer: 'FIRAU', source: 'recorded' }],
];
