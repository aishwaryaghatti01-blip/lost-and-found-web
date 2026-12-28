// Import Item and Claim TypeScript interfaces for strongly typed seed data
import { Item, Claim } from '../types';

// Pre-populated IISc Bengaluru campus demonstration dataset containing paired lost & found items
export const INITIAL_ITEMS: Item[] = [
  {
    id: 'item-1', // Unique ID for lost MacBook Pro
    type: 'lost', // Reported as a lost item
    title: 'Apple MacBook Pro 14" (Space Black, M3)', // Item display title
    category: 'Electronics', // Taxonomy category
    description: 'Left on desk in 2nd floor quiet study area. Has a matte black dbrand skin on the top lid and small scratch near the left USB-C port.', // Public narrative
    locationName: 'JRD Tata Memorial Library, 2nd Floor Reading Hall', // Building/wing where lost
    coordinates: [13.01625, 77.56579], // Latitude/longitude of JRD Tata Memorial Library, IISc
    date: '2026-10-16T14:30:00Z', // Loss timestamp
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80', // Stock laptop photo
    tags: ['macbook', 'apple', 'laptop', 'space black', 'm3', 'library'], // Search & NLP tags
    status: 'potential_match', // Flagged as having a potential match
    secretFeature: 'dbrand matrix skin on top and serial ends in 9X2Q', // Private owner verification mark
    reward: 150, // $150 USD bounty
    reporterName: 'Alex Mercer', // Loser's display name
    reporterContact: 'alex.m***@example.com', // Masked contact email
    createdAt: '2026-10-16T16:00:00Z', // Report creation timestamp
  },
  {
    id: 'item-2', // Unique ID for found laptop (pairs with item-1)
    type: 'found', // Registered as a found item
    title: 'Dark Gray 14-inch Laptop in Neoprene Sleeve', // Generic found title
    category: 'Electronics', // Matching category
    description: 'Found unattended on an arm chair in the lounge. Handed to reception desk. Screen was locked.', // Found narrative
    locationName: 'Tata Memorial Club Lounge', // Found location nearby
    coordinates: [13.01805, 77.56499], // Coordinates ~0.2 km from item-1
    date: '2026-10-16T17:15:00Z', // Found ~2.75 hours after loss
    imageUrl: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80', // Stock MacBook photo
    tags: ['laptop', 'macbook', 'apple', 'sleeve', 'student union'], // Overlapping keywords
    status: 'potential_match', // Flagged for potential match
    custodyLocation: 'Tata Memorial Club Information & Lost Desk #1', // Safe storage desk
    secretQuestion: 'What distinctive skin/texture is applied to the top exterior of the laptop?', // Finder's anti-fraud challenge
    reporterName: 'Jordan Lee (Staff)', // Staff finder name
    reporterContact: 'club-desk@iisc-gymkhana.org', // Desk contact
    createdAt: '2026-10-16T17:30:00Z', // Intake timestamp
  },
  {
    id: 'item-3', // Unique ID for lost AirPods Pro
    type: 'lost', // Reported lost
    title: 'AirPods Pro Gen 2 in Black Rugged Armor Case', // Title
    category: 'Electronics', // Category
    description: 'Dropped while leaving the cardio area. Case has a small carabiner attached and initials "A.K." laser engraved on the inside pod case.', // Narrative
    locationName: 'IISc Gymkhana Sports Centre', // Gym location
    coordinates: [13.01602, 77.56115], // Coordinates of IISc Gymkhana, Bengaluru
    date: '2026-10-16T09:00:00Z', // Loss time
    imageUrl: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80', // AirPods photo
    tags: ['airpods', 'apple', 'earbuds', 'spigen', 'gym'], // Keywords
    status: 'potential_match', // Match detected
    secretFeature: 'Laser engraving "A.K." inside lid', // Private proof detail
    reward: 40, // $40 reward
    reporterName: 'Ananya Kumar', // Owner name
    reporterContact: 'ananya.k***@example.com', // Masked email
    createdAt: '2026-10-16T10:15:00Z', // Creation time
  },
  {
    id: 'item-4', // Unique ID for found AirPods (pairs with item-3 and claim-1)
    type: 'found', // Reported found
    title: 'White Wireless Earbuds in Matte Black Armor Case', // Generic title
    category: 'Electronics', // Category
    description: 'Found under the bench near the locker entrance. Currently stored safely at gym front desk.', // Narrative
    locationName: 'IISc Gymkhana Front Desk', // Found location
    coordinates: [13.01597, 77.56125], // Very close coordinates (~15m away)
    date: '2026-10-16T10:00:00Z', // Found 1 hour after loss
    imageUrl: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?auto=format&fit=crop&w=800&q=80', // Earbuds photo
    tags: ['airpods', 'earbuds', 'black case', 'gym'], // Keywords
    status: 'potential_match', // Match status
    custodyLocation: 'IISc Gymkhana Front Desk Lockbox', // Custody lockbox
    secretQuestion: 'What two initials are engraved inside the white charging case?', // Challenge question
    reporterName: 'Coach Marcus', // Staff member
    reporterContact: 'sports-desk@campus.edu', // Desk contact
    createdAt: '2026-10-16T10:30:00Z', // Creation time
  },
  {
    id: 'item-5', // Unique ID for lost leather wallet
    type: 'lost', // Lost item
    title: 'Bellroy Slim Leather Bifold Wallet (Cognac Brown)', // Title
    category: 'Wallets & Bags', // Category
    description: 'Lost wallet containing Karnataka Driving License (starts with KA), HDFC debit card, and Namma Metro card. Urgent recovery needed!', // Description
    locationName: 'Coffee Club Café Courtyard, IISc', // Location
    coordinates: [13.01894, 77.57080], // Coordinates of Coffee Club café, IISc
    date: '2026-10-15T18:00:00Z', // Loss time
    imageUrl: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80', // Wallet photo
    tags: ['wallet', 'leather', 'bellroy', 'brown', 'id', 'cards'], // Keywords
    status: 'potential_match', // Status
    secretFeature: 'Small fold with an emergency $20 bill tucked in the hidden SIM slot', // Hidden trait
    reward: 50, // $50 bounty
    reporterName: 'David Zhang', // Owner name
    reporterContact: 'd.zhang***@example.com', // Masked contact
    createdAt: '2026-10-15T19:20:00Z', // Timestamp
  },
  {
    id: 'item-6', // Unique ID for found wallet (pairs with item-5)
    type: 'found', // Found item
    title: 'Men\'s Brown Leather Slim Wallet with Cards', // Title
    category: 'Wallets & Bags', // Category
    description: 'Found on outdoor cafe patio table during evening sweep. Cards securely cataloged in safe.', // Description
    locationName: 'IISc Security Gate Kiosk B', // Custody location name
    coordinates: [13.01441, 77.56776], // Coordinates of IISc Security Gate
    date: '2026-10-15T20:10:00Z', // Found ~2h later
    imageUrl: 'https://images.unsplash.com/photo-1606503829064-28c0b5f10649?auto=format&fit=crop&w=800&q=80', // Wallet photo
    tags: ['wallet', 'brown leather', 'bifold', 'cards'], // Tags
    status: 'potential_match', // Status
    custodyLocation: 'Campus Security Safe Box #14', // Safe storage
    secretQuestion: 'What is the first letter and first 2 numbers on the driver license inside?', // Challenge question
    reporterName: 'Officer Bradley', // Security officer
    reporterContact: 'security-dispatch@campus.edu', // Dispatch email
    createdAt: '2026-10-15T20:45:00Z', // Timestamp
  },
  {
    id: 'item-7', // Unique ID for lost Ray-Ban sunglasses
    type: 'lost', // Lost item
    title: 'Ray-Ban Classic Gold Aviators with Green Lenses', // Title
    category: 'Eyewear', // Category
    description: 'Gold metal frames, polarized G-15 lenses. Lost while sitting on the lawn grass.', // Description
    locationName: 'Gymkhana Grounds Lawn', // Location
    coordinates: [13.01635, 77.56044], // Coordinates of the Gymkhana football ground, IISc
    date: '2026-10-17T09:30:00Z', // Loss time
    imageUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80', // Sunglasses photo
    tags: ['sunglasses', 'ray-ban', 'aviator', 'gold'], // Tags
    status: 'open', // Open status
    secretFeature: 'RB etched on left lens, small bend in right nose pad', // Hidden trait
    reward: 25, // $25 bounty
    reporterName: 'Sarah Jenkins', // Owner
    reporterContact: 's.jenkins***@example.com', // Masked contact
    createdAt: '2026-10-17T10:00:00Z', // Timestamp
  },
  {
    id: 'item-8', // Unique ID for found sunglasses (pairs with item-7)
    type: 'found', // Found item
    title: 'Gold Metal Frame Sunglasses in Brown Leather Case', // Title
    category: 'Eyewear', // Category
    description: 'Found resting on stone bench near fountain walkway. In great condition.', // Description
    locationName: 'IISc Main Gate Walkway', // Location
    coordinates: [13.01431, 77.56583], // Coordinates of IISc Main Gate
    date: '2026-10-17T10:15:00Z', // Found 45 mins later
    imageUrl: 'https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=800&q=80', // Photo
    tags: ['sunglasses', 'gold', 'leather case', 'eyewear'], // Tags
    status: 'potential_match', // Match status
    custodyLocation: 'Visitor Center Front Reception', // Custody location
    secretQuestion: 'What brand logo is embossed on the brown leather case snap button?', // Challenge question
    reporterName: 'Elena Rostova', // Finder
    reporterContact: 'elena.r***@example.com', // Masked email
    createdAt: '2026-10-17T10:45:00Z', // Timestamp
  },
  {
    id: 'item-9', // Unique ID for lost dog Barnaby
    type: 'lost', // Lost pet
    title: 'Friendly Golden Retriever Mix ("Barnaby")', // Title
    category: 'Pets', // Category
    description: 'Slipped out of harness near trailhead. Super gentle, wearing a red collar with a bell. Microchipped.', // Description
    locationName: 'IISc Nursery Nature Trail', // Location
    coordinates: [13.01979, 77.56863], // Coordinates of IISc Nursery
    date: '2026-10-17T07:45:00Z', // Loss time
    imageUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80', // Dog photo
    tags: ['pet', 'dog', 'golden retriever', 'red collar', 'barnaby'], // Tags
    status: 'potential_match', // Match status
    secretFeature: 'Heart-shaped white patch of fur under chin', // Distinguishing mark
    reward: 300, // $300 reward
    isPromoted: true, // Pre-boosted via $4.99 Priority Broadcast feature
    reporterName: 'Claire & Tom Higgins', // Owners
    reporterContact: 'tom.higgins***@example.com', // Masked contact
    createdAt: '2026-10-17T08:15:00Z', // Timestamp
  },
  {
    id: 'item-10', // Unique ID for found golden puppy (pairs with item-9)
    type: 'found', // Found pet
    title: 'Golden Puppy with Red Fabric Collar', // Title
    category: 'Pets', // Category
    description: 'Safe and cared for! Found exploring near the eucalyptus grove. Very playful and well fed.', // Description
    locationName: 'Nursery Grove & CV Raman Road Corner', // Location
    coordinates: [13.02060, 77.56960], // Coordinates near IISc Nursery, toward CV Raman Road
    date: '2026-10-17T08:30:00Z', // Found 45 mins later
    imageUrl: 'https://images.unsplash.com/photo-1537151625747-768eb6cf92b2?auto=format&fit=crop&w=800&q=80', // Photo
    tags: ['pet', 'dog', 'golden retriever', 'puppy'], // Tags
    status: 'potential_match', // Match status
    custodyLocation: 'With Finder at Bengaluru Animal Care Hub', // Custody info
    secretQuestion: 'What distinctive shape is the white fur mark on his chest/chin?', // Challenge question
    reporterName: 'Dr. Kevin Vance', // Finder
    reporterContact: 'k.vance***@example.com', // Masked contact
    createdAt: '2026-10-17T09:00:00Z', // Timestamp
  },
  {
    id: 'item-11', // Unique ID for lost water bottle
    type: 'lost', // Lost item
    title: 'Blue Hydro Flask 32oz Wide Mouth Bottle', // Title
    category: 'Other', // Category
    description: 'Cobalt blue bottle covered in national park stickers (Bandipur, Nagarhole, Kabini).', // Description
    locationName: 'Electrical Engineering Block, Room 102', // Location
    coordinates: [13.01507, 77.57100], // Coordinates of the Electrical Engineering building, IISc
    date: '2026-10-16T11:00:00Z', // Loss time
    imageUrl: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80', // Bottle photo
    tags: ['bottle', 'hydro flask', 'blue', 'stickers'], // Tags
    status: 'open', // Unmatched open status
    secretFeature: 'Dent on the bottom rim from a drop', // Hidden proof mark
    reward: 15, // $15 reward
    reporterName: 'Mia Chen', // Owner
    reporterContact: 'mia.c***@example.com', // Masked contact
    createdAt: '2026-10-16T12:00:00Z', // Timestamp
  },
  {
    id: 'item-12', // Unique ID for found Audi car key
    type: 'found', // Found item
    title: 'Keyring with Audi Smart Key & Red Lanyard', // Title
    category: 'Keys & Access Cards', // Category
    description: 'Heavy keychain with modern Audi remote key, gym fob, and climbing carabiner.', // Description
    locationName: 'Electrical Engineering Courtyard', // Location
    coordinates: [13.01545, 77.57080], // Coordinates just beside the Electrical Engineering building, IISc
    date: '2026-10-17T09:15:00Z', // Found time
    imageUrl: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=800&q=80', // Keys photo
    tags: ['keys', 'audi', 'car key', 'lanyard', 'carabiner'], // Tags
    status: 'open', // Unmatched open status
    custodyLocation: 'EE Building Department Admin Office 120', // Custody desk
    secretQuestion: 'What text is printed on the red fabric lanyard?', // Challenge question
    reporterName: 'Raj Patel (TA)', // Finder
    reporterContact: 'raj.p***@example.com', // Masked contact
    createdAt: '2026-10-17T09:40:00Z', // Timestamp
  }
];

