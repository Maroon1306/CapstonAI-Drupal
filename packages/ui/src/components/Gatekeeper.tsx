import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Copy, Check, FileText, Sparkles, Shield, Brain, AlertTriangle, Info, Eye, Download } from "lucide-react";

interface MissingPage {
  idPage: number;
  url: string;
  missingTitle: boolean;
  missingDesc: boolean;
  titleStatus: string;
  descStatus: string;
}

export const Gatekeeper: React.FC = () => {
  const { t } = useTranslation();
  const [subSection, setSubSection] = useState<"robots" | "llms">("robots");

  // Robots.txt state
  const [robotsCurrent, setRobotsCurrent] = useState<string>("# Robots.txt introuvable");
  const [robotsSuggested, setRobotsSuggested] = useState<string>(
    `User-agent: *\nDisallow: /admin/\nDisallow: /core/\nDisallow: /user/\nAllow: /\n\nSitemap: https://site.com/sitemap.xml`
  );
  const [robotsStatus, setRobotsStatus] = useState<string>("Unprocessed");
  const [copiedCurrent, setCopiedCurrent] = useState(false);
  const [copiedSuggested, setCopiedSuggested] = useState(false);

  // LLMs.txt state
  const [llmsCurrent, setLlmsCurrent] = useState<string>("");
  const [llmsSuggested, setLlmsSuggested] = useState<string>("");
  const [llmsStatus, setLlmsStatus] = useState<string>("Unprocessed");
  const [llmsReady, setLlmsReady] = useState<boolean | null>(null);
  const [llmsMissingPages, setLlmsMissingPages] = useState<MissingPage[]>([]);
  const [llmsTotalPages, setLlmsTotalPages] = useState<number>(0);
  
  // Common state
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  
  // Drupal URLs
  const siteUrl = (window as any).drupalSettings?.capston?.siteUrl || '';
  const csrfToken = (window as any).drupalSettings?.capston?.csrfToken || '';

  // UTILS
  const copyToClipboard = async (text: string, stateSetter: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      stateSetter(true);
      setTimeout(() => stateSetter(false), 2000);
    } catch {
      // ignore
    }
  };

  const downloadTextFile = (filename: string, content: string) => {
    const blob = new Blob([content || ''], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const getStatusStyle = (status: string) => {
    switch(status) {
      case "Not Applied":
        return "bg-red-50 text-red-500 border border-red-100 shadow-md";
      case "Applied":
        return "bg-green-50 text-green-600 border border-green-100 shadow-md";
      case "Unprocessed":
        return "bg-red-600 text-white border-red-700 shadow-md font-black";
      default:
        return "bg-gray-100 text-gray-400 shadow-sm";
    }
  };

  const getStatusLabel = (status: string) => {
    const key = String(status).toLowerCase();
    if (key === "not applied") return t("gatekeeper.status.not applied");
    if (key === "applied") return t("gatekeeper.status.applied");
    return t("gatekeeper.status.unprocessed");
  };

  // ROBOTS.TXT FUNCTIONS
  const fetchRobotsContent = async () => {
    try {
      const res = await fetch(`${siteUrl}/admin/capston/api/robots/content`);
      const data = await res.json();
      if (data.success && data.content) {
        setRobotsCurrent(data.content);
        setRobotsStatus("Applied");
      }
    } catch (err) {
      console.error('Fetch robots content error:', err);
    }
  };

  const handleGenerateRobots = async () => {
    setIsProcessing(true);
    setError(null);
    try {
      const res = await fetch(`${siteUrl}/admin/capston/api/robots/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify({})
      });
      const data = await res.json();
      if (data.success) {
        const content = data.robotsContent ?? data.content ?? '';
        if (content) {
          setRobotsSuggested(content);
          setRobotsStatus("Not Applied");
        } else {
          await fetchRobotsContent();
        }
      } else {
        throw new Error(data.error || 'Failed to generate robots.txt');
      }
    } catch (err) {
      console.error('Generate robots error:', err);
      setError(err instanceof Error ? err.message : 'Generate robots failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyRobots = async () => {
    setIsProcessing(true);
    setError(null);
    try {
      const res = await fetch(`${siteUrl}/admin/capston/api/robots/deploy`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify({ content: robotsSuggested })
      });
      const data = await res.json();
      if (data.success) {
        setRobotsCurrent(robotsSuggested);
        setRobotsStatus("Applied");
      } else {
        throw new Error(data.error || 'Failed to deploy robots.txt');
      }
    } catch (err) {
      console.error('Apply robots error:', err);
      setError(err instanceof Error ? err.message : 'Apply robots failed');
    } finally {
      setIsProcessing(false);
    }
  };

  // LLMS.TXT FUNCTIONS
  const checkLlmsStatus = async () => {
    try {
      const response = await fetch(`${siteUrl}/admin/capston/api/llms/check?limit=20`);
      const data = await response.json();
      if (data.success) {
        setLlmsTotalPages(data.totalPages);
        setLlmsMissingPages(data.missingPages || []);
        setLlmsReady(data.allBoosted);
        if (data.allBoosted) {
          await fetchLlmsContent();
        }
        return data;
      }
    } catch (err) {
      console.error('Check status error:', err);
      setError('Failed to check pages status');
    }
    return null;
  };
  
  const boostMissingPages = async () => {
    try {
      const response = await fetch(`${siteUrl}/admin/capston/api/llms/prepare`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify({ limit: 20 })
      });
      const data = await response.json();
      return data.success;
    } catch (err) {
      console.error('Boost error:', err);
      return false;
    }
  };
  
  const generateLlms = async () => {
    try {
      const response = await fetch(`${siteUrl}/admin/capston/api/llms/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify({ limit: 20, force: false })
      });
      const data = await response.json();
      if (data.success) {
        setLlmsSuggested(data.llmsContent);
        setLlmsStatus("Not Applied");
        return true;
      } else if (data.missingPages && data.missingPages.length > 0) {
        setLlmsMissingPages(data.missingPages);
        setLlmsReady(false);
        return false;
      }
      throw new Error(data.error || 'Generation failed');
    } catch (err) {
      console.error('Generate error:', err);
      setError(err instanceof Error ? err.message : 'Generation failed');
      return false;
    }
  };
  
  const fetchLlmsContent = async () => {
    try {
      const response = await fetch(`${siteUrl}/admin/capston/api/llms/content`);
      const data = await response.json();
      if (data.success && data.content) {
        setLlmsCurrent(data.content);
        setLlmsStatus("Applied");
      }
    } catch (err) {
      console.error('Fetch content error:', err);
    }
  };
  
  const applyLlms = async () => {
    setIsProcessing(true);
    try {
      const response = await fetch(`${siteUrl}/admin/capston/api/llms/deploy`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken
        },
        body: JSON.stringify({ content: llmsSuggested })
      });
      const data = await response.json();
      if (data.success) {
        setLlmsCurrent(llmsSuggested);
        setLlmsStatus("Applied");
      } else {
        throw new Error(data.error || 'Apply failed');
      }
    } catch (err) {
      console.error('Apply error:', err);
      setError(err instanceof Error ? err.message : 'Apply failed');
    } finally {
      setIsProcessing(false);
    }
  };
  
  const handleGenerateLlms = async () => {
    setIsProcessing(true);
    setError(null);
    try {
      const status = await checkLlmsStatus();
      if (!status?.allBoosted && llmsMissingPages.length > 0) {
        const boosted = await boostMissingPages();
        if (!boosted) {
          throw new Error('Failed to boost missing pages');
        }
        await new Promise(resolve => setTimeout(resolve, 3000));
        const newStatus = await checkLlmsStatus();
        if (!newStatus?.allBoosted) {
          throw new Error('Some pages could not be boosted');
        }
      }
      const generated = await generateLlms();
      if (!generated) {
        throw new Error('Failed to generate llms.txt');
      }
    } catch (err) {
      console.error('Generation process error:', err);
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsProcessing(false);
    }
  };
  
  const handleApplyLlms = async () => {
    await applyLlms();
  };
  
  // Load status on mount or tab change
  useEffect(() => {
    if (subSection === 'llms' && siteUrl) {
      checkLlmsStatus();
    }
    if (subSection === 'robots' && siteUrl) {
      fetchRobotsContent();
    }
  }, [subSection, siteUrl]);

  // Parsed rules for robots.txt preview
  const parsedRules = (() => {
    const lines = (robotsSuggested || '').split('\n');
    const agents: { agent: string; rules: { type: string; path: string }[] }[] = [];
    let current: { agent: string; rules: { type: string; path: string }[] } | null = null;
    for (const raw of lines) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      if (line.toLowerCase().startsWith('user-agent:')) {
        const parts = line.split(':');
        const agent = (parts[1] || '').trim();
        current = { agent, rules: [] };
        agents.push(current);
      } else if (current && line.toLowerCase().startsWith('disallow:')) {
        const parts = line.split(':');
        const path = (parts[1] || '').trim();
        if (path) current.rules.push({ type: 'disallow', path });
      } else if (current && line.toLowerCase().startsWith('allow:')) {
        const parts = line.split(':');
        const path = (parts[1] || '').trim();
        if (path) current.rules.push({ type: 'allow', path });
      }
    }
    return agents;
  })();

  const displayMissingPages = llmsMissingPages.slice(0, 5);
  const hasMissingPages = llmsMissingPages.length > 0 && llmsReady === false;
  const coveragePercent = llmsTotalPages > 0 ? ((llmsTotalPages - llmsMissingPages.length) / llmsTotalPages) * 100 : 0;

  return (
    <div className="max-w-7xl mx-auto space-y-6 gatekeeper-compact text-sm">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-lg font-black tracking-tighter text-[#151515]">{t("gatekeeper.title")}</h1>
          <p className="text-[10px] font-bold text-[#151515]/50 uppercase tracking-[0.18em] mt-1">{t("gatekeeper.description")}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-2xl border border-black/5 shadow-sm">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Plugin Connected</span>
          </div>
        </div>
      </div>

      {/* Sub-section Tabs */}
      <div className="flex gap-2 bg-white p-1 rounded-[2rem] border border-black/5 shadow-sm w-fit">
        <button
          onClick={() => setSubSection("robots")}
          className={`flex items-center gap-2 px-4 py-2 rounded-[1.5rem] transition-fast font-black text-[10px] uppercase tracking-widest outline-none ${
            subSection === "robots" ? "bg-[#151515] text-[#FDE8A6] shadow-md" : "text-gray-400 hover:bg-gray-50"
          }`}
        >
          <Shield className="w-4 h-4" />
          {t("gatekeeper.tabs.robots")}
        </button>
        <button
          onClick={() => setSubSection("llms")}
          className={`flex items-center gap-2 px-4 py-2 rounded-[1.5rem] transition-fast font-black text-[10px] uppercase tracking-widest outline-none ${
            subSection === "llms" ? "bg-[#151515] text-[#FDE8A6] shadow-md" : "text-gray-400 hover:bg-gray-50"
          }`}
        >
          <Brain className="w-4 h-4" />
          {t("gatekeeper.tabs.llms")}
          <span className="bg-[#FF9EBD] text-[#151515] text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest">GEO</span>
        </button>
      </div>

      {/* ROBOTS.TXT SECTIONS */}
      {subSection === "robots" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Card LEFT: Current file */}
            <div className="bg-white rounded-[2rem] border border-black/5 shadow-sm overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-4 py-3 border-b border-black/5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gray-100 rounded-xl flex items-center justify-center">
                    <FileText className="w-4 h-4 text-gray-500" />
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">{t("gatekeeper.robots.currentLabel")}</p>
                    <p className="text-xs font-black text-[#151515]">robots.txt</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[8px] font-black uppercase tracking-widest text-gray-300 bg-gray-50 px-2 py-1 rounded-lg">READ ONLY</span>
                  <button
                    onClick={() => copyToClipboard(robotsCurrent, setCopiedCurrent)}
                    className="w-8 h-8 flex items-center justify-center rounded-xl border border-black/5 hover:bg-gray-50 transition-fast text-gray-400 hover:text-[#151515]"
                    title={t("gatekeeper.copy")}
                  >
                    {copiedCurrent ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="p-4 flex-1">
                <textarea
                  readOnly
                  value={robotsCurrent}
                  className="w-full h-40 font-mono text-[11px] leading-relaxed text-gray-500 bg-gray-50 rounded-2xl p-3 border border-black/5 resize-none outline-none"
                  placeholder="# No robots.txt found on server..."
                />
              </div>
            </div>

            {/* Card RIGHT: AI Suggestion */}
            <div className="bg-[#FEEFBC] rounded-[2rem] border-2 border-black/10 shadow-lg overflow-hidden flex flex-col">
              <div className="flex items-center justify-between px-4 py-3 border-b border-black/10">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#151515] rounded-xl flex items-center justify-center shadow-sm">
                    <Sparkles className="w-5 h-5 text-[#FDE8A6]" />
                  </div>
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-widest text-gray-500">{t("gatekeeper.robots.aiLabel")}</p>
                    <p className="text-xs font-black text-[#151515]">AI Suggestion — robots.txt</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 text-[8px] font-black uppercase tracking-[0.12em] rounded-xl flex items-center gap-1.5 ${getStatusStyle(robotsStatus)}`}>
                    <div className="w-1 h-1 rounded-full bg-current"></div>
                    <span>{getStatusLabel(robotsStatus)}</span>
                  </span>
                  <button
                    onClick={() => copyToClipboard(robotsSuggested, setCopiedSuggested)}
                    className="w-8 h-8 flex items-center justify-center rounded-xl border border-black/10 hover:bg-white/50 transition-fast text-gray-500 hover:text-[#151515]"
                    title={t("gatekeeper.copy")}
                  >
                    {copiedSuggested ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => downloadTextFile('robots.txt', robotsSuggested)}
                    className="w-8 h-8 flex items-center justify-center rounded-xl border border-black/10 hover:bg-white/50 transition-fast text-gray-500 hover:text-[#151515]"
                    title="Download robots.txt"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="p-4 flex-1">
                <textarea
                  value={robotsSuggested}
                  onChange={(e) => setRobotsSuggested(e.target.value)}
                  className="w-full h-40 font-mono text-[11px] leading-relaxed text-[#151515] bg-white/80 rounded-2xl p-3 border border-dashed border-black/10 resize-none outline-none focus:ring-1 focus:ring-[#151515]/20 shadow-inner"
                  placeholder="Click 'Generate' to create AI suggestion..."
                />
              </div>
              <div className="flex items-center justify-between px-4 pb-4 gap-3">
                <button
                  onClick={handleGenerateRobots}
                  disabled={isProcessing}
                  className="btn-action bg-[#D3DEFF] text-[#151515] border border-[#D3DEFF] hover:bg-blue-100 px-4 gap-2 flex-1 disabled:opacity-50"
                >
                  {isProcessing ? <div className="w-3 h-3 border-2 border-[#151515] border-t-transparent rounded-full animate-spin" /> : t("gatekeeper.actions.generate")}
                </button>
                <button
                  onClick={() => setConfirmOpen(true)}
                  disabled={isProcessing}
                  className="btn-action bg-[#151515] text-[#FDE8A6] border border-[#151515] hover:bg-gray-800 px-4 gap-2 flex-1 disabled:opacity-50"
                >
                  <Check className="w-3 h-3" />
                  {t("gatekeeper.actions.apply")}
                </button>
              </div>
            </div>
          </div>

          {/* Active Rules Preview */}
          <div className="bg-white rounded-[2rem] border border-black/5 shadow-sm p-4">
            <div className="flex items-center gap-3 mb-5">
              <Eye className="w-4 h-4 text-gray-400" />
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Active Rules Preview</span>
              <span className="text-[9px] font-bold text-gray-300 ml-1">- parsed from AI suggestion</span>
            </div>
            <div className="space-y-4">
              {parsedRules.length === 0 ? (
                <div className="flex items-center gap-3 text-gray-300 py-4">
                  <Info className="w-4 h-4" />
                  <span className="text-[11px] font-bold">No rules to preview - generate a suggestion first.</span>
                </div>
              ) : (
                parsedRules.map((group, gi) => (
                  <div key={gi} className="space-y-2">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="h-px flex-1 bg-gray-100"></div>
                      <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 px-2 bg-white font-mono">
                        User-agent: {group.agent}
                      </span>
                      <div className="h-px flex-1 bg-gray-100"></div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                      {group.rules.map((rule, ri) => (
                        <div
                          key={ri}
                          className={`flex items-center gap-2 rounded-2xl px-3 py-2.5 border ${
                            rule.type === "disallow" ? "bg-red-50 border-red-100" : "bg-green-50 border-green-100"
                          }`}
                        >
                          <div
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              rule.type === "disallow" ? "bg-red-400" : "bg-green-400"
                            }`}
                          />
                          <div className="min-w-0">
                            <p
                              className={`text-[7px] font-black uppercase tracking-widest leading-none mb-0.5 ${
                                rule.type === "disallow" ? "text-red-400" : "text-green-500"
                              }`}
                            >
                              {rule.type === "disallow" ? "Blocked" : "Allowed"}
                            </p>
                            <p className="text-[10px] font-black font-mono text-[#151515] truncate">{rule.path || "/"}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* LLMS.TXT SECTION - WITH REAL DATA */}
      {subSection === "llms" && (
        <div className="space-y-6">
          {/* Status bar */}
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between bg-white rounded-[2rem] border border-black/5 shadow-sm px-4 py-3 gap-4">
            <div className="flex items-center gap-6">
              <div className="flex flex-col gap-1">
                <span className="text-[8px] font-black uppercase tracking-[0.16em] text-gray-400">llms.txt Status</span>
                <span className={`px-3 py-1 text-[8px] font-black uppercase tracking-[0.12em] rounded-xl flex items-center gap-1.5 w-fit ${getStatusStyle(llmsStatus)}`}>
                  <div className="w-1 h-1 rounded-full bg-current"></div>
                  <span>{getStatusLabel(llmsStatus)}</span>
                </span>
              </div>
              <div className="w-px h-8 bg-gray-100"></div>
              <div className="flex flex-col gap-1">
                <span className="text-[8px] font-black uppercase tracking-[0.16em] text-gray-400">Meta coverage</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 rounded-full transition-all duration-1000" style={{ width: `${coveragePercent}%` }} />
                  </div>
                  <span className="text-[10px] font-black text-[#151515]">
                    {llmsTotalPages - llmsMissingPages.length}/{llmsTotalPages} pages
                  </span>
                </div>
              </div>
            </div>
            <span className="bg-[#FF9EBD] text-[#151515] text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest">GEO Optimized</span>
          </div>

          {/* CASE: Pages non traitées - REAL DATA */}
          {hasMissingPages && (
            <div className="bg-[#FFFBEB] rounded-[2rem] border-2 border-amber-200 shadow-sm overflow-hidden">
              <div className="flex items-start gap-5 px-6 py-6">
                <div className="w-12 h-12 bg-amber-100 rounded-2xl flex items-center justify-center shrink-0 shadow-sm">
                  <AlertTriangle className="w-6 h-6 text-amber-500" />
                </div>
                <div className="flex-1">
                  <p className="font-black text-[#151515] text-sm mb-1">{t("gatekeeper.llms.needProcessingTitle")}</p>
                  <p className="text-[11px] font-bold text-amber-700 mb-3">Pages without metadata have been detected</p>
                  <p className="text-[12px] text-gray-600 leading-relaxed mb-4">
                    Pour générer un <strong className="text-[#151515]">llms.txt précis et complet</strong>, Capston a besoin des Titles & Descriptions de toutes vos pages.{" "}
                    <strong className="text-[#151515]">{llmsMissingPages.length} pages non traitées</strong> ont été détectées.
                  </p>
                  <div className="bg-white rounded-2xl border border-amber-100 p-3 mb-3 space-y-2">
                    <p className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-3">Affected pages</p>
                    {displayMissingPages.map((page, i) => (
                      <div key={i} className="flex items-center gap-3 py-1.5 border-b border-gray-50 last:border-none">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0"></div>
                        <span className="text-[11px] font-mono font-bold text-[#151515] truncate max-w-[200px]">{page.url}</span>
                        <span className="text-[9px] text-red-400 font-black uppercase">
                          {page.missingTitle && page.missingDesc ? "Title & Desc manquants" :
                           page.missingTitle ? "Title manquant" : "Desc manquante"}
                        </span>
                      </div>
                    ))}
                    {llmsMissingPages.length > 5 && (
                      <p className="text-[9px] text-gray-400 font-bold pt-1">+ {llmsMissingPages.length - 5} more pages…</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <button
                      onClick={handleGenerateLlms}
                      disabled={isProcessing}
                      className="btn-action bg-[#151515] text-[#FDE8A6] border border-[#151515] hover:bg-gray-800 px-4 gap-2"
                    >
                      <Check className="w-3 h-3" />
                      {isProcessing ? "Processing..." : t("gatekeeper.actions.confirm")}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* CASE: 100% traité - REAL DATA */}
          {llmsReady === true && (
            <div className="space-y-6">
              <div className="flex items-center gap-4 bg-green-50 rounded-[2rem] border border-green-100 px-6 py-4">
                <div className="w-8 h-8 bg-green-500 rounded-xl flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-xs font-black text-green-800">100% of pages processed — llms.txt ready to generate</p>
                  <p className="text-[10px] text-green-600">Titles & Descriptions disponibles pour toutes les {llmsTotalPages} pages.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Card LEFT: Current file */}
                <div className="bg-white rounded-[2rem] border border-black/5 shadow-sm overflow-hidden flex flex-col">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-black/5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gray-100 rounded-xl flex items-center justify-center">
                        <FileText className="w-4 h-4 text-gray-500" />
                      </div>
                      <div>
                        <p className="text-[9px] font-black uppercase tracking-widest text-gray-400">{t("gatekeeper.llms.currentLabel")}</p>
                        <p className="text-xs font-black text-[#151515]">llms.txt</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[8px] font-black uppercase tracking-widest text-gray-300 bg-gray-50 px-2 py-1 rounded-lg">READ ONLY</span>
                      <button
                        onClick={() => copyToClipboard(llmsCurrent || "", setCopiedCurrent)}
                        className="w-8 h-8 flex items-center justify-center rounded-xl border border-black/5 hover:bg-gray-50 transition-fast text-gray-400"
                        title={t("gatekeeper.copy")}
                      >
                        {copiedCurrent ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="p-4 flex-1">
                    <div className="bg-[#151515] rounded-2xl p-4 h-64 overflow-y-auto">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                        <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                        <div className="w-2.5 h-2.5 rounded-full bg-green-400" />
                        <span className="text-[8px] font-black uppercase tracking-widest text-white/30 ml-2">llms.txt — live</span>
                      </div>
                      <pre className="font-mono text-[10px] leading-relaxed whitespace-pre-wrap" style={{ color: "rgba(255,255,255,0.5)" }}>
                        {llmsCurrent || t("gatekeeper.none")}
                      </pre>
                    </div>
                  </div>
                </div>

                {/* Card RIGHT: AI Suggestion */}
                <div className="bg-[#FEEFBC] rounded-[2rem] border-2 border-black/10 shadow-lg overflow-hidden flex flex-col">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-black/10">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-[#151515] rounded-xl flex items-center justify-center shadow-sm">
                        <Sparkles className="w-5 h-5 text-[#FDE8A6]" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-500">Capston AI — GEO</p>
                        <p className="text-xs font-black text-[#151515]">AI Suggestion — llms.txt</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="bg-[#FF9EBD] text-[#151515] text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-widest">GEO</span>
                      <span className={`px-3 py-1 text-[8px] font-black uppercase tracking-[0.12em] rounded-xl flex items-center gap-1.5 ${getStatusStyle(llmsStatus)}`}>
                        <div className="w-1 h-1 rounded-full bg-current"></div>
                        <span>{getStatusLabel(llmsStatus)}</span>
                      </span>
                      <button
                        onClick={() => copyToClipboard(llmsSuggested, setCopiedSuggested)}
                        className="w-8 h-8 flex items-center justify-center rounded-xl border border-black/10 hover:bg-white/50 transition-fast text-gray-500"
                        title={t("gatekeeper.copy")}
                      >
                        {copiedSuggested ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => downloadTextFile('llms.txt', llmsSuggested)}
                        className="w-8 h-8 flex items-center justify-center rounded-xl border border-black/10 hover:bg-white/50 transition-fast text-gray-500"
                        title="Download llms.txt"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="p-4 flex-1">
                    <textarea
                      value={llmsSuggested}
                      onChange={(e) => setLlmsSuggested(e.target.value)}
                      className="w-full h-64 font-mono text-[11px] leading-relaxed text-[#151515] bg-white/80 rounded-2xl p-4 border border-dashed border-black/10 resize-none outline-none focus:ring-1 focus:ring-[#151515]/20 shadow-inner"
                      placeholder={t("gatekeeper.actions.generate")}
                    />
                  </div>

                  <div className="flex items-center justify-between px-4 pb-4 gap-3">
                    <button
                      onClick={handleGenerateLlms}
                      disabled={isProcessing}
                      className="btn-action bg-[#D3DEFF] text-[#151515] border border-[#D3DEFF] hover:bg-blue-100 px-4 gap-2 flex-1 disabled:opacity-50"
                    >
                      {isProcessing ? <div className="w-3 h-3 border-2 border-[#151515] border-t-transparent rounded-full animate-spin" /> : t("gatekeeper.actions.generate")}
                    </button>
                    <button
                      onClick={() => setConfirmOpen(true)}
                      disabled={isProcessing}
                      className="btn-action bg-[#151515] text-[#FDE8A6] border border-[#151515] hover:bg-gray-800 px-4 gap-2 flex-1 disabled:opacity-50"
                    >
                      <Check className="w-3 h-3" />
                      {t("gatekeeper.actions.apply")}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Confirm Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60" onClick={() => setConfirmOpen(false)} />
          <div className="relative w-full max-w-lg mx-4">
            <div style={{ background: "#151515" }} className="rounded-2xl p-5 text-white shadow-xl border border-black/20">
              <h3 className="text-lg font-bold mb-2">{t("gatekeeper.confirmTitle")}</h3>
              <p className="text-sm text-white/80 mb-4">{t("gatekeeper.confirmMessage")}</p>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setConfirmOpen(false)}
                  className="rounded-lg px-4 py-2 font-semibold text-sm"
                  style={{ background: "transparent", color: "#FDE8A6", border: "1px solid #FDE8A6" }}
                >
                  {t("gatekeeper.cancel")}
                </button>
                <button
                  onClick={() => {
                    setConfirmOpen(false);
                    if (subSection === "robots") {
                      handleApplyRobots();
                    } else {
                      handleApplyLlms();
                    }
                  }}
                  className="rounded-lg px-4 py-2 font-semibold text-sm"
                  style={{ background: "#FDE8A6", color: "#151515", border: "1px solid #FDE8A6" }}
                >
                  {t("gatekeeper.confirm")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global overlay processing indicator */}
      {isProcessing && (
        <div className="fixed inset-0 bg-[#151515]/40 backdrop-blur-[2px] z-50 flex items-center justify-center">
          <div className="bg-white p-8 rounded-3xl shadow-2xl flex flex-col items-center gap-4 max-w-sm w-full text-center border-2 border-[#151515]">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-gray-100 border-t-[#D3DEFF] rounded-full animate-spin" />
            </div>
            <div>
              <h3 className="text-lg font-bold">AI Processing in progress...</h3>
              <p className="text-sm text-gray-500">Capston is analyzing your data. Do not close this page.</p>
            </div>
            <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden mt-2">
              <div className="bg-[#151515] h-full w-2/3 animate-pulse rounded-full" />
            </div>
          </div>
        </div>
      )}

      <style>{`
        .gatekeeper-compact .btn-action { height: 1.8rem; font-size: 0.68rem; }
        .gatekeeper-compact textarea, .gatekeeper-compact pre { font-size: 0.85rem; }
        .gatekeeper-compact .w-8.h-8 { width: 34px; height: 34px; }
        .gatekeeper-compact .rounded-[2rem] { border-radius: 1rem; }
      `}</style>
    </div>
  );
};