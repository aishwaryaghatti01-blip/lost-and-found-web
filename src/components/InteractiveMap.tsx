// Import React and hooks for DOM refs, map lifecycle effects, and local filter state
import React, { useEffect, useRef, useState } from 'react';
// Import Leaflet geospatial mapping library
import L from 'leaflet';
// Import Item and MatchResult TypeScript interfaces
import { Item, MatchResult } from '../types';
// Import UI icons for floating map controls
import { Filter, Layers, Navigation, Sparkles, MapPin } from 'lucide-react';

// Define props required by InteractiveMap
interface InteractiveMapProps {
  items: Item[]; // All lost and found items to render as map pins
  matches: MatchResult[]; // High-confidence match pairs drawn as dashed vectors
  selectedItem: Item | null; // Currently focused item that triggers smooth flyTo
  onSelectItem: (item: Item) => void; // Callback when user clicks 'View Details' in a pin popup
  onClaimItem: (item: Item) => void; // Callback when user clicks 'Claim' or 'Found This!' in a popup
}

// Render interactive Leaflet campus radar map with custom markers, popups, and match vector lines
export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  items,
  matches,
  selectedItem,
  onSelectItem,
  onClaimItem,
}) => {
  // Ref attached to the underlying map container div
  const mapContainerRef = useRef<HTMLDivElement>(null);
  // Ref storing the singleton Leaflet Map instance across re-renders
  const mapInstanceRef = useRef<L.Map | null>(null);
  // Ref storing the LayerGroup for item pins so they can be cleared/redrawn cleanly
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  // Ref storing the LayerGroup for dashed AI match vector polylines
  const linesLayerRef = useRef<L.LayerGroup | null>(null);

  // Local filter controlling which pin types appear on the map ('all', 'lost', or 'found')
  const [filterType, setFilterType] = useState<'all' | 'lost' | 'found'>('all');
  // Toggle controlling visibility of dashed indigo AI match vector lines
  const [showMatchLines, setShowMatchLines] = useState<boolean>(true);

  // Initialize the Leaflet map instance once on mount and clean up on unmount
  useEffect(() => {
    // Abort if container DOM node isn't ready or map is already initialized
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Default geographic center (Stanford / Silicon Valley campus area)
    const initialCenter: [number, number] = [37.4285, -122.1690];
    // Instantiate Leaflet map with custom zoom control placement
    const map = L.map(mapContainerRef.current, {
      center: initialCenter,
      zoom: 15,
      zoomControl: false,
    });

    // Load clean CartoDB Voyager raster tiles over OpenStreetMap data
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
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

  // Reset camera viewport back to the default campus overview
  const recenterMap = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([37.4285, -122.1690], 15, { duration: 0.8 });
    }
  };

  return (
    <div className="relative w-full h-[650px] rounded-2xl overflow-hidden border border-slate-200 shadow-md">
      {/* Mount point for Leaflet map canvas */}
      <div ref={mapContainerRef} className="w-full h-full" />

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
        onClick={recenterMap}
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
      </div>
    </div>
  );
};