// Pre-seeded approved claim demonstrating the QR Handover Pass flow immediately on startup
export const INITIAL_CLAIMS: Claim[] = [
  {
    id: 'claim-1', // Unique claim identifier
    itemId: 'item-4', // Links to the found AirPods Pro listing
    itemTitle: 'White Wireless Earbuds in Matte Black Armor Case', // Item title snapshot
    itemType: 'found', // Target item type
    claimantName: 'Ananya Kumar', // Claimant's full name
    claimantEmail: 'ananya.k@example.com', // Claimant email
    claimantPhone: '+91 98450 55501', // Claimant phone
    proofAnswer: 'The initials laser engraved inside are "A.K."', // Answer matching item-4 secretQuestion
    proofDescription: 'I can also connect my iPhone immediately to show they pair with "Ananya\'s AirPods Pro". I have the original purchase receipt from the Apple Premium Reseller at UB City, Bengaluru.', // Supporting proof
    proofImageUrl: 'https://images.unsplash.com/photo-1592921870789-04563d55041c?auto=format&fit=crop&w=600&q=80', // Proof photo URL
    submittedAt: '2026-10-16T11:00:00Z', // Claim submission time
    status: 'approved', // Pre-approved so the user can test QR handover right away
    handoverCode: 'VERIFY-9281', // Dynamic handover PIN encoded into the QR code
    reviewerNotes: 'Ownership verified against photo ID and engraving match.', // Staff verification note
  }
];

// Immutable ordered list of filter options shown in the feed dropdown and reporting wizard
export const CATEGORY_LIST = [
  'All Categories',
  'Electronics',
  'Wallets & Bags',
  'Keys & Access Cards',
  'Documents & IDs',
  'Jewelry & Watches',
  'Clothing & Accessories',
  'Eyewear',
  'Pets',
  'Other'
] as const;
