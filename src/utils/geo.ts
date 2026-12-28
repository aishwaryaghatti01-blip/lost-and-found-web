// Location helpers used to track lost and found items by a user-entered place.

// A known place from the seed dataset or the campus map.
export interface KnownPlace {
  name: string;                    // Display name shown to the user
  coordinates: [number, number];   // [latitude, longitude]
  aliases: string[];               // Extra words that match this place
}

// Known places used to turn a typed place name into map coordinates.
// They are real places on and around the IISc campus in Bengaluru.
export const KNOWN_PLACES: KnownPlace[] = [
  { name: 'JRD Tata Memorial Library, 2nd Floor Reading Hall', coordinates: [13.01625, 77.56579], aliases: ['library', 'tata library', 'jrd', 'reading hall', 'study area'] },
  { name: 'Tata Memorial Club Lounge', coordinates: [13.01805, 77.56499], aliases: ['tata memorial club', 'club lounge', 'student union', 'union lounge'] },
  { name: 'IISc Gymkhana Sports Centre', coordinates: [13.01602, 77.56115], aliases: ['gymkhana', 'gym', 'sports centre', 'sports center', 'sports'] },
  { name: 'IISc Gymkhana Front Desk', coordinates: [13.01597, 77.56125], aliases: ['fitness lobby', 'gym front desk', 'front desk', 'locker'] },
  { name: 'Coffee Club Café Courtyard, IISc', coordinates: [13.01894, 77.57080], aliases: ['coffee club', 'coffee house', 'cafe', 'café', 'courtyard'] },
  { name: 'IISc Security Gate Kiosk B', coordinates: [13.01441, 77.56776], aliases: ['security gate', 'security kiosk', 'security', 'kiosk'] },
  { name: 'Gymkhana Grounds Lawn', coordinates: [13.01635, 77.56044], aliases: ['gymkhana grounds', 'grounds', 'lawn', 'football ground', 'oval'] },
  { name: 'IISc Main Gate Walkway', coordinates: [13.01431, 77.56583], aliases: ['main gate', 'gate walkway', 'entrance', 'walkway'] },
  { name: 'IISc Nursery Nature Trail', coordinates: [13.01979, 77.56863], aliases: ['nursery', 'nature trail', 'trail', 'arboretum'] },
  { name: 'Nursery Grove & CV Raman Road Corner', coordinates: [13.02060, 77.56960], aliases: ['nursery grove', 'grove', 'cv raman road', 'eucalyptus', 'arboretum grove'] },
  { name: 'Electrical Engineering Block, Room 102', coordinates: [13.01507, 77.57100], aliases: ['electrical engineering', 'ee block', 'engineering block', 'engineering center'] },
  { name: 'Electrical Engineering Courtyard', coordinates: [13.01545, 77.57080], aliases: ['electrical engineering courtyard', 'ee courtyard', 'courtyard', 'ee building'] },
];

