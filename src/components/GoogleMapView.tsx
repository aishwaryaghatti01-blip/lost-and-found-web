/// <reference types="google.maps" />

// Import React and hooks for DOM refs, map lifecycle effects
import React, { useEffect, useRef } from 'react';
// Import shared map view props and default camera constants
import { MapViewProps, DEFAULT_CENTER, DEFAULT_ZOOM } from './LeafletMapView';

// Google Maps calls window.gm_authFailure when it rejects the API key
declare global {
  interface Window {
    gm_authFailure?: () => void;
  }
}

// Build a circular Google Maps pin icon as an inline SVG data URL
function buildPinIcon(isLost: boolean, isSelected: boolean): google.maps.Icon {
  // Selected pins render slightly larger with a white ring for emphasis
  const size = isSelected ? 36 : 28;
  const color = isLost ? '#f43f5e' : '#10b981';
  const glyph = isLost ? '?' : '✓';

  // SVG circle pin with white border, soft shadow, and a centered glyph
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 2}" fill="${color}" stroke="white" stroke-width="2" />
      <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle"
        font-family="system-ui, sans-serif" font-size="${size * 0.45}" font-weight="800" fill="white">${glyph}</text>
    </svg>
  `;

  return {
    url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    scaledSize: new google.maps.Size(size, size),
    anchor: new google.maps.Point(size / 2, size / 2),
  };
}

// Build the popup card element used inside Google InfoWindows, with wired buttons
function buildPopupContent(
  item: MapViewProps['items'][number],
  onView: () => void,
  onClaim: () => void
): HTMLElement {
  const isLost = item.type === 'lost';
  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <div style="padding: 2px 2px 4px; font-family: system-ui, sans-serif; color: #0f172a;">
      <div style="display: flex; gap: 8px; align-items: center; margin-bottom: 6px;">
        <span style="font-size: 10px; font-weight: 700; padding: 2px 6px; border-radius: 4px;
          color: white; background: ${isLost ? '#f43f5e' : '#10b981'}; text-transform: uppercase;">
          ${item.type}
        </span>
        <span style="font-size: 11px; font-weight: 600; color: #64748b;">${item.category}</span>
      </div>
      <div style="font-weight: 700; font-size: 13px; line-height: 1.2; margin-bottom: 4px;">${item.title}</div>
      <div style="font-size: 11px; color: #475569; margin-bottom: 6px;">📍 ${item.locationName}</div>
      <div style="display: flex; gap: 4px; margin-top: 8px;">
        <button data-action="view" style="flex: 1; background: #f1f5f9; color: #1e293b; border: 1px solid #cbd5e1;
          padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; cursor: pointer;">
          View Details
        </button>
        <button data-action="claim" style="flex: 1; background: ${isLost ? '#10b981' : '#4f46e5'}; color: white;
          border: none; padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: 600; cursor: pointer;">
          ${isLost ? 'Found This!' : 'Claim'}
        </button>
      </div>
    </div>
  `;

  // Attach the React callbacks straight to the popup buttons
  wrapper.querySelector('[data-action="view"]')?.addEventListener('click', onView);
  wrapper.querySelector('[data-action="claim"]')?.addEventListener('click', onClaim);
  return wrapper;
}

// Props for the Google view: shared map props plus a callback for load failures
type GoogleMapViewProps = MapViewProps & {
  onError?: (message: string) => void;
};

