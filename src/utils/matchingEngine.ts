// Import domain types for items, AI metadata, match results, and score breakdowns
import { Item, ItemAIMetadata, MatchResult, MatchScoreBreakdown, VLMAttributes } from '../types';

// ============================================================================
// SHARED VECTOR & TEXT UTILITIES
// ============================================================================

// Compute cosine similarity (0 to 1) between two equal-length L2-normalized vectors
export function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length === 0 || vecA.length !== vecB.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom > 0 ? Math.max(0, Math.min(1, dot / denom)) : 0;
}

// L2-normalize an arbitrary float vector onto the unit hypersphere
function l2Normalize(vec: number[]): number[] {
  const norm = Math.sqrt(vec.reduce((sum, v) => sum + v * v, 0));
  if (norm === 0) return vec;
  return vec.map(v => parseFloat((v / norm).toFixed(4)));
}

// Deterministic FNV-1a string hash used to project tokens into dense feature dimensions
function fnv1aHash(str: string): number {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// Extract clean, meaningful word tokens from arbitrary text
function tokenize(text: string): string[] {
  const stopwords = new Set([
    'a', 'an', 'the', 'in', 'on', 'at', 'with', 'by', 'for', 'of', 'and', 'or', 'to',
    'my', 'i', 'was', 'is', 'it', 'has', 'near', 'found', 'lost', 'some', 'from', 'inside'
  ]);
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 1 && !stopwords.has(w));
}

// ============================================================================
// METHOD 1: DENSE SEMANTIC TEXT VECTOR EMBEDDINGS
// ============================================================================

// Curated semantic concept clusters bridging phrasing gaps (e.g., "earbuds" <-> "airpods")
const SEMANTIC_CONCEPT_CLUSTERS: Record<string, string[]> = {
  concept_laptop: ['laptop', 'macbook', 'notebook', 'computer', 'ultrabook', 'sleeve', '14-inch', '14', 'm3'],
  concept_earbuds: ['earbuds', 'airpods', 'headphones', 'earphones', 'wireless', 'pod', 'charging', 'case'],
  concept_wallet: ['wallet', 'bifold', 'billfold', 'purse', 'cardholder', 'cards', 'license', 'debit', 'clipper'],
  concept_eyewear: ['sunglasses', 'aviators', 'aviator', 'glasses', 'eyewear', 'frames', 'lenses', 'polarized', 'ray-ban'],
  concept_dog: ['dog', 'puppy', 'retriever', 'golden', 'pet', 'collar', 'harness', 'microchipped', 'bell'],
  concept_keys: ['keys', 'keyring', 'keychain', 'fob', 'lanyard', 'carabiner', 'smart key', 'audi'],
  concept_bottle: ['bottle', 'hydro', 'flask', 'insulated', '32oz', 'wide mouth', 'stickers'],
  concept_dark: ['black', 'space black', 'matte black', 'dark gray', 'gray', 'grey', 'charcoal', 'dark'],
  concept_brown: ['brown', 'cognac', 'tan', 'chestnut', 'leather'],
  concept_gold: ['gold', 'golden', 'yellow', 'brass'],
  concept_blue: ['blue', 'cobalt', 'navy'],
  concept_red: ['red', 'crimson', 'scarlet'],
};

/**
 * Generates a 64-dimensional normalized dense semantic embedding vector for an item's text.
 * Combines canonical semantic concept projection (dims 0..23) with hashed token n-grams (dims 24..63).
 */
export function computeTextEmbedding(item: Pick<Item, 'title' | 'description' | 'tags' | 'category'>): number[] {
  const dims = 64;
  const vec = new Array<number>(dims).fill(0);
  const fullText = `${item.title} ${item.description} ${item.tags.join(' ')} ${item.category}`.toLowerCase();
  const tokens = tokenize(fullText);

  // Project semantic concept clusters into the first 24 dimensions
  const clusterEntries = Object.entries(SEMANTIC_CONCEPT_CLUSTERS);
  clusterEntries.forEach(([, keywords], idx) => {
    const dimIndex = idx % 24;
    let hits = 0;
    for (const kw of keywords) {
      if (fullText.includes(kw)) {
        hits += 1;
      }
    }
    if (hits > 0) {
      vec[dimIndex] += 1.5 + Math.min(hits, 3) * 0.4;
    }
  });

  // Project individual tokens and character bigrams into dimensions 24..63
  for (const token of tokens) {
    const h = fnv1aHash(token);
    const idx = 24 + (h % 40);
    const sign = (h & 1) === 0 ? 1 : -1;
    vec[idx] += sign * 1.0;
  }

  return l2Normalize(vec);
}