// More real places on the IISc campus, from OpenStreetMap. They are used to
// place a reported pin when the typed place is not one of the known places above.
export const CAMPUS_LANDMARKS: KnownPlace[] = [
  { name: 'Indian Institute of Science (IISc) Campus', coordinates: [13.02087, 77.56565], aliases: ['iisc', 'indian institute of science', 'iisc campus', 'campus', 'institute'] },
  { name: 'Main Building', coordinates: [13.01692, 77.56716], aliases: ['main building', 'administration', 'admin building', 'admin block'] },
  { name: 'JRD Tata Auditorium', coordinates: [13.02948, 77.56386], aliases: ['auditorium', 'jrd auditorium', 'tata auditorium'] },
  { name: 'Kabini Canteen', coordinates: [13.01625, 77.56489], aliases: ['kabini canteen', 'kabini', 'canteen'] },
  { name: 'Mess A', coordinates: [13.01896, 77.56252], aliases: ['mess a'] },
  { name: 'Mess B', coordinates: [13.01885, 77.56293], aliases: ['mess b'] },
  { name: 'Mess C and Mess D', coordinates: [13.01625, 77.56341], aliases: ['mess c and mess d', 'mess c', 'mess d'] },
  { name: 'Nesara Restaurant', coordinates: [13.01663, 77.56494], aliases: ['nesara', 'nesara restaurant'] },
  { name: 'One More Coffee', coordinates: [13.01596, 77.56226], aliases: ['one more coffee'] },
  { name: 'Health Centre', coordinates: [13.01577, 77.5638], aliases: ['health centre', 'health center', 'infirmary', 'clinic', 'hospital'] },
  { name: 'Main Guest House', coordinates: [13.02164, 77.5685], aliases: ['guest house', 'main guest house'] },
  { name: 'Jawahar Visitors House', coordinates: [13.01671, 77.55952], aliases: ['visitors house', 'jawahar visitors house'] },
  { name: 'New Hostel Complex - Block 1', coordinates: [13.01921, 77.56228], aliases: ['hostel block 1', 'new hostel block 1', 'hostel complex block 1'] },
  { name: 'New Hostel Complex - Block 2', coordinates: [13.01909, 77.56315], aliases: ['hostel block 2', 'new hostel block 2', 'hostel complex block 2'] },
  { name: 'New Boys Hostel', coordinates: [13.0165, 77.56281], aliases: ['boys hostel', 'new boys hostel'] },
  { name: 'New Girls Hostel', coordinates: [13.01633, 77.56387], aliases: ['new girls hostel', 'girls hostel'] },
  { name: 'Jindal Hostel', coordinates: [13.01783, 77.56387], aliases: ['jindal hostel', 'jindal'] },
  { name: 'Hostel Office', coordinates: [13.01638, 77.56515], aliases: ['hostel office'] },
  { name: 'BPCL Hostel', coordinates: [13.01733, 77.56379], aliases: ['bpcl hostel', 'bpcl'] },
  { name: 'Post Doctoral (PD) Block', coordinates: [13.01604, 77.55964], aliases: ['pd block', 'post doctoral block'] },
  { name: 'C Block', coordinates: [13.01731, 77.56439], aliases: ['c block'] },
  { name: 'E-Block', coordinates: [13.016, 77.56492], aliases: ['e block'] },
  { name: 'N-Block', coordinates: [13.01702, 77.56213], aliases: ['n block'] },
  { name: 'P Block', coordinates: [13.01699, 77.55913], aliases: ['p block'] },
  { name: 'R-Block', coordinates: [13.01739, 77.56132], aliases: ['r block'] },
  { name: 'U-Block', coordinates: [13.01694, 77.56414], aliases: ['u block'] },
  { name: 'Ashwini (LA-Block)', coordinates: [13.01728, 77.56333], aliases: ['ashwini', 'la block'] },
  { name: 'Bharani (LB-Block)', coordinates: [13.01838, 77.56335], aliases: ['bharani', 'lb block'] },
  { name: 'Krithika (LK-Block)', coordinates: [13.01782, 77.56325], aliases: ['krithika', 'lk block'] },
  { name: 'Rohini (LR-Block)', coordinates: [13.01849, 77.56372], aliases: ['rohini', 'lr block'] },
  { name: 'Mrigasira (LM-Block)', coordinates: [13.0182, 77.56279], aliases: ['mrigasira', 'lm block'] },
  { name: 'Department of Computer Science and Automation', coordinates: [13.01516, 77.57042], aliases: ['computer science and automation', 'computer science', 'cs department', 'csa'] },
  { name: 'Department of Electrical Communication Engineering', coordinates: [13.02301, 77.56586], aliases: ['electrical communication engineering', 'electrical communication', 'ece department', 'ece'] },
  { name: 'Department of Electronic Systems Engineering', coordinates: [13.01858, 77.57082], aliases: ['electronic systems engineering', 'electronic systems', 'dese'] },
  { name: 'Mechanical Engineering', coordinates: [13.01563, 77.57201], aliases: ['mechanical engineering', 'mechanical department', 'mechanical'] },
  { name: 'Civil Engineering', coordinates: [13.01554, 77.57006], aliases: ['civil engineering', 'civil department', 'civil'] },
  { name: 'Chemical Engineering', coordinates: [13.01694, 77.56972], aliases: ['chemical engineering', 'chemical department'] },
  { name: 'Department of Mathematics', coordinates: [13.01837, 77.57006], aliases: ['department of mathematics', 'mathematics', 'maths department', 'maths'] },
  { name: 'Old Physics Building', coordinates: [13.01705, 77.56573], aliases: ['physics', 'physics department', 'old physics building'] },
  { name: 'Department of Materials Engineering', coordinates: [13.01499, 77.56948], aliases: ['materials engineering', 'materials department'] },
  { name: 'Department of Management Studies', coordinates: [13.01399, 77.56965], aliases: ['management studies', 'mba department', 'dms'] },
  { name: 'Department of Computational and Data Sciences', coordinates: [13.01657, 77.57095], aliases: ['computational and data sciences', 'data sciences', 'cds'] },
  { name: 'Supercomputer Education and Research Centre', coordinates: [13.01656, 77.57073], aliases: ['supercomputer education and research centre', 'supercomputer centre', 'supercomputer', 'serc'] },
  { name: 'Centre for Nano Science and Engineering', coordinates: [13.02387, 77.56506], aliases: ['nano science and engineering', 'nano science', 'nano centre', 'cense'] },
  { name: 'Centre for Ecological Sciences', coordinates: [13.02331, 77.56374], aliases: ['ecological sciences', 'ces'] },
  { name: 'Centre for Atmospheric and Oceanic Sciences', coordinates: [13.01933, 77.57065], aliases: ['atmospheric and oceanic sciences', 'atmospheric sciences', 'caos'] },
  { name: 'Molecular Biophysics', coordinates: [13.0177, 77.56971], aliases: ['molecular biophysics', 'biophysics'] },
  { name: 'Organic Chemistry', coordinates: [13.01641, 77.56825], aliases: ['organic chemistry'] },
  { name: 'Inorganic and Physical Chemistry', coordinates: [13.01686, 77.56827], aliases: ['inorganic and physical chemistry', 'inorganic chemistry', 'physical chemistry'] },
  { name: 'Solid State and Structural Chemistry Unit', coordinates: [13.01645, 77.56951], aliases: ['solid state and structural chemistry unit', 'solid state chemistry', 'sscu'] },
  { name: 'Centre for Product Design and Manufacturing (CPDM)', coordinates: [13.01512, 77.56812], aliases: ['product design and manufacturing', 'product design', 'cpdm'] },
  { name: 'Computer Aided Design Laboratory', coordinates: [13.01841, 77.57073], aliases: ['computer aided design laboratory', 'computer aided design', 'cad lab'] },
  { name: 'Instrumentation and Applied Physics', coordinates: [13.01574, 77.56942], aliases: ['instrumentation and applied physics', 'applied physics', 'instrumentation'] },
  { name: 'Materials Research Centre', coordinates: [13.01649, 77.57003], aliases: ['materials research centre', 'materials research center', 'mrc'] },
  { name: 'Divecha Centre for Climate Change', coordinates: [13.01926, 77.57073], aliases: ['divecha centre for climate change', 'divecha', 'climate change'] },
  { name: 'Centre for Cryogenic Technology', coordinates: [13.01682, 77.56539], aliases: ['cryogenic technology', 'cryogenic'] },
  { name: 'Advanced Facility for Microscopy and Microanalysis', coordinates: [13.01837, 77.5684], aliases: ['microscopy and microanalysis', 'microscopy', 'afmm'] },
  { name: 'Archives and Publication Cell', coordinates: [13.01941, 77.56509], aliases: ['archives and publication cell', 'archives'] },
  { name: 'Faculty Club', coordinates: [13.0194, 77.56448], aliases: ['faculty club'] },
  { name: 'Amenities Hall', coordinates: [13.01856, 77.56453], aliases: ['amenities hall', 'amenities'] },
  { name: 'Student Amenities Centre', coordinates: [13.01456, 77.56087], aliases: ['student amenities centre', 'student amenities center', 'student amenities'] },
  { name: 'Raja Ramannah Students Activities Centre', coordinates: [13.01452, 77.56081], aliases: ['student activities centre', 'student activities center', 'raja ramannah'] },
  { name: 'Student Council Office', coordinates: [13.01795, 77.56615], aliases: ['student council office', 'student council'] },
  { name: 'Office of International Relations', coordinates: [13.0186, 77.56611], aliases: ['international relations', 'oir'] },
  { name: 'Undergraduate Office', coordinates: [13.0156, 77.56518], aliases: ['undergraduate office'] },
  { name: 'Centre for Campus Management and Development', coordinates: [13.01503, 77.56522], aliases: ['campus management and development', 'campus management', 'ccmd'] },
  { name: 'Gymkhana Cricket Ground', coordinates: [13.01527, 77.56158], aliases: ['cricket ground', 'cricket'] },
  { name: 'Gymkhana Hockey Ground', coordinates: [13.01581, 77.56049], aliases: ['hockey ground', 'hockey'] },
  { name: 'Gymkhana Tennis Court', coordinates: [13.01629, 77.56131], aliases: ['tennis court', 'tennis'] },
  { name: 'TMC Ground', coordinates: [13.01779, 77.5645], aliases: ['tmc ground'] },
  { name: 'Central Purchase and Stores', coordinates: [13.01738, 77.56598], aliases: ['central purchase and stores', 'purchase and stores'] },
  { name: 'Tata Book Store', coordinates: [13.01468, 77.56815], aliases: ['tata book store', 'book store', 'bookstore'] },
  { name: 'Canara Bank', coordinates: [13.01694, 77.56451], aliases: ['canara bank'] },
  { name: 'State Bank of India', coordinates: [13.01832, 77.56455], aliases: ['state bank of india', 'state bank', 'sbi'] },
  { name: 'Kendriya Vidyalaya IISc', coordinates: [13.0183, 77.5599], aliases: ['kendriya vidyalaya', 'kv iisc', 'school'] },
  { name: 'D Gate', coordinates: [13.02427, 77.56275], aliases: ['d gate'] },
];

