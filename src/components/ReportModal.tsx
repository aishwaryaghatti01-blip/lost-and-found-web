// Import React and useState for 3-step wizard navigation and form fields
import React, { useState } from 'react';
// Import domain types for Item, ItemAIMetadata, ItemType, and ItemCategory
import { Item, ItemAIMetadata, ItemType, ItemCategory } from '../types';
// Import ordered category options for the Step 1 dropdown
import { CATEGORY_LIST } from '../data/mockData';
// Import Multi-Modal AI Enrichment helper to compute embeddings, VLM attributes, and OCR IDs
import { enrichItemWithAI } from '../utils/matchingEngine';
// Import wizard UI icons from lucide-react
import { 
  X,            // Close modal icon
  MapPin,       // Location input icon
  Image as ImageIcon, // Retained image icon
  ShieldCheck,  // Anti-fraud shield banner icon
  Sparkles,     // Retained AI icon
  HelpCircle,   // Finder challenge question label icon
  DollarSign,   // Return reward input icon
  Tag,          // Retained tag icon
  CheckCircle2, // Publish submit button icon
  Lock,         // Private distinguishing mark icon
  Zap,          // Urgent 5km Priority Broadcast icon
  BrainCircuit, // Multi-modal AI extraction button icon
  ScanText      // OCR preview chip icon
} from 'lucide-react';

// Define props required by ReportModal
interface ReportModalProps {
  isOpen: boolean; // Controls modal visibility
  onClose: () => void; // Closes the reporting wizard
  defaultType: ItemType; // Initial type ('lost' or 'found') when opened
  onSubmit: (item: Omit<Item, 'id' | 'createdAt' | 'status'>) => void; // Dispatches validated item to App
}

