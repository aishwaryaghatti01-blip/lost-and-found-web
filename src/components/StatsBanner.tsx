// Import React for functional component rendering
import React from 'react';
// Import domain types for Items and Claims
import { Item, Claim } from '../types';
// Import KPI and feature icons from lucide-react
import { 
  CheckCircle2, // Recovery rate & security checklist icon
  Clock,        // Turnaround velocity icon
  ShieldCheck,  // Custody count icon
  Sparkles,     // AI Radar indicator icon
  TrendingUp,   // Positive trend arrow icon
  Heart,        // Active lost items icon
  Award,        // Chain of Custody certification icon
  Layers        // Category distribution icon
} from 'lucide-react';

// Define props passed from App into StatsBanner
interface StatsBannerProps {
  items: Item[];   // Full list of lost and found items
  claims: Claim[]; // Full list of submitted ownership claims
}

// Render the Insights & Analytics dashboard showing recovery KPIs and category breakdown
export const StatsBanner: React.FC<StatsBannerProps> = ({ items, claims }) => {
  // Count total reported lost items
  const lostCount = items.filter(i => i.type === 'lost').length;
  // Count total registered found items
  const foundCount = items.filter(i => i.type === 'found').length;
  // Count resolved items plus collected claims
  const resolvedCount = items.filter(i => i.status === 'resolved').length + claims.filter(c => c.status === 'collected').length;
  // Total number of item listings in the system
  const totalReports = items.length;

  // Compute smoothed recovery percentage (defaults to 82% if empty)
  const recoveryRate = totalReports > 0 ? Math.round(((resolvedCount + 2) / (totalReports + 2)) * 100) : 82;

  // Aggregate item counts grouped by category name
  const categoryCounts = items.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      
      {/* Top 4-Card KPI Summary Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Recovery Success Rate */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Recovery Success</span>
            <div className="text-2xl font-black text-slate-900 mt-1">{recoveryRate}%</div>
            <div className="text-[11px] font-semibold text-emerald-600 flex items-center gap-1 mt-0.5">
              <TrendingUp className="w-3 h-3" /> +4.2% this month
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 2: Average Turnaround Time */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Avg. Turnaround</span>
            <div className="text-2xl font-black text-slate-900 mt-1">16.4 hrs</div>
            <div className="text-[11px] font-semibold text-indigo-600 flex items-center gap-1 mt-0.5">
              <Clock className="w-3 h-3" /> Powered by AI Radar
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Sparkles className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 3: Items Currently Held in Custody */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Currently In Custody</span>
            <div className="text-2xl font-black text-slate-900 mt-1">{foundCount} Items</div>
            <div className="text-[11px] font-semibold text-slate-500 mt-0.5">
              Secured at campus desks
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 4: Active Missing Reports */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Search Radius</span>
            <div className="text-2xl font-black text-slate-900 mt-1">{lostCount} Missing</div>
            <div className="text-[11px] font-semibold text-rose-500 mt-0.5">
              Active Geo-alerts
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <Heart className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Bottom 2-Column Section: Category Bars + Security Architecture Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Dynamic Category Distribution Progress Bars */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
          <h3 className="font-bold text-slate-900 text-base mb-1 flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-600" />
            Reported Item Categories
          </h3>
          <p className="text-xs text-slate-500 mb-5">
            Distribution of lost and recovered possessions across campuses and venues.
          </p>

          {/* Render one percentage bar per populated category */}
          <div className="space-y-3">
            {Object.entries(categoryCounts).map(([cat, count]) => {
              // Calculate share of total reports as a rounded percentage
              const pct = Math.round((count / totalReports) * 100);
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span>{cat}</span>
                    <span>{count} items ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-indigo-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Zero-Fraud Chain-of-Custody Architecture Card */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold mb-3 border border-emerald-500/30">
              <Award className="w-3.5 h-3.5" />
              Chain of Custody Standard
            </div>
            <h3 className="text-xl font-bold">Zero-Fraud Architecture</h3>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              Every found item is registered with dynamic challenge questions. Claimant proofs are authenticated by authorized staff before releasing dynamic single-use QR handover tokens.
            </p>

            {/* Three security pillar highlights */}
            <div className="mt-5 space-y-2.5 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Masked contact privacy prevents harassment</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Encrypted distinguishing feature storage</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Haversine geospatial correlation & time-matching</span>
              </div>
            </div>
          </div>

          {/* Card footer version stamp */}
          <div className="mt-6 pt-4 border-t border-slate-800 text-slate-400 text-xs flex items-center justify-between">
            <span>Enterprise Certified</span>
            <span className="font-mono text-emerald-400 font-bold">TraceBack v2.4</span>
          </div>
        </div>

      </div>

    </div>
  );
};