// India-only map limits, shared by the Leaflet and Mappls map views.
// Bounds order is [[south, west], [north, east]] in [lat, lng].
export const INDIA_BOUNDS: [[number, number], [number, number]] = [[6.5, 68.0], [37.5, 97.5]];
// Default map center (the IISc campus in Bengaluru) and campus overview zoom for Leaflet.
export const DEFAULT_MAP_CENTER: [number, number] = [13.0168, 77.5665];
export const DEFAULT_MAP_ZOOM = 15;
// Mappls counts zoom levels from a 512 px world, one level less than Leaflet.
export const MAPPLS_DEFAULT_ZOOM = DEFAULT_MAP_ZOOM - 1;
// Zoomed-out limit for Mappls: full India in view. Leaflet gets the same from the bounds.
export const MAPPLS_INDIA_ZOOM = 3;

// Keep a map center inside the India bounds.
export function clampToIndia(coords: [number, number]): [number, number] {
  const [[south, west], [north, east]] = INDIA_BOUNDS;
  return [
    Math.min(Math.max(coords[0], south), north),
    Math.min(Math.max(coords[1], west), east),
  ];
}

// True when the coordinates are valid numbers inside the India bounds.
export function isInsideIndia(coords: [number, number]): boolean {
  const [[south, west], [north, east]] = INDIA_BOUNDS;
  const [lat, lng] = coords;
  return Number.isFinite(lat) && Number.isFinite(lng) && lat >= south && lat <= north && lng >= west && lng <= east;
}

