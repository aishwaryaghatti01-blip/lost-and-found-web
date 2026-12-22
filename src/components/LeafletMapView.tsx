// Import React and hooks for DOM refs, map lifecycle effects
import React, { useEffect, useRef } from 'react';
// Import Leaflet geospatial mapping library
import L from 'leaflet';
// Import Item and MatchResult TypeScript interfaces
import { Item, MatchResult } from '../types';

// Shared props used by both Google Maps and Leaflet map views
export interface MapViewProps {
  items: Item[]; // All lost and found items to render as map pins
  matches: MatchResult[]; // High-confidence match pairs drawn as dashed vectors
  selectedItem: Item | null; // Currently focused item that triggers a pan/zoom
  onSelectItem: (item: Item) => void; // Callback when user clicks 'View Details' in a popup
  onClaimItem: (item: Item) => void; // Callback when user clicks 'Claim' or 'Found This!' in a popup
  filterType: 'all' | 'lost' | 'found'; // Active pin type filter
  showMatchLines: boolean; // Toggle for dashed AI match vectors
  recenterToken: number; // Increments when the user presses the recenter button
}

// Default geographic center (Stanford / Silicon Valley campus area)
export const DEFAULT_CENTER: [number, number] = [37.4285, -122.1690];
// Default zoom level for the campus overview
export const DEFAULT_ZOOM = 15;

