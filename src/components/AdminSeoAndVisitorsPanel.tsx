import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Copy,
  Download,
  Globe,
  Monitor,
  Smartphone,
  Tablet,
  Save,
  RotateCcw,
  Search,
  Share2,
  Code2,
  Trash2,
  Eye,
  ExternalLink,
  MapPin,
  Clock,
  Activity,
  Filter,
  Wand2,
  Undo2,
} from 'lucide-react';
import {
  DEFAULT_SITE_SEO_CONFIG,
  OG_IMAGE_PRESETS,
  SeoOgType,
  SeoRobotsDirective,
  SeoSchemaPreset,
  SeoTwitterCardType,
  SiteSeoConfig,
  VisitorDeviceType,
  VisitorIpLog,
  buildJsonLdSchema,
  buildVisitorCsv,
  computeSeoHealthReport,
  extractDistinctBrowsers,
  extractDistinctLandingPaths,
  filterVisitorIpLogs,
  hasUnsavedSeoChanges,
  parseAndValidateJsonLd,
  resolveActiveJsonLd,
  sanitizeSeoConfig,
  validateSeoConfigInput,
} from '../utils/seoHelpers';
import { SeoLivePreviewPane } from './SeoLivePreviewPane';

interface AdminSeoAndVisitorsPanelProps {
  seoConfig: SiteSeoConfig;
  visitorLogs: VisitorIpLog[];
  onSaveSeoConfig: (nextConfig: SiteSeoConfig) => Promise<void>;
  onDeleteVisitorLog: (visitId: string) => Promise<void>;
  onClearAllVisitorLogs: () => Promise<void>;
  onNotify: (msg: string) => void;
}

const SCHEMA_PRESET_OPTIONS: Array<{
  id: SeoSchemaPreset;
  title: string;
  types: string;
  desc: string;
}> = [
  {
    id: 'online_store',
    title: 'OnlineStore + Catalog',
    types: 'OnlineStore · WebSite · OfferCatalog',
    desc: 'Best for rental e-commerce: price range, catalog categories, and sitelinks search.',
  },
  {
    id: 'organization_website',
    title: 'Organization + WebSite',
    types: 'Organization · WebSite · SearchAction',
    desc: 'Clean brand Knowledge Graph profile with official logo, contact point, and social links.',
  },
  {
    id: 'local_business_faq',
    title: 'Brand + FAQ Rich Snippets',
    types: 'Organization · WebSite · FAQPage',
    desc: 'Adds structured Q&A answers for 48h delivery, relocation, and returns in search results.',
  },
];

