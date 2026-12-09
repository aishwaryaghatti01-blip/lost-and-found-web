// Import React and useState for sub-tabs, billing toggle, escrow slider, and checkout toast
import React, { useState } from 'react';
// Import monetization, billing, and product icons from lucide-react
import { 
  X,           // Close modal button icon
  Check,       // Feature checklist & toast confirmation icon
  Sparkles,    // Top feed spotlight feature icon
  Building2,   // B2B SaaS tab icon
  Zap,         // Priority broadcast tab icon
  Tag,         // Smart NFC tags tab icon
  DollarSign,  // Header monetization pill icon
  Package,     // Retained package icon
  Truck,       // Retained shipping icon
  ShieldCheck, // Escrow protection icon
  CreditCard,  // Checkout button & footer Stripe icon
  QrCode,      // Retained QR icon
  Smartphone,  // 5km push alert icon
  ChevronRight,// Retained chevron icon
  TrendingUp   // Retained trend icon
} from 'lucide-react';
// Import celebratory confetti effect for simulated purchases and subscriptions
import confetti from 'canvas-confetti';

// Define props accepted by PricingModal
interface PricingModalProps {
  isOpen: boolean; // Controls modal visibility
  onClose: () => void; // Closes the commercial portal modal
  onBoostItem?: (itemId: string) => void; // Optional callback for item-specific boosts
}

