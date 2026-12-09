// Import React for functional component definitions
import React from 'react';
// Import category, status, action, and boost icons from lucide-react
import { 
  MapPin,       // Location badge icon
  Clock,        // Timestamp icon
  Sparkles,     // AI match indicator & trigger icon
  ShieldCheck,  // Custody & claim icon
  DollarSign,   // Reward & escrow badge icon
  HelpCircle,   // Finder challenge question indicator icon
  ExternalLink, // View details modal trigger icon
  Laptop,       // Electronics category icon
  Wallet,       // Wallets & Bags category icon
  Key,          // Keys & Access Cards category icon
  FileText,     // Documents & IDs category icon
  Watch,        // Jewelry & Watches category icon
  Shirt,        // Clothing & Accessories category icon
  Glasses,      // Eyewear category icon
  Heart,        // Pets category icon
  Package,      // Fallback 'Other' category icon
  Zap           // Urgent priority boost icon
} from 'lucide-react';
// Import Item and ItemCategory TypeScript types
import { Item, ItemCategory } from '../types';

// Define props required by ItemCard
interface ItemCardProps {
  item: Item; // The lost or found item record to display
  onSelect: (item: Item) => void; // Callback to open ItemDetailModal
  onClaim: (item: Item) => void; // Callback to open ClaimModal
  onFindMatches: (item: Item) => void; // Callback to jump to SmartMatchesView
  onBoostItem?: (item: Item) => void; // Optional callback to apply $4.99 Priority Boost
}

// Helper function mapping each ItemCategory enum string to its corresponding Lucide icon
export const getCategoryIcon = (category: ItemCategory) => {
  switch (category) {
    case 'Electronics':
      return <Laptop className="w-3.5 h-3.5" />;
    case 'Wallets & Bags':
      return <Wallet className="w-3.5 h-3.5" />;
    case 'Keys & Access Cards':
      return <Key className="w-3.5 h-3.5" />;
    case 'Documents & IDs':
      return <FileText className="w-3.5 h-3.5" />;
    case 'Jewelry & Watches':
      return <Watch className="w-3.5 h-3.5" />;
    case 'Clothing & Accessories':
      return <Shirt className="w-3.5 h-3.5" />;
    case 'Eyewear':
      return <Glasses className="w-3.5 h-3.5" />;
    case 'Pets':
      return <Heart className="w-3.5 h-3.5 text-rose-500" />;
    default:
      return <Package className="w-3.5 h-3.5" />;
  }
};