// Parse a "lat, lng" pair typed by the user. Returns null when the text is not a valid pair.
export function parseCoordinates(text: string): [number, number] | null {
  const match = text.trim().match(/^(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return [lat, lng];
}

// True when the typed phrase appears in the text as one or more whole words.
function containsPhrase(text: string, phrase: string): boolean {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`).test(text);
}

// Find the best matching place for typed text. Known places win ties over the
// extra campus landmarks. A full name or alias beats a phrase inside the text,
// and a phrase inside the text beats a partial name while the user types.
function findKnownPlace(query: string): KnownPlace | null {
  const text = query.toLowerCase().replace(/\s+/g, ' ').trim();
  if (!text) return null;
  let best: { place: KnownPlace; score: number } | null = null;
  for (const place of [...KNOWN_PLACES, ...CAMPUS_LANDMARKS]) {
    const keys = [place.name.toLowerCase(), ...place.aliases];
    for (const key of keys) {
      if (text === key) {
        if (!best || best.score < 1000) best = { place, score: 1000 };
        continue;
      }
      if (key.length >= 3 && containsPhrase(text, key)) {
        const score = 50 + key.length;
        if (!best || score > best.score) best = { place, score };
        continue;
      }
      if (text.length >= 3 && key.includes(text)) {
        const score = 20 + text.length;
        if (!best || score > best.score) best = { place, score };
      }
    }
  }
  return best ? best.place : null;
}

// Resolve user text into map coordinates. Accepts "lat, lng" or a known place name.
export function resolveLocation(text: string): { coordinates: [number, number]; label: string } | null {
  const query = text.trim().toLowerCase();
  if (!query) return null;

  // 1. Direct latitude, longitude input
  const coords = parseCoordinates(query);
  if (coords) return { coordinates: coords, label: `${coords[0].toFixed(4)}, ${coords[1].toFixed(4)}` };

  // 2. Known place or campus landmark name
  const place = findKnownPlace(query);
  if (place) return { coordinates: place.coordinates, label: place.name };

  return null;
}

// One map search result, before ranking. Both search services give the same shape.
interface PlaceCandidate {
  name: string;                    // Name of the place, road, or area
  address: string;                 // Full address text from the search service
  coordinates: [number, number];   // [latitude, longitude]
  kind: 'poi' | 'area' | 'road' | 'other'; // Shop or landmark, area, road, or other
  distanceKm: number;              // Distance from the default campus center, used on ties
}

// Filler words that do not help to tell places apart in a search
const SEARCH_STOP_WORDS = new Set(['a', 'an', 'and', 'at', 'behind', 'by', 'in', 'near', 'next', 'of', 'on', 'opposite', 'the', 'to']);
// Area words that are too common to pick a place on their own
const GENERIC_AREA_WORDS = new Set(['district', 'dist', 'taluk', 'tehsil', 'state', 'zone', 'locality', 'suburb', 'block', 'area', 'city', 'town', 'village']);
// Older or alternate spellings, mapped to the name the maps use
const WORD_ALIASES: Record<string, string> = {
  bangalore: 'bengaluru',
  bangaluru: 'bengaluru',
  banglore: 'bengaluru',
  bombay: 'mumbai',
  madras: 'chennai',
  calcutta: 'kolkata',
  mysore: 'mysuru',
  mangalore: 'mangaluru',
  hubli: 'hubballi',
  belgaum: 'belagavi',
  gulbarga: 'kalaburagi',
  baroda: 'vadodara',
  poona: 'pune',
  trivandrum: 'thiruvananthapuram',
  cochin: 'kochi',
  benares: 'varanasi',
  allahabad: 'prayagraj',
};

// Lowercase words of a text, without punctuation and filler words
function searchWords(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(word => word.length > 0 && !SEARCH_STOP_WORDS.has(word))
    .map(word => WORD_ALIASES[word] ?? word);
}

// Rough distance in kilometers between two points on the map
function roughDistanceKm(from: [number, number], to: [number, number]): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(to[0] - from[0]);
  const dLng = toRad(to[1] - from[1]);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(from[0])) * Math.cos(toRad(to[0])) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Score how well one search result answers the typed text. A result whose name
// holds the typed words beats a result that only matches in its address.
function scoreCandidate(
  candidate: PlaceCandidate,
  queryWords: string[],
  queryText: string,
  roadQuery: boolean,
  areaQuery: boolean,
): number {
  const nameText = searchWords(candidate.name).join(' ');
  if (!nameText) return -1;

  let score = 0;
  if (nameText === queryText) {
    score = 100;
  } else if (nameText.length >= 3 && queryText.includes(nameText)) {
    // The typed text holds the full place name, for example "Mantri Square Bengaluru"
    score = 80;
  } else if (queryText.length >= 3 && nameText.includes(queryText)) {
    // The place name holds the typed text, for example "Mantri Square Sampige Road"
    score = 70;
  } else {
    const nameWords = nameText.split(' ');
    const matchedNameWords = nameWords.filter(word => queryWords.includes(word)).length;
    const matchedQueryWords = queryWords.filter(word => nameText.includes(word));
    // The name must share at least one whole word with the typed text. When the
    // text asks for an area (for example "Dharwad district"), a match on the bare
    // area word alone is not enough.
    const specificMatches = areaQuery
      ? matchedQueryWords.filter(word => !GENERIC_AREA_WORDS.has(word))
      : matchedQueryWords;
    if (matchedNameWords === 0 || specificMatches.length === 0) return -1;
    score = 60 * (matchedNameWords / nameWords.length) * (matchedQueryWords.length / queryWords.length);
  }

  // Hint words in the address, such as a city or area, help to pick the right branch
  const addressText = searchWords(candidate.address).join(' ');
  const hints = queryWords.filter(word => !nameText.includes(word) && addressText.includes(word)).length;
  score += Math.min(hints, 2) * 8;

  // Prefer shops, colleges, and areas over roads, unless a road is asked for.
  // An area word such as "district" makes areas win over named places.
  if (candidate.kind === 'road') score += roadQuery ? 10 : -5;
  else if (candidate.kind === 'poi') score += roadQuery ? 0 : 6;
  else if (candidate.kind === 'area') score += areaQuery ? 25 : roadQuery ? 0 : 5;
  else score += 2;

  // On a tie, prefer a place near the campus in Bengaluru
  score -= Math.min(candidate.distanceKm, 50) * 0.1;
  return score;
}

// One Nominatim search result
interface NominatimPlace {
  lat?: string;
  lon?: string;
  name?: string;
  display_name?: string;
  category?: string;
}

// Turn a Nominatim search result into a place candidate
function toNominatimCandidate(raw: NominatimPlace): PlaceCandidate | null {
  if (!raw || typeof raw !== 'object') return null;
  const coordinates: [number, number] = [Number(raw.lat), Number(raw.lon)];
  if (!isInsideIndia(coordinates)) return null;
  const display = (raw.display_name ?? '').trim();
  const name = (raw.name ?? '').trim() || display.split(',')[0]?.trim() || '';
  if (!name) return null;
  const category = raw.category ?? '';
  let kind: PlaceCandidate['kind'] = 'other';
  if (category === 'highway') kind = 'road';
  else if (category === 'place' || category === 'boundary') kind = 'area';
  else if (['amenity', 'shop', 'tourism', 'leisure', 'office', 'building', 'historic', 'craft', 'healthcare', 'man_made'].includes(category)) kind = 'poi';
  return { name, address: display, coordinates, kind, distanceKm: roughDistanceKm(DEFAULT_MAP_CENTER, coordinates) };
}

// One Photon search result
interface PhotonFeature {
  geometry?: { coordinates?: [number, number] };
  properties?: {
    name?: string;
    street?: string;
    housenumber?: string;
    locality?: string;
    district?: string;
    city?: string;
    county?: string;
    state?: string;
    postcode?: string;
    country?: string;
    osm_key?: string;
    type?: string;
  };
}

// Turn a Photon search result into a place candidate
function toPhotonCandidate(feature: PhotonFeature): PlaceCandidate | null {
  const props = feature?.properties;
  const position = feature?.geometry?.coordinates;
  if (!props || !Array.isArray(position) || position.length < 2) return null;
  const coordinates: [number, number] = [Number(position[1]), Number(position[0])];
  if (!isInsideIndia(coordinates)) return null;
  const name = (props.name ?? '').trim() || [props.housenumber, props.street].filter(Boolean).join(' ').trim();
  if (!name) return null;
  const address = [props.street, props.housenumber, props.locality, props.district, props.city, props.county, props.state, props.postcode, props.country]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join(', ');
  const key = props.osm_key ?? '';
  const type = props.type ?? '';
  let kind: PlaceCandidate['kind'] = 'other';
  if (key === 'highway' || type === 'street') kind = 'road';
  else if (key === 'place' || key === 'boundary' || ['city', 'district', 'county', 'state', 'locality', 'region'].includes(type)) kind = 'area';
  else if (['shop', 'amenity', 'tourism', 'leisure', 'office', 'craft', 'healthcare', 'building', 'historic'].includes(key)) kind = 'poi';
  return { name, address, coordinates, kind, distanceKm: roughDistanceKm(DEFAULT_MAP_CENTER, coordinates) };
}

// Look up a typed shop, college, district, area, or road name. Queries two free
// OpenStreetMap search services (Nominatim and Photon) and ranks all results,
// so a name match beats an address-only match. Results stay inside India, with
// places near the Bengaluru campus winning ties. Returns null when nothing
// matches or the lookup fails, so the form can offer the map picker instead.
export async function geocodeLocation(
  text: string,
  signal?: AbortSignal,
): Promise<{ coordinates: [number, number]; label: string } | null> {
  const query = text.trim();
  const queryWords = searchWords(query);
  if (query.length < 3 || queryWords.length === 0) return null;

  // Stop waiting when the lookups take too long
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8000);
  const onAbort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  else signal?.addEventListener('abort', onAbort);

  // Fetch JSON, or null when the service fails
  const fetchJson = async (url: string): Promise<unknown> => {
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!response.ok) return null;
    return response.json();
  };

  try {
    const encoded = encodeURIComponent(query);
    // Nominatim knows roads, districts, and many named places in India
    const nominatimUrl =
      'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&countrycodes=in&accept-language=en&addressdetails=1' +
      `&viewbox=77.40,13.20,77.80,12.85&q=${encoded}`;
    // Photon knows shops, malls, colleges, and other points of interest
    const photonUrl =
      'https://photon.komoot.io/api/?limit=10&lang=en&lat=13.0168&lon=77.5665&bbox=68.0,6.5,97.5,37.5' +
      `&q=${encoded}`;

    const [nominatim, photon] = await Promise.allSettled([fetchJson(nominatimUrl), fetchJson(photonUrl)]);
    const candidates: PlaceCandidate[] = [];
    if (nominatim.status === 'fulfilled' && Array.isArray(nominatim.value)) {
      for (const raw of nominatim.value as NominatimPlace[]) {
        const candidate = toNominatimCandidate(raw);
        if (candidate) candidates.push(candidate);
      }
    }
    if (photon.status === 'fulfilled' && photon.value && typeof photon.value === 'object') {
      const features = (photon.value as { features?: PhotonFeature[] }).features;
      if (Array.isArray(features)) {
        for (const feature of features) {
          const candidate = toPhotonCandidate(feature);
          if (candidate) candidates.push(candidate);
        }
      }
    }
    if (candidates.length === 0) return null;

    const queryText = queryWords.join(' ');
    const roadQuery = /\b(road|rd|street|marg|avenue|ave|lane|cross|path|highway|flyover)\b/.test(queryText);
    const areaQuery = /\b(district|dist|state|city|town|village|taluk|tehsil|area|locality|suburb|block|zone)\b/.test(queryText);
    let best: { candidate: PlaceCandidate; score: number } | null = null;
    for (const candidate of candidates) {
      const score = scoreCandidate(candidate, queryWords, queryText, roadQuery, areaQuery);
      if (score > 0 && (!best || score > best.score)) best = { candidate, score };
    }
    if (!best) return null;
    return { coordinates: best.candidate.coordinates, label: best.candidate.name };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

// A place read from the map for a chosen pin
interface ReverseGeocodeResult {
  label: string;   // Short place name, used as the location text
  address: string; // Full address text shown under the map
}

// Read the place at the given map coordinates (Nominatim reverse lookup). The
// result prefers the name of the building, shop, or road at the pin, then the
// area around it. Returns null when the lookup fails.
export async function reverseGeocodeLocation(
  coordinates: [number, number],
  signal?: AbortSignal,
): Promise<ReverseGeocodeResult | null> {
  if (!isInsideIndia(coordinates)) return null;
  const [lat, lng] = coordinates;

  // Stop waiting when the lookup takes too long
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8000);
  const onAbort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  else signal?.addEventListener('abort', onAbort);

  try {
    const url =
      'https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language=en' +
      `&lat=${lat.toFixed(6)}&lon=${lng.toFixed(6)}`;
    const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
    if (!response.ok) return null;
    const data = (await response.json()) as {
      name?: string;
      display_name?: string;
      address?: Record<string, string>;
      error?: string;
    };
    if (!data || data.error) return null;
    const address = data.address ?? {};
    const roadLine = [address.house_number, address.road].filter(Boolean).join(' ').trim();
    const primary =
      (data.name ?? '').trim() ||
      address.amenity ||
      address.shop ||
      address.building ||
      address.leisure ||
      address.tourism ||
      address.office ||
      address.historic ||
      address.healthcare ||
      address.residential ||
      roadLine ||
      address.neighbourhood ||
      address.suburb ||
      address.city_district ||
      address.city ||
      address.town ||
      address.village ||
      address.county ||
      address.state ||
      'Selected point';
    const area =
      address.neighbourhood ||
      address.suburb ||
      address.city_district ||
      address.city ||
      address.town ||
      address.village ||
      address.county;
    const label = area && !primary.toLowerCase().includes(area.toLowerCase()) ? `${primary}, ${area}` : primary;
    return { label, address: (data.display_name ?? label).trim() };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', onAbort);
  }
}

// Format a kilometer distance for display.
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(2)} km`;
}

// Build a unique id for a newly reported item. Time alone is not enough,
// because two reports can be created in the same millisecond.
let reportIdCounter = 0;

// Return a new item id for a report, without touching any stored data.
export function createReportId(): string {
  const stamp = Date.now();
  return `item-${stamp}-${++reportIdCounter}`;
}
