// Import React and hooks for key detection and provider state
import React, { useEffect, useMemo, useRef, useState } from 'react';
// Import Item and MatchResult TypeScript interfaces
import { Item, MatchResult } from '../types';
// Import UI icons for floating map controls
import { Filter, Navigation, Sparkles, MapPin, Loader2, TriangleAlert, LocateFixed, X, PlusCircle } from 'lucide-react';
// Import distance and location helpers for tracking items near a user-entered place
import { calculateHaversineDistance } from '../utils/matchingEngine';
import { KNOWN_PLACES, CAMPUS_LANDMARKS, resolveLocation, geocodeLocation, formatDistance, DEFAULT_MAP_CENTER } from '../utils/geo';
// Import the full-screen map screen that lets the user pick the tracked spot with a pin
import { LocationPicker } from './LocationPicker';
// Import the Mappls Web Maps JS loader and the OpenStreetMap fallback view
import { loadMappls } from '../utils/mapplsLoader';
import MapplsMapView from './MapplsMapView';
import { LeafletMapView } from './LeafletMapView';

// Define props required by InteractiveMap
interface InteractiveMapProps {
  items: Item[]; // All lost and found items to render as map pins
  matches: MatchResult[]; // High-confidence match pairs drawn as dashed vectors
  selectedItem: Item | null; // Currently focused item that triggers smooth flyTo
  onSelectItem: (item: Item) => void; // Callback when user clicks 'View Details' in a pin popup
  onClaimItem: (item: Item) => void; // Callback when user clicks 'Claim' or 'Found This!' in a popup
  // Ids of items reported during this page view, so the map can mark them differently
  reportedItemIds?: string[]; // Reported items to highlight
  // Callback when the user picks a reported item from the recent list, so the map centers on it
  onFocusReportedItem?: (id: string) => void; // Center the map on this item
}

// Mappls static key from the project secret (.env.local is git-ignored).
// No key is hardcoded in this file. Keep it in Project settings → Secrets.
const MAPPLS_API_KEY = (import.meta.env.VITE_MAPPLS_API_KEY || '').trim();
// Mappls keys are used with the India map service. No key means no Mappls view.
const MAPPLS_KEY_OK = MAPPLS_API_KEY.length > 0;
// Why the Mappls view is closed, used in the notice below.
const MAPPLS_BLOCK_REASON = !MAPPLS_API_KEY ? 'no Mappls API key is set' : '';

