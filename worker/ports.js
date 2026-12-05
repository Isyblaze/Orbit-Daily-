// Nordic/Baltic ports for the ship round: UN/LOCODE, name, [lat, lon].
export const PORTS = [
  ['FIHEL', 'Helsinki', [60.17, 24.95]], ['FIHKO', 'Hanko', [59.82, 22.97]], ['FITKU', 'Turku', [60.43, 22.22]], ['FIKTK', 'Kotka', [60.47, 26.95]],
  ['FIRAU', 'Rauma', [61.13, 21.5]], ['FIOUL', 'Oulu', [65.01, 25.47]], ['FIVAA', 'Vaasa', [63.1, 21.62]], ['FIKOK', 'Kokkola', [63.84, 23.13]],
  ['EETLL', 'Tallinn', [59.44, 24.75]], ['EEMUG', 'Muuga', [59.5, 24.96]], ['SESTO', 'Stockholm', [59.33, 18.07]], ['SEGOT', 'Gothenburg', [57.7, 11.97]],
  ['SEMMA', 'Malmö', [55.6, 13.0]], ['SELLA', 'Luleå', [65.58, 22.15]], ['SENRK', 'Norrköping', [58.59, 16.19]], ['DEKEL', 'Kiel', [54.32, 10.14]],
  ['DEROS', 'Rostock', [54.09, 12.14]], ['DELBC', 'Lübeck', [53.87, 10.69]], ['PLGDN', 'Gdańsk', [54.35, 18.65]], ['PLGDY', 'Gdynia', [54.52, 18.54]],
  ['LVRIX', 'Riga', [56.95, 24.1]], ['LTKLJ', 'Klaipėda', [55.71, 21.13]], ['DKCPH', 'Copenhagen', [55.68, 12.6]], ['NOOSL', 'Oslo', [59.9, 10.74]], ['RULED', 'St Petersburg', [59.93, 30.2]],
];
export const portById = new Map(PORTS.map((p) => [p[0], p]));
const norm = (s) => String(s || '').toUpperCase().normalize('NFD').replace(/[^A-Z]/g, '');
/** Map a free-text AIS destination ("FI HEL", "HELSINKI >> TALLINN") to a LOCODE; first hit wins. */
export function parseDestination(raw) {
  const text = String(raw || '').toUpperCase(); const compact = norm(text);
  if (!compact) return null;
  const first = norm(text.split(/>|-|=|,|\/|;/)[0]);
  for (const [id, name] of PORTS) if (first === id || first.startsWith(id) || first === norm(name)) return id;
  for (const [id, name] of PORTS) if (compact.includes(id) || (norm(name).length > 4 && compact.includes(norm(name)))) return id;
  return null;
}