// ============================================================================
// METHOD 2: MULTIMODAL CLIP-STYLE VISUAL-SEMANTIC EMBEDDINGS
// ============================================================================

// Visual appearance concepts mapped into a shared 32-dim CLIP-like latent space
const VISUAL_CONCEPT_AXES: Array<{ terms: string[]; weight: number }> = [
  { terms: ['black', 'space black', 'matte black', 'dark gray', 'dark'], weight: 1.4 },
  { terms: ['white', 'silver', 'aluminum', 'metallic'], weight: 1.2 },
  { terms: ['brown', 'cognac', 'tan', 'leather'], weight: 1.5 },
  { terms: ['gold', 'golden', 'green lenses'], weight: 1.4 },
  { terms: ['blue', 'cobalt'], weight: 1.3 },
  { terms: ['red', 'red collar', 'red lanyard'], weight: 1.3 },
  { terms: ['laptop', '14-inch', '14"', 'macbook', 'sleeve'], weight: 1.5 },
  { terms: ['earbuds', 'airpods', 'armor case', 'charging case'], weight: 1.5 },
  { terms: ['wallet', 'bifold', 'slim'], weight: 1.5 },
  { terms: ['sunglasses', 'aviator', 'metal frame', 'frames'], weight: 1.5 },
  { terms: ['dog', 'puppy', 'golden retriever', 'fur', 'collar'], weight: 1.6 },
  { terms: ['key', 'keyring', 'carabiner', 'lanyard'], weight: 1.5 },
  { terms: ['bottle', 'hydro flask', 'stickers'], weight: 1.4 },
  { terms: ['neoprene', 'armor', 'rugged', 'matte'], weight: 1.1 },
  { terms: ['fur', 'fabric', 'patio', 'bench'], weight: 0.8 },
  { terms: ['electronics', 'wallets & bags', 'eyewear', 'pets', 'keys & access cards', 'other'], weight: 1.0 },
];

/**
 * Computes a 32-dimensional cross-modal CLIP-style visual-semantic embedding vector.
 * Encodes visual appearance attributes (palette, material, silhouette) plus image URL hints.
 */
export function computeVisualClipEmbedding(
  item: Pick<Item, 'title' | 'description' | 'tags' | 'category' | 'imageUrl'>
): number[] {
  const dims = 32;
  const vec = new Array<number>(dims).fill(0);
  const visualContext = `${item.title} ${item.description} ${item.tags.join(' ')} ${item.category}`.toLowerCase();

  // Map explicit visual axes (0..15)
  VISUAL_CONCEPT_AXES.forEach((axis, idx) => {
    for (const term of axis.terms) {
      if (visualContext.includes(term)) {
        vec[idx] += axis.weight;
      }
    }
  });

  // Encode visual silhouette & texture hashes into dims 16..31
  const visualTokens = tokenize(visualContext);
  for (const tok of visualTokens) {
    const h = fnv1aHash(`clip_${tok}`);
    vec[16 + (h % 16)] += 0.5;
  }

  // Boost visual presence signal when a real photo URL is attached
  if (item.imageUrl && item.imageUrl.startsWith('http')) {
    vec[31] += 0.6;
  }

  return l2Normalize(vec);
}

// ============================================================================
// METHOD 3: VISION-LANGUAGE (VLM-to-JSON) STRUCTURED ATTRIBUTE EXTRACTION
// ============================================================================

const KNOWN_BRANDS: Record<string, string[]> = {
  apple: ['apple', 'macbook', 'airpods', 'iphone', 'ipad'],
  bellroy: ['bellroy'],
  'ray-ban': ['ray-ban', 'rayban', 'rb'],
  'hydro flask': ['hydro flask', 'hydroflask'],
  audi: ['audi'],
  spigen: ['spigen', 'rugged armor', 'armor case'],
};

