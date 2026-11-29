import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Globe,
  Image as ImageIcon,
  Monitor,
  Share2,
  Smartphone,
  XCircle,
} from 'lucide-react';
import {
  SeoHealthReport,
  SiteSeoConfig,
  buildHeadHtmlSnippet,
  resolveActiveJsonLd,
} from '../utils/seoHelpers';

type PreviewChannel = 'google' | 'opengraph' | 'twitter' | 'code';

interface SeoLivePreviewPaneProps {
  draft: SiteSeoConfig;
  healthReport: SeoHealthReport;
  onNotify: (msg: string) => void;
}

export const SeoLivePreviewPane: React.FC<SeoLivePreviewPaneProps> = ({
  draft,
  healthReport,
  onNotify,
}) => {
  const [channel, setChannel] = useState<PreviewChannel>('google');
  const [serpViewport, setSerpViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [ogPlatform, setOgPlatform] = useState<'facebook' | 'whatsapp'>('facebook');
  const [codeMode, setCodeMode] = useState<'jsonld' | 'head'>('jsonld');
  const [copiedCode, setCopiedCode] = useState(false);
  const [ogImgFailed, setOgImgFailed] = useState(false);
  const [twitterImgFailed, setTwitterImgFailed] = useState(false);

  const effectiveTwitterImage = draft.twitterImageUrl.trim() || draft.ogImageUrl.trim();
  const effectiveTwitterTitle = draft.twitterTitle.trim() || draft.ogTitle.trim() || draft.siteTitle;
  const effectiveTwitterDesc =
    draft.twitterDescription.trim() || draft.ogDescription.trim() || draft.metaDescription;

  useEffect(() => {
    setOgImgFailed(false);
  }, [draft.ogImageUrl]);

  useEffect(() => {
    setTwitterImgFailed(false);
  }, [effectiveTwitterImage]);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://rentmojo.in';

  const resolvedJsonLd = useMemo(
    () => resolveActiveJsonLd(draft, origin),
    [draft, origin]
  );

  const headHtmlSnippet = useMemo(
    () => buildHeadHtmlSnippet(draft, origin),
    [draft, origin]
  );

  const displayDomain = useMemo(() => {
    try {
      return new URL(draft.canonicalUrl || 'https://rentmojo.in/').host;
    } catch {
      return 'rentmojo.in';
    }
  }, [draft.canonicalUrl]);

  const breadcrumbPath = useMemo(() => {
    try {
      const parsed = new URL(draft.canonicalUrl || 'https://rentmojo.in/');
      const path = parsed.pathname === '/' ? '' : parsed.pathname.replace(/\/+$/, '');
      return `${parsed.origin}${path ? ` › ${path.replace(/^\//, '').replace(/\//g, ' › ')}` : ''}`;
    } catch {
      return 'https://rentmojo.in';
    }
  }, [draft.canonicalUrl]);

  const activeCodeText =
    codeMode === 'jsonld'
      ? `<script type="application/ld+json">\n${resolvedJsonLd.jsonString}\n</script>`
      : headHtmlSnippet;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(activeCodeText);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
      onNotify(
        codeMode === 'jsonld'
          ? 'Copied Schema.org JSON-LD <script> tag to clipboard.'
          : 'Copied complete <head> SEO & OpenGraph HTML tags to clipboard.'
      );
    } catch {
      onNotify('Unable to copy automatically — select text directly from the preview box.');
    }
  };

  const titleLen = draft.siteTitle.trim().length;
  const descLen = draft.metaDescription.trim().length;
  const isIndexable = draft.robotsDirective.startsWith('index');

  const detectedFaqQuestions = useMemo(() => {
    const graph = Array.isArray(resolvedJsonLd.object?.['@graph'])
      ? (resolvedJsonLd.object['@graph'] as Array<Record<string, unknown>>)
      : [resolvedJsonLd.object];
    const faqNode = graph.find((node) => node?.['@type'] === 'FAQPage');
    if (!faqNode || !Array.isArray(faqNode.mainEntity)) return [];
    return (faqNode.mainEntity as Array<Record<string, unknown>>)
      .map((item) => String(item?.name || '').trim())
      .filter(Boolean)
      .slice(0, 2);
  }, [resolvedJsonLd]);

  return (
    <div className="space-y-5 xl:sticky xl:top-20">
      {/* Live Multi-Channel Preview Card */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 pt-4 pb-3 border-b border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Live Visibility Preview</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Updates instantly as you edit meta tags, social cards, and JSON-LD schema.
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-slate-500 tabular-nums shrink-0">
              {healthReport.score}/100
            </span>
          </div>

          {/* Channel Segmented Tabs */}
          <div
            role="tablist"
            aria-label="Live preview channels"
            className="grid grid-cols-4 gap-1 p-1 bg-slate-100 rounded-lg"
          >
            {(
              [
                { id: 'google', label: 'Google', icon: Globe },
                { id: 'opengraph', label: 'OpenGraph', icon: Share2 },
                { id: 'twitter', label: 'X Card', icon: ImageIcon },
                { id: 'code', label: 'JSON-LD', icon: Code2 },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = channel === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setChannel(tab.id)}
                  className={`px-2 py-1.5 rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-5">
          {/* CHANNEL 1: GOOGLE SEARCH SERP */}
          {channel === 'google' && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs text-slate-500">
                  Google SERP ·{' '}
                  <span className="font-mono tabular-nums text-slate-700">
                    {titleLen}ch title · {descLen}ch desc
                  </span>
                </div>
                <div className="inline-flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setSerpViewport('desktop')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                      serpViewport === 'desktop'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Monitor className="w-3 h-3" />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSerpViewport('mobile')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1 transition-colors ${
                      serpViewport === 'mobile'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Smartphone className="w-3 h-3" />
                    <span>Mobile</span>
                  </button>
                </div>
              </div>

              {!isIndexable && (
                <div className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    Robots directive is set to{' '}
                    <strong className="font-mono">{draft.robotsDirective}</strong> — search engines
                    are currently instructed not to index this page.
                  </span>
                </div>
              )}

              <div
                className={`rounded-xl border border-slate-200 bg-white p-4 transition-all ${
                  serpViewport === 'mobile' ? 'max-w-[360px] mx-auto shadow-xs' : 'w-full'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-[#DC3226] text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {(draft.ogSiteName || 'R').charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium text-[#202124] leading-tight truncate">
                      {draft.ogSiteName || 'Rentmojo'}
                    </div>
                    <div className="text-[11px] text-[#4d5156] leading-tight truncate">
                      {breadcrumbPath}
                    </div>
                  </div>
                </div>

                <div
                  className={`mt-2 font-normal text-[#1a0dab] leading-snug ${
                    serpViewport === 'mobile' ? 'text-[17px] line-clamp-2' : 'text-[19px] line-clamp-1'
                  }`}
                >
                  {draft.siteTitle || 'Untitled Site'}
                </div>

                <p
                  className={`mt-1 text-[13px] text-[#4d5156] leading-relaxed ${
                    serpViewport === 'mobile' ? 'line-clamp-3' : 'line-clamp-2'
                  }`}
                >
                  {draft.metaDescription ||
                    'Add a compelling 120–160 character meta description for searchers.'}
                </p>

                {/* Rich Result Preview from Active JSON-LD */}
                {draft.jsonLdEnabled && resolvedJsonLd.validation.valid && (
                  <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1.5">
                    <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-semibold text-emerald-700">Rich Result Active</span>
                      <span aria-hidden="true">·</span>
                      <span>{resolvedJsonLd.validation.nodeTypes.join(' + ')}</span>
                      {draft.priceRange.trim() && draft.schemaPreset === 'online_store' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{draft.priceRange.trim()}</span>
                        </>
                      )}
                    </div>

                    {detectedFaqQuestions.length > 0 && (
                      <div className="divide-y divide-slate-100 border-t border-slate-100 pt-1">
                        {detectedFaqQuestions.map((q) => (
                          <div
                            key={q}
                            className="py-1.5 text-xs text-slate-700 flex items-center justify-between gap-2"
                          >
                            <span className="truncate">{q}</span>
                            <span className="text-slate-400 text-[10px] shrink-0">▾</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {(titleLen > 60 || descLen > 160) && (
                <p className="text-[11px] text-amber-700">
                  {titleLen > 60
                    ? `Title is ${titleLen} chars and may truncate on Google Desktop (target 30–60 chars). `
                    : ''}
                  {descLen > 160
                    ? `Meta description is ${descLen} chars and may truncate in snippets (target 120–160 chars).`
                    : ''}
                </p>
              )}
            </div>
          )}

          {/* CHANNEL 2: OPENGRAPH (FACEBOOK / LINKEDIN / WHATSAPP) */}
          {channel === 'opengraph' && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs text-slate-500">
                  og:type <span className="font-mono text-slate-700">{draft.ogType}</span> · 1200×630
                </div>
                <div className="inline-flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setOgPlatform('facebook')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                      ogPlatform === 'facebook'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    FB / LinkedIn
                  </button>
                  <button
                    type="button"
                    onClick={() => setOgPlatform('whatsapp')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                      ogPlatform === 'whatsapp'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    WhatsApp
                  </button>
                </div>
              </div>

              {ogPlatform === 'facebook' ? (
                <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50">
                  <div className="aspect-[1.91/1] w-full bg-slate-900 relative overflow-hidden">
                    {draft.ogImageUrl.trim() && !ogImgFailed ? (
                      <img
                        src={draft.ogImageUrl.trim()}
                        alt={draft.ogTitle || 'OpenGraph share preview'}
                        referrerPolicy="no-referrer"
                        onError={() => setOgImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-[#DC3226]/90 flex flex-col items-center justify-center px-6 text-center">
                        <div className="text-xs font-mono text-slate-300">
                          {draft.ogSiteName || 'Rentmojo'}
                        </div>
                        <div className="mt-1 text-sm font-bold text-white line-clamp-2 max-w-xs">
                          {draft.ogTitle || draft.siteTitle}
                        </div>
                        <div className="mt-1.5 text-[11px] text-slate-300">
                          {draft.ogImageUrl.trim()
                            ? 'Image URL unreachable — choose a preset or valid image'
                            : 'Add an og:image URL (1200×630) to display a social photo'}
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="p-3.5 bg-[#F2F3F5] border-t border-slate-200 space-y-1">
                    <div className="text-[11px] uppercase tracking-wider text-slate-500 font-medium truncate">
                      {displayDomain}
                    </div>
                    <div className="text-sm font-bold text-slate-900 line-clamp-1">
                      {draft.ogTitle || draft.siteTitle}
                    </div>
                    <div className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {draft.ogDescription || draft.metaDescription}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-[#EFEAE2] p-4 border border-slate-200">
                  <div className="max-w-[330px] ml-auto rounded-xl bg-[#D9FDD3] p-2 shadow-xs border border-emerald-200/70 space-y-2">
                    <div className="rounded-lg overflow-hidden bg-white/85 border border-black/5">
                      <div className="aspect-[1.91/1] w-full bg-slate-900 overflow-hidden">
                        {draft.ogImageUrl.trim() && !ogImgFailed ? (
                          <img
                            src={draft.ogImageUrl.trim()}
                            alt={draft.ogTitle || 'WhatsApp preview'}
                            referrerPolicy="no-referrer"
                            onError={() => setOgImgFailed(true)}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full bg-slate-800 flex items-center justify-center text-xs text-slate-300 px-4 text-center">
                            {draft.ogSiteName || 'Rentmojo'} Social Preview
                          </div>
                        )}
                      </div>
                      <div className="p-2.5 space-y-0.5">
                        <div className="text-xs font-bold text-slate-900 line-clamp-1">
                          {draft.ogTitle || draft.siteTitle}
                        </div>
                        <div className="text-[11px] text-slate-600 line-clamp-2 leading-snug">
                          {draft.ogDescription || draft.metaDescription}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate pt-0.5">
                          {displayDomain}
                        </div>
                      </div>
                    </div>
                    <div className="px-1 text-xs text-[#027EB5] underline truncate">
                      {draft.canonicalUrl || 'https://rentmojo.in/'}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CHANNEL 3: X / TWITTER CARD */}
          {channel === 'twitter' && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>X / Twitter Card</span>
                <span className="font-mono text-slate-700">{draft.twitterCard}</span>
              </div>

              {draft.twitterCard === 'summary_large_image' ? (
                <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white">
                  <div className="aspect-[16/9] w-full bg-slate-900 relative overflow-hidden">
                    {effectiveTwitterImage && !twitterImgFailed ? (
                      <img
                        src={effectiveTwitterImage}
                        alt={effectiveTwitterTitle}
                        referrerPolicy="no-referrer"
                        onError={() => setTwitterImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-900 flex items-center justify-center text-xs text-slate-300 px-6 text-center">
                        Large Summary Banner ({displayDomain})
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-3 pt-8">
                      <div className="text-[11px] font-medium text-white/95 truncate">
                        {effectiveTwitterTitle}
                      </div>
                    </div>
                  </div>
                  <div className="px-3.5 py-2.5 border-t border-slate-100 space-y-0.5">
                    <div className="text-[11px] text-slate-500 truncate">{displayDomain}</div>
                    <div className="text-xs font-semibold text-slate-900 line-clamp-1">
                      {effectiveTwitterTitle}
                    </div>
                    <div className="text-[11px] text-slate-600 line-clamp-2">
                      {effectiveTwitterDesc}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 overflow-hidden bg-white flex items-stretch">
                  <div className="w-28 sm:w-32 shrink-0 bg-slate-900 overflow-hidden">
                    {effectiveTwitterImage && !twitterImgFailed ? (
                      <img
                        src={effectiveTwitterImage}
                        alt={effectiveTwitterTitle}
                        referrerPolicy="no-referrer"
                        onError={() => setTwitterImgFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-800 flex items-center justify-center text-[11px] text-slate-300 text-center p-2">
                        Square 1:1
                      </div>
                    )}
                  </div>
                  <div className="p-3 min-w-0 flex-1 flex flex-col justify-center space-y-1">
                    <div className="text-[11px] text-slate-500 truncate">{displayDomain}</div>
                    <div className="text-xs font-bold text-slate-900 line-clamp-1">
                      {effectiveTwitterTitle}
                    </div>
                    <div className="text-[11px] text-slate-600 line-clamp-2 leading-snug">
                      {effectiveTwitterDesc}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* CHANNEL 4: LIVE JSON-LD & <HEAD> HTML INSPECTOR */}
          {channel === 'code' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setCodeMode('jsonld')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                      codeMode === 'jsonld'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    JSON-LD Schema
                  </button>
                  <button
                    type="button"
                    onClick={() => setCodeMode('head')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                      codeMode === 'head'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Full &lt;head&gt; HTML
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 transition-colors"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {codeMode === 'jsonld' && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  {!draft.jsonLdEnabled ? (
                    <span className="text-amber-700 font-medium inline-flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      JSON-LD injection is currently disabled
                    </span>
                  ) : resolvedJsonLd.validation.valid ? (
                    <span className="text-emerald-700 font-medium inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Valid Schema.org · {resolvedJsonLd.validation.nodeTypes.join(', ')}
                    </span>
                  ) : (
                    <span className="text-rose-700 font-medium inline-flex items-center gap-1.5">
                      <XCircle className="w-3.5 h-3.5" />
                      {resolvedJsonLd.validation.errors[0]}
                    </span>
                  )}
                  <span className="text-[11px] font-mono text-slate-400">
                    {resolvedJsonLd.source === 'custom' ? 'Custom JSON' : draft.schemaPreset}
                  </span>
                </div>
              )}

              <pre className="p-3.5 rounded-xl bg-slate-950 text-emerald-300 text-[11px] font-mono leading-relaxed overflow-x-auto max-h-72">
                {activeCodeText}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Actionable SEO Readiness Checklist */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-xs font-bold text-slate-900">Search Visibility Audit</h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Live check against Google SERP, OpenGraph &amp; Schema.org guidelines
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm font-bold text-slate-900 tabular-nums">
              {healthReport.score}/100
            </div>
            <div
              className={`text-[11px] font-semibold ${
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
        </div>

        <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className={`h-full transition-all duration-200 ${
              healthReport.score >= 85
                ? 'bg-emerald-600'
                : healthReport.score >= 65
                  ? 'bg-amber-500'
                  : 'bg-rose-600'
            }`}
            style={{ width: `${healthReport.score}%` }}
          />
        </div>

        <ul className="divide-y divide-slate-100">
          {healthReport.checks.map((item) => (
            <li key={item.id} className="py-2.5 first:pt-1 last:pb-0 flex items-start gap-2.5 text-xs">
              {item.status === 'pass' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              ) : item.status === 'warn' ? (
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-slate-800 flex items-center justify-between gap-2">
                  <span>{item.label}</span>
                  <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                    {item.points}/{item.maxPoints}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 leading-snug">{item.detail}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