// Render the interactive Commercial Strategy & Monetization Hub modal
export const PricingModal: React.FC<PricingModalProps> = ({
  isOpen,
  onClose,
}) => {
  // Skip rendering when closed
  if (!isOpen) return null;

  // Active monetization pillar tab ('b2b', 'boost', 'tags', or 'escrow')
  const [activeTab, setActiveTab] = useState<'b2b' | 'boost' | 'tags' | 'escrow'>('b2b');
  // Billing cadence toggle for B2B Enterprise SaaS plans ('monthly' vs 20%-off 'annual')
  const [b2bBilling, setB2bBilling] = useState<'monthly' | 'annual'>('annual');
  // Interactive reward bounty amount ($20 - $500) for the Escrow Calculator slider
  const [rewardAmount, setRewardAmount] = useState<number>(100);
  // Transient confirmation banner text shown after simulating any purchase
  const [checkoutSuccess, setCheckoutSuccess] = useState<string | null>(null);

  // Trigger confetti and show a 4-second confirmation toast for simulated orders/subscriptions
  const handleSimulatePurchase = (itemName: string) => {
    confetti({
      particleCount: 100,
      spread: 60,
      origin: { y: 0.6 }
    });
    setCheckoutSuccess(`Successfully subscribed / ordered "${itemName}"! Order confirmed.`);
    setTimeout(() => setCheckoutSuccess(null), 4000);
  };

  // Compute Escrow split: 12% platform take-rate vs 88% net finder payout
  const platformFee = Math.round(rewardAmount * 0.12);
  const finderReceives = rewardAmount - platformFee;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/65 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative my-8 max-h-[92vh] flex flex-col">
        
        {/* Top-right dismiss button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Top Header & 4-Pillar Sub-Navigation */}
        <div className="mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold mb-2 border border-emerald-200">
            <DollarSign className="w-3.5 h-3.5" />
            Monetization & Commercial Strategy
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            Revenue Streams & Commercial Ecosystem
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            How FoundIt! turns everyday recoveries into high-margin B2B SaaS subscriptions and consumer microtransactions.
          </p>

          {/* Monetization Pillar Switcher Pills */}
          <div className="flex flex-wrap gap-2 mt-4 pt-2 border-t border-slate-100">
            <button
              onClick={() => setActiveTab('b2b')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'b2b'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-indigo-400" />
              1. B2B Enterprise SaaS
            </button>

            <button
              onClick={() => setActiveTab('boost')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'boost'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              2. Priority Broadcast ($4.99)
            </button>

            <button
              onClick={() => setActiveTab('escrow')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'escrow'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              3. Reward Escrow (12% Cut)
            </button>

            <button
              onClick={() => setActiveTab('tags')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === 'tags'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Tag className="w-3.5 h-3.5 text-white" />
              4. Smart NFC Tags Store
            </button>
          </div>
        </div>

        {/* Transient Checkout Confirmation Banner */}
        {checkoutSuccess && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-200">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{checkoutSuccess}</span>
          </div>
        )}

        {/* Scrollable Active Tab Content Container */}
        <div className="flex-1 overflow-y-auto pr-1">

          {/* TAB 1: B2B ENTERPRISE SAAS TIERS */}
          {activeTab === 'b2b' && (
            <div className="space-y-6">
              {/* Billing Cycle Toggle Header */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900">Campus, Airport & Venue Plans</h3>
                  <p className="text-xs text-slate-500">Sell recurring software to security desks, student unions, and transit authorities.</p>
                </div>

                {/* Monthly vs Annual (-20%) Segmented Control */}
                <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-bold">
                  <button
                    onClick={() => setB2bBilling('monthly')}
                    className={`px-3 py-1 rounded-lg ${b2bBilling === 'monthly' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'}`}
                  >
                    Monthly
                  </button>
                  <button
                    onClick={() => setB2bBilling('annual')}
                    className={`px-3 py-1 rounded-lg flex items-center gap-1 ${b2bBilling === 'annual' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-500'}`}
                  >
                    Annual <span className="text-[10px] bg-amber-400 text-amber-950 px-1 rounded font-extrabold">-20%</span>
                  </button>
                </div>
              </div>

              {/* 3-Column SaaS Pricing Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Tier 1: Venue Starter */}
                <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl flex flex-col justify-between hover:border-slate-300 transition-all">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Venue Starter</h4>
                    <p className="text-xs text-slate-500 mt-1">For single-site hotels, museums, gyms, and local venues.</p>
                    <div className="mt-4 mb-4">
                      <span className="text-3xl font-extrabold text-slate-900">
                        {b2bBilling === 'annual' ? '$159' : '$199'}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">/month</span>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-600 border-t border-slate-200/80 pt-3">
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Up to 3 staff seats
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Digital chain-of-custody log
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        QR Code Handover generator
                      </li>
                    </ul>
                  </div>
                  <button
                    onClick={() => handleSimulatePurchase('Venue Starter Plan')}
                    className="mt-5 w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 rounded-xl transition-colors"
                  >
                    Start Free 14-Day Trial
                  </button>
                </div>

                {/* Tier 2: Campus & Enterprise Pro (Highlighted Plan) */}
                <div className="bg-gradient-to-b from-indigo-900 to-slate-900 text-white p-5 rounded-2xl flex flex-col justify-between border-2 border-indigo-500 shadow-xl relative">
                  <div className="absolute -top-3 right-4 bg-amber-400 text-amber-950 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-md">
                    Most Popular
                  </div>
                  <div>
                    <h4 className="font-bold text-base text-white">Campus & Enterprise Pro</h4>
                    <p className="text-xs text-indigo-200 mt-1">For colleges, universities, large event arenas, and theme parks.</p>
                    <div className="mt-4 mb-4">
                      <span className="text-3xl font-extrabold text-white">
                        {b2bBilling === 'annual' ? '$399' : '$499'}
                      </span>
                      <span className="text-xs text-indigo-300 font-medium">/month</span>
                    </div>
                    <ul className="space-y-2 text-xs text-indigo-100 border-t border-indigo-700/60 pt-3">
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        Unlimited staff & multiple desk stations
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        TraceBack AI semantic radar auto-matching
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        Custom university sub-domain & branding
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        Prepaid FedEx/DHL shipping returns
                      </li>
                    </ul>
                  </div>
                  <button
                    onClick={() => handleSimulatePurchase('Campus & Enterprise Pro')}
                    className="mt-5 w-full bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold py-2.5 rounded-xl shadow-md transition-colors"
                  >
                    Upgrade to Campus Pro
                  </button>
                </div>

                {/* Tier 3: Transit Authority Enterprise */}
                <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl flex flex-col justify-between hover:border-slate-300 transition-all">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Transit Authority</h4>
                    <p className="text-xs text-slate-500 mt-1">For international airports, metro systems, and rail networks.</p>
                    <div className="mt-4 mb-4">
                      <span className="text-3xl font-extrabold text-slate-900">
                        {b2bBilling === 'annual' ? '$1,199' : '$1,499'}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">/month</span>
                    </div>
                    <ul className="space-y-2 text-xs text-slate-600 border-t border-slate-200/80 pt-3">
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Multi-terminal & smart warehouse bin RFID
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        90-day compliance & disposal scheduling
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Dedicated SLA & custom API integration
                      </li>
                    </ul>
                  </div>
                  <button
                    onClick={() => handleSimulatePurchase('Transit Authority Plan')}
                    className="mt-5 w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 rounded-xl transition-colors"
                  >
                    Contact Enterprise Sales
                  </button>
                </div>

              </div>
            </div>
          )}

          {/* TAB 2: URGENT PRIORITY BROADCAST ($4.99 MICROTRANSACTION) */}
          {activeTab === 'boost' && (
            <div className="space-y-5">
              {/* Hero value proposition card */}
              <div className="bg-gradient-to-r from-rose-500 to-amber-500 text-white p-6 rounded-2xl shadow-lg">
                <div className="flex items-center gap-2 mb-1">
                  <Zap className="w-5 h-5 text-amber-200 animate-bounce" />
                  <span className="text-xs font-black uppercase tracking-wider">High-Velocity B2C Microtransaction</span>
                </div>
                <h3 className="text-2xl font-black">Urgent Loss Priority Broadcast — $4.99</h3>
                <p className="text-xs sm:text-sm text-rose-100 mt-1 max-w-xl">
                  Purchased at the moment of peak distress (missing pets, laptops, car keys, passports) to supercharge recovery speed by 4.8x.
                </p>
              </div>

              {/* 3 Included Boost Benefits */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <Smartphone className="w-6 h-6 text-rose-500 mb-2" />
                  <h4 className="font-bold text-slate-900">5km Instant Push Alert</h4>
                  <p className="text-slate-500 mt-1">Dispatches notification to all campus users, staff, and students currently inside the geo-fence.</p>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <Sparkles className="w-6 h-6 text-indigo-500 mb-2" />
                  <h4 className="font-bold text-slate-900">Top Feed Spotlight</h4>
                  <p className="text-slate-500 mt-1">Pinned with an illuminated 'URGENT' badge above regular lost listings for 7 days.</p>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                  <Zap className="w-6 h-6 text-amber-500 mb-2" />
                  <h4 className="font-bold text-slate-900">Continuous AI Radar</h4>
                  <p className="text-slate-500 mt-1">Runs NLP semantic match engine every 5 minutes against new custody intake items.</p>
                </div>
              </div>

              {/* Simulated $4.99 Purchase Trigger */}
              <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-indigo-900">Simulate Priority Boost on Test Item</span>
                  <p className="text-[11px] text-indigo-700">Test how users pay $4.99 with Apple Pay / Google Pay / Stripe.</p>
                </div>
                <button
                  onClick={() => handleSimulatePurchase('Priority Broadcast ($4.99)')}
                  className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-4 py-2 rounded-lg shadow-sm transition-colors flex items-center gap-1.5"
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  Boost Now for $4.99
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: INTERACTIVE REWARD ESCROW CALCULATOR (12% TAKE-RATE) */}
          {activeTab === 'escrow' && (
            <div className="space-y-5">
              <div className="p-5 bg-indigo-50 border border-indigo-200 rounded-2xl">
                <h3 className="text-base font-bold text-indigo-950 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-600" />
                  Escrow Commission Engine (12% Take-Rate)
                </h3>
                <p className="text-xs text-indigo-800 mt-1">
                  When owners post cash rewards (e.g., $100 for a lost wallet or pet), FoundIt! safely locks the funds via Stripe Escrow. Funds are released ONLY upon verified QR code exchange.
                </p>
              </div>

              {/* Interactive Range Slider Computing Live Finder vs Platform Split */}
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
                <label className="block text-xs font-bold text-slate-700">
                  Simulate Reward Bounty Amount ($ USD):
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="20"
                    max="500"
                    step="10"
                    value={rewardAmount}
                    onChange={(e) => setRewardAmount(Number(e.target.value))}
                    className="flex-1 accent-indigo-600 cursor-pointer"
                  />
                  <span className="text-lg font-black text-slate-900 w-20 text-right">
                    ${rewardAmount}
                  </span>
                </div>

                {/* Live Payout & Commission Readout Cards */}
                <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200">
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase">Finder Receives (88%)</span>
                    <div className="text-2xl font-black text-emerald-600 mt-0.5">
                      ${finderReceives}.00
                    </div>
                    <span className="text-[10px] text-slate-400">Direct instant payout to debit card</span>
                  </div>

                  <div className="bg-white p-3.5 rounded-xl border border-indigo-200">
                    <span className="text-[11px] font-semibold text-indigo-600 uppercase">FoundIt! Revenue (12%)</span>
                    <div className="text-2xl font-black text-indigo-700 mt-0.5">
                      ${platformFee}.00
                    </div>
                    <span className="text-[10px] text-slate-400">Net platform service take-rate</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: D2C SMART NFC/QR RECOVERY TAGS STOREFRONT */}
          {activeTab === 'tags' && (
            <div className="space-y-5">
              <div>
                <h3 className="text-base font-bold text-slate-900">FoundIt! Smart NFC/QR Hardware Tags</h3>
                <p className="text-xs text-slate-500">
                  D2C physical merchandise: High-margin adhesive stickers and tags linked directly to anonymous in-app contact profiles.
                </p>
              </div>

              {/* 3-Product Merchandise Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                
                {/* Product 1: Laptop & Device 4-Pack */}
                <div className="bg-white border border-slate-200 p-4 rounded-2xl flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow">
                  <div>
                    <div className="h-32 bg-slate-100 rounded-xl overflow-hidden mb-3 relative">
                      <img
                        src="https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=400&q=80"
                        alt="Smart NFC Stickers"
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2 right-2 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        85% Margin
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm">Laptop & Device 4-Pack</h4>
                    <p className="text-xs text-slate-500 mt-1">Weatherproof ultra-thin metallic NFC + QR adhesive stickers.</p>
                    <div className="text-base font-extrabold text-slate-900 mt-2">$19.99</div>
                  </div>
                  <button
                    onClick={() => handleSimulatePurchase('Laptop & Device 4-Pack')}
                    className="mt-4 w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 rounded-xl transition-colors"
                  >
                    Buy 4-Pack ($19.99)
                  </button>
                </div>

                {/* Product 2: Stainless Pet Collar Tag */}
                <div className="bg-white border border-slate-200 p-4 rounded-2xl flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow">
                  <div>
                    <div className="h-32 bg-slate-100 rounded-xl overflow-hidden mb-3 relative">
                      <img
                        src="https://images.unsplash.com/photo-1601758228041-f3b2795255f1?auto=format&fit=crop&w=400&q=80"
                        alt="Pet Collar QR Tag"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm">Stainless Pet Collar Tag</h4>
                    <p className="text-xs text-slate-500 mt-1">Scratch-proof engraved QR medal with GPS scan alert for lost dogs/cats.</p>
                    <div className="text-base font-extrabold text-slate-900 mt-2">$14.99</div>
                  </div>
                  <button
                    onClick={() => handleSimulatePurchase('Stainless Pet Collar Tag')}
                    className="mt-4 w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 rounded-xl transition-colors"
                  >
                    Buy Pet Tag ($14.99)
                  </button>
                </div>

                {/* Product 3: Travel Luggage Tag */}
                <div className="bg-white border border-slate-200 p-4 rounded-2xl flex flex-col justify-between shadow-xs hover:shadow-md transition-shadow">
                  <div>
                    <div className="h-32 bg-slate-100 rounded-xl overflow-hidden mb-3 relative">
                      <img
                        src="https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=400&q=80"
                        alt="Luggage Leather Tag"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h4 className="font-bold text-slate-900 text-sm">Travel Luggage Tag</h4>
                    <p className="text-xs text-slate-500 mt-1">Premium full-grain leather tag with embedded secure NFC chip.</p>
                    <div className="text-base font-extrabold text-slate-900 mt-2">$24.99</div>
                  </div>
                  <button
                    onClick={() => handleSimulatePurchase('Travel Luggage Tag')}
                    className="mt-4 w-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2 rounded-xl transition-colors"
                  >
                    Buy Luggage Tag ($24.99)
                  </button>
                </div>

              </div>
            </div>
          )}

        </div>

        {/* Modal Footer with payment integrations note and Close button */}
        <div className="mt-6 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <CreditCard className="w-4 h-4 text-emerald-600" />
            <span>Integrated with Stripe Billing, Apple Pay, & FedEx Shipping APIs</span>
          </div>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
          >
            Close Portal
          </button>
        </div>

      </div>
    </div>
  );
};
