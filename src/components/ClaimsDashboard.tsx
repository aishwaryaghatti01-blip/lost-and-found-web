// Import React and useState for status filtering and active QR modal state
import React, { useState } from 'react';
// Import Claim and Item TypeScript interfaces
import { Claim, Item } from '../types';
// Import confetti celebration effect for completed physical handovers
import confetti from 'canvas-confetti';
// Import status, contact, and QR pass icons from lucide-react
import { 
  ShieldCheck,  // Portal header & empty state icon
  Clock,        // Pending review status icon
  CheckCircle2, // Approved/collected action icon
  XCircle,      // Rejected status icon
  QrCode,       // Handover pass button & modal icon
  Key,          // Retained key icon
  User,         // Claimant name icon
  Mail,         // Claimant email icon
  Phone,        // Claimant phone icon
  Sparkles,     // Approved status icon
  ExternalLink, // Proof attachment link icon
  Lock          // Retained lock icon
} from 'lucide-react';

// Define props required by ClaimsDashboard
interface ClaimsDashboardProps {
  claims: Claim[]; // All submitted claims across statuses
  items: Item[]; // All items (used to look up thumbnail and custody location)
  onApproveClaim: (claimId: string) => void; // Marks claim 'approved' and releases handoverCode
  onRejectClaim: (claimId: string) => void; // Marks claim 'rejected'
  onCompleteHandover: (claimId: string, itemId: string) => void; // Marks claim 'collected' & item 'resolved'
}