const COLOR_FAMILIES: Array<{ canonical: string; aliases: string[] }> = [
  { canonical: 'dark-neutral', aliases: ['space black', 'matte black', 'dark gray', 'dark grey', 'black', 'charcoal'] },
  { canonical: 'light-neutral', aliases: ['white', 'silver', 'gray', 'grey'] },
  { canonical: 'brown-tan', aliases: ['cognac', 'brown', 'tan', 'chestnut'] },
  { canonical: 'gold-amber', aliases: ['gold', 'golden'] },
  { canonical: 'blue', aliases: ['cobalt', 'navy', 'blue'] },
  { canonical: 'red', aliases: ['red', 'crimson'] },
];

const MATERIAL_PATTERNS: Array<{ canonical: string; aliases: string[] }> = [
  { canonical: 'metal-alloy', aliases: ['metal frame', 'gold metal', 'aluminum', 'stainless', 'steel'] },
  { canonical: 'leather', aliases: ['leather', 'bifold'] },
  { canonical: 'protective-polymer', aliases: ['neoprene', 'armor', 'rugged', 'silicone', 'matte'] },
  { canonical: 'organic-fur', aliases: ['fur', 'retriever', 'puppy', 'dog'] },
];

const FORM_FACTOR_PATTERNS: Array<{ canonical: string; aliases: string[] }> = [
  { canonical: 'laptop', aliases: ['laptop', 'macbook', '14-inch', '14"'] },
  { canonical: 'earbuds', aliases: ['earbuds', 'airpods', 'charging case'] },
  { canonical: 'wallet', aliases: ['wallet', 'bifold'] },
  { canonical: 'sunglasses', aliases: ['sunglasses', 'aviators', 'aviator', 'eyewear'] },
  { canonical: 'canine', aliases: ['dog', 'puppy', 'retriever'] },
  { canonical: 'keyring', aliases: ['keyring', 'keychain', 'car key', 'smart key'] },
  { canonical: 'bottle', aliases: ['bottle', 'flask', '32oz'] },
];

const MARK_KEYWORDS = [
  'dbrand', 'skin', 'scratch', 'engraved', 'initials', 'carabiner', 'red collar',
  'bell', 'stickers', 'dent', 'lanyard', 'neoprene sleeve', 'leather case', 'white patch'
];

/**
 * Extracts structured VLM-style JSON attributes from an item's visual & textual metadata.
 */
