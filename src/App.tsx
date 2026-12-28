// Import React core and hooks for state management, lifecycle effects, and memoized calculations
import React, { useState, useEffect, useMemo } from 'react';
// Import domain types for items, claims, item types, categories, and match results
import { Item, Claim, ItemType } from './types';
// Import initial seed items, initial seed claims, and category filter constants
import { INITIAL_ITEMS, INITIAL_CLAIMS, CATEGORY_LIST } from './data/mockData';
// Import smart matching engine and AI enrichment pipeline
import { enrichItemWithAI, generateAllMatches } from './utils/matchingEngine';
// Helpers for place names, coordinates, and item ids
import { createReportId, INDIA_BOUNDS, clampToIndia } from './utils/geo';
// Import top sticky navigation bar component
import { Navbar } from './components/Navbar';
// Import reusable item summary card component
import { ItemCard } from './components/ItemCard';
// Import interactive Leaflet map radar component
import { InteractiveMap } from './components/InteractiveMap';
// Import AI cross-match comparison view component
import { SmartMatchesView } from './components/SmartMatchesView';
// Import claim verification and QR handover dashboard component
import { ClaimsDashboard } from './components/ClaimsDashboard';
// Import analytics & recovery metrics insights component
import { StatsBanner } from './components/StatsBanner';
// Import 3-step lost/found reporting wizard modal
import { ReportModal } from './components/ReportModal';
// Import anti-fraud ownership verification claim submission modal
import { ClaimModal } from './components/ClaimModal';
// Import detailed item inspection modal
import { ItemDetailModal } from './components/ItemDetailModal';
// Import monetization & commercial pricing portal modal
import { PricingModal } from './components/PricingModal';
// Import celebratory confetti library triggered on boosts and verified returns
import confetti from 'canvas-confetti';

// Import vector icons from lucide-react for UI controls and visual indicators
import { 
  Search,           // Search bar and empty-state icon
  Sparkles,         // AI matching & toast accent icon
  RotateCcw,        // Reset demo dataset button icon
  MapPin,           // Map radar header icon
  Radio,            // Pulsing beacon icon for lost reporting
  PlusCircle,       // Add item icon for found reporting
  DollarSign        // Pricing & reward icon
} from 'lucide-react';

// localStorage keys. The v2 suffix retires the old US demo dataset, so the
// new Bengaluru demo seed loads instead of the saved old items and claims.
const ITEMS_STORAGE_KEY = 'traceback_items_v2';
const CLAIMS_STORAGE_KEY = 'traceback_claims_v2';

