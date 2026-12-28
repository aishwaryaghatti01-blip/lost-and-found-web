// Import React and hooks for DOM refs, map lifecycle effects
import React, { useEffect, useRef, useState } from 'react';
// Import shared map view props and the India camera limits
import { MapViewProps } from './LeafletMapView';
import {
  DEFAULT_MAP_CENTER,
  MAPPLS_DEFAULT_ZOOM,
  MAPPLS_INDIA_ZOOM,
  INDIA_BOUNDS,
  clampToIndia,
} from '../utils/geo';
// Import the Mappls SDK instance types and the layer remover
import { removeMapplsLayer } from '../utils/mapplsLoader';
import type { MapplsMapInstance, MapplsMarkerInstance, MapplsOverlayInstance } from '../utils/mapplsLoader';

// Mappls keeps map state per container id, and a removed container cannot be
// reused. Give every map instance its own fresh container id.
let mapInstanceCount = 0;

// India bounds in the Mappls [lng, lat] order: [[west, south], [east, north]]
const [[INDIA_SOUTH, INDIA_WEST], [INDIA_NORTH, INDIA_EAST]] = INDIA_BOUNDS;
const MAPPLS_INDIA_BOUNDS: [[number, number], [number, number]] = [
  [INDIA_WEST, INDIA_SOUTH],
  [INDIA_EAST, INDIA_NORTH],
];

// Colors used for pins, match lines, and the tracked location
const LOST_COLOR = '#f43f5e';
const FOUND_COLOR = '#10b981';
const REPORTED_COLOR = '#2563eb';
const MATCH_COLOR = '#6366f1';
const TRACK_COLOR = '#2563eb';

// Build the HTML shown inside a Mappls marker. Mappls renders this as the pin.
function buildPinHtml(isLost: boolean, isSelected: boolean, isReported: boolean): string {
  const size = isReported ? 40 : isSelected ? 36 : 28;
  const color = isReported ? REPORTED_COLOR : isLost ? LOST_COLOR : FOUND_COLOR;
  const glyph = isLost ? '?' : '✓';
  const ring = isReported
    ? 'box-shadow: 0 0 0 4px rgba(37,99,235,0.35), 0 4px 10px rgba(0,0,0,0.25);'
    : 'box-shadow: 0 4px 10px rgba(0,0,0,0.25);';
  const pulse = isSelected
    ? `<div style="position:absolute;width:${size + 8}px;height:${size + 8}px;border-radius:9999px;background:${
        isLost ? 'rgba(244,63,94,0.35)' : 'rgba(16,185,129,0.35)'
      };animation:pulse-ring 2s infinite;"></div>`
    : '';

  return `<div style="position:relative;display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;">
    ${pulse}
    <div style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:2px solid white;${ring}
      display:flex;align-items:center;justify-content:center;color:white;font-size:${Math.round(size * 0.34)}px;font-weight:800;">
      ${glyph}
    </div>
  </div>`;
}

// Build the popup card HTML for one item, matching the Leaflet popup layout
function buildPopupHtml(
  item: { id: string; type: string; category: string; title: string; locationName: string },
): string {
  const isLost = item.type === 'lost';
  return `
    <div style="min-width:190px;font-family:system-ui,sans-serif;">
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;">
        <span style="font-size:10px;font-weight:700;padding:2px 6px;border-radius:4px;color:white;background:${isLost ? LOST_COLOR : FOUND_COLOR};text-transform:uppercase;">${item.type}</span>
        <span style="font-size:11px;font-weight:600;color:#64748b;">${item.category}</span>
      </div>
      <div style="font-weight:700;font-size:13px;line-height:1.2;margin-bottom:4px;">${item.title}</div>
      <div style="font-size:11px;color:#475569;margin-bottom:6px;">📍 ${item.locationName}</div>
      <div style="display:flex;gap:4px;margin-top:8px;">
        <button data-popup-view="${item.id}" style="flex:1;background:#f1f5f9;color:#1e293b;border:1px solid #cbd5e1;padding:4px 8px;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;">View Details</button>
        <button data-popup-claim="${item.id}" style="flex:1;background:${isLost ? FOUND_COLOR : '#4f46e5'};color:white;border:none;padding:4px 8px;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;">${isLost ? 'Found This!' : 'Claim'}</button>
      </div>
    </div>
  `;
}