export const AdminSeoAndVisitorsPanel: React.FC<AdminSeoAndVisitorsPanelProps> = ({
  seoConfig,
  visitorLogs,
  onSaveSeoConfig,
  onDeleteVisitorLog,
  onClearAllVisitorLogs,
  onNotify,
}) => {
  const [subTab, setSubTab] = useState<'seo' | 'visitors'>('seo');
  const [editorFocus, setEditorFocus] = useState<'all' | 'meta' | 'social' | 'schema'>('all');
  const [draft, setDraft] = useState<SiteSeoConfig>(seoConfig);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Visitor IP Tracker filter & clear-all state
  const [visitorSearch, setVisitorSearch] = useState('');
  const [deviceFilter, setDeviceFilter] = useState<'All' | VisitorDeviceType>('All');
  const [browserFilter, setBrowserFilter] = useState<string>('All');
  const [landingPathFilter, setLandingPathFilter] = useState<string>('All');
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [clearingAll, setClearingAll] = useState(false);
  const [copiedIp, setCopiedIp] = useState<string | null>(null);

  useEffect(() => {
    setDraft(seoConfig);
  }, [seoConfig]);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://rentmojo.in';

  const healthReport = useMemo(() => computeSeoHealthReport(draft), [draft]);
  const isDirty = useMemo(() => hasUnsavedSeoChanges(draft, seoConfig), [draft, seoConfig]);
  const activeJsonLd = useMemo(() => resolveActiveJsonLd(draft, origin), [draft, origin]);
  const customJsonValidation = useMemo(
    () => (draft.customJsonLdMode ? parseAndValidateJsonLd(draft.customJsonLd) : null),
    [draft.customJsonLdMode, draft.customJsonLd]
  );

  const totalVisitsCount = useMemo(
    () => visitorLogs.reduce((sum, v) => sum + (v.visitCount || 1), 0),
    [visitorLogs]
  );

  const todayVisitorsCount = useMemo(() => {
    const todayPrefix = new Date().toISOString().slice(0, 10);
    return visitorLogs.filter((v) => v.lastSeenIso.startsWith(todayPrefix)).length;
  }, [visitorLogs]);

  const distinctBrowsers = useMemo(
    () => extractDistinctBrowsers(visitorLogs),
    [visitorLogs]
  );

  const distinctLandingPaths = useMemo(
    () => extractDistinctLandingPaths(visitorLogs),
    [visitorLogs]
  );

  const filteredVisitors = useMemo(
    () =>
      filterVisitorIpLogs(
        visitorLogs,
        visitorSearch,
        deviceFilter,
        browserFilter,
        landingPathFilter
      ),
    [visitorLogs, visitorSearch, deviceFilter, browserFilter, landingPathFilter]
  );

  const hasActiveVisitorFilters =
    visitorSearch.trim().length > 0 ||
    deviceFilter !== 'All' ||
    browserFilter !== 'All' ||
    landingPathFilter !== 'All';

  const handleResetVisitorFilters = () => {
    setVisitorSearch('');
    setDeviceFilter('All');
    setBrowserFilter('All');
    setLandingPathFilter('All');
  };

  const handleConfirmClearAllLogs = async () => {
    setClearingAll(true);
    try {
      await onClearAllVisitorLogs();
      setConfirmClearAll(false);
      handleResetVisitorFilters();
      onNotify('All visitor IP logs cleared from Firebase & local cache.');
    } finally {
      setClearingAll(false);
    }
  };

  const handleFieldChange = <K extends keyof SiteSeoConfig>(
    key: K,
    value: SiteSeoConfig[K]
  ) => {
    setFormError(null);
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSyncSocialFromSearch = () => {
    setDraft((prev) => ({
      ...prev,
      ogTitle: prev.siteTitle,
      ogDescription: prev.metaDescription,
      twitterTitle: prev.siteTitle,
      twitterDescription: prev.metaDescription,
      twitterImageUrl: prev.ogImageUrl,
    }));
    onNotify('Synced OpenGraph & X / Twitter fields from Site Title and Meta Description.');
  };

  const handleUseCurrentOrigin = () => {
    const currentUrl =
      typeof window !== 'undefined' ? `${window.location.origin}/` : 'https://rentmojo.in/';
    setDraft((prev) => ({
      ...prev,
      canonicalUrl: currentUrl,
      organizationUrl: prev.organizationUrl || currentUrl,
    }));
    onNotify(`Canonical URL set to ${currentUrl}`);
  };

  const handleSelectOgPreset = (url: string, label: string) => {
    setDraft((prev) => ({
      ...prev,
      ogImageUrl: url,
      twitterImageUrl: url,
    }));
    onNotify(`Applied "${label}" to OpenGraph & Twitter Card images.`);
  };

  const handleToggleCustomJsonLd = (enableCustom: boolean) => {
    setFormError(null);
    if (enableCustom) {
      setDraft((prev) => ({
        ...prev,
        customJsonLdMode: true,
        customJsonLd:
          prev.customJsonLd.trim().length > 0
            ? prev.customJsonLd
            : JSON.stringify(buildJsonLdSchema(prev, origin), null, 2),
      }));
    } else {
      setDraft((prev) => ({
        ...prev,
        customJsonLdMode: false,
      }));
    }
  };

  const handleLoadBuilderIntoCustomJson = () => {
    const generated = JSON.stringify(buildJsonLdSchema(draft, origin), null, 2);
    setDraft((prev) => ({
      ...prev,
      customJsonLdMode: true,
      customJsonLd: generated,
    }));
    setFormError(null);
    onNotify('Populated custom JSON-LD editor from current Schema Builder settings.');
  };

  const handleFormatCustomJson = () => {
    const check = parseAndValidateJsonLd(draft.customJsonLd);
    if (!check.parsed) {
      setFormError(check.errors[0] || 'Fix JSON syntax before formatting.');
      return;
    }
    setDraft((prev) => ({ ...prev, customJsonLd: check.formatted }));
    setFormError(null);
    onNotify('Formatted JSON-LD schema cleanly.');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErr = validateSeoConfigInput(draft);
    if (validationErr) {
      setFormError(validationErr);
      return;
    }

    setSaving(true);
    setFormError(null);
    try {
      const cleaned = sanitizeSeoConfig(
        {
          ...draft,
          updatedBy: 'admin_console',
          updatedAtIso: new Date().toISOString(),
        },
        'admin_console'
      );
      await onSaveSeoConfig(cleaned);
      onNotify('Site-wide Meta Tags, OpenGraph & JSON-LD Schema saved and published live!');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Unable to save SEO settings. Please retry.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDiscardChanges = () => {
    setDraft(seoConfig);
    setFormError(null);
    onNotify('Discarded unsaved SEO draft changes.');
  };

  const handleResetDefaults = () => {
    const resetConfig = sanitizeSeoConfig(
      {
        ...DEFAULT_SITE_SEO_CONFIG,
        updatedBy: 'admin_reset',
        updatedAtIso: new Date().toISOString(),
      },
      'admin_reset'
    );
    setDraft(resetConfig);
    setFormError(null);
    onNotify('Loaded recommended SEO & Schema defaults. Click "Save & Publish Live" to apply.');
  };

  const handleCopyIp = async (ip: string) => {
    try {
      await navigator.clipboard.writeText(ip);
      setCopiedIp(ip);
      setTimeout(() => setCopiedIp((cur) => (cur === ip ? null : cur)), 1800);
      onNotify(`Copied IP ${ip} to clipboard`);
    } catch {
      onNotify(`Visitor IP: ${ip}`);
    }
  };

  const handleExportVisitorsCsv = () => {
    const csv = buildVisitorCsv(filteredVisitors);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rentmojo-visitor-ips-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onNotify(`Exported ${filteredVisitors.length} visitor IP records to CSV.`);
  };

  const titleLen = draft.siteTitle.trim().length;
  const descLen = draft.metaDescription.trim().length;
  const isIndexable = draft.robotsDirective.startsWith('index');

  const showMetaSection = editorFocus === 'all' || editorFocus === 'meta';
  const showSocialSection = editorFocus === 'all' || editorFocus === 'social';
  const showSchemaSection = editorFocus === 'all' || editorFocus === 'schema';

  return (
    <div className="space-y-6 pb-24">
      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-slate-500">SEO Readiness</div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                {healthReport.score}
              </span>
              <span className="text-xs font-semibold text-slate-400 tabular-nums">/100</span>
            </div>
            <div
              className={`mt-1 text-xs font-semibold ${
                healthReport.score >= 85
                  ? 'text-emerald-700'
                  : healthReport.score >= 65
                    ? 'text-amber-700'
                    : 'text-rose-700'
              }`}
            >
              {healthReport.grade}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5 text-emerald-700" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-500">Indexing &amp; JSON-LD</div>
            <div className="mt-1 text-base font-bold text-slate-900 truncate">
              {isIndexable ? 'Search Indexable' : 'Indexing Paused'}
            </div>
            <div className="mt-1 text-xs text-slate-500 truncate">
              {draft.jsonLdEnabled
                ? activeJsonLd.validation.valid
                  ? activeJsonLd.validation.nodeTypes.join(' · ')
                  : 'JSON-LD syntax error'
                : 'JSON-LD disabled'}
            </div>
          </div>
          <div
            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
              isIndexable && (!draft.jsonLdEnabled || activeJsonLd.validation.valid)
                ? 'bg-teal-50 border-teal-200/80 text-teal-700'
                : 'bg-amber-50 border-amber-200/80 text-amber-700'
            }`}
          >
            <Code2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-slate-500">Unique Visitor IPs</div>
            <div className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums">
              {visitorLogs.length}
            </div>
            <div className="mt-1 text-xs text-slate-500 tabular-nums">
              {todayVisitorsCount} active today
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200/80 flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5 text-sky-700" />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-slate-500">Total Tracked Visits</div>
            <div className="mt-1 text-2xl font-extrabold text-slate-900 tabular-nums">
              {totalVisitsCount}
            </div>
            <div className="mt-1 text-xs text-slate-500">Real-time Firebase tracking</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200/80 flex items-center justify-center shrink-0">
            <Eye className="w-5 h-5 text-[#DC3226]" />
          </div>
        </div>
      </div>

      {/* Primary Workspace Switcher */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="SEO console views"
          className="bg-white rounded-xl border border-slate-200 p-1 grid grid-cols-1 sm:inline-flex items-center gap-1 w-full sm:w-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'seo'}
            onClick={() => setSubTab('seo')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center sm:justify-start gap-2 whitespace-nowrap transition-colors ${
              subTab === 'seo'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Globe className="w-3.5 h-3.5 shrink-0" />
            <span>Meta Tags, OpenGraph &amp; JSON-LD</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'visitors'}
            onClick={() => setSubTab('visitors')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center justify-center sm:justify-start gap-2 whitespace-nowrap transition-colors ${
              subTab === 'visitors'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5 shrink-0" />
            <span>Visitor IP Logs ({visitorLogs.length})</span>
          </button>
        </div>

        {subTab === 'seo' && (
          <div
            aria-label="Filter SEO editor sections"
            className="grid grid-cols-2 sm:inline-flex items-center gap-1 p-1 bg-white rounded-xl border border-slate-200 w-full sm:w-auto"
          >
            {(
              [
                { id: 'all', label: 'All Sections' },
                { id: 'meta', label: 'Meta Tags' },
                { id: 'social', label: 'OpenGraph & X' },
                { id: 'schema', label: 'JSON-LD Schema' },
              ] as const
            ).map((sec) => (
              <button
                key={sec.id}
                type="button"
                onClick={() => setEditorFocus(sec.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold text-center whitespace-nowrap transition-colors ${
                  editorFocus === sec.id
                    ? 'bg-[#FFF1F0] text-[#DC3226]'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {sec.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* SUB-TAB 1 (DEFAULT): SITE-WIDE META TAGS, OPENGRAPH & JSON-LD STUDIO */}
      {subTab === 'seo' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left 7 Cols: Editor Form */}
          <form onSubmit={handleSave} className="xl:col-span-7 space-y-5">
            {formError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2"
              >
                <XCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* SECTION 1: SITE-WIDE META TAGS */}
            {showMetaSection && (
              <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900">
                      1. Site-Wide Meta Tags &amp; Indexing
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Controls browser tab title, search snippet copy, canonical URL, and crawl rules.
                    </p>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">document.head</span>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 mb-1">
                    <label
                      htmlFor="seo-site-title"
                      className="text-xs font-semibold text-slate-700"
                    >
                      Site Title (&lt;title&gt;) *
                    </label>
                    <span
                      className={`text-xs font-mono font-semibold tabular-nums whitespace-nowrap ${
                        titleLen >= 30 && titleLen <= 60
                          ? 'text-emerald-700'
                          : titleLen > 75 || titleLen < 15
                            ? 'text-rose-600'
                            : 'text-amber-600'
                      }`}
                    >
                      {titleLen} / 60 chars ·{' '}
                      {titleLen >= 30 && titleLen <= 60
                        ? 'Optimal'
                        : titleLen < 30
                          ? 'Short'
                          : 'May truncate'}
                    </span>
                  </div>
                  <input
                    id="seo-site-title"
                    type="text"
                    maxLength={120}
                    required
                    value={draft.siteTitle}
                    onChange={(e) => handleFieldChange('siteTitle', e.target.value)}
                    placeholder="Rentmojo — Rent Mobiles, Laptops & Appliances Online"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:border-[#DC3226] focus:outline-none"
                  />
                  <div className="mt-1.5 h-1 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-150 ${
                        titleLen >= 30 && titleLen <= 60
                          ? 'bg-emerald-600'
                          : titleLen > 75 || titleLen < 15
                            ? 'bg-rose-500'
                            : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.min(100, Math.round((titleLen / 65) * 100))}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 mb-1">
                    <label
                      htmlFor="seo-meta-desc"
                      className="text-xs font-semibold text-slate-700"
                    >
                      Meta Description (&lt;meta name=&quot;description&quot;&gt;) *
                    </label>
                    <span
                      className={`text-xs font-mono font-semibold tabular-nums whitespace-nowrap ${
                        descLen >= 120 && descLen <= 160
                          ? 'text-emerald-700'
                          : descLen > 200 || descLen < 70
                            ? 'text-rose-600'
                            : 'text-amber-600'
                      }`}
                    >
                      {descLen} / 160 chars ·{' '}
                      {descLen >= 120 && descLen <= 160
                        ? 'Ideal'
                        : descLen < 120
                          ? 'Expand'
                          : 'Long'}
                    </span>
                  </div>
                  <textarea
                    id="seo-meta-desc"
                    rows={3}
                    maxLength={320}
                    required
                    value={draft.metaDescription}
                    onChange={(e) => handleFieldChange('metaDescription', e.target.value)}
                    placeholder="Summarize your rental catalog, 48-hour delivery, and key benefits in 120–160 characters..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:border-[#DC3226] focus:outline-none resize-y"
                  />
                  <div className="mt-1.5 h-1 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-150 ${
                        descLen >= 120 && descLen <= 160
                          ? 'bg-emerald-600'
                          : descLen > 200 || descLen < 70
                            ? 'bg-rose-500'
                            : 'bg-amber-500'
                      }`}
                      style={{ width: `${Math.min(100, Math.round((descLen / 170) * 100))}%` }}
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="seo-meta-keywords"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Meta Keywords (comma-separated)
                  </label>
                  <input
                    id="seo-meta-keywords"
                    type="text"
                    maxLength={320}
                    value={draft.metaKeywords}
                    onChange={(e) => handleFieldChange('metaKeywords', e.target.value)}
                    placeholder="rent iphone india, laptop rental, furniture rental, rentmojo"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:border-[#DC3226] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label
                        htmlFor="seo-canonical-url"
                        className="text-xs font-semibold text-slate-700"
                      >
                        Canonical URL
                      </label>
                      <button
                        type="button"
                        onClick={handleUseCurrentOrigin}
                        className="text-[11px] font-semibold text-[#DC3226] hover:underline"
                      >
                        Use current URL
                      </button>
                    </div>
                    <input
                      id="seo-canonical-url"
                      type="url"
                      maxLength={300}
                      value={draft.canonicalUrl}
                      onChange={(e) => handleFieldChange('canonicalUrl', e.target.value)}
                      placeholder="https://rentmojo.in/"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-800 focus:border-[#DC3226] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="seo-robots"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Robots Directive
                    </label>
                    <select
                      id="seo-robots"
                      value={draft.robotsDirective}
                      onChange={(e) =>
                        handleFieldChange('robotsDirective', e.target.value as SeoRobotsDirective)
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800 bg-white focus:border-[#DC3226] focus:outline-none"
                    >
                      <option value="index, follow">index, follow (Recommended — Public)</option>
                      <option value="index, nofollow">index, nofollow</option>
                      <option value="noindex, follow">noindex, follow (Hide from Search)</option>
                      <option value="noindex, nofollow">noindex, nofollow (Private)</option>
                    </select>
                  </div>
                </div>
              </section>
            )}

            {/* SECTION 2: OPENGRAPH & TWITTER / X SOCIAL CARDS */}
            {showSocialSection && (
              <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <Share2 className="w-4 h-4 text-[#DC3226]" />
                      <span>2. OpenGraph &amp; Twitter / X Social Cards</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Customize link cards shared on WhatsApp, Facebook, LinkedIn, Slack, and X.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSyncSocialFromSearch}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 whitespace-nowrap transition-colors"
                  >
                    Sync from Meta Tags
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="seo-og-site-name"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      og:site_name *
                    </label>
                    <input
                      id="seo-og-site-name"
                      type="text"
                      maxLength={80}
                      required
                      value={draft.ogSiteName}
                      onChange={(e) => handleFieldChange('ogSiteName', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:border-[#DC3226] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="seo-og-type"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      og:type
                    </label>
                    <select
                      id="seo-og-type"
                      value={draft.ogType}
                      onChange={(e) => handleFieldChange('ogType', e.target.value as SeoOgType)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800 bg-white focus:border-[#DC3226] focus:outline-none"
                    >
                      <option value="website">website</option>
                      <option value="product">product</option>
                      <option value="article">article</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="seo-og-title"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    OpenGraph Title (og:title) *
                  </label>
                  <input
                    id="seo-og-title"
                    type="text"
                    maxLength={120}
                    required
                    value={draft.ogTitle}
                    onChange={(e) => handleFieldChange('ogTitle', e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:border-[#DC3226] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="seo-og-desc"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    OpenGraph Description (og:description) *
                  </label>
                  <textarea
                    id="seo-og-desc"
                    rows={2}
                    maxLength={320}
                    required
                    value={draft.ogDescription}
                    onChange={(e) => handleFieldChange('ogDescription', e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:border-[#DC3226] focus:outline-none resize-y"
                  />
                </div>

                <div className="space-y-2.5">
                  <label
                    htmlFor="seo-og-image"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Social Share Image URL (og:image — 1200×630 recommended)
                  </label>
                  <input
                    id="seo-og-image"
                    type="text"
                    maxLength={500}
                    value={draft.ogImageUrl}
                    onChange={(e) => handleFieldChange('ogImageUrl', e.target.value)}
                    placeholder="/assets/catalog/sofa-lifestyle.jpg or https://..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-800 focus:border-[#DC3226] focus:outline-none"
                  />

                  {/* Verified Brand Image Quick Picker */}
                  <div>
                    <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                      Quick Brand Banner Presets (click to apply to OpenGraph &amp; X):
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {OG_IMAGE_PRESETS.map((preset) => {
                        const selected = draft.ogImageUrl.trim() === preset.url;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => handleSelectOgPreset(preset.url, preset.label)}
                            className={`text-left rounded-lg border overflow-hidden transition-colors ${
                              selected
                                ? 'border-[#DC3226] ring-1 ring-[#DC3226] bg-[#FFF1F0]/40'
                                : 'border-slate-200 hover:border-slate-300 bg-white'
                            }`}
                          >
                            <div className="aspect-[16/10] w-full bg-slate-100 overflow-hidden">
                              <img
                                src={preset.url}
                                alt={preset.label}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="px-2 py-1.5 text-[11px] font-semibold text-slate-800 truncate">
                              {preset.label}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Twitter / X Card Overrides */}
                <div className="pt-3 border-t border-slate-100 space-y-3.5">
                  <div className="text-xs font-bold text-slate-800">Twitter / X Card Overrides</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="seo-twitter-card"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        twitter:card Format
                      </label>
                      <select
                        id="seo-twitter-card"
                        value={draft.twitterCard}
                        onChange={(e) =>
                          handleFieldChange('twitterCard', e.target.value as SeoTwitterCardType)
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800 bg-white focus:border-[#DC3226] focus:outline-none"
                      >
                        <option value="summary_large_image">summary_large_image (Large Banner)</option>
                        <option value="summary">summary (Compact Square)</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="seo-twitter-title"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        twitter:title
                      </label>
                      <input
                        id="seo-twitter-title"
                        type="text"
                        maxLength={120}
                        value={draft.twitterTitle}
                        onChange={(e) => handleFieldChange('twitterTitle', e.target.value)}
                        placeholder="Defaults to og:title if left blank"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:border-[#DC3226] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="seo-twitter-desc"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        twitter:description
                      </label>
                      <input
                        id="seo-twitter-desc"
                        type="text"
                        maxLength={320}
                        value={draft.twitterDescription}
                        onChange={(e) => handleFieldChange('twitterDescription', e.target.value)}
                        placeholder="Defaults to og:description if left blank"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:border-[#DC3226] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="seo-twitter-image"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        twitter:image
                      </label>
                      <input
                        id="seo-twitter-image"
                        type="text"
                        maxLength={500}
                        value={draft.twitterImageUrl}
                        onChange={(e) => handleFieldChange('twitterImageUrl', e.target.value)}
                        placeholder="Defaults to og:image if left blank"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-800 focus:border-[#DC3226] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* SECTION 3: SCHEMA.ORG JSON-LD STUDIO */}
            {showSchemaSection && (
              <section className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <Code2 className="w-4 h-4 text-teal-600" />
                      <span>3. Schema.org JSON-LD Structured Data</span>
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Injects live JSON-LD into &lt;head&gt; for Google Rich Results, Knowledge Graph, and FAQ snippets.
                    </p>
                  </div>
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={draft.jsonLdEnabled}
                      onChange={(e) => handleFieldChange('jsonLdEnabled', e.target.checked)}
                      className="w-4 h-4 accent-[#DC3226] rounded"
                    />
                    <span className="text-xs font-semibold text-slate-800">
                      {draft.jsonLdEnabled ? 'Active' : 'Disabled'}
                    </span>
                  </label>
                </div>

                {/* Builder vs Custom Raw JSON-LD Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() => handleToggleCustomJsonLd(false)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                        !draft.customJsonLdMode
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Visual Schema Builder
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleCustomJsonLd(true)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                        draft.customJsonLdMode
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Custom JSON-LD Editor
                    </button>
                  </div>

                  {draft.customJsonLdMode && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleLoadBuilderIntoCustomJson}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>Populate from Builder</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleFormatCustomJson}
                        className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
                      >
                        Format JSON
                      </button>
                    </div>
                  )}
                </div>

                {!draft.customJsonLdMode ? (
                  <div className="space-y-4">
                    {/* Schema Preset Cards */}
                    <div>
                      <div className="text-xs font-semibold text-slate-700 mb-2">
                        Schema.org Rich Result Template
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                        {SCHEMA_PRESET_OPTIONS.map((preset) => {
                          const selected = draft.schemaPreset === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => handleFieldChange('schemaPreset', preset.id)}
                              className={`text-left p-3 rounded-xl border transition-colors ${
                                selected
                                  ? 'border-[#DC3226] bg-[#FFF1F0]/50'
                                  : 'border-slate-200 bg-white hover:border-slate-300'
                              }`}
                            >
                              <div className="text-xs font-bold text-slate-900">{preset.title}</div>
                              <div className="text-[11px] font-mono text-teal-700 mt-0.5 truncate">
                                {preset.types}
                              </div>
                              <div className="text-[11px] text-slate-500 mt-1.5 leading-snug">
                                {preset.desc}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Structured Brand & Entity Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="seo-org-name"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Organization / Store Name *
                        </label>
                        <input
                          id="seo-org-name"
                          type="text"
                          maxLength={100}
                          required
                          value={draft.organizationName}
                          onChange={(e) => handleFieldChange('organizationName', e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:border-[#DC3226] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="seo-org-url"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Organization Website URL
                        </label>
                        <input
                          id="seo-org-url"
                          type="url"
                          maxLength={300}
                          value={draft.organizationUrl}
                          onChange={(e) => handleFieldChange('organizationUrl', e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-800 focus:border-[#DC3226] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="seo-org-logo"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Brand Logo URL (Schema logo)
                        </label>
                        <input
                          id="seo-org-logo"
                          type="text"
                          maxLength={500}
                          value={draft.organizationLogoUrl}
                          onChange={(e) =>
                            handleFieldChange('organizationLogoUrl', e.target.value)
                          }
                          placeholder="/assets/catalog/mojo-secure.svg"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-800 focus:border-[#DC3226] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="seo-price-range"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Price Range (OnlineStore rich snippet)
                        </label>
                        <input
                          id="seo-price-range"
                          type="text"
                          maxLength={40}
                          value={draft.priceRange}
                          onChange={(e) => handleFieldChange('priceRange', e.target.value)}
                          placeholder="₹499 - ₹8,999/mo"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:border-[#DC3226] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="seo-contact-phone"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Customer Support Phone (ContactPoint)
                        </label>
                        <input
                          id="seo-contact-phone"
                          type="text"
                          maxLength={40}
                          value={draft.contactPhone}
                          onChange={(e) => handleFieldChange('contactPhone', e.target.value)}
                          placeholder="+91-80-6889-6889"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-800 focus:border-[#DC3226] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="seo-contact-email"
                          className="block text-xs font-semibold text-slate-700 mb-1"
                        >
                          Customer Support Email (ContactPoint)
                        </label>
                        <input
                          id="seo-contact-email"
                          type="email"
                          maxLength={140}
                          value={draft.contactEmail}
                          onChange={(e) => handleFieldChange('contactEmail', e.target.value)}
                          placeholder="support@rentmojo.in"
                          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:border-[#DC3226] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="seo-same-as"
                        className="block text-xs font-semibold text-slate-700 mb-1"
                      >
                        Official Social Profile URLs (sameAs — comma or newline separated)
                      </label>
                      <textarea
                        id="seo-same-as"
                        rows={2}
                        maxLength={600}
                        value={draft.sameAsUrls}
                        onChange={(e) => handleFieldChange('sameAsUrls', e.target.value)}
                        placeholder="https://www.instagram.com/rentmojo, https://twitter.com/rentmojo"
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-800 focus:border-[#DC3226] focus:outline-none resize-y"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <label htmlFor="seo-custom-jsonld" className="font-semibold text-slate-700">
                        Raw Schema.org JSON-LD Document
                      </label>
                      {customJsonValidation && (
                        <span
                          className={`font-semibold inline-flex items-center gap-1 ${
                            customJsonValidation.valid ? 'text-emerald-700' : 'text-rose-700'
                          }`}
                        >
                          {customJsonValidation.valid ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>
                                Valid · {customJsonValidation.nodeTypes.join(', ')}
                              </span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5" />
                              <span>{customJsonValidation.errors[0]}</span>
                            </>
                          )}
                        </span>
                      )}
                    </div>
                    <textarea
                      id="seo-custom-jsonld"
                      rows={12}
                      maxLength={12000}
                      spellCheck={false}
                      value={draft.customJsonLd}
                      onChange={(e) => handleFieldChange('customJsonLd', e.target.value)}
                      placeholder='{"@context": "https://schema.org", "@type": "Organization", "name": "Rentmojo"}'
                      className="w-full p-3.5 rounded-xl border border-slate-300 bg-slate-950 text-emerald-300 text-xs font-mono leading-relaxed focus:border-[#DC3226] focus:outline-none resize-y"
                    />
                    {customJsonValidation && customJsonValidation.warnings.length > 0 && (
                      <div className="text-xs text-amber-700 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>{customJsonValidation.warnings[0]}</span>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Save, Discard & Reset Bar */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetDefaults}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Load Defaults</span>
                </button>
                {isDirty && (
                  <button
                    type="button"
                    onClick={handleDiscardChanges}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Undo2 className="w-3.5 h-3.5" />
                    <span>Discard</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs text-slate-500">
                  {isDirty ? 'Unsaved draft changes' : 'Synced with live site'}
                </span>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-[#DC3226] hover:bg-[#c1291e] disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-2 shadow-xs transition-colors whitespace-nowrap"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Publishing...' : 'Save & Publish Live'}</span>
                </button>
              </div>
            </div>
          </form>

          {/* Right 5 Cols: Sticky Live Multi-Channel Preview & Audit */}
          <div className="xl:col-span-5">
            <SeoLivePreviewPane
              draft={draft}
              healthReport={healthReport}
              onNotify={onNotify}
            />
          </div>
        </div>
      )}

      {/* SUB-TAB 2: REAL-TIME VISITED USERS IP TRACKER */}
      {subTab === 'visitors' && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          {/* Toolbar */}
          <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span>Real-Time Visitor IP Addresses, Landing Paths &amp; Browser Details</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-emerald-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Streams every site visitor&apos;s public IP address, landing path, browser/OS details, location, and visit count directly from Firebase.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={filteredVisitors.length === 0}
                onClick={handleExportVisitorsCsv}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
              {visitorLogs.length > 0 && !confirmClearAll && (
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(true)}
                  className="px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear Logs</span>
                </button>
              )}
            </div>
          </div>

          {/* Inline 2-Step Clear All Logs Confirmation Bar */}
          {confirmClearAll && (
            <div className="px-4 sm:px-5 py-3 bg-rose-50 border-b border-rose-200 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs font-semibold text-rose-900">
                Clear all {visitorLogs.length} visitor IP log{visitorLogs.length === 1 ? '' : 's'} from Firebase? This action cannot be undone.
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={clearingAll}
                  onClick={() => setConfirmClearAll(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={clearingAll}
                  onClick={handleConfirmClearAllLogs}
                  className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{clearingAll ? 'Clearing...' : `Confirm Clear All (${visitorLogs.length})`}</span>
                </button>
              </div>
            </div>
          )}

          {/* Search + Device + Browser + Landing Path Filter Bar */}
          <div className="px-4 sm:px-5 py-3 bg-slate-50/70 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                aria-label="Search visitor IP logs"
                value={visitorSearch}
                onChange={(e) => setVisitorSearch(e.target.value)}
                placeholder="Filter by IP, landing path, browser, city..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 bg-white text-xs text-slate-800 focus:border-[#DC3226] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Browser Filter */}
              <div className="inline-flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
                <select
                  aria-label="Filter by browser"
                  value={browserFilter}
                  onChange={(e) => setBrowserFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 focus:border-[#DC3226] focus:outline-none"
                >
                  <option value="All">All Browsers</option>
                  {distinctBrowsers.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              {/* Landing Path Filter */}
              <select
                aria-label="Filter by landing path"
                value={landingPathFilter}
                onChange={(e) => setLandingPathFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-mono font-semibold text-slate-700 max-w-[180px] focus:border-[#DC3226] focus:outline-none"
              >
                <option value="All">All Landing Paths</option>
                {distinctLandingPaths.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>

              {/* Device Filter Buttons */}
              <div className="flex items-center gap-1">
                {(['All', 'Desktop', 'Mobile', 'Tablet'] as const).map((dev) => (
                  <button
                    key={dev}
                    type="button"
                    onClick={() => setDeviceFilter(dev)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                      deviceFilter === dev
                        ? 'bg-[#DC3226] text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {dev}
                  </button>
                ))}
              </div>

              {hasActiveVisitorFilters && (
                <button
                  type="button"
                  onClick={handleResetVisitorFilters}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#DC3226] hover:bg-rose-50 transition-colors"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Visitor IP Table */}
          {filteredVisitors.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Globe className="w-8 h-8 text-slate-300 mx-auto" />
              <div className="text-sm font-semibold text-slate-700">
                {visitorLogs.length === 0
                  ? 'Visitor logs are empty'
                  : 'No visitor IP records match your current filters'}
              </div>
              <p className="text-xs text-slate-500">
                {visitorLogs.length === 0
                  ? 'New storefront and page visits will appear here automatically in real time.'
                  : 'Try clearing or adjusting your IP, browser, device, or landing path filters.'}
              </p>
              {hasActiveVisitorFilters && (
                <button
                  type="button"
                  onClick={handleResetVisitorFilters}
                  className="mt-2 px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-4 font-semibold">Visitor IP Address</th>
                    <th className="py-3 px-4 font-semibold">Landing Path &amp; Referrer</th>
                    <th className="py-3 px-4 font-semibold">Browser &amp; Device Details</th>
                    <th className="py-3 px-4 font-semibold">Location &amp; Identity</th>
                    <th className="py-3 px-4 font-semibold text-right">Visits</th>
                    <th className="py-3 px-4 font-semibold">Last Seen</th>
                    <th className="py-3 px-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredVisitors.map((vis) => {
                    const DeviceIcon =
                      vis.deviceType === 'Mobile'
                        ? Smartphone
                        : vis.deviceType === 'Tablet'
                          ? Tablet
                          : Monitor;
                    const locationParts = [vis.city, vis.region, vis.country].filter(Boolean);
                    const locationLabel =
                      locationParts.length > 0 ? locationParts.join(', ') : 'Unknown Region';

                    return (
                      <tr key={vis.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4 align-top">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                              {vis.ipAddress}
                            </span>
                            <button
                              type="button"
                              title="Copy IP address"
                              aria-label={`Copy IP ${vis.ipAddress}`}
                              onClick={() => handleCopyIp(vis.ipAddress)}
                              className="p-1 rounded-md text-slate-400 hover:text-slate-800 hover:bg-slate-200/70 transition-colors"
                            >
                              {copiedIp === vis.ipAddress ? (
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </td>

                        <td className="py-3 px-4 align-top max-w-[240px]">
                          <div className="font-mono text-[11px] font-bold text-slate-900 truncate">
                            {vis.landingPath || '/'}
                          </div>
                          {vis.lastPath && vis.lastPath !== vis.landingPath && (
                            <div className="text-[10px] font-mono text-slate-500 truncate mt-0.5">
                              Last: {vis.lastPath}
                            </div>
                          )}
                          <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                            <ExternalLink className="w-3 h-3 shrink-0 text-slate-400" />
                            <span className="truncate">{vis.referrer || 'Direct'}</span>
                          </div>
                        </td>

                        <td className="py-3 px-4 align-top">
                          <div className="flex items-center gap-1.5 font-semibold text-slate-800">
                            <DeviceIcon className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                            <span>{vis.browserSummary}</span>
                          </div>
                          <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mt-0.5">
                            {vis.deviceType}
                          </div>
                        </td>

                        <td className="py-3 px-4 align-top">
                          <div className="flex items-start gap-1.5 text-slate-700 font-medium">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                            <div>
                              <div>{locationLabel}</div>
                              <div className="text-[10px] text-slate-500 mt-0.5">
                                {vis.customerName
                                  ? `${vis.customerName}${vis.customerEmail ? ` · ${vis.customerEmail}` : ''}`
                                  : vis.visitorType}
                                {vis.pincode ? ` · PIN ${vis.pincode}` : ''}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-4 align-top text-right">
                          <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-teal-50 border border-teal-200 text-teal-800 font-bold tabular-nums">
                            {vis.visitCount}
                          </span>
                        </td>

                        <td className="py-3 px-4 align-top whitespace-nowrap">
                          <div className="flex items-center gap-1 text-slate-700 font-medium tabular-nums">
                            <Clock className="w-3 h-3 text-slate-400" />
                            <span>
                              {new Date(vis.lastSeenIso).toLocaleString('en-IN', {
                                day: '2-digit',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5 tabular-nums">
                            First:{' '}
                            {new Date(vis.firstSeenIso).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                            })}
                          </div>
                        </td>

                        <td className="py-3 px-4 align-top text-right">
                          <button
                            type="button"
                            title="Delete visitor IP log"
                            aria-label={`Delete visitor IP ${vis.ipAddress}`}
                            onClick={async () => {
                              await onDeleteVisitorLog(vis.id);
                              onNotify(`Removed visitor record for ${vis.ipAddress}`);
                            }}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