// Render the campus radar on Google Maps with markers, popups, and match vectors
export const GoogleMapView: React.FC<GoogleMapViewProps> = ({
  items,
  matches,
  selectedItem,
  onSelectItem,
  onClaimItem,
  filterType,
  showMatchLines,
  recenterToken,
  onError,
}) => {
  // Container div that Google Maps mounts its canvas into
  const mapContainerRef = useRef<HTMLDivElement>(null);
  // Live Google Map instance
  const mapRef = useRef<google.maps.Map | null>(null);
  // Currently open popup, so a new popup closes the previous one
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  // Tracked overlays so they can be removed before each redraw
  const overlaysRef = useRef<Array<google.maps.Marker | google.maps.Polyline>>([]);
  // Latched flag that keeps the map instance alive across re-renders
  const initializedRef = useRef(false);

  // Create the map once on mount
  useEffect(() => {
    if (!mapContainerRef.current || initializedRef.current) return;
    initializedRef.current = true;

    // Google calls this global when it rejects the key or the referrer
    const authFailure = () => {
      onError?.('Google rejected the key: check the key, billing, and allowed websites');
    };
    window.gm_authFailure = authFailure;

    let map: google.maps.Map;
    try {
      map = new google.maps.Map(mapContainerRef.current, {
        center: { lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] },
        zoom: DEFAULT_ZOOM,
        // Keep the canvas clean: only zoom controls, anchored bottom-right
        disableDefaultUI: true,
        zoomControl: true,
        zoomControlOptions: { position: google.maps.ControlPosition.RIGHT_BOTTOM },
        clickableIcons: false,
        // Allow one-finger panning on touch screens
        gestureHandling: 'greedy',
      });
    } catch (error) {
      // Bad key or blocked billing: let the wrapper fall back to OpenStreetMap
      onError?.(error instanceof Error ? error.message : 'the map failed to start');
      return;
    }

    mapRef.current = map;
    infoWindowRef.current = new google.maps.InfoWindow();

    return () => {
      if (window.gm_authFailure === authFailure) delete window.gm_authFailure;
      overlaysRef.current.forEach(overlay => overlay.setMap(null));
      overlaysRef.current = [];
      infoWindowRef.current?.close();
      infoWindowRef.current = null;
      mapRef.current = null;
      initializedRef.current = false;
    };
  }, []);

  // Draw pins and match vectors whenever the data or filters change
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Remove previous overlays before drawing the new state
    overlaysRef.current.forEach(overlay => overlay.setMap(null));
    overlaysRef.current = [];

    // Filter items according to the active pin type filter
    const filteredItems = items.filter(item => {
      if (filterType === 'lost') return item.type === 'lost';
      if (filterType === 'found') return item.type === 'found';
      return true;
    });

    // Plot one marker per item with a click-to-open popup
    filteredItems.forEach(item => {
      const isLost = item.type === 'lost';
      const isSelected = selectedItem?.id === item.id;

      const marker = new google.maps.Marker({
        position: { lat: item.coordinates[0], lng: item.coordinates[1] },
        map,
        title: item.title,
        icon: buildPinIcon(isLost, isSelected),
        zIndex: isSelected ? 999 : 1,
      });

      marker.addListener('click', () => {
        const infoWindow = infoWindowRef.current;
        if (!infoWindow) return;
        // Close the popup first, then hand control back to the React app
        infoWindow.setContent(
          buildPopupContent(
            item,
            () => {
              infoWindow.close();
              onSelectItem(item);
            },
            () => {
              infoWindow.close();
              onClaimItem(item);
            }
          )
        );
        infoWindow.open({ map, anchor: marker });
      });

      overlaysRef.current.push(marker);
    });

    // Draw dashed indigo polylines for strong matches
    if (showMatchLines) {
      matches
        .filter(match => match.totalScore >= 75)
        .forEach(match => {
          const line = new google.maps.Polyline({
            path: [
              { lat: match.lostItem.coordinates[0], lng: match.lostItem.coordinates[1] },
              { lat: match.foundItem.coordinates[0], lng: match.foundItem.coordinates[1] },
            ],
            map,
            strokeColor: '#6366f1',
            strokeOpacity: 0.8,
            strokeWeight: 3,
            // Dashed pattern via repeating SVG symbol icons
            icons: [
              {
                icon: { path: 'M 0,-1 0,1', strokeOpacity: 1, scale: 3 },
                offset: '0',
                repeat: '14px',
              },
            ],
            zIndex: 1,
          });

          line.addListener('click', (event: google.maps.PolyMouseEvent) => {
            const infoWindow = infoWindowRef.current;
            if (!infoWindow || !event.latLng) return;
            infoWindow.setContent(
              `<div style="font-family: system-ui, sans-serif; font-size: 12px; font-weight: 600; color: #312e81;">
                ⚡ ${match.totalScore}% Match (${match.breakdown.distanceKm} km apart)
              </div>`
            );
            infoWindow.setPosition(event.latLng);
            infoWindow.open(map);
          });

          overlaysRef.current.push(line);
        });
    }

    // Pan and zoom to the selected item
    if (selectedItem) {
      map.panTo({ lat: selectedItem.coordinates[0], lng: selectedItem.coordinates[1] });
      map.setZoom(16);
    }
  }, [items, matches, filterType, showMatchLines, selectedItem, onSelectItem, onClaimItem]);

  // Reset the camera to the campus overview when the recenter button is pressed
  useEffect(() => {
    if (recenterToken === 0) return;
    const map = mapRef.current;
    if (!map) return;
    map.panTo({ lat: DEFAULT_CENTER[0], lng: DEFAULT_CENTER[1] });
    map.setZoom(DEFAULT_ZOOM);
  }, [recenterToken]);

  // Mount point for the Google Maps canvas
  return <div ref={mapContainerRef} className="w-full h-full" />;
};