// Render an interactive feed card for an individual lost or found item
export const ItemCard: React.FC<ItemCardProps> = ({
  item,
  onSelect,
  onClaim,
  onFindMatches,
  onBoostItem,
}) => {
  // Boolean helper determining lost (rose theme) vs found (emerald theme)
  const isLost = item.type === 'lost';
  // Format ISO timestamp into a compact localized month/day/time string
  const formattedDate = new Date(item.date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    // Card shell highlights boosted items with an amber ring and warm shadow
    <div className={`group bg-white rounded-2xl border overflow-hidden transition-all duration-300 flex flex-col ${
      item.isPromoted 
        ? 'border-amber-400 ring-2 ring-amber-300/60 shadow-lg shadow-amber-100/50' 
        : 'border-slate-200/80 hover:shadow-xl hover:shadow-slate-200/50 hover:border-slate-300'
    }`}>
      {/* Top clickable image thumbnail container */}
      <div className="relative h-48 w-full bg-slate-100 overflow-hidden cursor-pointer" onClick={() => onSelect(item)}>
        {/* Item photo with subtle hover zoom transition */}
        <img
          src={item.imageUrl}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Top-left overlay pills: Type, Priority Boost, Potential Match, Resolved */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 max-w-[80%]">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-bold tracking-wide shadow-sm uppercase ${
              isLost
                ? 'bg-rose-500 text-white'
                : 'bg-emerald-500 text-white'
            }`}
          >
            {item.type}
          </span>

          {/* Illuminated badge shown when item is promoted via $4.99 Priority Broadcast */}
          {item.isPromoted && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-gradient-to-r from-amber-500 to-rose-500 text-white shadow-md flex items-center gap-1 animate-pulse">
              <Zap className="w-3 h-3 text-amber-200" />
              BOOSTED
            </span>
          )}

          {/* Badge indicating Smart Matching Engine flagged a likely match */}
          {item.status === 'potential_match' && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-600/90 text-white backdrop-blur-xs flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3 h-3 text-amber-300" />
              Match Detected
            </span>
          )}

          {/* Badge shown once physical handover completes */}
          {item.status === 'resolved' && (
            <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-900/90 text-white backdrop-blur-xs shadow-sm">
              ✓ Resolved
            </span>
          )}
        </div>

        {/* Top-right reward bounty badge if reward > $0 */}
        {item.reward && item.reward > 0 && (
          <div className="absolute top-3 right-3 bg-amber-400 text-amber-950 px-2 py-0.5 rounded-full text-xs font-extrabold flex items-center gap-0.5 shadow-md">
            <DollarSign className="w-3 h-3" />
            <span>${item.reward} Reward</span>
          </div>
        )}

        {/* Bottom-left floating category chip */}
        <div className="absolute bottom-2.5 left-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-800 flex items-center gap-1.5 shadow-sm">
          {getCategoryIcon(item.category)}
          {item.category}
        </div>
      </div>

      {/* Main Card Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Metadata row: formatted timestamp and reporter name */}
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {formattedDate}
            </span>
            <span className="text-slate-400 truncate max-w-[120px]">
              By {item.reporterName}
            </span>
          </div>

          {/* Clickable item headline */}
          <h3 
            onClick={() => onSelect(item)}
            className="font-bold text-slate-900 text-base line-clamp-1 hover:text-indigo-600 cursor-pointer transition-colors"
          >
            {item.title}
          </h3>

          {/* Two-line truncated item description */}
          <p className="text-xs text-slate-600 mt-1.5 line-clamp-2 leading-relaxed">
            {item.description}
          </p>

          {/* Location callout box */}
          <div className="mt-3 flex items-start gap-1.5 text-xs text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100">
            <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
            <span className="truncate">{item.locationName}</span>
          </div>

          {/* Official custody location pill (for found items held at a desk) */}
          {item.custodyLocation && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-100 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate">Safe Custody: {item.custodyLocation}</span>
            </div>
          )}

          {/* Indicator that the finder configured an anti-fraud challenge question */}
          {item.secretQuestion && (
            <div className="mt-2 flex items-center gap-1.5 text-xs text-indigo-700 bg-indigo-50 px-2 py-1 rounded border border-indigo-100 font-medium">
              <HelpCircle className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span className="truncate">Finder Challenge Active</span>
            </div>
          )}

          {/* Stripe Escrow payout breakdown (88% to finder, 12% platform take-rate) */}
          {item.reward && item.reward > 0 && (
            <div className="mt-2 flex items-center justify-between text-[11px] text-amber-900 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
              <span className="font-semibold flex items-center gap-1">
                <DollarSign className="w-3 h-3 text-amber-600" />
                Stripe Escrow: ${Math.round(item.reward * 0.88)} Finder Payout
              </span>
              <span className="text-amber-700/60 font-mono text-[10px]">12% cut</span>
            </div>
          )}
        </div>

        {/* Footer Action Bar */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
          {/* Primary CTA changes wording & color depending on whether item is found or lost */}
          {item.type === 'found' ? (
            <button
              onClick={() => onClaim(item)}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Claim This Item
            </button>
          ) : (
            <button
              onClick={() => onClaim(item)}
              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-2xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              I Found This!
            </button>
          )}

          {/* Optional one-click Priority Boost button for unpromoted lost listings */}
          {item.type === 'lost' && !item.isPromoted && onBoostItem && (
            <button
              onClick={() => onBoostItem(item)}
              title="Urgent 5km Broadcast ($4.99)"
              className="px-2.5 py-2 text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold"
            >
              <Zap className="w-3.5 h-3.5 text-amber-600" />
              <span>Boost</span>
            </button>
          )}

          {/* Quick-jump icon button to AI Matches */}
          <button
            onClick={() => onFindMatches(item)}
            title="Scan for AI Matches"
            className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg border border-slate-200 transition-colors"
          >
            <Sparkles className="w-4 h-4 text-indigo-500" />
          </button>

          {/* Quick-open icon button for full ItemDetailModal */}
          <button
            onClick={() => onSelect(item)}
            title="View Details & Map"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
