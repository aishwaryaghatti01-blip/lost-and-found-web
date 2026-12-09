// Discriminator indicating whether a reported listing is a lost item or a found item
export type ItemType = 'lost' | 'found';

// Union of supported taxonomy categories used for filtering, icons, and match scoring
export type ItemCategory = 
  | 'Electronics'            // Laptops, phones, earbuds, tablets
  | 'Wallets & Bags'         // Wallets, purses, backpacks, luggage
  | 'Keys & Access Cards'    // Car fobs, house keys, campus ID badges
  | 'Documents & IDs'        // Passports, driver licenses, certificates
  | 'Jewelry & Watches'      // Rings, necklaces, smartwatches
  | 'Clothing & Accessories' // Jackets, hats, scarves
  | 'Eyewear'                // Prescription glasses, sunglasses
  | 'Pets'                   // Lost or found animals
  | 'Other';                 // Water bottles and miscellaneous items

// Lifecycle states an item transitions through from intake to resolution
export type ItemStatus = 'open' | 'potential_match' | 'claim_pending' | 'resolved';

// Structured attributes extracted by the Vision-Language (VLM-to-JSON) pipeline stage
export interface VLMAttributes {
  brand?: string;                // Normalized brand name (e.g., 'apple', 'ray-ban', 'bellroy')
  model?: string;                // Specific model or product line (e.g., 'macbook pro 14', 'airpods pro')
  primaryColor?: string;         // Canonical color family (e.g., 'dark-neutral', 'brown', 'gold', 'blue')
  material?: string;             // Material composition (e.g., 'aluminum', 'leather', 'silicone', 'metal')
  formFactor?: string;           // Object shape/type (e.g., 'laptop', 'earbuds', 'bifold-wallet', 'dog')
  distinguishingMarks: string[]; // Visual scars, skins, stickers, collars, or engravings
  confidence: number;            // Extraction confidence percentage (0–100)
}

// Combined AI enrichment payload attached to each Item during intake or pipeline evaluation
export interface ItemAIMetadata {
  textEmbedding: number[];       // Method 1: 64-dim normalized semantic text vector
  imageEmbedding: number[];      // Method 2: 32-dim CLIP-style cross-modal visual-semantic vector
  vlmAttributes: VLMAttributes;  // Method 3: Structured Vision-Language JSON attributes
  ocrIdentifiers: string[];      // Method 4: Extracted serials, initials, ID prefixes, and key codes
}

// Core data model representing either a lost report or a found custody entry
export interface Item {
  id: string;                      // Unique identifier (e.g., 'item-1' or 'item-<timestamp>')
  type: ItemType;                  // Distinguishes 'lost' reports from 'found' custody records
  title: string;                   // Concise item name and brand shown on cards and popups
  category: ItemCategory;          // Primary category used for taxonomy filtering and match scoring
  description: string;             // Detailed narrative describing condition, color, and context
  locationName: string;            // Human-readable landmark or building name
  coordinates: [number, number];   // Geographic [latitude, longitude] tuple for Leaflet & Haversine math
  date: string;                    // ISO 8601 timestamp of when the item was lost or found
  imageUrl: string;                // Thumbnail photo URL displayed on cards, modals, and match pairs
  tags: string[];                  // Lowercase search keywords used in feed filtering and text matching
  status: ItemStatus;              // Current workflow stage ('open', 'potential_match', 'claim_pending', 'resolved')
  
  // Optional pre-computed or user-confirmed Multi-Modal AI metadata
  aiMetadata?: ItemAIMetadata;     // Stores dense vectors, VLM attributes, and OCR tokens

  // Security & Verification metadata
  custodyLocation?: string;        // Physical desk/safe holding a found item (e.g., 'Security Desk #1')
  secretFeature?: string;          // Private distinguishing trait stored by a loser for verification
  secretQuestion?: string;         // Anti-fraud challenge question posed by the finder to claimants
  reward?: number;                 // Optional cash bounty in USD (subject to 12% escrow cut)
  isPromoted?: boolean;            // True if upgraded with the $4.99 Urgent 5km Priority Broadcast
  
