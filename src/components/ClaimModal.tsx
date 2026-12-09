// Import React and useState for form field tracking
import React, { useState } from 'react';
// Import Item and Claim TypeScript types
import { Item, Claim } from '../types';
// Import modal icons from lucide-react
import { 
  X,            // Close modal button icon
  ShieldCheck,  // Ownership verification header icon
  HelpCircle,   // Finder challenge callout icon
  UploadCloud,  // Retained upload icon
  CheckCircle2, // Retained check icon
  Lock,         // Privacy disclaimer icon
  FileText      // Retained document icon
} from 'lucide-react';

// Define props required by ClaimModal
interface ClaimModalProps {
  item: Item | null; // Target item being claimed; null hides the modal
  onClose: () => void; // Closes the modal without submitting
  onSubmitClaim: (claim: Omit<Claim, 'id' | 'submittedAt' | 'status' | 'handoverCode'>) => void; // Submits proof payload to App
}

// Render the ownership verification modal where claimants answer challenge questions and submit proof
export const ClaimModal: React.FC<ClaimModalProps> = ({
  item,
  onClose,
  onSubmitClaim,
}) => {
  // Do not render anything if no target item is selected
  if (!item) return null;

  // Controlled form state for claimant identity and verification evidence
  const [claimantName, setClaimantName] = useState('');
  const [claimantEmail, setClaimantEmail] = useState('');
  const [claimantPhone, setClaimantPhone] = useState('');
  const [proofAnswer, setProofAnswer] = useState('');
  const [proofDescription, setProofDescription] = useState('');
  const [proofImageUrl, setProofImageUrl] = useState('');
  // Loading state preventing duplicate submissions during simulated verification delay
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validate required inputs and dispatch new claim after a brief simulated verification delay
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Guard against empty name or email
    if (!claimantName || !claimantEmail) return;

    setIsSubmitting(true);
    setTimeout(() => {
      onSubmitClaim({
        itemId: item.id,
        itemTitle: item.title,
        itemType: item.type,
        claimantName,
        claimantEmail,
        claimantPhone,
        proofAnswer,
        proofDescription,
        proofImageUrl: proofImageUrl || undefined,
      });
      setIsSubmitting(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 relative my-8">
        
        {/* Top-right modal dismiss button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Ownership Verification & Claim
            </h3>
            <p className="text-xs text-slate-500">
              For security, provide proof to prevent fraudulent recoveries.
            </p>
          </div>
        </div>

        {/* Target Item Snapshot Banner */}
        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 mb-5 flex items-center gap-3.5">
          <img
            src={item.imageUrl}
            alt={item.title}
            className="w-14 h-14 rounded-lg object-cover border border-slate-200"
          />
          <div className="min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-200 text-slate-700">
              {item.type} Item
            </span>
            <h4 className="font-bold text-slate-900 text-sm truncate mt-0.5">{item.title}</h4>
            <p className="text-xs text-slate-500 truncate">📍 {item.locationName}</p>
          </div>
        </div>

        {/* Claim Verification Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Display Finder's Challenge Question when configured on the item */}
          {item.secretQuestion && (
            <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-xl space-y-2">
              <div className="flex items-center gap-1.5 text-amber-900 text-xs font-bold">
                <HelpCircle className="w-4 h-4 text-amber-600" />
                Finder Challenge: Answer to Verify
              </div>
              <p className="text-xs text-amber-800 font-medium italic">
                "{item.secretQuestion}"
              </p>
              <input
                type="text"
                required
                value={proofAnswer}
                onChange={(e) => setProofAnswer(e.target.value)}
                placeholder="Enter your specific answer..."
                className="w-full text-xs p-2.5 rounded-lg border border-amber-300 bg-white focus:outline-hidden focus:ring-2 focus:ring-amber-500"
              />
            </div>
          )}

          {/* Claimant Full Name & Optional Phone Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your Full Name *
              </label>
              <input
                type="text"
                required
                value={claimantName}
                onChange={(e) => setClaimantName(e.target.value)}
                placeholder="e.g. John Doe"
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contact Phone
              </label>
              <input
                type="tel"
                value={claimantPhone}
                onChange={(e) => setClaimantPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Claimant Email Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Email Address *
            </label>
            <input
              type="email"
              required
              value={claimantEmail}
              onChange={(e) => setClaimantEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Supporting Proof Narrative */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Proof Details & Distinguishing Marks *
            </label>
            <textarea
              required
              rows={3}
              value={proofDescription}
              onChange={(e) => setProofDescription(e.target.value)}
              placeholder="Describe unique scratches, serial numbers, wallpapers, receipts, or contents inside..."
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Optional Proof Photo / Receipt URL */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Proof Photo URL (Optional receipt, original box, past selfie)
            </label>
            <input
              type="url"
              value={proofImageUrl}
              onChange={(e) => setProofImageUrl(e.target.value)}
              placeholder="https://... photo link"
              className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Privacy Guarantee Callout */}
          <div className="flex items-start gap-2 p-2.5 bg-slate-50 rounded-lg text-[11px] text-slate-500">
            <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
            <span>
              Your personal contact info is shared only with verified campus staff or the finder once ownership is authenticated.
            </span>
          </div>

          {/* Modal Footer Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-all flex items-center gap-1.5"
            >
              {isSubmitting ? 'Verifying...' : 'Submit Claim for Review'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