// Render the Staff/Finder Verification & Chain-of-Custody Portal
export const ClaimsDashboard: React.FC<ClaimsDashboardProps> = ({
  claims,
  items,
  onApproveClaim,
  onRejectClaim,
  onCompleteHandover,
}) => {
  // Active status filter pill ('all', 'pending_review', 'approved', or 'collected')
  const [filter, setFilter] = useState<'all' | 'pending_review' | 'approved' | 'collected'>('all');
  // Currently inspected approved claim displayed in the QR Handover Pass modal
  const [activeQrModal, setActiveQrModal] = useState<Claim | null>(null);

  // Filter claims list according to the selected status pill
  const filteredClaims = claims.filter(c => {
    if (filter === 'all') return true;
    return c.status === filter;
  });

  // Trigger celebratory confetti, mark the handover complete, and close the QR modal
  const handleFinishHandover = (claim: Claim) => {
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
    });
    onCompleteHandover(claim.id, claim.itemId);
    setActiveQrModal(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header Card with title and status filter segmented control */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-600" />
            Verification & Chain-of-Custody Portal
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Authenticate ownership proofs, authorize claims, and release secure one-time handover tokens.
          </p>
        </div>

        {/* Status Filter Pills */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl self-start sm:self-auto text-xs">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              filter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            All ({claims.length})
          </button>
          <button
            onClick={() => setFilter('pending_review')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              filter === 'pending_review' ? 'bg-white text-amber-600 shadow-xs' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Pending ({claims.filter(c => c.status === 'pending_review').length})
          </button>
          <button
            onClick={() => setFilter('approved')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              filter === 'approved' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Ready for Pickup ({claims.filter(c => c.status === 'approved').length})
          </button>
          <button
            onClick={() => setFilter('collected')}
            className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
              filter === 'collected' ? 'bg-white text-emerald-600 shadow-xs' : 'text-slate-500 hover:text-slate-900'
            }`}
          >
            Returned ({claims.filter(c => c.status === 'collected').length})
          </button>
        </div>
      </div>

      {/* Render empty state if no claims match filter, otherwise render claim cards */}
      {filteredClaims.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
          <ShieldCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h4 className="font-bold text-slate-700">No Claims in this Category</h4>
          <p className="text-xs text-slate-400 mt-1">
            When users submit ownership answers for found items, they will appear here for verification.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredClaims.map((claim) => {
            // Look up parent item record for thumbnail image, location, and custody desk info
            const relatedItem = items.find(i => i.id === claim.itemId);

            return (
              <div
                key={claim.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-shadow"
              >
                {/* Claim header bar: status badge, claim ID, and QR Pass trigger if approved */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  
                  {/* Status Badge & Monospace Claim ID */}
                  <div className="flex items-center gap-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                      claim.status === 'approved'
                        ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        : claim.status === 'collected'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : claim.status === 'rejected'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}>
                      {claim.status === 'approved' && <Sparkles className="w-3.5 h-3.5" />}
                      {claim.status === 'collected' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {claim.status === 'rejected' && <XCircle className="w-3.5 h-3.5" />}
                      {claim.status === 'pending_review' && <Clock className="w-3.5 h-3.5" />}
                      {claim.status.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">ID: {claim.id}</span>
                  </div>

                  {/* Reveal dynamic QR Handover Pass button once claim is approved */}
                  {claim.status === 'approved' && (
                    <button
                      onClick={() => setActiveQrModal(claim)}
                      className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg shadow-xs transition-colors self-start lg:self-auto"
                    >
                      <QrCode className="w-4 h-4" />
                      Show Handover QR & Token ({claim.handoverCode})
                    </button>
                  )}
                </div>

                {/* 3-Column Claim Details Grid: Item Snapshot | Submitted Proof | Claimant & Actions */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-4">
                  
                  {/* Left 4 cols: Item Snapshot & Physical Custody Storage */}
                  <div className="md:col-span-4 bg-slate-50 p-3.5 rounded-xl border border-slate-200/70">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Item in Custody</span>
                    <div className="flex items-center gap-3 mt-2">
                      {relatedItem?.imageUrl && (
                        <img
                          src={relatedItem.imageUrl}
                          alt={claim.itemTitle}
                          className="w-12 h-12 rounded-lg object-cover border border-slate-200"
                        />
                      )}
                      <div className="min-w-0">
                        <h4 className="font-bold text-slate-900 text-sm truncate">{claim.itemTitle}</h4>
                        <p className="text-xs text-slate-500 truncate">📍 {relatedItem?.locationName}</p>
                      </div>
                    </div>

                    {relatedItem?.custodyLocation && (
                      <div className="mt-3 text-xs bg-white p-2 rounded border border-slate-200 text-slate-700">
                        <span className="font-semibold">Current Storage:</span> {relatedItem.custodyLocation}
                      </div>
                    )}
                  </div>

                  {/* Middle 5 cols: Claimant's Challenge Answer, Notes, and Receipt Link */}
                  <div className="md:col-span-5 space-y-2">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Submitted Proof</span>
                    
                    {claim.proofAnswer && (
                      <div className="bg-amber-50/70 border border-amber-200 p-2.5 rounded-lg text-xs">
                        <div className="font-semibold text-amber-900">Challenge Answer:</div>
                        <div className="text-amber-800 italic mt-0.5 font-medium">"{claim.proofAnswer}"</div>
                      </div>
                    )}

                    <div className="text-xs text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                      <span className="font-semibold text-slate-900">Proof Notes:</span> {claim.proofDescription}
                    </div>

                    {claim.proofImageUrl && (
                      <a
                        href={claim.proofImageUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-indigo-600 hover:underline font-medium pt-1"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        View Attached Receipt / Proof Document
                      </a>
                    )}
                  </div>

                  {/* Right 3 cols: Claimant Contact Card & Reviewer Decision Buttons */}
                  <div className="md:col-span-3 flex flex-col justify-between bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Claimant</span>
                      <div className="mt-1 text-xs space-y-1 text-slate-600">
                        <div className="font-bold text-slate-900 flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          {claim.claimantName}
                        </div>
                        <div className="flex items-center gap-1 truncate">
                          <Mail className="w-3 h-3 text-slate-400" />
                          {claim.claimantEmail}
                        </div>
                        {claim.claimantPhone && (
                          <div className="flex items-center gap-1">
                            <Phone className="w-3 h-3 text-slate-400" />
                            {claim.claimantPhone}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* State-dependent workflow buttons */}
                    <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center gap-2">
                      {/* Approve or Reject while status is pending_review */}
                      {claim.status === 'pending_review' && (
                        <>
                          <button
                            onClick={() => onApproveClaim(claim.id)}
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-1.5 px-2.5 rounded-lg transition-colors flex items-center justify-center gap-1 shadow-2xs"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Approve
                          </button>
                          <button
                            onClick={() => onRejectClaim(claim.id)}
                            className="text-xs text-rose-600 hover:bg-rose-50 border border-rose-200 py-1.5 px-2.5 rounded-lg font-semibold transition-colors"
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {/* Confirm physical release once approved */}
                      {claim.status === 'approved' && (
                        <button
                          onClick={() => handleFinishHandover(claim)}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-1.5 px-2.5 rounded-lg transition-colors flex items-center justify-center gap-1 shadow-2xs"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Confirm Release
                        </button>
                      )}

                      {/* Terminal confirmation text once collected */}
                      {claim.status === 'collected' && (
                        <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          Safely Returned & Reunited
                        </span>
                      )}
                    </div>

                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Physical Handover Pass QR Modal rendered when an approved claim's QR button is clicked */}
      {activeQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center shadow-2xl border border-slate-200 relative animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <QrCode className="w-7 h-7" />
            </div>

            <h3 className="text-lg font-bold text-slate-900">Physical Handover Pass</h3>
            <p className="text-xs text-slate-500 mt-1">
              Present this token to the custody desk or scan to finalize the item return.
            </p>

            {/* Render QR code image encoding the single-use handoverCode */}
            <div className="my-5 p-4 bg-slate-50 rounded-2xl border border-slate-200 inline-block shadow-inner">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${activeQrModal.handoverCode}`}
                alt="Handover QR Code"
                className="w-40 h-40 mx-auto rounded-lg"
              />
            </div>

            {/* Dynamic PIN fallback readout */}
            <div className="bg-indigo-50 border border-indigo-100 p-2.5 rounded-xl mb-5">
              <span className="text-[10px] uppercase font-bold text-indigo-500 tracking-wider">Dynamic Auth Code</span>
              <div className="text-xl font-mono font-extrabold text-indigo-900 tracking-wider">
                {activeQrModal.handoverCode}
              </div>
            </div>

            {/* Simulate physical QR scan completion */}
            <div className="space-y-2">
              <button
                onClick={() => handleFinishHandover(activeQrModal)}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl shadow-md shadow-emerald-200 transition-all flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                Simulate Successful Scan & Return
              </button>

              <button
                onClick={() => setActiveQrModal(null)}
                className="w-full text-slate-500 hover:bg-slate-100 font-semibold text-xs py-2 rounded-xl transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
