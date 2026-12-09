// Import React for functional component definition
import React from 'react';
// Import Item TypeScript interface
import { Item } from '../types';
// Reuse getCategoryIcon helper from ItemCard
import { getCategoryIcon } from './ItemCard';
// Import AI enrichment helper to inspect extracted VLM attributes, OCR IDs, and vector dims
import { enrichItemWithAI } from '../utils/matchingEngine';
// Import detail view icons from lucide-react
import { 
  X,            // Close modal button icon
  MapPin,       // Location icon
  Clock,        // Date/time icon
  ShieldCheck,  // Custody & claim action icon
  Sparkles,     // Check AI matches button icon
  DollarSign,   // Reward badge icon
  User,         // Reporter identity icon
  Tag,          // Keywords section icon
  CheckCircle2, // Retained check icon
  HelpCircle,   // Verification challenge icon
  Lock,         // Encrypted distinguishing mark icon
  Share2,       // Retained share icon
  BrainCircuit, // Multi-modal signature header icon
  ScanText      // OCR tokens icon
} from 'lucide-react';

// Define props required by ItemDetailModal
interface ItemDetailModalProps {
  item: Item | null; // Item to inspect; null hides the modal
  onClose: () => void; // Closes the detail modal
  onClaim: (item: Item) => void; // Opens ClaimModal for this item
  onFindMatches: (item: Item) => void; // Switches to SmartMatchesView
}

// Render full-detail inspection dialog for a selected lost or found item
export const ItemDetailModal: React.FC<ItemDetailModalProps> = ({
  item,
  onClose,
  onClaim,
  onFindMatches,
}) => {
  // Abort rendering when no item is selected
  if (!item) return null;

  // Determine styling theme based on item type
  const isLost = item.type === 'lost';
  // Format full human-readable timestamp including weekday and year
  const formattedDate = new Date(item.date).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  // Compute or retrieve the item's Multi-Modal AI metadata (4 methods)
  const aiMeta = enrichItemWithAI(item);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 relative my-8">
        
        {/* Top-right modal close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Two-column layout: Left = Photo & Security Notices; Right = Metadata & Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Left Column: Photo, Status Badges, Custody & Challenge Notices */}
          <div className="space-y-3">
            <div className="relative h-64 w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
              <img
                src={item.imageUrl}
                alt={item.title}
                className="w-full h-full object-cover"
              />
              {/* Top-left Lost/Found & Reunited pills */}
              <div className="absolute top-3 left-3 flex items-center gap-1.5">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide shadow-sm uppercase ${
                    isLost ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'
                  }`}
                >
                  {item.type}
                </span>

                {item.status === 'resolved' && (
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-900 text-white shadow-sm">
                    ✓ Reunited
                  </span>
                )}
              </div>

              {/* Top-right cash reward badge if configured */}
              {item.reward && item.reward > 0 && (
                <div className="absolute top-3 right-3 bg-amber-400 text-amber-950 px-2.5 py-1 rounded-full text-xs font-extrabold flex items-center gap-0.5 shadow-md">
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>${item.reward} Reward</span>
                </div>
              )}
            </div>

            {/* Official custody desk banner for found items */}
            {item.custodyLocation && (
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-xs text-emerald-800">
                <div className="font-bold flex items-center gap-1.5 mb-0.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Official Custody Location:
                </div>
                <div className="font-medium">{item.custodyLocation}</div>
              </div>
            )}

            {/* Display either Finder Challenge Question or encrypted private feature indicator */}
            {item.secretQuestion ? (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900">
                <div className="font-bold flex items-center gap-1.5 mb-0.5">
                  <HelpCircle className="w-4 h-4 text-amber-600" />
                  Verification Challenge Active
                </div>
                <div className="italic text-amber-800">"{item.secretQuestion}"</div>
              </div>
            ) : item.secretFeature ? (
              <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-100 text-xs text-indigo-900 flex items-start gap-2">
                <Lock className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span>Distinguishing mark encrypted & stored for verification proof.</span>
              </div>
            ) : null}
          </div>

          {/* Right Column: Category, Title, Timeline, Description, Tags, and Action Buttons */}
          <div className="flex flex-col justify-between">
            <div>
              {/* Category chip */}
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg mb-2">
                {getCategoryIcon(item.category)}
                {item.category}
              </div>

              <h3 className="text-xl font-bold text-slate-900 tracking-tight leading-snug">
                {item.title}
              </h3>

              {/* Timestamp, Location, and Reporter metadata rows */}
              <div className="mt-2 text-xs text-slate-500 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{formattedDate}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                  <span>{item.locationName}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Reported by {item.reporterName}</span>
                </div>
              </div>

              {/* Full Item Description */}
              <div className="mt-4 pt-3 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Description
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>

              {/* Searchable hashtag pills */}
              {item.tags.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Tag className="w-3 h-3 text-slate-400" />
                    Keywords
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Multi-Modal AI Signature Panel */}
              <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-800">
                  <span className="flex items-center gap-1.5">
                    <BrainCircuit className="w-3.5 h-3.5 text-indigo-600" />
                    Multi-Modal AI Signature
                  </span>
                  <span className="text-[10px] font-mono text-indigo-600">
                    {aiMeta.textEmbedding.length}d Text + {aiMeta.imageEmbedding.length}d CLIP
                  </span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {aiMeta.vlmAttributes.formFactor && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                      Object: {aiMeta.vlmAttributes.formFactor}
                    </span>
                  )}
                  {aiMeta.vlmAttributes.brand && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                      Brand: {aiMeta.vlmAttributes.brand}
                    </span>
                  )}
                  {aiMeta.vlmAttributes.primaryColor && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200">
                      Color: {aiMeta.vlmAttributes.primaryColor}
                    </span>
                  )}
                  {aiMeta.ocrIdentifiers.slice(0, 3).map(id => (
                    <span key={id} className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-0.5">
                      <ScanText className="w-2.5 h-2.5" />
                      {id}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Action Buttons */}
            <div className="mt-6 pt-4 border-t border-slate-100 space-y-2">
              <div className="flex items-center gap-2">
                {/* Launch ClaimModal and close ItemDetailModal */}
                <button
                  onClick={() => {
                    onClaim(item);
                    onClose();
                  }}
                  className={`flex-1 text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 ${
                    isLost ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-indigo-600 hover:bg-indigo-700'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  {isLost ? 'I Have Found This!' : 'Claim This Item'}
                </button>

                {/* Jump to AI Matches tab and close ItemDetailModal */}
                <button
                  onClick={() => {
                    onFindMatches(item);
                    onClose();
                  }}
                  className="px-3.5 py-2.5 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  Check Matches
                </button>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