  // Reporter info
  reporterName: string;            // Display name of the person or staff member filing the report
  reporterContact: string;         // Masked or institutional contact string hidden from public abuse
  createdAt: string;               // ISO 8601 timestamp recording when the listing was published
}

// Detailed numeric breakdown explaining how a Multi-Modal match score was derived
export interface MatchScoreBreakdown {
  // 4 AI Pipeline Sub-Scores (0 - 100)
  textSemanticScore: number;       // Method 1 (25%): Dense semantic vector cosine similarity
  visualClipScore: number;         // Method 2 (25%): Multimodal CLIP visual-semantic similarity
  vlmAttributeScore: number;       // Method 3 (20%): Structured VLM JSON attribute alignment
  ocrFuzzyScore: number;           // Method 4 (15%): OCR + Levenshtein fuzzy identifier score
  geoTimeScore: number;            // Spatiotemporal (15%): Combined Haversine + chronological score

  // Granular diagnostic fields
  categoryScore: number;           // 0 - 100 category alignment
  textScore: number;               // Alias for textSemanticScore for backward compatibility
  locationScore: number;           // 0 - 100 Haversine proximity score
  timeScore: number;               // 0 - 100 chronological alignment score
  distanceKm: number;              // Computed great-circle distance in kilometers between lost & found
  daysApart: number;               // Absolute time difference in days between the two timestamps
  matchedIdentifiers: string[];    // Exact/fuzzy OCR tokens that matched across the pair
  matchedAttributes: string[];     // VLM attributes (brand, color, material, form) that aligned
  ocrBoostApplied: boolean;        // True if a strong unique identifier triggered an OCR confidence boost
}

// Represents a candidate pairing between one lost item and one found item
export interface MatchResult {
  id: string;                      // Deterministic pair ID (`match-${lost.id}-${found.id}`)
  lostItem: Item;                  // Reference to the lost Item record
  foundItem: Item;                 // Reference to the candidate found Item record
  totalScore: number;              // Weighted composite confidence score (0–100)
  breakdown: MatchScoreBreakdown;  // Per-criterion metrics for UI progress bars
  aiExplanation: string;           // Human-readable summary justifying the confidence score
  pipelineStagesUsed: string[];    // List of AI pipeline stages that contributed positive signal
  status: 'unreviewed' | 'confirmed' | 'dismissed'; // Review state of the match suggestion
}

// Represents an ownership verification request submitted by a claimant against an item
export interface Claim {
  id: string;                      // Unique claim ID (e.g., 'claim-1' or 'claim-<timestamp>')
  itemId: string;                  // Foreign key linking back to the target Item.id
  itemTitle: string;               // Snapshot of the item title at claim submission time
  itemType: ItemType;              // Snapshot of whether the target item was 'lost' or 'found'
  claimantName: string;            // Full name provided by the person submitting proof
  claimantEmail: string;           // Email address for verification notifications
  claimantPhone: string;           // Optional phone number for urgent handover coordination
  proofAnswer: string;             // Answer to the finder's secretQuestion challenge
  proofDescription: string;        // Detailed ownership proof (serial numbers, marks, contents)
  proofImageUrl?: string;          // Optional external URL to a receipt, box photo, or ID proof
  submittedAt: string;             // ISO 8601 timestamp when the claim was filed
  status: 'pending_review' | 'approved' | 'rejected' | 'collected'; // Claim approval lifecycle
  handoverCode: string;            // Single-use verification token (`VERIFY-XXXX`) encoded in the QR pass
  reviewerNotes?: string;          // Optional audit note added after staff verification
  shippingRequested?: boolean;     // Flag indicating whether remote courier return was requested
  shippingAddress?: string;        // Destination address if return shipping is used
  shippingCarrier?: string;        // Courier carrier name (e.g., FedEx, DHL)
  shippingTrackingNumber?: string; // Tracking number for shipped returns
}