// Read the saved items. Saved items outside India come from the older US demo
// seed, so they are dropped and the Bengaluru seed is used instead.
function loadStoredItems(): Item[] | null {
  try {
    const saved = localStorage.getItem(ITEMS_STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as Item[];
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    const [[south, west], [north, east]] = INDIA_BOUNDS;
    const allInIndia = parsed.every(item =>
      Array.isArray(item.coordinates) &&
      item.coordinates[0] >= south && item.coordinates[0] <= north &&
      item.coordinates[1] >= west && item.coordinates[1] <= east
    );
    return allInIndia ? parsed : null;
  } catch {
    return null;
  }
}

// Read the saved claims, or null when nothing valid is saved
function loadStoredClaims(): Claim[] | null {
  try {
    const saved = localStorage.getItem(CLAIMS_STORAGE_KEY);
    if (!saved) return null;
    const parsed = JSON.parse(saved) as Claim[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

// Define the root App component orchestrating global state, views, and modals
export const App: React.FC = () => {
  // Initialize items state from localStorage if available, otherwise fall back to INITIAL_ITEMS
  const [items, setItems] = useState<Item[]>(() => loadStoredItems() ?? INITIAL_ITEMS);

  // Initialize claims state from localStorage when items are saved too, otherwise use the seed claims
  const [claims, setClaims] = useState<Claim[]>(() => {
    const savedItems = loadStoredItems();
    const savedClaims = loadStoredClaims();
    return savedItems && savedClaims ? savedClaims : INITIAL_CLAIMS;
  });

  // Track which primary view tab is currently active ('feed', 'map', 'matches', 'claims', or 'stats')
  const [activeTab, setActiveTab] = useState<'feed' | 'map' | 'matches' | 'claims' | 'stats'>('feed');

  // Track free-text search query input for the feed
  const [searchQuery, setSearchQuery] = useState('');
  // Track selected taxonomy category filter in the feed dropdown
  const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
  // Track listing type filter ('all', 'lost', or 'found')
  const [typeFilter, setTypeFilter] = useState<'all' | 'lost' | 'found'>('all');

  // Track item currently opened in ItemDetailModal (or centered on InteractiveMap)
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  // Ids of items reported during this page view. They get a blue map marker and a short list.
  const [reportedItemIds, setReportedItemIds] = useState<string[]>([]);
  // Track item currently being claimed in ClaimModal
  const [claimingItem, setClaimingItem] = useState<Item | null>(null);
  // Track visibility of the 3-step ReportModal wizard
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  // Track default report mode ('lost' or 'found') when opening ReportModal
  const [reportDefaultType, setReportDefaultType] = useState<ItemType>('lost');
  // Track visibility of the PricingModal commercial hub
  const [isPricingModalOpen, setIsPricingModalOpen] = useState(false);

  // Track temporary toast notification text (null hides the toast)
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Display a toast message and automatically clear it after 3.5 seconds
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Upgrade a lost item to Urgent 5km Priority Broadcast ($4.99) and trigger confetti feedback
  const handleBoostItem = (item: Item) => {
    setItems(prev =>
      prev.map(i => i.id === item.id ? { ...i, isPromoted: true } : i)
    );
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.6 }
    });
    showToast(`⚡ Priority Broadcast ($4.99) active for "${item.title}"! 5km radius alert sent.`);
  };

  // Persist items array to localStorage whenever items change
  useEffect(() => {
    localStorage.setItem(ITEMS_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  // Persist claims array to localStorage whenever claims change
  useEffect(() => {
    localStorage.setItem(CLAIMS_STORAGE_KEY, JSON.stringify(claims));
  }, [claims]);

  // Recompute sorted AI match pairs only when the items array changes
  const matches = useMemo(() => {
    return generateAllMatches(items);
  }, [items]);

  // Count pending claims awaiting review for the Navbar notification badge
  const pendingClaimsCount = useMemo(() => {
    return claims.filter(c => c.status === 'pending_review').length;
  }, [claims]);

  // Filter items for the feed by type, category, and case-insensitive search query
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // Exclude items that don't match the selected lost/found tab
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;

      // Exclude items that don't match the selected category dropdown
      if (selectedCategory !== 'All Categories' && item.category !== selectedCategory) return false;

      // Filter across title, description, locationName, and tags when searchQuery is non-empty
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const inTitle = item.title.toLowerCase().includes(q);
        const inDesc = item.description.toLowerCase().includes(q);
        const inLoc = item.locationName.toLowerCase().includes(q);
        const inTags = item.tags.some(t => t.toLowerCase().includes(q));
        if (!inTitle && !inDesc && !inLoc && !inTags) return false;
      }

      // Include item if all active filters pass
      return true;
    });
  }, [items, typeFilter, selectedCategory, searchQuery]);

  // Open the reporting wizard pre-configured as 'lost' or 'found'
  const handleOpenReportModal = (defaultType: ItemType) => {
    setReportDefaultType(defaultType);
    setIsReportModalOpen(true);
  };

  // Create a new Item record enriched with Multi-Modal AI metadata, prepend it to state, and notify the user
  const handleCreateItem = (newItemData: Omit<Item, 'id' | 'createdAt' | 'status'>) => {
    // Use the form coordinates. They come from a known place, a map search, the
    // map picker, or the coordinates typed by the user. Keep them inside India.
    const coordinates: [number, number] = clampToIndia([...newItemData.coordinates] as [number, number]);
    const locationText = (newItemData.locationName ?? '').trim() || 'IISc Campus Central Area';

    const newItem: Item = {
      ...newItemData,
      id: createReportId(),
      locationName: locationText,
      coordinates,
      status: 'open',
      aiMetadata: newItemData.aiMetadata ?? enrichItemWithAI(newItemData),
      createdAt: new Date().toISOString(),
    };

    setItems((prev) => [newItem, ...prev]);
    setReportedItemIds((prev) => [newItem.id, ...prev]);
    showToast(`✓ Reported "${newItem.title}" at ${newItem.locationName}! The pin is on the map now.`);
  };

  // Create a new Claim with a random VERIFY-XXXX handover PIN and mark the item claim_pending
  const handleSubmitClaim = (claimData: Omit<Claim, 'id' | 'submittedAt' | 'status' | 'handoverCode'>) => {
    const randomCode = `VERIFY-${Math.floor(1000 + Math.random() * 9000)}`;
    const newClaim: Claim = {
      ...claimData,
      id: `claim-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      status: 'pending_review',
      handoverCode: randomCode,
    };

    setClaims((prev) => [newClaim, ...prev]);
    
    // Update target item's status to 'claim_pending' so staff/finders see an active claim
    setItems((prev) =>
      prev.map(item => item.id === claimData.itemId ? { ...item, status: 'claim_pending' } : item)
    );

    showToast(`🛡️ Claim submitted for review! Verification code generated.`);
    // Navigate directly to the Claims & Verification tab
    setActiveTab('claims');
  };

  // Authorize a pending claim so its dynamic QR handover pass becomes available
  const handleApproveClaim = (claimId: string) => {
    setClaims(prev =>
      prev.map(c => c.id === claimId ? { ...c, status: 'approved' } : c)
    );
    showToast(`✓ Claim authorized! Handover QR code and dynamic PIN released.`);
  };

  // Reject a claim that failed ownership verification
  const handleRejectClaim = (claimId: string) => {
    setClaims(prev =>
      prev.map(c => c.id === claimId ? { ...c, status: 'rejected' } : c)
    );
    showToast(`Claim rejected.`);
  };

  // Finalize physical handover by marking the claim 'collected' and the item 'resolved'
  const handleCompleteHandover = (claimId: string, itemId: string) => {
    setClaims(prev =>
      prev.map(c => c.id === claimId ? { ...c, status: 'collected' } : c)
    );
    setItems(prev =>
      prev.map(i => i.id === itemId ? { ...i, status: 'resolved' } : i)
    );
    showToast(`🎉 Item successfully verified and reunited with its rightful owner!`);
  };

  // Acknowledge dismissing a suggested AI match
  const handleDismissMatch = (matchId: string) => {
    showToast(`Match dismissed.`);
  };

  // Launch the claim modal for the found item in a matched lost/found pair
  const handleInitiateHandoverFromMatch = (lost: Item, found: Item) => {
    setClaimingItem(found);
  };

  // Confirm with the user and restore items, claims, and localStorage to factory defaults
  const handleResetData = () => {
    if (window.confirm('Reset all items and claims back to original demonstration data?')) {
      setItems(INITIAL_ITEMS);
      setClaims(INITIAL_CLAIMS);
      localStorage.removeItem(ITEMS_STORAGE_KEY);
      localStorage.removeItem(CLAIMS_STORAGE_KEY);
      showToast('Reset to original demonstration data.');
    }
  };

  // Render the full application layout, active tab view, footer, and modals
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col selection:bg-indigo-500 selection:text-white">
      
      {/* Conditionally render floating bottom-right toast notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-2xl border border-slate-700 flex items-center gap-2 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Render sticky top Navbar with live counts and modal triggers */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        matchesCount={matches.length}
        pendingClaimsCount={pendingClaimsCount}
        onOpenReportModal={handleOpenReportModal}
        onOpenPricing={() => setIsPricingModalOpen(true)}
      />

      {/* Main responsive content container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* TAB 1: ALL ITEMS FEED */}
        {activeTab === 'feed' && (
          <div className="space-y-6">
            
            {/* Hero Banner introducing the platform and primary actions */}
            <div className="relative rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-8 sm:p-10 shadow-2xl overflow-hidden border border-slate-800">
              {/* Decorative radial blur orb */}
              <div className="absolute right-0 top-0 -translate-y-12 translate-x-12 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>

              {/* Hero foreground copy and CTA buttons */}
              <div className="relative z-10 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-indigo-300 text-xs font-semibold backdrop-blur-md mb-4 border border-white/10">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  Geo-Spatial Cross Matching Online
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
                  Reuniting Lost Possessions with Intelligent Verification
                </h1>
                <p className="text-sm sm:text-base text-slate-300 mt-3 leading-relaxed">
                  A high-trust recovery ecosystem for campuses, venues, and transit hubs. Matches items automatically via AI, with anti-fraud ownership verification.
                </p>

                {/* Primary Hero action buttons */}
                <div className="flex flex-wrap items-center gap-3 mt-6">
                  {/* Open ReportModal in 'lost' mode */}
                  <button
                    onClick={() => handleOpenReportModal('lost')}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-rose-600/30 transition-all"
                  >
                    <Radio className="w-4 h-4 animate-pulse" />
                    I Lost an Item
                  </button>

                  {/* Open ReportModal in 'found' mode */}
                  <button
                    onClick={() => handleOpenReportModal('found')}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-600/30 transition-all"
                  >
                    <PlusCircle className="w-4 h-4" />
                    I Found Something
                  </button>

                  {/* Jump straight to AI Matches tab */}
                  <button
                    onClick={() => setActiveTab('matches')}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm backdrop-blur-md border border-white/15 transition-all"
                  >
                    <Sparkles className="w-4 h-4 text-amber-300" />
                    View {matches.length} AI Matches
                  </button>

                  {/* Open Commercial Plans & Pricing modal */}
                  <button
                    onClick={() => setIsPricingModalOpen(true)}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-bold text-xs sm:text-sm shadow-md transition-all"
                  >
                    <DollarSign className="w-4 h-4 text-amber-900" />
                    Commercial Plans & Pricing
                  </button>
                </div>
              </div>
            </div>

            {/* Search & Filter Strip */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
              
              {/* Keyword search input */}
              <div className="relative w-full md:w-96">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search brand, keywords, location, tags..."
                  className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Type toggle pills & Category dropdown */}
              <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
                {/* Lost / Found / All segmented control */}
                <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold">
                  <button
                    onClick={() => setTypeFilter('all')}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      typeFilter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    All ({items.length})
                  </button>
                  <button
                    onClick={() => setTypeFilter('lost')}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      typeFilter === 'lost' ? 'bg-rose-500 text-white shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Lost ({items.filter(i => i.type === 'lost').length})
                  </button>
                  <button
                    onClick={() => setTypeFilter('found')}
                    className={`px-3 py-1.5 rounded-lg transition-all ${
                      typeFilter === 'found' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600'
                    }`}
                  >
                    Found ({items.filter(i => i.type === 'found').length})
                  </button>
                </div>

                {/* Category filter select box */}
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  {CATEGORY_LIST.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            {/* Render empty state when no items pass active filters, otherwise render responsive card grid */}
            {filteredItems.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-16 text-center max-w-md mx-auto shadow-xs">
                <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="font-bold text-slate-800 text-base">No Matching Items Found</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Try adjusting your search keywords, clear category filters, or report a new item.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All Categories');
                    setTypeFilter('all');
                  }}
                  className="mt-4 px-4 py-2 text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {filteredItems.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    onSelect={(it) => setSelectedItem(it)}
                    onClaim={(it) => setClaimingItem(it)}
                    onFindMatches={() => setActiveTab('matches')}
                    onBoostItem={handleBoostItem}
                  />
                ))}
              </div>
            )}

          </div>
        )}

        {/* TAB 2: INTERACTIVE MAP RADAR */}
        {activeTab === 'map' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-600" />
                  Campus & Venue Geospatial Radar
                </h2>
                <p className="text-xs text-slate-500">
                  Interactive real-time map displaying lost locations (red pins), custody recovery drop-offs (green pins), and AI vector links.
                </p>
              </div>
            </div>

            {/* Render Leaflet geospatial map with pins and AI vector lines */}
            <InteractiveMap
              items={items}
              matches={matches}
              selectedItem={selectedItem}
              onSelectItem={(it) => setSelectedItem(it)}
              onClaimItem={(it) => setClaimingItem(it)}
              reportedItemIds={reportedItemIds}
              onFocusReportedItem={(id) => setSelectedItem(items.find(i => i.id === id) ?? null)}
            />
          </div>
        )}

        {/* TAB 3: SMART AI MATCHES */}
        {activeTab === 'matches' && (
          <SmartMatchesView
            matches={matches}
            onSelectPair={(lost, found) => {
              setSelectedItem(lost);
            }}
            onInitiateHandover={handleInitiateHandoverFromMatch}
            onDismissMatch={handleDismissMatch}
          />
        )}

        {/* TAB 4: CLAIMS & VERIFICATION */}
        {activeTab === 'claims' && (
          <ClaimsDashboard
            claims={claims}
            items={items}
            onApproveClaim={handleApproveClaim}
            onRejectClaim={handleRejectClaim}
            onCompleteHandover={handleCompleteHandover}
          />
        )}

        {/* TAB 5: INSIGHTS & ANALYTICS */}
        {activeTab === 'stats' && (
          <StatsBanner
            items={items}
            claims={claims}
          />
        )}

      </main>

      {/* Global sticky bottom footer with branding and demo reset button */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800">FoundIt! Intelligent Recovery Platform</span>
            <span>•</span>
            <span>Zero-Trust Chain of Custody</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Reset localStorage and state back to initial demo dataset */}
            <button
              onClick={handleResetData}
              className="flex items-center gap-1.5 text-slate-400 hover:text-slate-700 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Dataset
            </button>
          </div>
        </div>
      </footer>

      {/* MODALS */}

      {/* 3-step Lost & Found Report Wizard Modal. It mounts only while open. */}
      {isReportModalOpen && (
        <ReportModal
          isOpen={isReportModalOpen}
          onClose={() => setIsReportModalOpen(false)}
          defaultType={reportDefaultType}
          onSubmit={handleCreateItem}
        />
      )}

      {/* Ownership Verification Claim Submission Modal */}
      <ClaimModal
        item={claimingItem}
        onClose={() => setClaimingItem(null)}
        onSubmitClaim={handleSubmitClaim}
      />

      {/* Item Details Inspection Modal */}
      <ItemDetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onClaim={(it) => setClaimingItem(it)}
        onFindMatches={() => setActiveTab('matches')}
      />

      {/* Commercial Plans, Escrow Calculator & NFC Tags Store Modal */}
      <PricingModal
        isOpen={isPricingModalOpen}
        onClose={() => setIsPricingModalOpen(false)}
      />

    </div>
  );
};

// Export App as default module export for main.tsx
export default App;
