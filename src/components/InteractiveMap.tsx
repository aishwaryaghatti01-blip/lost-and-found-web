// Import React and hooks for key detection and provider state
import React, { useEffect, useRef, useState } from 'react';
// Import Item and MatchResult TypeScript interfaces
import { Item, MatchResult } from '../types';
// Import UI icons for floating map controls
import { Filter, Navigation, Sparkles, MapPin, Loader2, TriangleAlert } from 'lucide-react';
// Import the Google Maps script loader and the OpenStreetMap fallback view
import { loadGoogleMaps } from '../utils/googleMapsLoader';
import { GoogleMapView } from './GoogleMapView';
import { LeafletMapView } from './LeafletMapView';

// Define props required by InteractiveMap
interface InteractiveMapProps {
  items: Item[]; // All lost and found items to render as map pins
  matches: MatchResult[]; // High-confidence match pairs drawn as dashed vectors
  selectedItem: Item | null; // Currently focused item that triggers smooth flyTo
  onSelectItem: (item: Item) => void; // Callback when user clicks 'View Details' in a pin popup
  onClaimItem: (item: Item) => void; // Callback when user clicks 'Claim' or 'Found This!' in a popup
}

// Google Maps browser key from the Vite environment (.env.local or project secret)
const GOOGLE_MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '').trim();
// Google browser keys start with "AIza" and are 39 characters long
const KEY_FORMAT_OK = /^AIza[0-9A-Za-z_-]{35}$/.test(GOOGLE_MAPS_API_KEY);

// Render the map area: Google Maps when a key is set, OpenStreetMap otherwise
export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  items,
  matches,
  selectedItem,
  onSelectItem,
  onClaimItem,
}) => {
  // Local filter controlling which pin types appear on the map ('all', 'lost', or 'found')
  const [filterType, setFilterType] = useState<'all' | 'lost' | 'found'>('all');
  // Toggle controlling visibility of dashed indigo AI match vector lines
  const [showMatchLines, setShowMatchLines] = useState<boolean>(true);
  // Incrementing counter that tells the active map to fly back to the campus overview
  const [recenterToken, setRecenterToken] = useState<number>(0);

  // Which map engine to use: 'pending' while the Google script loads
  const [engine, setEngine] = useState<'pending' | 'google' | 'leaflet'>(
    KEY_FORMAT_OK ? 'pending' : 'leaflet'
  );
  // Reason shown to the user when Google Maps could not load
  const [loadError, setLoadError] = useState<string>(
    GOOGLE_MAPS_API_KEY && !KEY_FORMAT_OK ? 'the key format is not a Google Maps key' : ''
  );
  // Guard so the script is requested only once per mount cycle
  const requestedRef = useRef(false);

  // Load the Google Maps JavaScript API when a key is configured
  useEffect(() => {
    if (!KEY_FORMAT_OK || requestedRef.current) return;
    requestedRef.current = true;
    let cancelled = false;

    loadGoogleMaps(GOOGLE_MAPS_API_KEY)
      .then(() => {
        if (!cancelled) setEngine('google');
      })
      .catch((error: Error) => {
        if (cancelled) return;
        // Keep a working map on screen even when the key or billing is wrong
        setLoadError(error.message);
        setEngine('leaflet');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Shared props passed to whichever map engine is active
  const mapProps = {
    items,
    matches,
    selectedItem,
    onSelectItem,
    onClaimItem,
    filterType,
    showMatchLines,
    recenterToken,
  };

  return (
    <div className="relative w-full h-[650px] rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-slate-100">
      {/* Active map canvas */}
      {engine === 'google' && (
        <GoogleMapView
          {...mapProps}
          onError={(message: string) => {
            setLoadError(message);
            setEngine('leaflet');
          }}
        />
      )}
      {engine === 'leaflet' && <LeafletMapView {...mapProps} />}

      {/* Loading state while the Google Maps script downloads */}
      {engine === 'pending' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
          <span className="text-xs font-semibold">Loading Google Maps…</span>
        </div>
      )}

      {/* Notice shown when Google Maps failed and the fallback map is active */}
      {loadError && (
        <div className="absolute bottom-16 left-4 z-10 max-w-sm flex items-start gap-2 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl px-3 py-2 shadow-md">
          <TriangleAlert className="w-4 h-4 mt-0.5 shrink-0" />
          <span className="text-[11px] font-medium leading-snug">
            Google Maps did not load ({loadError}). Showing OpenStreetMap instead.
          </span>
        </div>
      )}

      {/* Top-left floating filter & match-vector toolbar */}
      <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2 bg-white/95 backdrop-blur-md p-2 rounded-xl border border-slate-200/80 shadow-lg">
        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider px-2 flex items-center gap-1">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          Filter:
        </span>

        {/* Show all pins */}
        <button
          onClick={() => setFilterType('all')}
          className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
            filterType === 'all'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          All ({items.length})
        </button>

        {/* Show lost pins only */}
        <button
          onClick={() => setFilterType('lost')}
          className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
            filterType === 'lost'
              ? 'bg-rose-500 text-white shadow-xs'
              : 'text-rose-700 bg-rose-50 hover:bg-rose-100'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-rose-400"></span>
          Lost Only ({items.filter(i => i.type === 'lost').length})
        </button>

        {/* Show found pins only */}
        <button
          onClick={() => setFilterType('found')}
          className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
            filterType === 'found'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          Found Only ({items.filter(i => i.type === 'found').length})
        </button>

        <div className="h-4 w-px bg-slate-200 mx-1"></div>

        {/* Toggle dashed AI match lines */}
        <button
          onClick={() => setShowMatchLines(!showMatchLines)}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
            showMatchLines
              ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
              : 'text-slate-500 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          {showMatchLines ? 'Match Vectors On' : 'Vectors Off'}
        </button>
      </div>

      {/* Top-right floating recenter camera button */}
      <button
        onClick={() => setRecenterToken(token => token + 1)}
        title="Reset Campus View"
        className="absolute top-4 right-4 z-10 bg-white/95 backdrop-blur-md p-2.5 rounded-xl border border-slate-200/80 shadow-lg text-slate-700 hover:text-indigo-600 hover:bg-white transition-all"
      >
        <Navigation className="w-4 h-4" />
      </button>

      {/* Bottom-left floating map legend */}
      <div className="absolute bottom-4 left-4 z-10 bg-white/95 backdrop-blur-md py-2 px-3.5 rounded-xl border border-slate-200/80 shadow-md text-xs flex items-center gap-4 text-slate-700">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-rose-500 border border-white shadow-xs"></span>
          <span className="font-semibold text-slate-800">Lost Pin</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-emerald-500 border border-white shadow-xs"></span>
          <span className="font-semibold text-slate-800">Found Pin</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-0.5 bg-indigo-500 border-t border-dashed"></span>
          <span className="font-semibold text-slate-800">AI Match Vector</span>
        </div>
        <div className="flex items-center gap-1.5 pl-2 border-l border-slate-200">
          <MapPin className="w-3 h-3 text-slate-400" />
          <span className="font-medium text-slate-500">
            {engine === 'google' ? 'Google Maps' : 'OpenStreetMap'}
          </span>
        </div>
      </div>
    </div>
  );
};