// Render the map area: Mappls (India map) when the project secret holds a key,
// Leaflet with OpenStreetMap otherwise
export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  items,
  matches,
  selectedItem,
  onSelectItem,
  onClaimItem,
  reportedItemIds = [],
  onFocusReportedItem,
}) => {
  // Local filter controlling which pin types appear on the map ('all', 'lost', or 'found')
  const [filterType, setFilterType] = useState<'all' | 'lost' | 'found'>('all');
  // Toggle controlling visibility of dashed indigo AI match vector lines
  const [showMatchLines, setShowMatchLines] = useState<boolean>(true);
  // Incrementing counter that tells the active map to fly back to the campus overview
  const [recenterToken, setRecenterToken] = useState<number>(0);
  // User-entered location text used to track nearby lost and found items
  const [trackInput, setTrackInput] = useState<string>('');
  // Search radius in kilometers around the tracked location
  const [trackRadius, setTrackRadius] = useState<number>(1);
  // Resolved tracked location with its coordinates and radius
  const [trackedPoint, setTrackedPoint] = useState<{ coordinates: [number, number]; radiusKm: number; label: string } | null>(null);
  // Error text shown when the entered location cannot be resolved
  const [trackError, setTrackError] = useState<string>('');
  // True while the map search for the typed place is running
  const [trackBusy, setTrackBusy] = useState<boolean>(false);
  // True while the map picker for the tracked location is open
  const [isTrackPickerOpen, setIsTrackPickerOpen] = useState<boolean>(false);
  // Numbers each track lookup, so an older reply cannot replace a newer location
  const trackSeqRef = useRef(0);

  // Start tracking the location typed by the user: known places at once, other places by map search
  const handleTrack = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const seq = ++trackSeqRef.current;
    const resolved = resolveLocation(trackInput);
    if (resolved) {
      setTrackBusy(false);
      setTrackError('');
      setTrackedPoint({ coordinates: resolved.coordinates, radiusKm: trackRadius, label: resolved.label });
      return;
    }
    if (trackInput.trim().length < 3) {
      setTrackError('Location not found. Type a place name, enter latitude, longitude, or pick on the map.');
      setTrackedPoint(null);
      return;
    }
    setTrackBusy(true);
    setTrackError('');
    const found = await geocodeLocation(trackInput);
    if (seq !== trackSeqRef.current) return;
    setTrackBusy(false);
    if (found) {
      setTrackedPoint({ coordinates: found.coordinates, radiusKm: trackRadius, label: found.label });
      return;
    }
    setTrackError('Location not found. Add a city name, pick the spot on the map, or enter latitude, longitude.');
    setTrackedPoint(null);
  };

  // Use the spot chosen on the full-screen map picker to track nearby items
  const handleTrackPick = (picked: { coordinates: [number, number]; name: string }) => {
    ++trackSeqRef.current;
    setTrackBusy(false);
    setTrackError('');
    setTrackInput(picked.name);
    setTrackedPoint({ coordinates: picked.coordinates, radiusKm: trackRadius, label: picked.name });
    setIsTrackPickerOpen(false);
  };

  // Stop tracking and remove the tracked pin and radius from the map
  const handleStopTracking = () => {
    setTrackedPoint(null);
    setTrackError('');
  };

  // Lost and found items inside the tracked radius, sorted by distance from the tracked location
  const trackedItems = useMemo(() => {
    if (!trackedPoint) return [];
    return items
      .filter(item => {
        if (filterType === 'lost' && item.type !== 'lost') return false;
        if (filterType === 'found' && item.type !== 'found') return false;
        return true;
      })
      .map(item => ({
        item,
        distanceKm: calculateHaversineDistance(trackedPoint.coordinates, item.coordinates),
      }))
      .filter(entry => entry.distanceKm <= trackedPoint.radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [items, trackedPoint, filterType]);

  // Which map engine to use: 'pending' while the Mappls script loads
  const [engine, setEngine] = useState<'pending' | 'mappls' | 'leaflet'>(
    MAPPLS_KEY_OK ? 'pending' : 'leaflet'
  );
  // Why the Mappls view is closed or did not load
  const [loadError, setLoadError] = useState<string>(MAPPLS_KEY_OK ? '' : MAPPLS_BLOCK_REASON);
  // Load the Mappls Web Maps JS SDK when the project secret holds a key.
  // loadMappls shares one request per key, so a StrictMode remount is safe.
  useEffect(() => {
    if (!MAPPLS_KEY_OK) return;
    let cancelled = false;

    loadMappls(MAPPLS_API_KEY)
      .then(() => {
        if (cancelled) return;
        setLoadError('');
        setEngine('mappls');
      })
      .catch((error: Error) => {
        if (cancelled) return;
        // Keep a working map on screen even when the key is wrong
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
    trackedPoint,
    reportedItemIds,
    onFocusReportedItem,
  };

  // Items reported during this page view, newest first. Only real items are shown.
  const recentReportedItems = useMemo(
    () => items.filter(item => reportedItemIds.includes(item.id)),
    [items, reportedItemIds]
  );

  return (
    <div className="space-y-4">
    {/* Location tracker: enter a place to see lost and found items near it */}
    <form onSubmit={handleTrack} className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
      <div className="flex flex-col md:flex-row md:items-center gap-2.5">
        <label htmlFor="track-location" className="text-xs font-bold text-slate-700 flex items-center gap-1.5 md:w-44 shrink-0">
          <LocateFixed className="w-4 h-4 text-blue-600" />
          Track your location
        </label>
        <div className="relative flex-1 w-full">
          <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            id="track-location"
            type="text"
            list="track-places-list"
            value={trackInput}
            onChange={(e) => setTrackInput(e.target.value)}
            placeholder="Enter a shop, college, area, or road name, or latitude, longitude"
            className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
          <datalist id="track-places-list">
            {[...KNOWN_PLACES, ...CAMPUS_LANDMARKS].map(place => (
              <option key={place.name} value={place.name} />
            ))}
          </datalist>
        </div>
        <select
          value={trackRadius}
          onChange={(e) => {
            const radius = Number(e.target.value);
            setTrackRadius(radius);
            if (trackedPoint) setTrackedPoint({ ...trackedPoint, radiusKm: radius });
          }}
          aria-label="Search radius"
          className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
        >
          <option value={0.5}>Within 0.5 km</option>
          <option value={1}>Within 1 km</option>
          <option value={2}>Within 2 km</option>
          <option value={5}>Within 5 km</option>
        </select>
        <button
          type="button"
          onClick={() => setIsTrackPickerOpen(true)}
          className="px-3 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold border border-slate-200 shadow-xs flex items-center gap-1.5"
        >
          <MapPin className="w-3.5 h-3.5 text-blue-600" />
          Pick on map
        </button>
        <button
          type="submit"
          disabled={trackBusy}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-all disabled:opacity-60 flex items-center gap-1.5"
        >
          {trackBusy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          Track
        </button>
        {trackedPoint && (
          <button
            type="button"
            onClick={handleStopTracking}
            className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold flex items-center gap-1"
          >
            <X className="w-3.5 h-3.5" /> Clear
          </button>
        )}
      </div>
      {trackError && (
        <p className="text-xs font-semibold text-rose-600">{trackError}</p>
      )}
    </form>

    <div className="relative w-full h-[650px] rounded-2xl overflow-hidden border border-slate-200 shadow-md bg-slate-100">
      {/* Active map canvas */}
      {engine === 'mappls' && (
        <MapplsMapView
          {...mapProps}
          onLoadError={(message: string) => {
            setLoadError(message);
            setEngine('leaflet');
          }}
        />
      )}
      {engine === 'leaflet' && <LeafletMapView {...mapProps} />}

      {/* Loading state while the Mappls script downloads */}
      {engine === 'pending' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
          <span className="text-xs font-semibold">Loading Mappls map…</span>
        </div>
      )}

      {/* Top-left floating tools: the filter toolbar, with the Mappls notice under it */}
      <div className="absolute top-4 left-4 right-4 z-10 flex flex-col items-start gap-2 pointer-events-none">
      {/* Filter & match-vector toolbar. Keep it clear of the recenter button. */}
      <div className="flex flex-wrap items-center gap-2 bg-white/95 backdrop-blur-md p-2 rounded-xl border border-slate-200/80 shadow-lg max-w-[calc(100%-3.5rem)] pointer-events-auto">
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

      {/* Notice shown when the Mappls view is off and the fallback map is active */}
      {loadError && (
        <div className="w-full flex items-start gap-2 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl px-3 py-2 shadow-md pointer-events-auto">
          <TriangleAlert className="w-4 h-4 mt-0.5 shrink-0" />
          <span className="text-xs font-medium leading-snug">
            <span className="font-bold">Mappls map view is off.</span> {loadError}. Using the Leaflet
            and OpenStreetMap view instead. The Mappls view opens only when the project secret
            VITE_MAPPLS_API_KEY holds a Mappls static key. Add the key in Project settings → Secrets,
            whitelist this site's origin in the Mappls console, then restart the app. No key is stored
            in this file.
          </span>
        </div>
      )}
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
            {engine === 'mappls' ? 'Mappls India' : 'OpenStreetMap'}
          </span>
        </div>
        {trackedPoint && (
          <div className="flex items-center gap-1.5 pl-2 border-l border-slate-200">
            <span className="w-3 h-3 rounded-full bg-blue-600 border border-white shadow-xs"></span>
            <span className="font-semibold text-slate-800">Your Location</span>
          </div>
        )}
      </div>
    </div>

    {/* Items reported during this page view, with a blue marker on the map */}
    {recentReportedItems.length > 0 && (
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <PlusCircle className="w-4 h-4 text-blue-600" />
            Reported in this session ({recentReportedItems.length})
          </h3>
          <span className="text-xs font-semibold text-slate-500">
            Blue pins on the map. Use the filter to show only lost or found.
          </span>
        </div>
        <ul className="divide-y divide-slate-100">
          {recentReportedItems.map(item => (
            <li key={item.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
              <span className={`self-start sm:self-auto px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide text-white shrink-0 ${
                item.type === 'lost' ? 'bg-rose-500' : 'bg-emerald-500'
              }`}>
                {item.type}
              </span>
              <div className="flex-1 min-w-0">
                <button
                  onClick={() => onSelectItem(item)}
                  className="text-xs font-bold text-slate-900 hover:text-blue-700 text-left truncate block max-w-full"
                >
                  {item.title}
                </button>
                <span className="text-[11px] text-slate-500">{item.locationName}</span>
              </div>
              <span className="text-xs font-mono font-bold text-blue-700 shrink-0">
                {calculateHaversineDistance(DEFAULT_MAP_CENTER, item.coordinates).toFixed(2)} km from center
              </span>
              <button
                onClick={() => onFocusReportedItem?.(item.id)}
                className="self-start px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold shrink-0"
              >
                Show on map
              </button>
            </li>
          ))}
        </ul>
      </div>
    )}

    {/* Nearby lost and found items inside the tracked radius */}
    {trackedPoint && (
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <LocateFixed className="w-4 h-4 text-blue-600" />
            Items near {trackedPoint.label} (within {trackedPoint.radiusKm} km)
          </h3>
          <span className="text-xs font-semibold text-slate-500">
            {trackedItems.length} item{trackedItems.length === 1 ? '' : 's'} found
          </span>
        </div>
        {trackedItems.length === 0 ? (
          <p className="text-xs text-slate-500">
            No lost or found items are in this radius. Try a larger radius or another place.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {trackedItems.map(({ item, distanceKm }) => (
              <li key={item.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                <span className={`self-start sm:self-auto px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide text-white shrink-0 ${
                  item.type === 'lost' ? 'bg-rose-500' : 'bg-emerald-500'
                }`}>
                  {item.type}
                </span>
                <div className="flex-1 min-w-0">
                  <button
                    onClick={() => onSelectItem(item)}
                    className="text-xs font-bold text-slate-900 hover:text-blue-700 text-left truncate block max-w-full"
                  >
                    {item.title}
                  </button>
                  <span className="text-[11px] text-slate-500">{item.locationName} • {item.category}</span>
                </div>
                <span className="text-xs font-mono font-bold text-blue-700 shrink-0">
                  {formatDistance(distanceKm)}
                </span>
                {item.type === 'found' && (
                  <button
                    onClick={() => onClaimItem(item)}
                    className="self-start px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold shrink-0"
                  >
                    Claim
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    )}

    {/* Full-screen map picker for the tracked location */}
    {isTrackPickerOpen && (
      <LocationPicker
        initialCoordinates={trackedPoint?.coordinates ?? DEFAULT_MAP_CENTER}
        initialName={trackedPoint?.label ?? trackInput}
        onPick={handleTrackPick}
        onClose={() => setIsTrackPickerOpen(false)}
      />
    )}
    </div>
  );
};