// Bind the popup buttons after Mappls opens the popup. The SDK builds the popup
// DOM after the marker click, so we look for the buttons for a short time.
function bindPopupEvents(marker: MapplsMarkerInstance, itemId: string, onSelect: () => void, onClaim: () => void): void {
  marker.addListener('click', () => {
    let tries = 0;
    const bind = () => {
      const view = document.querySelector<HTMLButtonElement>(`[data-popup-view="${itemId}"]`);
      const claim = document.querySelector<HTMLButtonElement>(`[data-popup-claim="${itemId}"]`);
      if (view && claim) {
        view.onclick = onSelect;
        claim.onclick = onClaim;
        return;
      }
      tries += 1;
      if (tries < 20) window.setTimeout(bind, 50);
    };
    window.setTimeout(bind, 0);
  });
}

// Render the India map with Mappls Web Maps JS. Falls back to Leaflet when the
// key is missing or the script fails; the parent shows the notice in that case.
const MapplsMapView: React.FC<MapViewProps & { onLoadError?: (message: string) => void }> = ({
  items,
  matches,
  selectedItem,
  onSelectItem,
  onClaimItem,
  filterType,
  showMatchLines,
  recenterToken,
  trackedPoint,
  reportedItemIds = [],
  onLoadError,
}) => {
  // Container div that Mappls mounts its map into
  const mapContainerRef = useRef<HTMLDivElement>(null);
  // Live Mappls map instance
  const mapRef = useRef<MapplsMapInstance | null>(null);
  // True after the map fires its 'load' event, so drawing waits for the map
  const [ready, setReady] = useState(false);
  // Keep the latest error callback so the map is created only once
  const onLoadErrorRef = useRef(onLoadError);
  useEffect(() => {
    onLoadErrorRef.current = onLoadError;
  }, [onLoadError]);
  // Latched flag that keeps the map instance alive across re-renders
  const initializedRef = useRef(false);
  // Item markers drawn on the map
  const markersRef = useRef<MapplsMarkerInstance[]>([]);
  // Dashed match vector polylines drawn on the map
  const linesRef = useRef<MapplsOverlayInstance[]>([]);
  // Tracked location circle and pin
  const trackRef = useRef<Array<MapplsOverlayInstance | MapplsMarkerInstance>>([]);

  // Create the map once on mount. If the SDK throws (for example a rejected key),
  // tell the parent so it can fall back to Leaflet.
  useEffect(() => {
    if (initializedRef.current) return;
    const host = mapContainerRef.current;
    if (!host) return;
    initializedRef.current = true;

    // A new child div with a new id for each map, so a remount after cleanup
    // (React StrictMode in dev, or leaving and reopening the Map tab) works.
    const container = document.createElement('div');
    container.id = `mappls-map-${++mapInstanceCount}`;
    container.className = 'w-full h-full';
    host.appendChild(container);

    let map: MapplsMapInstance;
    try {
      // The view is limited to India: no zoom out past the country and no pan outside it.
      map = new window.mappls!.Map(container.id, {
        center: [DEFAULT_MAP_CENTER[0], DEFAULT_MAP_CENTER[1]],
        zoom: MAPPLS_DEFAULT_ZOOM,
        minZoom: MAPPLS_INDIA_ZOOM,
        maxBounds: MAPPLS_INDIA_BOUNDS,
      });
    } catch {
      container.remove();
      initializedRef.current = false;
      onLoadErrorRef.current?.('Mappls could not start the map: check the static key and its domain whitelist');
      return;
    }
    mapRef.current = map;

    // Draw pins and lines only after the map is loaded
    map.addListener('load', () => {
      if (mapRef.current !== map) return;
      setReady(true);
    });
    map.addListener('error', () => {
      if (mapRef.current !== map) return;
      onLoadErrorRef.current?.('Mappls could not load the map: check the static key and its domain whitelist');
    });

    return () => {
      initializedRef.current = false;
      mapRef.current = null;
      setReady(false);
      markersRef.current = [];
      linesRef.current = [];
      trackRef.current = [];
      try {
        map.remove();
      } catch {
        // The SDK may already have removed the map
      }
      container.remove();
    };
  }, []);

  // Remove all item markers and match lines from the map
  const clearItemLayers = () => {
    const map = mapRef.current;
    if (!map) return;
    markersRef.current.forEach(marker => removeMapplsLayer(map, marker));
    markersRef.current = [];
    linesRef.current.forEach(line => removeMapplsLayer(map, line));
    linesRef.current = [];
  };

  // Redraw pins, popups, and match vectors whenever data or filters change
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;

    clearItemLayers();

    // Filter items according to the active map pin type filter
    const filteredItems = items.filter(item => {
      if (filterType === 'lost') return item.type === 'lost';
      if (filterType === 'found') return item.type === 'found';
      return true;
    });

    // Plot a marker for each filtered item. Reported items use a blue pin.
    filteredItems.forEach(item => {
      const isLost = item.type === 'lost';
      const isSelected = selectedItem?.id === item.id;
      const isReported = reportedItemIds.includes(item.id);

      const marker = new window.mappls!.Marker({
        map,
        position: { lat: item.coordinates[0], lng: item.coordinates[1] },
        html: buildPinHtml(isLost, isSelected, isReported),
        popupHtml: buildPopupHtml(item),
      });
      bindPopupEvents(marker, item.id, () => onSelectItem(item), () => onClaimItem(item));
      markersRef.current.push(marker);
    });

    // Draw indigo polylines connecting matched pairs with >= 75% confidence
    if (showMatchLines && matches.length > 0) {
      matches
        .filter(m => m.totalScore >= 75)
        .forEach(match => {
          const line = new window.mappls!.Polyline({
            map,
            path: [
              { lat: match.lostItem.coordinates[0], lng: match.lostItem.coordinates[1] },
              { lat: match.foundItem.coordinates[0], lng: match.foundItem.coordinates[1] },
            ],
            strokeColor: MATCH_COLOR,
            strokeWeight: 3,
            strokeOpacity: 0.8,
          });
          linesRef.current.push(line);
        });
    }

    // Smoothly pan to selectedItem whenever selection updates
    if (selectedItem) {
      const center = clampToIndia(selectedItem.coordinates);
      map.setCenter({ lat: center[0], lng: center[1] });
      map.setZoom(16);
    }
  }, [ready, items, matches, filterType, showMatchLines, selectedItem, onSelectItem, onClaimItem, reportedItemIds]);

  // Reset the camera viewport back to the default overview
  useEffect(() => {
    if (recenterToken === 0 || !ready) return;
    const map = mapRef.current;
    if (!map) return;
    map.setCenter({ lat: DEFAULT_MAP_CENTER[0], lng: DEFAULT_MAP_CENTER[1] });
    map.setZoom(MAPPLS_DEFAULT_ZOOM);
  }, [recenterToken, ready]);

  // Draw the tracked location pin and radius circle, then move the camera to it
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;

    trackRef.current.forEach(layer => removeMapplsLayer(map, layer));
    trackRef.current = [];
    if (!trackedPoint) return;

    const circle = new window.mappls!.Circle({
      map,
      center: { lat: trackedPoint.coordinates[0], lng: trackedPoint.coordinates[1] },
      radius: trackedPoint.radiusKm * 1000,
      strokeColor: TRACK_COLOR,
      strokeWeight: 2,
      fillColor: '#3b82f6',
      fillOpacity: 0.08,
    });
    trackRef.current.push(circle);

    const marker = new window.mappls!.Marker({
      map,
      position: { lat: trackedPoint.coordinates[0], lng: trackedPoint.coordinates[1] },
      html: `<div style="width:22px;height:22px;border-radius:9999px;background:${TRACK_COLOR};border:3px solid white;box-shadow:0 0 0 4px rgba(37,99,235,0.25);"></div>`,
      popupHtml: `Tracking: ${trackedPoint.label}`,
    });
    trackRef.current.push(marker);

    const center = clampToIndia(trackedPoint.coordinates);
    map.setCenter({ lat: center[0], lng: center[1] });
    map.setZoom(15);
  }, [trackedPoint, ready]);

  // Mount point for the Mappls map canvas
  return <div ref={mapContainerRef} className="w-full h-full" />;
};

export default MapplsMapView;
