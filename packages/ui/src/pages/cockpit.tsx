import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useCockpit } from "@capston/core";
import { CockpitTab, CockpitFilter, BoostStatus } from "@capston/types";

export function CockpitPage() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState(CockpitTab.Titles);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const {
    items,
    filter,
    setFilter,
    selectedIds,
    toggleSelect,
    toggleSelectAll,
    actions,
    loading,
    processingItemId,
  } = useCockpit(activeTab);

  const tabMapping: Record<string, CockpitTab> = {
    'title': CockpitTab.Titles,
    'desc': CockpitTab.Descriptions,
    'keywords': CockpitTab.Keywords,
    'alt': CockpitTab.Alt,
    'webp': CockpitTab.Webp,
    'jsonld': CockpitTab.JsonLd, // <-- ajout
  };

  const reverseTabMapping: Record<CockpitTab, string> = {
    [CockpitTab.Titles]: 'title',
    [CockpitTab.Descriptions]: 'desc',
    [CockpitTab.Keywords]: 'keywords',
    [CockpitTab.Alt]: 'alt',
    [CockpitTab.Webp]: 'webp',
    [CockpitTab.JsonLd]: 'jsonld', // <-- ajout
  };

  const subSection = reverseTabMapping[activeTab] || 'title';

  const changeSubSection = (val: string) => {
    setActiveTab(tabMapping[val]);
    setCurrentPage(1);
  };

  const getStatusStyle = (status: BoostStatus) => {
    switch(status) {
      case BoostStatus.Applied:
        return "bg-green-50 text-green-600 border border-green-100 shadow-md";
      case BoostStatus.Boosted:
        return "bg-cream-100 text-cream-700 border border-cream-200 shadow-md";
      case BoostStatus.Pending:
        return "bg-blue-50 text-blue-600 border border-blue-100 shadow-md";
      case BoostStatus.NotBoosted:
        return "bg-red-600 text-white border-red-700 shadow-md font-black";
      default:
        return "bg-gray-100 text-gray-400 shadow-sm";
    }
  };

  const getStatusLabel = (status: BoostStatus, isWebp: boolean = false) => {
    if (isWebp) {
      if (status === BoostStatus.Applied) return t('cockpit.status.converted');
      if (status === BoostStatus.Boosted) return t('cockpit.status.generated');
      if (status === BoostStatus.NotBoosted) return t('cockpit.status.unprocessed');
      return t('cockpit.status.waiting');
    }
    if (status === BoostStatus.Applied) return t('cockpit.status.applied');
    if (status === BoostStatus.Boosted) return t('cockpit.status.generated');
    if (status === BoostStatus.Pending) return t('cockpit.status.pending');
    return t('cockpit.status.notBoosted');
  };

  const getColumnTitle = () => {
    if (subSection === 'alt') return 'Initial Alt';
    if (subSection === 'webp') return 'Initial Size';
    if (subSection === 'title') return 'Initial Title';
    if (subSection === 'desc') return 'Initial Desc.';
    if (subSection === 'keywords') return 'Initial Tags';
    if (subSection === 'jsonld') return 'Current Schema'; // <-- ajout
    return '';
  };

  const getPageDisplay = (item: any) => {
    return item.urlPage || `Page ${item.idPage || ''}`;
  };

  const getItemType = (item: any) => {
    if (subSection === 'title') return 'Meta Title';
    if (subSection === 'desc') return 'Meta Description';
    if (subSection === 'keywords') return 'Meta Keywords';
    if (subSection === 'jsonld') return 'JSON‑LD';
    return 'Content';
  };

  const getItemDate = (item: any) => {
    if (item.createdAt) {
      return new Date(item.createdAt).toLocaleDateString('fr-FR');
    }
    return '12/03/24';
  };

  const getFileName = (item: any) => {
    if (item.imageUrl) {
      const parts = item.imageUrl.split('/');
      return parts[parts.length - 1];
    }
    return `image_${item.idImage || item.id}.jpg`;
  };

  const getFileFormat = (item: any) => {
    if (subSection === 'webp' && item.status === BoostStatus.Applied) {
      return 'webp';
    }
    return 'jpg';
  };

  const getFormattedOriginalSize = (item: any) => {
    if (item.originalSize) {
      if (item.originalSize < 1024 * 1024) {
        return `${(item.originalSize / 1024).toFixed(1)} KB`;
      }
      return `${(item.originalSize / (1024 * 1024)).toFixed(1)} MB`;
    }
    return '2.5 MB';
  };

  const getFormattedCompressedSize = (item: any) => {
    if (item.compressedSize) {
      if (item.compressedSize < 1024 * 1024) {
        return `${(item.compressedSize / 1024).toFixed(1)} KB`;
      }
      return `${(item.compressedSize / (1024 * 1024)).toFixed(1)} MB`;
    }
    return '0.5 MB';
  };

  const getCompressionGain = (item: any) => {
    if (item.originalSize && item.compressedSize && item.originalSize > 0) {
      const gain = Math.round((1 - item.compressedSize / item.originalSize) * 100);
      return gain;
    }
    return 75;
  };

  const filteredItems = items.filter(item => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'generated') return item.status === BoostStatus.Boosted;
    if (filterStatus === 'unprocessed') return item.status === BoostStatus.NotBoosted;
    if (filterStatus === 'applied') return item.status === BoostStatus.Applied;
    if (filterStatus === 'unapplied') return item.status === BoostStatus.Pending;
    return true;
  });

  const totalPages = Math.ceil(filteredItems.length / itemsPerPage) || 1;
  const paginatedItems = filteredItems.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const selectedCount = filteredItems.filter(item => selectedIds.has(item.id)).length;

  const prevPage = () => { if (currentPage > 1) setCurrentPage(currentPage - 1); };
  const nextPage = () => { if (currentPage < totalPages) setCurrentPage(currentPage + 1); };

  const handleToggleAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    toggleSelectAll();
  };

  const processBulk = (action: string) => {
    if (action === 'generate') actions.generateSelected();
    if (action === 'apply') actions.applySelected();
    if (action === 'unapply') actions.unapplySelected();
  };

  const hasValidSuggestion = (item: any) => {
    return item.suggestedValue && item.suggestedValue.trim() !== '';
  };

  const canGenerate = (status: BoostStatus) => {
    return status === BoostStatus.NotBoosted;
  };

  const canApply = (status: BoostStatus, hasSuggestion: boolean) => {
    return (status === BoostStatus.Boosted && hasSuggestion) || status === BoostStatus.Pending;
  };

  const canUnapply = (status: BoostStatus) => {
    return status === BoostStatus.Applied;
  };

  // Spinner component
  const Spinner = () => (
    <svg className="animate-spin h-3 w-3 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );

  if (loading && items.length === 0) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="text-capston-black/40">Chargement...</div>
      </div>
    );
  }

  const isImageSubSection = subSection === 'alt' || subSection === 'webp';
  const isMetaSubSection = ['title', 'desc', 'keywords', 'jsonld'].includes(subSection); // <-- ajout jsonld
  const isWebpSubSection = subSection === 'webp';
  const isKeywordSubSection = subSection === 'keywords';
  
  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="flex gap-6 border-b border-black/10 pb-px">
        <button 
          onClick={() => changeSubSection('title')} 
          className={`pb-3 px-1 font-black uppercase text-[10px] tracking-[0.15em] transition-all relative outline-none ${subSection === 'title' ? 'text-[#151515]' : 'text-gray-400 hover:text-gray-600'}`}
        >
          {t('cockpit.tabs.titles')}
           {subSection === 'title' && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#151515] rounded-t-full"></div>}
         </button>
         <button 
           onClick={() => changeSubSection('desc')} 
           className={`pb-3 px-1 font-black uppercase text-[10px] tracking-[0.15em] transition-all relative outline-none ${subSection === 'desc' ? 'text-[#151515]' : 'text-gray-400 hover:text-gray-600'}`}
         >
          {t('cockpit.tabs.descriptions')}
           {subSection === 'desc' && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#151515] rounded-t-full"></div>}
         </button>
         <button 
           onClick={() => changeSubSection('keywords')} 
           className={`pb-3 px-1 font-black uppercase text-[10px] tracking-[0.15em] transition-all relative outline-none ${subSection === 'keywords' ? 'text-[#151515]' : 'text-gray-400 hover:text-gray-600'}`}
         >
          {t('cockpit.tabs.keywords')}
           {subSection === 'keywords' && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#151515] rounded-t-full"></div>}
         </button>
         <button 
           onClick={() => changeSubSection('alt')} 
           className={`pb-3 px-1 font-black uppercase text-[10px] tracking-[0.15em] transition-all relative outline-none ${subSection === 'alt' ? 'text-[#151515]' : 'text-gray-400 hover:text-gray-600'}`}
         >
          {t('cockpit.tabs.alt')}
           {subSection === 'alt' && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#151515] rounded-t-full"></div>}
         </button>
         <button 
           onClick={() => changeSubSection('webp')} 
           className={`pb-3 px-1 font-black uppercase text-[10px] tracking-[0.15em] transition-all relative outline-none ${subSection === 'webp' ? 'text-[#151515]' : 'text-gray-400 hover:text-gray-600'}`}
         >
          {t('cockpit.tabs.webp')}
           {subSection === 'webp' && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#151515] rounded-t-full"></div>}
         </button>
         {/* --- NOUVEAU : onglet JSON‑LD --- */}
         <button 
           onClick={() => changeSubSection('jsonld')} 
           className={`pb-3 px-1 font-black uppercase text-[10px] tracking-[0.15em] transition-all relative outline-none ${subSection === 'jsonld' ? 'text-[#151515]' : 'text-gray-400 hover:text-gray-600'}`}
         >
          JSON‑LD
           {subSection === 'jsonld' && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#151515] rounded-t-full"></div>}
         </button>
       </div>

      {/* JSON-LD Banner (identique à celui du dashboard) */}
      <div className="bg-white rounded-[2rem] border border-black/5 shadow-sm px-6 py-4 flex items-center justify-between gap-6 mt-4">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-[#151515] rounded-2xl flex items-center justify-center shrink-0 overflow-hidden">
            <i className="text-[#FDE8A6]"> </i>
          </div>
          <div>
            <p className="text-xs font-black text-[#151515] uppercase tracking-widest">{t('cockpit.jsonld.title') || 'JSON-LD Structured Data'}</p>
            <p className="text-[10px] text-gray-400 font-bold mt-0.5">
              {t('cockpit.jsonld.description') || 'Schema.org markup — some pages missing'}
            </p>
          </div>
        </div>
        <button onClick={() => console.log('Open JSON-LD manager')} className="btn-action bg-[#151515] text-[#FDE8A6] border border-[#151515] hover:bg-gray-800 px-6 gap-2 shrink-0">
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M5 12h14"></path></svg>
          {t('cockpit.actions.manageJsonLd') || t('cockpit.actions.apply') || 'Manage JSON-LD'}
        </button>
      </div>

      {/* Filter and Batch Actions */}
      <div className="flex flex-wrap justify-between items-center bg-white p-4 rounded-2xl border border-black/5 shadow-sm gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100">
            <span className="text-[11px] font-bold text-gray-500">{selectedCount} {t('cockpit.selectedItems')}</span>
          </div>
          {selectedCount > 0 && (
            <div className="flex gap-2">
              <button 
                onClick={() => processBulk('generate')} 
                disabled={loading}
                className="btn-action bg-white text-[#151515] border border-gray-300 hover:bg-gray-50 shadow-sm px-4 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? <Spinner /> : null}
                {isWebpSubSection ? t('cockpit.batch.convert') : t('cockpit.batch.generate')}
              </button>
              
              {/* Show Apply/Unapply only when NOT in keywords section */}
              {!isKeywordSubSection && (
                <>
                  <button 
                    onClick={() => processBulk('apply')} 
                    disabled={loading}
                    className="btn-action bg-green-500 text-white border border-green-600 hover:bg-green-600 shadow-sm px-4 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? <Spinner /> : null}
                    {t('cockpit.actions.apply')}
                  </button>

                  {/* For WebP the operation is irreversible — do not show a restore/unapply button in batch actions */}
                  {!isWebpSubSection && (
                    <button 
                      onClick={() => processBulk('unapply')} 
                      disabled={loading}
                      className="btn-action bg-red-500 text-white border border-red-600 hover:bg-red-600 shadow-sm px-4 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? <Spinner /> : null}
                      {t('cockpit.actions.unapply')}
                    </button>
                  )}
                </>
              )}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <label className="text-[9px] font-black uppercase text-gray-400 tracking-widest">Filter :</label>
          <label className="sr-only">{t('cockpit.filter.label')}</label>
           <div className="relative">
             <select 
               value={filterStatus} 
               onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}
               className="appearance-none bg-gray-50 border border-black/5 rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-tight outline-none focus:ring-2 focus:ring-[#D3DEFF] cursor-pointer min-w-[140px] pr-8"
             >
              <option value="all">{t('cockpit.filter.options.all')}</option>
              <option value="generated">{isWebpSubSection ? t('cockpit.filter.options.converted') : t('cockpit.filter.options.generated')}</option>
              <option value="unprocessed">{t('cockpit.filter.options.unprocessed')}</option>
              <option value="applied">{t('cockpit.filter.options.applied')}</option>
              <option value="unapplied">{t('cockpit.filter.options.unapplied')}</option>
             </select>
            <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 9 6 6 6-6"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="mb-6 overflow-x-auto">
        <table className="w-full border-separate border-spacing-y-1.5">
          <thead>
            <tr>
              <th className="px-4 py-2 w-12 align-middle bg-[#D3DEFF] first:rounded-l-xl shadow-sm text-center">
                <input 
                  type="checkbox" 
                  onChange={handleToggleAll}
                  checked={selectedCount === filteredItems.length && filteredItems.length > 0}
                  className="w-4 h-4 rounded border-gray-300 text-[#151515] focus:ring-[#FDE8A6]"
                />
              </th>
              {isImageSubSection && (
                <th className="px-4 py-2 w-24 text-[9px] font-black uppercase tracking-[0.2em] bg-[#D3DEFF] shadow-sm">{t('cockpit.table.preview')}</th>
              )}
              {isMetaSubSection && (
                <th className="px-4 py-2 w-48 text-[9px] font-black uppercase tracking-[0.2em] bg-[#D3DEFF] shadow-sm">{t('cockpit.table.page')}</th>
              )}
              <th className="px-4 py-2 w-36 text-[9px] font-black uppercase tracking-[0.2em] bg-[#D3DEFF] shadow-sm">
                {isMetaSubSection ? t('cockpit.table.date') : t('cockpit.table.file')}
              </th>
              <th className="px-4 py-2 w-32 text-[9px] font-black uppercase tracking-[0.2em] bg-[#D3DEFF] shadow-sm text-left">
                 {getColumnTitle()}
               </th>
               <th className="px-4 py-2 w-[380px] text-[9px] font-black uppercase tracking-[0.2em] bg-[#D3DEFF] text-right last:rounded-r-xl shadow-sm">
                {t('cockpit.table.analysisActions')}
               </th>
             </tr>
           </thead>
           <tbody>
            {paginatedItems.map((item) => {
              const itemStatus = item.status as BoostStatus;
              const hasSuggestion = hasValidSuggestion(item);
              const fileName = getFileName(item);
              const fileFormat = getFileFormat(item);
              const isProcessingItem = processingItemId === item.id || processingItemId === 'batch';
              
              return (
                <tr key={item.id} className="group">
                  <td className="p-3 align-middle bg-white first:rounded-l-xl shadow-sm border-y border-l border-black/5">
                    <div className="flex justify-center">
                      <input 
                        type="checkbox" 
                        checked={selectedIds.has(item.id)}
                        onChange={() => toggleSelect(item.id)}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                    </div>
                  </td>
                  
                  {isImageSubSection && (
                    <td className="p-3 align-middle bg-white shadow-sm border-y border-black/5">
                      <div className="w-10 h-10 bg-gray-50 rounded-xl overflow-hidden border border-gray-200 flex items-center justify-center relative shadow-sm mx-auto transition-transform group-hover:scale-105">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt="" className="w-full h-full object-cover" onError={(e) => {
                            (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="%23999" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="2.5"/><path d="M21 15l-5-5-6 6-3-3-4 4"/></svg>';
                          }} />
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-300">
                            <rect x="2" y="2" width="20" height="20" rx="2" ry="2"/>
                            <circle cx="8.5" cy="8.5" r="2.5"/>
                            <path d="M21 15l-5-5-6 6-3-3-4 4"/>
                          </svg>
                        )}
                      </div>
                    </td>
                  )}
                  
                  {isMetaSubSection && (
                    <td className="p-3 align-middle bg-white shadow-sm border-y border-black/5">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[8px] font-black text-blue-500 uppercase tracking-tighter">
                          {getItemType(item)}
                        </span>
                        <span className="text-[11px] font-bold text-[#151515] truncate">
                          {getPageDisplay(item)}
                        </span>
                      </div>
                    </td>
                  )}
                  
                  <td className="p-3 align-middle bg-white shadow-sm border-y border-black/5">
                    {isImageSubSection ? (
                      <div>
                        <p className="font-bold text-xs mb-0.5 truncate max-w-[120px]">{fileName}</p>
                        <div className="flex gap-1.5 items-center">
                          <span className="text-[8px] font-black uppercase text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">
                            {fileFormat}
                          </span>
                          <span className={`text-[8px] font-black tracking-tighter ${fileFormat === 'webp' ? 'text-green-600' : 'text-gray-300'}`}>
                            {fileFormat === 'webp' ? 'lightweight' : 'heavy'}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <p className="text-xs font-bold">{getItemDate(item)}</p>
                        <p className="text-[8px] font-bold text-gray-400 uppercase">{/* Published label */}{t('cockpit.published')}</p>
                      </div>
                    )}
                  </td>
                  
                  <td className="p-3 align-middle bg-white shadow-sm border-y border-black/5">
                    <p className="text-[10px] font-bold italic text-gray-400 leading-relaxed line-clamp-2 max-w-[150px]">
                      {item.originalValue || t('cockpit.none')}
                    </p>
                    {isWebpSubSection && (
                      <p className="text-xs font-bold text-[#151515]">{getFormattedOriginalSize(item)}</p>
                    )}
                  </td>
                  
                  <td className="p-3 align-middle bg-white last:rounded-r-xl shadow-sm border-y border-r border-black/5 text-right">
                    <div className="relative bg-[#FEEFBC] border border-black/10 rounded-xl p-3 flex flex-col shadow-md w-full h-[150px] overflow-hidden">
                      <div className={`status-tag absolute top-0 right-0 px-2 py-0.5 text-[7px] font-black uppercase tracking-[0.12em] flex items-center gap-1 shadow-md z-10 rounded-bl-lg border-l border-b border-black/5 ${getStatusStyle(itemStatus)}`}>
                        <div className="w-1 h-1 rounded-full bg-current"></div>
                        <span>{getStatusLabel(itemStatus, isWebpSubSection)}</span>
                      </div>
                      
                      <div className="flex-1 flex flex-col pt-0.5 overflow-hidden">
                        {!isWebpSubSection ? (
                          // Si c'est JSON‑LD, on affiche le rendu spécifique
                          subSection === 'jsonld' ? (
                            <div className="space-y-1.5 flex flex-col h-full">
                              <div className="flex items-center gap-2">
                                <div className="w-5 h-5 bg-[#151515] rounded-lg flex items-center justify-center overflow-hidden shrink-0">
                                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-[#FDE8A6]">
                                    <path d="M5 12h14M12 5v14"/>
                                  </svg>
                                </div>
                                <span className="text-[8px] font-black text-gray-500 uppercase tracking-widest">JSON‑LD Schema</span>
                                <span className="text-[7px] font-black bg-[#151515] text-[#FDE8A6] px-1.5 py-0.5 rounded uppercase tracking-wider ml-auto">
                                  {item.schemaType || 'Article'}
                                </span>
                              </div>
                              {item.status === BoostStatus.NotBoosted ? (
                                <div className="flex items-center gap-2 bg-red-50/60 p-2 rounded-xl border border-red-100 border-dashed flex-1">
                                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-400 shrink-0">
                                    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                                  </svg>
                                  <span className="text-[10px] font-black text-red-500 uppercase tracking-tighter">Not generated</span>
                                </div>
                              ) : (
                                <div className="bg-[#151515] rounded-xl p-2 flex-1 overflow-y-auto">
                                  <pre className="font-mono text-[8px] leading-relaxed whitespace-pre-wrap" style={{color: 'rgba(253,232,166,0.85)'}}>
                                    {item.suggestedValue || '{}'}
                                  </pre>
                                </div>
                              )}
                            </div>
                          ) : (
                            // Rendu pour Titles, Descriptions, Keywords
                            <div className="space-y-1.5 flex flex-col h-full">
                              <div className="flex items-center gap-1.5">
                                <div className="p-0.5 bg-[#D3DEFF] rounded shadow-sm">
                                  <svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-900">
                                    <path d="M12 3v6l3-3-3-3zM12 21v-6l-3 3 3 3zM5 12H3M21 12h-2M5.5 5.5L4 7M19.5 5.5L21 7M5.5 18.5L4 17M19.5 18.5L21 17"/>
                                  </svg>
                                </div>
                                <span className="text-[7px] font-black text-gray-500 uppercase tracking-widest">Capston AI Suggestion</span>
                              </div>
                              <div className="bg-white/80 p-2 rounded-lg border border-black/5 border-dashed shadow-inner flex-1 overflow-y-auto relative group/suggestion">
                                <p className={`text-[9px] leading-snug pr-6 ${item.status === BoostStatus.NotBoosted ? 'text-red-600 font-normal italic' : 'text-[#151515] font-semibold italic'}`}>
                                  {item.suggestedValue || t('cockpit.actions.generatePrompt')}
                                </p>
                              </div>
                            </div>
                          )
                        ) : (
                          // Rendu WebP
                          <div className="flex flex-col h-full space-y-1.5">
                            {(itemStatus === BoostStatus.Applied || itemStatus === BoostStatus.Boosted) && (
                              <div className="flex flex-col h-full space-y-1.5">
                                <div className="flex justify-between items-center bg-white/40 px-1.5 py-1 rounded-lg border border-black/5 shrink-0">
                                  <p className="text-[8px] font-black text-[#151515] truncate flex-1 pr-1">
                                    {fileName.split('.')[0] + '.webp'}
                                  </p>
                                  <span className="text-[6px] bg-[#151515] text-[#FDE8A6] px-1 py-0.5 rounded font-black uppercase tracking-widest">WEBP</span>
                                </div>
                                <div className="flex gap-3 flex-1 min-h-0 items-center">
                                  <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center border border-black/5 relative shadow-inner shrink-0">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-green-200">
                                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                                      <polyline points="14 2 14 8 20 8"/>
                                      <path d="M12 18v-4"/>
                                      <path d="M8 16h5"/>
                                    </svg>
                                    <div className="absolute -bottom-1 -right-1">
                                      <div className="bg-green-500 rounded-full p-0.5 shadow-md">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="6" height="6" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                          <polyline points="20 6 9 17 4 12"/>
                                        </svg>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex-1">
                                    <div className="bg-white/60 p-1.5 rounded-lg border border-black/5 shadow-sm flex flex-col items-start gap-0 overflow-hidden">
                                      <span className="text-[9px] font-black text-[#151515] whitespace-nowrap">
                                        Final : {getFormattedCompressedSize(item)}
                                      </span>
                                      <span className="text-[8px] font-black text-green-600 whitespace-nowrap">
                                        -{getCompressionGain(item)}%
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}
                            {itemStatus === BoostStatus.NotBoosted && (
                              <div className="flex items-center gap-2 bg-red-50/50 p-2 rounded-lg border border-red-100 border-dashed h-full">
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-400">
                                  <circle cx="12" cy="12" r="10"/>
                                  <line x1="12" y1="8" x2="12" y2="12"/>
                                  <line x1="12" y1="16" x2="12.01" y2="16"/>
                                </svg>
                                <div className="flex flex-col">
                                  <span className="text-[8px] font-black text-red-600 uppercase tracking-tighter">Image too heavy</span>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      
                      <div className="flex justify-end items-center gap-1.5 mt-1.5 pt-1.5 border-t border-black/5 shrink-0">
                        {!isWebpSubSection && (
                          <div className="flex gap-1.5">
                            {canGenerate(itemStatus) && (
                              <button 
                                onClick={() => actions.generate(item.id)} 
                                disabled={isProcessingItem}
                                className="h-7 flex items-center justify-center text-[9px] font-black uppercase tracking-[0.05em] rounded-lg transition-all shadow-sm bg-white text-[#151515] border border-gray-300 hover:bg-gray-50 px-3 gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {isProcessingItem ? <Spinner /> : null}
                                {t('cockpit.actions.generate')}
                              </button>
                            )}
                            {/* Pour keywords, on n'affiche que Generate, pas Apply/Unapply */}
                            {!isKeywordSubSection && (
                              <>
                                {canApply(itemStatus, hasSuggestion) && (
                                  <>
                                    {itemStatus === BoostStatus.Boosted && hasSuggestion && (
                                      <button 
                                        onClick={() => actions.generate(item.id)} 
                                        disabled={isProcessingItem}
                                        className="h-7 flex items-center justify-center text-[9px] font-black uppercase tracking-[0.05em] rounded-lg transition-all shadow-sm bg-white text-[#151515] border border-gray-300 hover:bg-gray-50 px-3 gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                                      >
                                        {isProcessingItem ? <Spinner /> : null}
                                        {t('cockpit.actions.regenerate')}
                                      </button>
                                    )}
                                    <button 
                                      onClick={() => actions.apply(item.id)} 
                                      disabled={isProcessingItem}
                                      className="h-7 flex items-center justify-center text-[9px] font-black uppercase tracking-[0.05em] rounded-lg transition-all shadow-sm bg-green-500 text-white border border-green-600 hover:bg-green-600 px-3 gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      {isProcessingItem ? <Spinner /> : null}
                                      {t('cockpit.actions.apply')}
                                    </button>
                                  </>
                                )}
                                {canUnapply(itemStatus) && (
                                  <>
                                    <button 
                                      onClick={() => actions.generate(item.id)} 
                                      disabled={isProcessingItem}
                                      className="h-7 flex items-center justify-center text-[9px] font-black uppercase tracking-[0.05em] rounded-lg transition-all shadow-sm bg-white text-[#151515] border border-gray-300 hover:bg-gray-50 px-3 gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      {isProcessingItem ? <Spinner /> : null}
                                      {t('cockpit.actions.regenerate')}
                                    </button>
                                    <button 
                                      onClick={() => actions.unapply(item.id)} 
                                      disabled={isProcessingItem}
                                      className="h-7 flex items-center justify-center text-[9px] font-black uppercase tracking-[0.05em] rounded-lg transition-all shadow-sm bg-red-500 text-white border border-red-600 hover:bg-red-600 px-3 gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      {isProcessingItem ? <Spinner /> : null}
                                      {t('cockpit.actions.unapply')}
                                    </button>
                                  </>
                                )}
                              </>
                            )}
                          </div>
                        )}
                        
                        {isWebpSubSection && (
                          <div className="flex gap-1.5">
                            {canGenerate(itemStatus) && (
                              <button 
                                onClick={() => actions.generate(item.id)} 
                                disabled={isProcessingItem}
                                className="h-7 flex items-center justify-center text-[9px] font-black uppercase tracking-[0.05em] rounded-lg transition-all shadow-sm bg-white text-[#151515] border border-gray-300 hover:bg-gray-50 px-3 gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {isProcessingItem ? <Spinner /> : null}
                                {t('cockpit.actions.convert')}
                              </button>
                            )}
                            {canApply(itemStatus, hasSuggestion) && (
                              <button 
                                onClick={() => actions.apply(item.id)} 
                                disabled={isProcessingItem}
                                className="h-7 flex items-center justify-center text-[9px] font-black uppercase tracking-[0.05em] rounded-lg transition-all shadow-sm bg-green-500 text-white border border-green-600 hover:bg-green-600 px-3 gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {isProcessingItem ? <Spinner /> : null}
                                {t('cockpit.actions.apply')}
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-2xl border border-black/5 shadow-md gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#FDE8A6] rounded-xl flex items-center justify-center text-[#151515] shadow-sm rotate-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="2" width="20" height="20" rx="2" ry="2"/>
              <path d="M7 2v20M17 2v20M2 7h20M2 17h20"/>
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-[8px] font-black uppercase text-gray-400 tracking-widest leading-none mb-0.5">Inventory Hub</span>
            <p className="text-[11px] font-black text-[#151515]">
              <span className="text-pink-500">{paginatedItems.length}</span> {t('cockpit.inventory.itemsOutOf')} <span>{filteredItems.length}</span> {t('cockpit.inventory.displayed')}
             </p>
          </div>
        </div>
        <div className="flex items-center gap-3 bg-gray-50/50 p-1.5 rounded-2xl border border-black/5">
          <div className="flex items-center gap-1.5">
            <button 
              onClick={prevPage} 
              disabled={currentPage === 1}
              className={`w-8 h-8 rounded-xl flex items-center justify-center text-black border border-black/5 ${currentPage === 1 ? 'opacity-20 cursor-not-allowed' : 'bg-white hover:bg-white hover:shadow-md'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6"/>
              </svg>
            </button>
            <div className="flex items-center gap-2 px-3 bg-white rounded-xl border border-black/5 h-8 shadow-inner">
              <span className="text-xs font-black text-black">{currentPage}</span>
              <span className="text-[8px] font-bold text-gray-300 uppercase">out of</span>
              <span className="text-xs font-black text-gray-400">{totalPages}</span>
              <span className="text-[8px] font-bold text-gray-300 uppercase">Pages</span>
            </div>
            <button 
              onClick={nextPage} 
              disabled={currentPage === totalPages}
              className={`w-8 h-8 rounded-xl flex items-center justify-center text-black border border-black/5 ${currentPage === totalPages ? 'opacity-20 cursor-not-allowed' : 'bg-white hover:bg-white hover:shadow-md'}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m9 18 6-6-6-6"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}