// Render interactive Leaflet campus radar map with custom markers, popups, and match vector lines
export const LeafletMapView: React.FC<MapViewProps> = ({
  items,
  matches,
  selectedItem,
  onSelectItem,
  onClaimItem,
  filterType,
  showMatchLines,
  recenterToken,
}) => {
  // Ref attached to the underlying map container div
  const mapContainerRef = useRef<HTMLDivElement>(null);
  // Ref storing the singleton Leaflet Map instance across re-renders
  const mapInstanceRef = useRef<L.Map | null>(null);
  // Ref storing the LayerGroup for item pins so they can be cleared/redrawn cleanly
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  // Ref storing the LayerGroup for dashed AI match vector polylines
  const linesLayerRef = useRef<L.LayerGroup | null>(null);

  // Initialize the Leaflet map instance once on mount and clean up on unmount
  useEffect(() => {
    // Abort if container DOM node isn't ready or map is already initialized
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Instantiate Leaflet map with custom zoom control placement
    const map = L.map(mapContainerRef.current, {
      center: DEFAULT_CENTER,
      zoom: DEFAULT_ZOOM,
      zoomControl: false,
    });

    // Load free OpenStreetMap raster tiles (no API key needed)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    // Mount zoom (+/-) controls in the bottom-right corner to avoid overlapping top filters
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Create dedicated layer groups for pins and match vector lines
    markersLayerRef.current = L.layerGroup().addTo(map);
    linesLayerRef.current = L.layerGroup().addTo(map);
    // Persist map instance reference
    mapInstanceRef.current = map;

    // Destroy Leaflet instance on component unmount to prevent memory leaks
    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Redraw pins, popups, and vector polylines whenever items, matches, filters, or selection change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;
    const linesLayer = linesLayerRef.current;

    // Ensure map and layer groups are initialized before mutating layers
    if (!map || !markersLayer || !linesLayer) return;

    // Clear previous markers and lines before re-rendering
    markersLayer.clearLayers();
    linesLayer.clearLayers();

    // Filter items according to the active map pin type filter
    const filteredItems = items.filter(item => {
      if (filterType === 'lost') return item.type === 'lost';
      if (filterType === 'found') return item.type === 'found';
      return true;
    });

    // Plot a custom DivIcon marker and rich interactive popup for each filtered item
    filteredItems.forEach(item => {
      const isLost = item.type === 'lost';
      const isSelected = selectedItem?.id === item.id;

      // Build inline HTML string for the circular pin (? for lost, ✓ for found) + optional pulse ring
      const markerHtml = `
        <div style="position: relative; display: flex; align-items: center; justify-content: center;">
          ${
            isSelected
              ? `<div style="position: absolute; width: 44px; height: 44px; border-radius: 9999px; background: ${
                  isLost ? 'rgba(244, 63, 94, 0.35)' : 'rgba(16, 185, 129, 0.35)'
                }; animation: pulse-ring 2s infinite;"></div>`
              : ''
          }
          <div style="
            width: ${isSelected ? '36px' : '28px'};
            height: ${isSelected ? '36px' : '28px'};
            border-radius: 9999px;
            background-color: ${isLost ? '#f43f5e' : '#10b981'};
            border: 2px solid white;
            box-shadow: 0 4px 10px rgba(0,0,0,0.25);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 11px;
            font-weight: 800;
            transition: all 0.2s ease;
          ">
            ${isLost ? '?' : '✓'}
          </div>
        </div>
      `;

      // Wrap HTML markup in a Leaflet divIcon centered on the pin
      const customIcon = L.divIcon({
        className: 'custom-map-pin',
        html: markerHtml,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -18],
      });

      // Instantiate marker at item's [lat, lng] coordinates
      const marker = L.marker(item.coordinates, { icon: customIcon });

      // Construct DOM element for the Leaflet popup card with action buttons
      const popupContent = document.createElement('div');
      popupContent.className = 'p-1 text-slate-800 font-sans';
      popupContent.innerHTML = `
        <div style="display: flex; gap: 8px; align-items: center; margin-bottom: 6px;">
          <span style="
            font-size: 10px; 
            font-weight: 700; 
            padding: 2px 6px; 
            border-radius: 4px; 
            color: white; 
            background: ${isLost ? '#f43f5e' : '#10b981'};
            text-transform: uppercase;
          ">
            ${item.type}
          </span>
          <span style="font-size: 11px; font-weight: 600; color: #64748b;">${item.category}</span>
        </div>
        <div style="font-weight: 700; font-size: 13px; line-height: 1.2; margin-bottom: 4px;">
          ${item.title}
        </div>
        <div style="font-size: 11px; color: #475569; margin-bottom: 6px;">
          📍 ${item.locationName}
        </div>
        <div style="display: flex; gap: 4px; margin-top: 8px;">
          <button id="popup-view-${item.id}" style="
            flex: 1; 
            background: #f1f5f9; 
            color: #1e293b; 
            border: 1px solid #cbd5e1; 
            padding: 4px 8px; 
            border-radius: 6px; 
            font-size: 11px; 
            font-weight: 600; 
            cursor: pointer;
          ">
            View Details
          </button>
          <button id="popup-claim-${item.id}" style="
            flex: 1; 
            background: ${isLost ? '#10b981' : '#4f46e5'}; 
            color: white; 
            border: none; 
            padding: 4px 8px; 
            border-radius: 6px; 
            font-size: 11px; 
            font-weight: 600; 
            cursor: pointer;
          ">
            ${isLost ? 'Found This!' : 'Claim'}
          </button>
        </div>
      `;

      // Bind popup DOM element to the marker
      marker.bindPopup(popupContent, { maxWidth: 260 });

      // Attach React click handlers once the popup DOM elements mount into Leaflet
      marker.on('popupopen', () => {
        const viewBtn = document.getElementById(`popup-view-${item.id}`);
        const claimBtn = document.getElementById(`popup-claim-${item.id}`);
        if (viewBtn) viewBtn.onclick = () => onSelectItem(item);
        if (claimBtn) claimBtn.onclick = () => onClaimItem(item);
      });

      // Add marker to the markers layer group
      marker.addTo(markersLayer);
    });

    // Draw dashed indigo polylines connecting matched pairs with >= 75% confidence
    if (showMatchLines && matches.length > 0) {
      matches
        .filter(m => m.totalScore >= 75)
        .forEach(match => {
          // Endpoints connecting the lost item pin and found item pin
          const latlngs: [number, number][] = [
            match.lostItem.coordinates,
            match.foundItem.coordinates,
          ];

          // Create dashed indigo polyline
          const line = L.polyline(latlngs, {
            color: '#6366f1',
            weight: 3,
            dashArray: '6, 8',
            opacity: 0.8,
          });

          // Show match confidence and distance tooltip on hover
          line.bindTooltip(
            `⚡ ${match.totalScore}% Match (${match.breakdown.distanceKm} km apart)`,
            { sticky: true, className: 'match-tooltip' }
          );

          // Add vector line to the lines layer group
          line.addTo(linesLayer);
        });
    }

    // Smoothly pan and zoom to selectedItem whenever selection updates
    if (selectedItem) {
      map.flyTo(selectedItem.coordinates, 16, { duration: 1.2 });
    }
  }, [items, matches, filterType, showMatchLines, selectedItem, onSelectItem, onClaimItem]);

  // Reset the camera viewport back to the default campus overview
  useEffect(() => {
    // Skip the first run so the initial camera is not animated
    if (recenterToken === 0) return;
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo(DEFAULT_CENTER, DEFAULT_ZOOM, { duration: 0.8 });
    }
  }, [recenterToken]);

  // Mount point for the Leaflet map canvas
  return <div ref={mapContainerRef} className="w-full h-full" />;
};
