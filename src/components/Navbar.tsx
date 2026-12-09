// Import React for functional component typing
import React from 'react';
// Import navigation, badge, and CTA icons from lucide-react
import { 
  Search,       // Brand logo & All Items tab icon
  MapPin,       // Map Radar tab icon
  Sparkles,     // AI Matches tab icon
  ShieldCheck,  // Verification & Claims tab icon
  BarChart3,    // Insights tab icon
  PlusCircle,   // Found reporting CTA icon
  CheckCircle2, // Retained icon import
  Radio,        // Lost reporting CTA pulsing icon
  DollarSign    // Plans & Pricing button icon
} from 'lucide-react';
// Import ItemType union ('lost' | 'found') for report modal callback typing
import { ItemType } from '../types';

// Define props expected by the top Navbar component
interface NavbarProps {
  activeTab: 'feed' | 'map' | 'matches' | 'claims' | 'stats'; // Currently selected page view
  setActiveTab: (tab: 'feed' | 'map' | 'matches' | 'claims' | 'stats') => void; // Tab switcher callback
  matchesCount: number; // Badge count for detected AI cross-matches
  pendingClaimsCount: number; // Badge count for claims needing verification review
  onOpenReportModal: (defaultType: ItemType) => void; // Opens ReportModal in 'lost' or 'found' mode
  onOpenPricing: () => void; // Opens PricingModal commercial hub
}

// Render sticky glassmorphic navigation header with desktop tabs, mobile tab strip, and action CTAs
export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  matchesCount,
  pendingClaimsCount,
  onOpenReportModal,
  onOpenPricing,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo & Live Radar Status Pill */}
          <div className="flex items-center gap-3">
            {/* Clicking the logo resets navigation to the main items feed */}
            <div 
              onClick={() => setActiveTab('feed')}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              {/* Gradient square icon emblem */}
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-indigo-200 group-hover:scale-105 transition-transform">
                <Search className="w-5 h-5 text-white" />
              </div>
              {/* Wordmark and subtitle */}
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xl font-bold tracking-tight text-slate-900">Found<span className="text-indigo-600">It!</span></span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded border border-indigo-200/50">PRO</span>
                </div>
                <p className="text-xs text-slate-500 hidden sm:block">Intelligent Recovery Network</p>
              </div>
            </div>

            {/* Animated green live beacon badge on large viewports */}
            <div className="hidden lg:flex items-center gap-1.5 ml-4 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/60 text-emerald-700 text-xs font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Radar Active
            </div>
          </div>

          {/* Desktop Navigation Tab Switcher */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl border border-slate-200/60">
            {/* Tab 1: All Items Feed */}
            <button
              onClick={() => setActiveTab('feed')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'feed'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <Search className="w-4 h-4 text-slate-500" />
              All Items
            </button>

            {/* Tab 2: Geospatial Map Radar */}
            <button
              onClick={() => setActiveTab('map')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'map'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <MapPin className="w-4 h-4 text-emerald-500" />
              Map Radar
            </button>

            {/* Tab 3: AI Cross-Matches with live count badge */}
            <button
              onClick={() => setActiveTab('matches')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all relative ${
                activeTab === 'matches'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <Sparkles className="w-4 h-4 text-indigo-500" />
              AI Matches
              {matchesCount > 0 && (
                <span className="ml-1 bg-indigo-600 text-white text-[11px] font-bold px-1.5 py-0.2 rounded-full">
                  {matchesCount}
                </span>
              )}
            </button>

            {/* Tab 4: Verification & Claims with pending review badge */}
            <button
              onClick={() => setActiveTab('claims')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all relative ${
                activeTab === 'claims'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-blue-500" />
              Verification & Claims
              {pendingClaimsCount > 0 && (
                <span className="ml-1 bg-amber-500 text-white text-[11px] font-bold px-1.5 py-0.2 rounded-full">
                  {pendingClaimsCount}
                </span>
              )}
            </button>

            {/* Tab 5: Analytics & Recovery Insights */}
            <button
              onClick={() => setActiveTab('stats')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === 'stats'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-purple-500" />
              Insights
            </button>
          </nav>

          {/* Header Action CTAs: Pricing, Report Lost, Report Found */}
          <div className="flex items-center gap-2">
            {/* Open Commercial Plans & Pricing modal */}
            <button
              onClick={onOpenPricing}
              className="flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-bold rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200/80 transition-colors shadow-2xs"
            >
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
              <span>Plans & Pricing</span>
            </button>

            {/* Open 3-step report modal defaulting to Lost */}
            <button
              onClick={() => onOpenReportModal('lost')}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition-colors shadow-2xs"
            >
              <Radio className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
              I Lost Something
            </button>

            {/* Open 3-step report modal defaulting to Found */}
            <button
              onClick={() => onOpenReportModal('found')}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-200"
            >
              <PlusCircle className="w-4 h-4" />
              I Found Something
            </button>
          </div>

        </div>

        {/* Compact Mobile Tab Strip visible below md breakpoint */}
        <div className="md:hidden flex items-center justify-around py-2 border-t border-slate-100 overflow-x-auto text-xs">
          <button 
            onClick={() => setActiveTab('feed')}
            className={`px-2 py-1 rounded ${activeTab === 'feed' ? 'font-bold text-indigo-600' : 'text-slate-600'}`}
          >
            All Items
          </button>
          <button 
            onClick={() => setActiveTab('map')}
            className={`px-2 py-1 rounded ${activeTab === 'map' ? 'font-bold text-emerald-600' : 'text-slate-600'}`}
          >
            Map
          </button>
          <button 
            onClick={() => setActiveTab('matches')}
            className={`px-2 py-1 rounded ${activeTab === 'matches' ? 'font-bold text-indigo-600' : 'text-slate-600'}`}
          >
            Matches ({matchesCount})
          </button>
          <button 
            onClick={() => setActiveTab('claims')}
            className={`px-2 py-1 rounded ${activeTab === 'claims' ? 'font-bold text-blue-600' : 'text-slate-600'}`}
          >
            Claims ({pendingClaimsCount})
          </button>
          <button 
            onClick={() => setActiveTab('stats')}
            className={`px-2 py-1 rounded ${activeTab === 'stats' ? 'font-bold text-purple-600' : 'text-slate-600'}`}
          >
            Insights
          </button>
        </div>

      </div>
    </header>
  );
};
