import { useTranslation } from "react-i18next";
import { useBatchBoost, useBoostScore, useDashboardStats, useSiteStats } from "@capston/core";
import { BatchStatus, BoostStatus } from "@capston/types";
import { BoostProgressModal } from "../components/boost-progress-modal";

export function OverviewPage() {
  const { t } = useTranslation();
  const { progress, start: startBoost, reset: resetBoost } = useBatchBoost();
  const { boostScore, loading: loadingBoost } = useBoostScore();
  const { siteStats, loading: loadingSite } = useSiteStats();
  const { stats, loading: loadingStats } = useDashboardStats();

  if (loadingBoost || loadingSite || loadingStats || !boostScore || !siteStats || !stats) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="text-capston-black/40">{t('overview.kpi.loading')}</div>
      </div>
    );
  }

  // Calcul des métriques - Utilisation des bonnes propriétés de DashboardStats
  const totalPages = siteStats.totalPages + siteStats.totalPosts;
  const totalImages = siteStats.totalImages;
  
  // CORRECTION: utiliser les propriétés correctes de DashboardStats
  const optimizedTitles = stats.totalTitlesBoosted || 0;
  const unoptimizedTitles = Math.max(0, totalPages - optimizedTitles);
  
  const optimizedDescriptions = stats.totalDescriptionsBoosted || 0;
  const unoptimizedDescriptions = Math.max(0, totalPages - optimizedDescriptions);
  
  const optimizedKeywords = stats.totalKeywordsBoosted || 0;
  const unoptimizedKeywords = Math.max(0, totalPages - optimizedKeywords);
  
  const optimizedAlt = stats.totalAltImagesBoosted || 0;
  const unoptimizedAlt = Math.max(0, totalImages - optimizedAlt);
  
  const convertedWebp = stats.totalImagesConverted || 0;
  const unoptimizedWebp = Math.max(0, totalImages - convertedWebp);

  // Score global recalculé à partir des données réelles
  const totalOptimizable = (totalPages * 3) + (totalImages * 2); // 3 metas par page + 2 optimisations par image
  const totalOptimized = optimizedTitles + optimizedDescriptions + optimizedKeywords + optimizedAlt + convertedWebp;
  const overallPercentage = totalOptimizable > 0 ? Math.round((totalOptimized / totalOptimizable) * 100) : 0;

  const goToCockpit = (sub: string) => {
    console.log("goToCockpit", sub);
  };

  const processBulk = (action: string) => {
    if (action === 'all') {
      startBoost();
    }
  };

  const jsonLdMissing = (stats as any).totalJsonLdMissing ?? (stats as any).jsonLdMissing ?? 0;
  const jsonLdApplied = (stats as any).totalJsonLdApplied ?? (stats as any).jsonLdApplied ?? 0;

  return (
    <div className="max-w-7xl max-h-300px mx-auto space-y-5">
      {/* KPI Cards Grid (5 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* Meta Title */}
        <div className="kpi-card border-l-3 border-blue-400" onClick={() => goToCockpit('title')}>
          <div className="flex justify-between items-center mb-2">
            <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest">{t('overview.kpi.titles')}</span>
             <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-400">
               <path d="M4 7V4h16v3M9 20h6M12 4v16"/>
             </svg>
           </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                <span className="text-lg font-black">{optimizedTitles}</span>
              </div>
              <span className="text-[8px] font-black text-gray-400 uppercase">{t('overview.kpi.optimized')}</span>
            </div>
            <div className="flex items-center justify-between border-t border-gray-50 pt-1.5">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-red-400"></div>
                <span className="text-lg font-black">{unoptimizedTitles}</span>
              </div>
              <span className="text-[8px] font-black text-red-500 uppercase">{t('overview.kpi.unoptimized')}</span>
            </div>
          </div>
        </div>

        {/* Meta Description */}
        <div className="kpi-card border-l-3 border-green-400" onClick={() => goToCockpit('desc')}>
          <div className="flex justify-between items-center mb-2">
            <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest">Descriptions</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-400">
              <path d="M3 6h18M3 12h18M3 18h18"/>
            </svg>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                <span className="text-lg font-black">{optimizedDescriptions}</span>
              </div>
              <span className="text-[8px] font-black text-gray-400 uppercase">{t('overview.kpi.optimized')}</span>
            </div>
            <div className="flex items-center justify-between border-t border-gray-50 pt-1.5">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-red-400"></div>
                <span className="text-lg font-black">{unoptimizedDescriptions}</span>
              </div>
              <span className="text-[8px] font-black text-red-500 uppercase">{t('overview.kpi.unoptimized')}</span>
            </div>
          </div>
        </div>

        {/* Key Keywords */}
        <div className="kpi-card border-l-3 border-amber-400" onClick={() => goToCockpit('keywords')}>
          <div className="flex justify-between items-center mb-2">
            <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest">{t('overview.kpi.keywords')}</span>
             <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-400">
               <circle cx="12" cy="12" r="3"/>
               <path d="M19 10c.5-.5.5-1.5 0-2s-1.5-.5-2 0l-5 5-5-5c-.5-.5-1.5-.5-2 0s-.5 1.5 0 2l5 5 5-5z"/>
             </svg>
           </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                <span className="text-lg font-black">{optimizedKeywords}</span>
              </div>
              <span className="text-[8px] font-black text-gray-400 uppercase">{t('overview.kpi.optimized')}</span>
            </div>
            <div className="flex items-center justify-between border-t border-gray-50 pt-1.5">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-red-400"></div>
                <span className="text-lg font-black">{unoptimizedKeywords}</span>
              </div>
              <span className="text-[8px] font-black text-red-500 uppercase">{t('overview.kpi.unoptimized')}</span>
            </div>
          </div>
        </div>

        {/* ALT Images */}
        <div className="kpi-card border-l-3 border-pink-400" onClick={() => goToCockpit('alt')}>
          <div className="flex justify-between items-center mb-2">
            <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest">ALT Images</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-pink-400">
              <rect x="2" y="2" width="20" height="20" rx="2" ry="2"/>
              <circle cx="8.5" cy="8.5" r="2.5"/>
              <path d="M21 15l-5-5-6 6-3-3-4 4"/>
            </svg>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                <span className="text-lg font-black">{optimizedAlt}</span>
              </div>
              <span className="text-[8px] font-black text-gray-400 uppercase">{t('overview.kpi.optimized')}</span>
            </div>
            <div className="flex items-center justify-between border-t border-gray-50 pt-1.5">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-red-400"></div>
                <span className="text-lg font-black">{unoptimizedAlt}</span>
              </div>
              <span className="text-[8px] font-black text-red-500 uppercase">{t('overview.kpi.unoptimized')}</span>
            </div>
          </div>
        </div>

        {/* WebP Performance */}
        <div className="kpi-card border-l-3 border-red-400" onClick={() => goToCockpit('webp')}>
          <div className="flex justify-between items-center mb-2">
            <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest">WebP</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-400">
              <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
            </svg>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                <span className="text-lg font-black">{convertedWebp}</span>
              </div>
              <span className="text-[8px] font-black text-gray-400 uppercase">{t('cockpit.status.converted')}</span>
            </div>
            <div className="flex items-center justify-between border-t border-gray-50 pt-1.5">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-red-400"></div>
                <span className="text-lg font-black">{unoptimizedWebp}</span>
              </div>
              <span className="text-[8px] font-black text-red-500 uppercase">{t('overview.kpi.unoptimized')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* JSON-LD Banner (from plugins_interface.html) */}
      <div className="bg-white rounded-[2rem] border border-black/5 shadow-sm px-6 py-4 flex items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-[#151515] rounded-2xl flex items-center justify-center shrink-0 overflow-hidden">
            <i className="text-[#FDE8A6]"> </i>
          </div>
          <div>
            <p className="text-xs font-black text-[#151515] uppercase tracking-widest">{t('overview.jsonld.title') || 'JSON-LD Structured Data'}</p>
            <p className="text-[10px] text-gray-400 font-bold mt-0.5">
              {t('overview.jsonld.description', { missing: jsonLdMissing, applied: jsonLdApplied }) ||
                `Schema.org markup — ${jsonLdMissing} pages missing · ${jsonLdApplied} applied`}
            </p>
          </div>
        </div>
        <button onClick={() => goToCockpit('jsonld')} className="btn-action bg-[#151515] brand-text-cream border border-[#151515] hover:bg-gray-800 px-6 gap-2 shrink-0">
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5 12h14"></path></svg>
          {t('overview.table.optimize') || 'Manage JSON-LD'}
        </button>
      </div>
      
      {/* Overall Optimization Bar */}
      <div className="bg-white p-4 rounded-2xl border border-black/5 shadow-sm flex flex-col md:flex-row items-center gap-6">
        <div className="flex-1 w-full space-y-2">
          <div className="flex justify-between items-end">
            <div className="flex items-center gap-1.5">
              <div className="p-1 bg-[#151515] rounded-md text-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 3v18h18M18 7V3M12 11V7M6 15v-4M18 15v-8M12 19v-4"/>
                </svg>
              </div>
              <span className="text-[9px] font-black uppercase text-gray-400 tracking-widest">Overall progress</span>
            </div>
            <span className="text-base font-black text-red-500">{overallPercentage}%</span>
           </div>
           <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden shadow-inner p-0.5">
             <div className="h-full bg-red-500 rounded-full progress-fill relative" style={{ width: `${overallPercentage}%` }}>
               <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent"></div>
             </div>
           </div>
         </div>
        <button 
          onClick={() => processBulk('all')} 
          disabled={progress.status === BatchStatus.Running}
          className="bg-green-600 text-white font-black uppercase text-[10px] tracking-[0.15em] px-6 py-2.5 rounded-xl hover:bg-green-700 transition-all shadow-md active:scale-95 whitespace-nowrap flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
           <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
             <path d="M12 3v6l3-3-3-3zM12 21v-6l-3 3 3 3zM5 12H3M21 12h-2M5.5 5.5L4 7M19.5 5.5L21 7M5.5 18.5L4 17M19.5 18.5L21 17"/>
           </svg>
          {t('overview.optimizeEverything')}
         </button>
       </div>

      {/* Priorities & Global Score */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl overflow-hidden border border-black/5 shadow-sm">
          <div className="p-3 border-b border-gray-50 bg-gray-50/50">
            <h4 className="text-[10px] font-black uppercase tracking-widest">{t('overview.topPriorities')}</h4>
          </div>
          <table className="w-full table-fixed">
             <thead>
               <tr className="text-[8px] font-black uppercase text-gray-400 border-b border-gray-50">
                <th className="px-4 py-2 w-1/2 text-left">{t('overview.table.type')}</th>
                <th className="px-4 py-2 w-1/4 text-left">{t('overview.table.count')}</th>
                <th className="px-4 py-2 w-1/4 text-right">{t('overview.table.action')}</th>
               </tr>
             </thead>
             <tbody className="divide-y divide-gray-50">
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-2.5 text-xs font-bold">{t('overview.kpi.unoptimizedTitles')}</td>
                <td className="px-4 py-2.5"><span className="text-red-500 text-xs font-black italic">{unoptimizedTitles}</span></td>
                <td className="px-4 py-2.5 text-right">
                  <button onClick={() => goToCockpit('title')} className="btn-action bg-[#151515] text-[#FDE8A6] px-4 inline-flex hover:scale-105 transition-transform ml-auto">{t('overview.table.optimize')}</button>
                </td>
              </tr>
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-2.5 text-xs font-bold">{t('overview.kpi.unoptimizedDescriptions')}</td>
                <td className="px-4 py-2.5"><span className="text-red-500 text-xs font-black italic">{unoptimizedDescriptions}</span></td>
                <td className="px-4 py-2.5 text-right">
                  <button onClick={() => goToCockpit('desc')} className="btn-action bg-[#151515] text-[#FDE8A6] px-4 inline-flex hover:scale-105 transition-transform ml-auto">{t('overview.table.optimize')}</button>
                </td>
              </tr>
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-2.5 text-xs font-bold">{t('overview.kpi.unoptimizedKeywords')}</td>
                <td className="px-4 py-2.5"><span className="text-red-500 text-xs font-black italic">{unoptimizedKeywords}</span></td>
                <td className="px-4 py-2.5 text-right">
                  <button onClick={() => goToCockpit('keywords')} className="btn-action bg-[#151515] text-[#FDE8A6] px-4 inline-flex hover:scale-105 transition-transform ml-auto">{t('overview.table.optimize')}</button>
                </td>
              </tr>
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-2.5 text-xs font-bold">{t('overview.kpi.unoptimizedAltImages')}</td>
                <td className="px-4 py-2.5"><span className="text-red-500 text-xs font-black italic">{unoptimizedAlt}</span></td>
                <td className="px-4 py-2.5 text-right">
                  <button onClick={() => goToCockpit('alt')} className="btn-action bg-[#151515] text-[#FDE8A6] px-4 inline-flex hover:scale-105 transition-transform ml-auto">{t('overview.table.optimize')}</button>
                </td>
              </tr>
              <tr className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-2.5 text-xs font-bold">{t('overview.kpi.unoptimizedWebpImages')}</td>
                <td className="px-4 py-2.5"><span className="text-red-500 text-xs font-black italic">{unoptimizedWebp}</span></td>
                <td className="px-4 py-2.5 text-right">
                  <button onClick={() => goToCockpit('webp')} className="btn-action bg-[#151515] text-[#FDE8A6] px-4 inline-flex hover:scale-105 transition-transform ml-auto">{t('overview.table.optimize')}</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="bg-[#151515] rounded-2xl p-5 text-white flex flex-col items-center justify-between text-center shadow-xl relative overflow-hidden min-h-[350px]">
          <span className="text-[8px] font-black uppercase tracking-[0.3em] text-[#FDE8A6]">Overall site score</span>
          <div className="relative w-32 h-32 flex items-center justify-center">
            <svg className="w-full h-full rotate-[-90deg] drop-shadow-[0_0_10px_rgba(239,68,68,0.3)]">
              <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="10" fill="transparent" className="text-white/5" />
              <circle 
                cx="64" 
                cy="64" 
                r="56" 
                stroke="currentColor" 
                strokeWidth="10" 
                fill="transparent" 
                strokeDasharray="352" 
                strokeDashoffset={352 - (overallPercentage / 100) * 352}
                className="text-red-500 transition-all duration-1000 ease-out" 
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black tracking-tighter">{overallPercentage}%</span>
            </div>
          </div>
          <div className="flex flex-col items-center gap-3 w-full">
            <div className="bg-red-500 text-white px-4 py-1 rounded-lg text-[9px] font-black uppercase tracking-[0.15em] shadow-md">
              {overallPercentage < 50 ? "ALERT" : overallPercentage < 75 ? "WARNING" : "GOOD"}
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 w-full border-t border-white/10 pt-4">
              <div className="flex items-center gap-1.5 justify-start">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                <span className="text-[7px] font-bold text-gray-400 uppercase tracking-tighter">Top</span>
              </div>
              <div className="flex items-center gap-1.5 justify-start">
                <div className="w-1.5 h-1.5 rounded-full bg-[#D3DEFF]"></div>
                <span className="text-[7px] font-bold text-gray-300 uppercase tracking-tighter">Acceptable</span>
              </div>
              <div className="flex items-center gap-1.5 justify-start">
                <div className="w-1.5 h-1.5 rounded-full bg-[#FF9EBD]"></div>
                <span className="text-[7px] font-bold text-gray-400 uppercase tracking-tighter">Low</span>
              </div>
              <div className="flex items-center gap-1.5 justify-start">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                <span className="text-[7px] font-bold text-gray-400 uppercase tracking-tighter text-red-500">Alert</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Boost Progress Modal */}
      {progress.status !== BatchStatus.Idle && (
        <BoostProgressModal
          progress={progress}
          onClose={resetBoost}
          onRetry={startBoost}
        />
      )}
    </div>
  );
}