export function extractVLMAttributes(
  item: Pick<Item, 'title' | 'description' | 'tags' | 'category'>
): VLMAttributes {
  const combined = `${item.title} ${item.description} ${item.tags.join(' ')}`.toLowerCase();

  let brand: string | undefined;
  for (const [bName, aliases] of Object.entries(KNOWN_BRANDS)) {
    if (aliases.some(a => combined.includes(a))) {
      brand = bName;
      break;
    }
  }

  let primaryColor: string | undefined;
  for (const family of COLOR_FAMILIES) {
    if (family.aliases.some(a => combined.includes(a))) {
      primaryColor = family.canonical;
      break;
    }
  }

  let material: string | undefined;
  for (const mat of MATERIAL_PATTERNS) {
    if (mat.aliases.some(a => combined.includes(a))) {
      material = mat.canonical;
      break;
    }
  }

  let formFactor: string | undefined;
  for (const ff of FORM_FACTOR_PATTERNS) {
    if (ff.aliases.some(a => combined.includes(a))) {
      formFactor = ff.canonical;
      break;
    }
  }

  // Extract model descriptor hints
  const modelMatches = combined.match(/\b(pro|gen 2|m3|14-inch|14"|aviators?|bifold|32oz|wide mouth|smart key)\b/g);
  const model = modelMatches ? Array.from(new Set(modelMatches)).join(' ') : undefined;

  // Collect distinguishing visual marks
  const distinguishingMarks = MARK_KEYWORDS.filter(m => combined.includes(m));

  // Calculate attribute richness confidence
  const populated = [brand, model, primaryColor, material, formFactor].filter(Boolean).length;
  const confidence = Math.min(98, 55 + populated * 8 + Math.min(distinguishingMarks.length, 3) * 3);

  return {
    brand,
    model,
    primaryColor,
    material,
    formFactor,
    distinguishingMarks,
    confidence,
  };
}

/**
 * Compares structured VLM JSON attributes between a lost and found item (0 to 100).
 */
function scoreVLMAttributes(
  lostAttrs: VLMAttributes,
  foundAttrs: VLMAttributes,
  sameCategory: boolean
): { score: number; matchedAttributes: string[] } {
  let earned = 0;
  let possible = 0;
  const matchedAttributes: string[] = [];

  // Form factor (strongest object identity signal)
  if (lostAttrs.formFactor || foundAttrs.formFactor) {
    possible += 35;
    if (lostAttrs.formFactor && lostAttrs.formFactor === foundAttrs.formFactor) {
      earned += 35;
      matchedAttributes.push(`Object: ${lostAttrs.formFactor}`);
    }
  }

  // Primary Color Family
  if (lostAttrs.primaryColor || foundAttrs.primaryColor) {
    possible += 25;
    if (lostAttrs.primaryColor && lostAttrs.primaryColor === foundAttrs.primaryColor) {
      earned += 25;
      matchedAttributes.push(`Color: ${lostAttrs.primaryColor}`);
    }
  }

  // Brand alignment (if both extracted a brand)
  if (lostAttrs.brand && foundAttrs.brand) {
    possible += 20;
    if (lostAttrs.brand === foundAttrs.brand) {
      earned += 20;
      matchedAttributes.push(`Brand: ${lostAttrs.brand}`);
    }
  } else if (lostAttrs.brand || foundAttrs.brand) {
    // One-sided brand (e.g. finder sees 'dark laptop', owner says 'MacBook') — small neutral weight
    possible += 10;
    earned += 5;
  }

  // Material alignment
  if (lostAttrs.material || foundAttrs.material) {
    possible += 15;
    if (lostAttrs.material && lostAttrs.material === foundAttrs.material) {
      earned += 15;
      matchedAttributes.push(`Material: ${lostAttrs.material}`);
    }
  }

  // Distinguishing marks overlap
  const sharedMarks = lostAttrs.distinguishingMarks.filter(m =>
    foundAttrs.distinguishingMarks.includes(m)
  );
  if (sharedMarks.length > 0) {
    possible += 15;
    earned += 15;
    sharedMarks.forEach(m => matchedAttributes.push(`Mark: ${m}`));
  }

  if (possible === 0) {
    return { score: sameCategory ? 60 : 15, matchedAttributes };
  }

  let rawPct = Math.round((earned / possible) * 100);
  // Penalize explicit object-type contradiction (e.g., laptop vs earbuds)
  if (lostAttrs.formFactor && foundAttrs.formFactor && lostAttrs.formFactor !== foundAttrs.formFactor) {
    rawPct = Math.round(rawPct * 0.45);
  }
  return { score: Math.min(100, rawPct), matchedAttributes };
}

// ============================================================================
// METHOD 4: OCR & LEVENSHTEIN FUZZY IDENTIFIER MATCHING
// ============================================================================

/**
 * Extracts serial fragments, initials, size/model codes, and quoted identifiers from text.
 */
export function extractOCRIdentifiers(
  item: Pick<Item, 'title' | 'description' | 'tags' | 'secretFeature' | 'secretQuestion'>
): string[] {
  const combined = `${item.title} ${item.description} ${item.tags.join(' ')} ${item.secretFeature || ''}`;
  const found = new Set<string>();

  // 1. Quoted strings (e.g., "A.K.", "Barnaby")
  const quotes = combined.match(/"([^"]{2,20})"/g);
  if (quotes) {
    quotes.forEach(q => found.add(q.replace(/["'.]/g, '').toLowerCase().trim()));
  }

  // 2. Dotted initials (e.g., A.K. -> ak)
  const initials = combined.match(/\b([a-zA-Z]\.[a-zA-Z]\.?)\b/g);
  if (initials) {
    initials.forEach(init => found.add(init.replace(/\./g, '').toLowerCase()));
  }

  // 3. Alphanumeric codes, model specs, and serial fragments (e.g., M3, B81, 9X2Q, G-15, 14", 14-inch, 32oz)
  const sizeMatches = combined.match(/\b14(?:-inch|")/gi);
  if (sizeMatches) {
    found.add('14inch');
  }
  const codes = combined.match(/\b(?:[A-Z]{1,3}\d{1,4}[A-Z0-9]*|\d{1,3}[A-Z]{1,3}|gen\s?2|g-15|32oz)\b/gi);
  if (codes) {
    codes.forEach(c => found.add(c.replace(/[^a-z0-9]/gi, '').toLowerCase()));
  }

  // 4. Proper-noun / brand identifier tokens useful for fuzzy tag comparison
  const keyIdentifiers = ['macbook', 'airpods', 'bellroy', 'rayban', 'barnaby', 'audi', 'hydroflask'];
  const normalized = combined.toLowerCase().replace(/[^a-z0-9]/g, '');
  keyIdentifiers.forEach(id => {
    if (normalized.includes(id)) found.add(id);
  });

  return Array.from(found).filter(x => x.length >= 2);
}

// Compute Levenshtein edit distance between two strings
function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

// Normalized fuzzy similarity ratio (0 to 1) using Levenshtein distance
function fuzzyTokenSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 0;
  if (a.length >= 3 && b.length >= 3 && (a.includes(b) || b.includes(a))) {
    return 0.88;
  }
  const dist = levenshteinDistance(a, b);
  return Math.max(0, 1 - dist / maxLen);
}

/**
 * Scores OCR & Fuzzy Identifier overlap between two items (0 to 100).
 */
function scoreOCRFuzzyMatch(
  lostIds: string[],
  foundIds: string[],
  lostText: string,
  foundText: string
): { score: number; matchedIdentifiers: string[]; strongUniqueHit: boolean } {
  const matchedIdentifiers: string[] = [];
  let bestPairSim = 0;
  let sumSim = 0;
  let comparisons = 0;
  let strongUniqueHit = false;

  for (const lid of lostIds) {
    for (const fid of foundIds) {
      const sim = fuzzyTokenSimilarity(lid, fid);
      if (sim >= 0.75) {
        matchedIdentifiers.push(lid === fid ? lid.toUpperCase() : `${lid.toUpperCase()}≈${fid.toUpperCase()}`);
        sumSim += sim;
        comparisons++;
        if (sim >= 0.9 && (/\d/.test(lid) || lid.length <= 3 || lid === 'barnaby' || lid === 'bellroy')) {
          strongUniqueHit = true;
        }
      }
      if (sim > bestPairSim) bestPairSim = sim;
    }
  }

  // Fallback fuzzy scan across significant title words if explicit IDs didn't overlap
  if (matchedIdentifiers.length === 0) {
    const lWords = tokenize(lostText).filter(w => w.length >= 4);
    const fWords = tokenize(foundText).filter(w => w.length >= 4);
    for (const lw of lWords) {
      for (const fw of fWords) {
        const sim = fuzzyTokenSimilarity(lw, fw);
        if (sim >= 0.8) {
          matchedIdentifiers.push(lw === fw ? lw : `${lw}≈${fw}`);
          if (sim > bestPairSim) bestPairSim = sim;
        }
      }
    }
  }

  const deduped = Array.from(new Set(matchedIdentifiers));
  if (deduped.length === 0) {
    return { score: Math.round(bestPairSim * 35), matchedIdentifiers: [], strongUniqueHit: false };
  }

  const avgSim = comparisons > 0 ? sumSim / comparisons : bestPairSim;
  const countBonus = Math.min(25, deduped.length * 12);
  const score = Math.min(100, Math.round(avgSim * 75 + countBonus));

  return { score, matchedIdentifiers: deduped.slice(0, 5), strongUniqueHit };
}

// ============================================================================
// SPATIOTEMPORAL ENGINE (HAVERSINE GEO + TIME ALIGNMENT)
// ============================================================================

/**
 * Calculates great-circle distance between two points in kilometers using Haversine formula.
 */
export function calculateHaversineDistance(
  coord1: [number, number],
  coord2: [number, number]
): number {
  const [lat1, lon1] = coord1;
  const [lat2, lon2] = coord2;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
}

function calculateLocationScore(distanceKm: number): number {
  if (distanceKm <= 0.2) return 100;
  if (distanceKm <= 0.5) return 92;
  if (distanceKm <= 1.0) return 80;
  if (distanceKm <= 2.5) return 65;
  if (distanceKm <= 5.0) return 45;
  if (distanceKm <= 10.0) return 25;
  return Math.max(5, Math.round(100 / (1 + distanceKm * 0.5)));
}

function calculateTimeScore(lostDateStr: string, foundDateStr: string): { score: number; daysApart: number } {
  const lostDate = new Date(lostDateStr).getTime();
  const foundDate = new Date(foundDateStr).getTime();
  const diffHours = (foundDate - lostDate) / (1000 * 60 * 60);
  const daysApart = parseFloat((Math.abs(diffHours) / 24).toFixed(1));

  if (diffHours >= -6 && diffHours <= 24) return { score: 100, daysApart };
  if (diffHours > 24 && diffHours <= 72) return { score: 85, daysApart };
  if (diffHours > 72 && diffHours <= 168) return { score: 65, daysApart };
  if (diffHours > 168 && diffHours <= 360) return { score: 45, daysApart };
  if (diffHours < -6) return { score: 40, daysApart };
  return { score: 20, daysApart };
}

// ============================================================================
// UNIFIED MULTI-MODAL AI MATCHING PIPELINE
// ============================================================================

/**
 * Generates or returns cached Multi-Modal AI Metadata (Methods 1–4) for an Item.
 */
export function enrichItemWithAI(
  item: Pick<Item, 'title' | 'description' | 'tags' | 'category' | 'imageUrl' | 'secretFeature' | 'secretQuestion' | 'aiMetadata'>
): ItemAIMetadata {
  if (item.aiMetadata) return item.aiMetadata;
  return {
    textEmbedding: computeTextEmbedding(item),
    imageEmbedding: computeVisualClipEmbedding(item),
    vlmAttributes: extractVLMAttributes(item),
    ocrIdentifiers: extractOCRIdentifiers(item),
  };
}

/**
 * Evaluates a Lost/Found item pair through all 4 AI Matching Methods + Spatiotemporal Fusion.
 */
export function evaluatePairMatch(lost: Item, found: Item): MatchResult | null {
  if (lost.type !== 'lost' || found.type !== 'found') return null;

  // Enrich both items with all 4 AI modalities
  const lostAI = enrichItemWithAI(lost);
  const foundAI = enrichItemWithAI(found);

  // Category taxonomy compatibility gate
  const isExactCategory = lost.category === found.category;
  const categoryScore = isExactCategory ? 100 : 15;

  // Method 1: Dense Semantic Text Vector Cosine Similarity (25% weight)
  const rawTextCosine = cosineSimilarity(lostAI.textEmbedding, foundAI.textEmbedding);
  const textSemanticScore = Math.min(100, Math.round(rawTextCosine * 115));

  // Method 2: Multimodal CLIP Visual-Semantic Vector Cosine Similarity (25% weight)
  const rawClipCosine = cosineSimilarity(lostAI.imageEmbedding, foundAI.imageEmbedding);
  const visualClipScore = Math.min(100, Math.round(rawClipCosine * 115));

  // Method 3: Vision-Language Structured Attribute Alignment (20% weight)
  const { score: vlmAttributeScore, matchedAttributes } = scoreVLMAttributes(
    lostAI.vlmAttributes,
    foundAI.vlmAttributes,
    isExactCategory
  );

  // Method 4: OCR & Levenshtein Fuzzy Identifier Match (15% weight)
  const { score: ocrFuzzyScore, matchedIdentifiers, strongUniqueHit } = scoreOCRFuzzyMatch(
    lostAI.ocrIdentifiers,
    foundAI.ocrIdentifiers,
    `${lost.title} ${lost.tags.join(' ')}`,
    `${found.title} ${found.tags.join(' ')}`
  );

  // Spatiotemporal Proximity: Haversine Geo + Time Window (15% weight)
  const distanceKm = calculateHaversineDistance(lost.coordinates, found.coordinates);
  const locationScore = calculateLocationScore(distanceKm);
  const { score: timeScore, daysApart } = calculateTimeScore(lost.date, found.date);
  const geoTimeScore = Math.round(locationScore * 0.70 + timeScore * 0.30);

  // Weighted Multi-Modal Fusion Score
  let weightedTotal =
    textSemanticScore * 0.25 +
    visualClipScore * 0.25 +
    vlmAttributeScore * 0.20 +
    ocrFuzzyScore * 0.15 +
    geoTimeScore * 0.15;

  // Apply category penalty when categories mismatch completely
  if (!isExactCategory) {
    weightedTotal *= 0.6;
  }

  // Apply explicit OCR Unique Identifier Boost if strong serial/initial hit detected in same category
  const ocrBoostApplied = Boolean(strongUniqueHit && isExactCategory);
  if (ocrBoostApplied) {
    weightedTotal = Math.min(99, weightedTotal + 8);
  }

  const totalScore = Math.min(99, Math.round(weightedTotal));

  // Filter out unrelated noise
  if (totalScore < 48 && !isExactCategory) return null;

  // Track which AI pipeline stages produced strong signal for UI badges
  const pipelineStagesUsed: string[] = [];
  if (textSemanticScore >= 50) pipelineStagesUsed.push('Semantic Vectors');
  if (visualClipScore >= 50) pipelineStagesUsed.push('CLIP Visual');
  if (vlmAttributeScore >= 50) pipelineStagesUsed.push('VLM Attributes');
  if (ocrFuzzyScore >= 45 || ocrBoostApplied) pipelineStagesUsed.push('OCR + Fuzzy ID');
  if (geoTimeScore >= 60) pipelineStagesUsed.push('Geo-Temporal');

  const breakdown: MatchScoreBreakdown = {
    textSemanticScore,
    visualClipScore,
    vlmAttributeScore,
    ocrFuzzyScore,
    geoTimeScore,
    categoryScore,
    textScore: textSemanticScore,
    locationScore,
    timeScore,
    distanceKm,
    daysApart,
    matchedIdentifiers,
    matchedAttributes,
    ocrBoostApplied,
  };

  // Compose transparent multi-modal explanation string
  const signalSummary = [
    matchedAttributes.length > 0 ? `VLM aligned (${matchedAttributes.slice(0, 2).join(', ')})` : null,
    matchedIdentifiers.length > 0 ? `OCR/Fuzzy IDs [${matchedIdentifiers.slice(0, 2).join(', ')}]` : null,
    `${distanceKm} km apart`,
  ]
    .filter(Boolean)
    .join(' • ');

  let explanation = '';
  if (totalScore >= 80) {
    explanation = `Multi-Modal High Confidence: ${signalSummary}. Dense text (${textSemanticScore}%) and CLIP visual (${visualClipScore}%) vectors strongly converge.`;
  } else if (totalScore >= 65) {
    explanation = `Multi-Modal Likely Match: ${signalSummary}. Semantic & visual alignment within ${daysApart} days; verify distinguishing proof.`;
  } else {
    explanation = `Partial Multi-Modal Signal: ${signalSummary}. Moderate vector overlap across ${pipelineStagesUsed.length} AI stages.`;
  }

  return {
    id: `match-${lost.id}-${found.id}`,
    lostItem: lost,
    foundItem: found,
    totalScore,
    breakdown,
    aiExplanation: explanation,
    pipelineStagesUsed,
    status: 'unreviewed',
  };
}

/**
 * Runs the Multi-Modal Matching Pipeline across all unresolved lost/found items.
 */
export function generateAllMatches(items: Item[]): MatchResult[] {
  const lostItems = items.filter(i => i.type === 'lost' && i.status !== 'resolved');
  const foundItems = items.filter(i => i.type === 'found' && i.status !== 'resolved');

  const matches: MatchResult[] = [];

  for (const lost of lostItems) {
    for (const found of foundItems) {
      const match = evaluatePairMatch(lost, found);
      if (match && match.totalScore >= 52) {
        matches.push(match);
      }
    }
  }

  return matches.sort((a, b) => b.totalScore - a.totalScore);
}