// Curated preset stock photos for quick one-click visual intake during reporting
const PRESET_IMAGES = [
  { label: 'Laptop', url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80' },
  { label: 'AirPods/Earbuds', url: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=800&q=80' },
  { label: 'Leather Wallet', url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80' },
  { label: 'Keys', url: 'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=800&q=80' },
  { label: 'Backpack', url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80' },
  { label: 'Dog / Pet', url: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80' },
  { label: 'Glasses', url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80' },
  { label: 'Phone', url: 'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=800&q=80' },
];

// Render the 3-step Lost & Found reporting wizard modal
export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  defaultType,
  onSubmit,
}) => {
  // Do not mount modal DOM when closed
  if (!isOpen) return null;

  // Step 1 state: lost vs found type, title, category, and event timestamp
  const [type, setType] = useState<ItemType>(defaultType);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ItemCategory>('Electronics');
  // Step 2 state: description, location landmark, default campus coordinates, photo URL, and tags
  const [description, setDescription] = useState('');
  const [locationName, setLocationName] = useState('');
  const [coordinates, setCoordinates] = useState<[number, number]>([37.4285, -122.1690]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 16));
  const [imageUrl, setImageUrl] = useState(PRESET_IMAGES[0].url);
  const [tagsInput, setTagsInput] = useState('');
  
  // Step 3 security & monetization state
  const [custodyLocation, setCustodyLocation] = useState('');
  const [secretFeature, setSecretFeature] = useState('');
  const [secretQuestion, setSecretQuestion] = useState('');
  const [reward, setReward] = useState<number | undefined>(undefined);
  const [isPromoted, setIsPromoted] = useState(false);

  // Step 3 reporter contact details
  const [reporterName, setReporterName] = useState('');
  const [reporterContact, setReporterContact] = useState('');

  // Current wizard step index (1 -> Classification, 2 -> Media & Location, 3 -> Anti-Fraud & Contact)
  const [step, setStep] = useState<1 | 2 | 3>(1);
  // Preview of extracted Multi-Modal AI metadata (4 methods) shown in Step 2
  const [aiPreview, setAiPreview] = useState<ItemAIMetadata | null>(null);

  // Run all 4 AI extraction methods live on current form values
  const handleRunAIExtract = () => {
    const tags = tagsInput
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);
    const enriched = enrichItemWithAI({
      title,
      description,
      tags: tags.length > 0 ? tags : [category.toLowerCase()],
      category,
      imageUrl: imageUrl || PRESET_IMAGES[0].url,
      secretFeature,
      secretQuestion,
    });
    setAiPreview(enriched);
  };

  // Parse tags, assemble Item payload with Multi-Modal AI metadata, submit to App, and close modal
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Split comma-separated tags into normalized lowercase tokens
    const tags = tagsInput
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);

    const basePayload = {
      type,
      title,
      category,
      description,
      locationName: locationName || 'Campus Central Area',
      coordinates,
      date: new Date(date).toISOString(),
      imageUrl: imageUrl || PRESET_IMAGES[0].url,
      tags: tags.length > 0 ? tags : [category.toLowerCase()],
      custodyLocation: type === 'found' ? custodyLocation : undefined,
      secretFeature: type === 'lost' ? secretFeature : undefined,
      secretQuestion: type === 'found' ? secretQuestion : undefined,
      reward: type === 'lost' ? reward : undefined,
      isPromoted: type === 'lost' ? isPromoted : undefined,
      reporterName: reporterName || 'Community Member',
      reporterContact: reporterContact || 'contact@campus.edu',
    };

    onSubmit({
      ...basePayload,
      aiMetadata: enrichItemWithAI(basePayload),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 relative my-8">
        
        {/* Top-right modal close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Wizard Header displaying active mode and step counter */}
        <div className="mb-5">
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
              type === 'lost' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
            }`}>
              Report {type} Item
            </span>
            <span className="text-xs text-slate-400">Step {step} of 3</span>
          </div>
          <h3 className="text-xl font-bold text-slate-900">
            {type === 'lost' ? 'Report a Missing Item' : 'Register a Found Item'}
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Our automated matcher will cross-reference locations, descriptions, and photo tags immediately.
          </p>
        </div>

        {/* 3-Segment Step Progress Bar */}
        <div className="grid grid-cols-3 gap-2 mb-6">
          <div className={`h-1.5 rounded-full ${step >= 1 ? 'bg-indigo-600' : 'bg-slate-200'}`} />
          <div className={`h-1.5 rounded-full ${step >= 2 ? 'bg-indigo-600' : 'bg-slate-200'}`} />
          <div className={`h-1.5 rounded-full ${step >= 3 ? 'bg-indigo-600' : 'bg-slate-200'}`} />
        </div>

        <form onSubmit={handleSubmit}>
          
          {/* STEP 1: Basic Classification (Lost/Found, Title, Category, Timestamp) */}
          {step === 1 && (
            <div className="space-y-4">
              
              {/* Lost vs Found Mode Toggle */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Are you reporting something lost or found?
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setType('lost')}
                    className={`py-2.5 px-4 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      type === 'lost'
                        ? 'border-rose-500 bg-rose-50 text-rose-700 shadow-xs'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                    I Lost Something
                  </button>

                  <button
                    type="button"
                    onClick={() => setType('found')}
                    className={`py-2.5 px-4 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                      type === 'found'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700 shadow-xs'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    I Found Something
                  </button>
                </div>
              </div>

              {/* Item Title & Brand Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Item Title & Brand *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Space Gray 14-inch MacBook Pro, Blue Hydro Flask..."
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Category Select Box (excludes 'All Categories') */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ItemCategory)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                >
                  {CATEGORY_LIST.filter(c => c !== 'All Categories').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Approximate Date & Time Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Approximate Date & Time *
                </label>
                <input
                  type="datetime-local"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Advance to Step 2 once title is provided */}
              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  disabled={!title}
                  onClick={() => setStep(2)}
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm disabled:opacity-50 transition-all"
                >
                  Next: Photo & Location →
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Description, Photo Gallery/URL, Location, and Keywords */}
          {step === 2 && (
            <div className="space-y-4">
              
              {/* Narrative Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Item Description *
                </label>
                <textarea
                  required
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Provide general details (color, material, condition, where it was left)..."
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* 4x2 Quick Photo Preset Grid + Custom URL Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Select a Photo Preset or Enter Image URL
                </label>
                <div className="grid grid-cols-4 gap-2 mb-2">
                  {PRESET_IMAGES.map((img) => (
                    <button
                      key={img.label}
                      type="button"
                      onClick={() => setImageUrl(img.url)}
                      className={`relative h-14 rounded-lg overflow-hidden border text-[10px] font-bold text-white transition-all ${
                        imageUrl === img.url
                          ? 'border-indigo-600 ring-2 ring-indigo-500 scale-95'
                          : 'border-slate-200 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img.url} alt={img.label} className="w-full h-full object-cover" />
                      <span className="absolute inset-x-0 bottom-0 bg-slate-900/70 py-0.5 text-center truncate">
                        {img.label}
                      </span>
                    </button>
                  ))}
                </div>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="Or paste external photo URL..."
                  className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white"
                />
              </div>

              {/* Location Landmark Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Specific Location / Landmark *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-rose-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    placeholder="e.g. Green Library 2nd Floor Quiet Study, Gym Lobby..."
                    className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Comma-Separated Search Tags Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Search Keywords / Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="e.g. apple, black case, sticker, stickers, keys"
                  className="w-full text-xs p-2 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white"
                />
              </div>

              {/* Multi-Modal AI Pre-Scan (VLM + OCR + CLIP + Text Vector) */}
              <div className="p-3 bg-indigo-50/70 border border-indigo-200/80 rounded-xl space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-indigo-950 flex items-center gap-1.5">
                    <BrainCircuit className="w-4 h-4 text-indigo-600" />
                    Multi-Modal AI Auto-Tagger (VLM + OCR + Vectors)
                  </span>
                  <button
                    type="button"
                    onClick={handleRunAIExtract}
                    className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold transition-colors"
                  >
                    Run AI Scan
                  </button>
                </div>

                {aiPreview && (
                  <div className="bg-white p-2.5 rounded-lg border border-indigo-100 text-[11px] space-y-1.5">
                    <div className="flex flex-wrap gap-1.5">
                      {aiPreview.vlmAttributes.formFactor && (
                        <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-semibold border border-purple-200">
                          Object: {aiPreview.vlmAttributes.formFactor}
                        </span>
                      )}
                      {aiPreview.vlmAttributes.brand && (
                        <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 font-semibold border border-purple-200">
                          Brand: {aiPreview.vlmAttributes.brand}
                        </span>
                      )}
                      {aiPreview.vlmAttributes.primaryColor && (
                        <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-700 font-semibold border border-sky-200">
                          Color: {aiPreview.vlmAttributes.primaryColor}
                        </span>
                      )}
                      {aiPreview.vlmAttributes.material && (
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                          Material: {aiPreview.vlmAttributes.material}
                        </span>
                      )}
                    </div>
                    {aiPreview.ocrIdentifiers.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1 text-amber-800">
                        <ScanText className="w-3.5 h-3.5 text-amber-600" />
                        <span className="font-semibold">OCR IDs:</span>
                        {aiPreview.ocrIdentifiers.map(id => (
                          <span key={id} className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 font-mono text-[10px]">
                            {id}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="text-[10px] text-slate-500">
                      ✓ Generated {aiPreview.textEmbedding.length}-dim Text Vector &amp; {aiPreview.imageEmbedding.length}-dim CLIP Visual Vector ({aiPreview.vlmAttributes.confidence}% VLM confidence)
                    </div>
                  </div>
                )}
              </div>

              {/* Step 2 Navigation Buttons */}
              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  disabled={!description || !locationName}
                  onClick={() => setStep(3)}
                  className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm disabled:opacity-50 transition-all"
                >
                  Next: Anti-Fraud Shield →
                </button>
              </div>

            </div>
          )}

          {/* STEP 3: Anti-Fraud Verification Shield, Monetization Boost, & Contact Info */}
          {step === 3 && (
            <div className="space-y-4">
              
              {/* Anti-Fraud Informational Notice */}
              <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-xs text-indigo-900 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <span>
                  Anti-fraud verification ensures true owners are reunited with their possessions and prevents imposter claims.
                </span>
              </div>

              {/* Conditional Step 3 fields based on Lost vs Found */}
              {type === 'lost' ? (
                <>
                  {/* Private Distinguishing Feature (concealed from public claimants) */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                      <Lock className="w-3.5 h-3.5 text-slate-400" />
                      Secret Distinguishing Feature (Kept Private)
                    </label>
                    <input
                      type="text"
                      value={secretFeature}
                      onChange={(e) => setSecretFeature(e.target.value)}
                      placeholder="e.g. Serial ending in 9X2, specific sticker, dent on left corner..."
                      className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Hidden from public view. Used by staff to confirm ownership when found.
                    </p>
                  </div>

                  {/* Optional Cash Reward Bounty Input */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Optional Return Reward ($ USD)
                    </label>
                    <div className="relative">
                      <DollarSign className="w-4 h-4 text-emerald-600 absolute left-3 top-2.5" />
                      <input
                        type="number"
                        min="0"
                        value={reward || ''}
                        onChange={(e) => setReward(e.target.value ? Number(e.target.value) : undefined)}
                        placeholder="e.g. 50"
                        className="w-full text-xs pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* Urgent 5km Priority Broadcast Upsell Toggle ($4.99) */}
                  <div className="p-3 bg-gradient-to-r from-amber-50 to-rose-50 border border-amber-200/90 rounded-xl flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      id="priority-boost-report"
                      checked={isPromoted}
                      onChange={(e) => setIsPromoted(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded text-rose-600 focus:ring-rose-500 border-amber-300 cursor-pointer"
                    />
                    <label htmlFor="priority-boost-report" className="text-xs cursor-pointer select-none">
                      <span className="font-extrabold text-amber-950 flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5 text-amber-600" />
                        Urgent 5km Priority Broadcast (+$4.99)
                      </span>
                      <span className="text-slate-600 block text-[11px] mt-0.5">
                        Pushes instant notification to all active users & staff within 5km, top feed spotlight, and 24/7 AI radar scanning.
                      </span>
                    </label>
                  </div>
                </>
              ) : (
                <>
                  {/* Physical Custody Location for Found Items */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Current Physical Custody Location *
                    </label>
                    <input
                      type="text"
                      required
                      value={custodyLocation}
                      onChange={(e) => setCustodyLocation(e.target.value)}
                      placeholder="e.g. Held at Campus Security Desk #2, or 'With Finder'..."
                      className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  {/* Anti-Fraud Challenge Question posed to future claimants */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
                      Finder's Challenge Question for Claimant
                    </label>
                    <input
                      type="text"
                      value={secretQuestion}
                      onChange={(e) => setSecretQuestion(e.target.value)}
                      placeholder="e.g. What photo is on the lockscreen? What brand is inside?"
                      className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </>
              )}

              {/* Reporter Name & Masked Contact Row */}
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={reporterName}
                    onChange={(e) => setReporterName(e.target.value)}
                    placeholder="e.g. Alex Mercer"
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email / Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={reporterContact}
                    onChange={(e) => setReporterContact(e.target.value)}
                    placeholder="Masked from public view"
                    className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white"
                  />
                </div>
              </div>

              {/* Final Step Back & Publish Submit Buttons */}
              <div className="pt-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-md shadow-indigo-200 transition-all flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Publish & Activate Smart Radar
                </button>
              </div>

            </div>
          )}

        </form>

      </div>
    </div>
  );
};
