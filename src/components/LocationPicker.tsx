// Full-screen map screen for choosing a location with a pin. The user taps the
// map or drags the pin. The app reads the place under the pin and shows its name.
import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { CheckCircle2, Loader2, MapPin, TriangleAlert, X } from 'lucide-react';
import { INDIA_BOUNDS, reverseGeocodeLocation } from '../utils/geo';

// Props for the location picker screen
interface LocationPickerProps {
  initialCoordinates: [number, number]; // Where the pin starts
  initialName?: string;                 // Place name typed so far
  onPick: (result: { coordinates: [number, number]; name: string }) => void; // Use the chosen spot
  onClose: () => void;                  // Close without changing anything
}

// Indigo teardrop pin drawn on the picker map
const PICKER_PIN_ICON = L.divIcon({
  className: 'location-picker-pin',
  html: '<div style="width:30px;height:42px;"><svg width="30" height="42" viewBox="0 0 30 42" xmlns="http://www.w3.org/2000/svg"><path d="M15 1.5C7.6 1.5 1.5 7.6 1.5 15c0 9.6 13.5 25 13.5 25s13.5-15.4 13.5-25C28.5 7.6 22.4 1.5 15 1.5z" fill="#4f46e5" stroke="#ffffff" stroke-width="3"/><circle cx="15" cy="15" r="5" fill="#ffffff"/></svg></div>',
  iconSize: [30, 42],
  iconAnchor: [15, 42],
});

// Render the full-screen map picker. The parent shows it only while open.
export const LocationPicker: React.FC<LocationPickerProps> = ({ initialCoordinates, initialName, onPick, onClose }) => {
  // Box that holds the Leaflet map
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  // Pin position chosen by the user
  const [coordinates, setCoordinates] = useState<[number, number]>(() => [...initialCoordinates] as [number, number]);
  // Place name read from the map, or typed by the user
  const [name, setName] = useState(initialName?.trim() ?? '');
  // Full address text read from the map
  const [address, setAddress] = useState<string | null>(null);
  // Status of reading the place under the pin
  const [status, setStatus] = useState<'reading' | 'ready' | 'failed'>('reading');
  // Number each read, so an older reply cannot overwrite a newer pin
  const readSeqRef = useRef(0);
  const readTimerRef = useRef(0);
  const readAbortRef = useRef<AbortController | null>(null);

  // Create the map once when the screen opens
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const indiaBounds = L.latLngBounds(INDIA_BOUNDS);
    const map = L.map(containerRef.current, {
      center: initialCoordinates,
      zoom: 16,
      maxBounds: indiaBounds,
      maxBoundsViscosity: 1.0,
    });
    // Smallest zoom that keeps the whole view inside the India bounds
    map.setMinZoom(map.getBoundsZoom(indiaBounds, true));
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    const marker = L.marker(initialCoordinates, { icon: PICKER_PIN_ICON, draggable: true, autoPan: true }).addTo(map);
    // Drag the pin to a new spot
    marker.on('dragend', () => {
      const position = marker.getLatLng();
      setCoordinates([position.lat, position.lng]);
    });
    // Tap the map to move the pin there
    map.on('click', (event: L.LeafletMouseEvent) => {
      marker.setLatLng(event.latlng);
      setCoordinates([event.latlng.lat, event.latlng.lng]);
    });
    mapRef.current = map;
    markerRef.current = marker;
    // Leaflet needs one size check after the screen lays out the box
    const timer = window.setTimeout(() => map.invalidateSize(), 80);
    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // The map is created once. The effect below moves the pin.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the pin in step with the chosen coordinates
  useEffect(() => {
    markerRef.current?.setLatLng(coordinates);
  }, [coordinates]);

  // Read the place under the pin. Wait for the pin to rest, then ask the map.
  useEffect(() => {
    const seq = ++readSeqRef.current;
    window.clearTimeout(readTimerRef.current);
    readAbortRef.current?.abort();
    readAbortRef.current = null;
    setStatus('reading');
    setAddress(null);
    setName('');
    readTimerRef.current = window.setTimeout(async () => {
      const controller = new AbortController();
      readAbortRef.current = controller;
      const found = await reverseGeocodeLocation(coordinates, controller.signal);
      if (seq !== readSeqRef.current) return;
      if (found) {
        setAddress(found.address);
        setName(found.label);
        setStatus('ready');
      } else {
        setStatus('failed');
      }
    }, 400);
  }, [coordinates]);

  // Stop a pending read when the screen closes
  useEffect(() => () => {
    window.clearTimeout(readTimerRef.current);
    readAbortRef.current?.abort();
  }, []);

  // Close the screen on Escape
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Hand the chosen spot back to the form. With no readable name, use the coordinates.
  const handleUse = () => {
    const fallback = `${coordinates[0].toFixed(5)}, ${coordinates[1].toFixed(5)}`;
    onPick({ coordinates, name: name.trim() || fallback });
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-2 sm:p-4 bg-slate-900/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Pick location on the map"
    >
      <div className="bg-white rounded-2xl w-full max-w-3xl h-[92vh] max-h-[760px] flex flex-col overflow-hidden shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-4 py-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-indigo-600" />
              Pick the location on the map
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Tap the map or drag the pin to the exact spot. The app reads the place under the pin.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close map picker"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Map area */}
        <div className="relative flex-1 min-h-0 bg-slate-100">
          <div ref={containerRef} className="absolute inset-0 z-0" />
        </div>

        {/* Place read from the pin and the action buttons */}
        <div className="border-t border-slate-100 p-4 space-y-2.5">
          <div aria-live="polite" className="text-[11px] min-h-[1rem]">
            {status === 'reading' && (
              <span className="text-indigo-600 font-semibold flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Reading the place under the pin...
              </span>
            )}
            {status === 'ready' && (
              <span className="text-emerald-700 font-semibold flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-px" />
                <span>Place under the pin: {address}</span>
              </span>
            )}
            {status === 'failed' && (
              <span className="text-amber-700 font-semibold flex items-start gap-1.5">
                <TriangleAlert className="w-3.5 h-3.5 shrink-0 mt-px" />
                <span>Could not read the place name. Check your connection, or type a name below.</span>
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-2.5 items-end">
            <div>
              <label htmlFor="picker-place-name" className="block text-xs font-semibold text-slate-700 mb-1">
                Place name *
              </label>
              <input
                id="picker-place-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Phoenix Marketcity, Bengaluru"
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="text-[11px] text-slate-500 sm:text-right sm:pb-2">
              Pin: <span className="font-mono font-bold text-slate-700">{coordinates[0].toFixed(5)}, {coordinates[1].toFixed(5)}</span>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleUse}
              disabled={status === 'reading'}
              className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm disabled:opacity-50 transition-all flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              Use this location
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
