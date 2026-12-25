// Where a visitor came from, found by ourselves (Haim, 2026-12-25 — someone else runs the Facebook campaign and
// its ad links must not be touched): Facebook / Instagram add `fbclid` to every link pressed there. Kept for
// 28 days, so a visitor who comes back later by themselves still counts. It can't tell a paid ad from a regular
// post (both carry fbclid), and only says which campaign when the link itself has utm_campaign.
//
// Also counts what visitors do on the site (one row per visit and step, no personal data) — sent to our server,
// which passes it to the branch's CRM ("👣 מפייסבוק לאתר" on its dashboard).
import { branchBySlug, whatsappLink, type Branch } from '../data/branches';

export type MetaPlatform = 'facebook' | 'instagram';
/** Which ad, when its link says so: utm_campaign / utm_id, and Meta's numbers in utm_content (ad) / utm_term (ad set) */
export interface MetaAd { campaign?: string; adId?: string; adsetId?: string }
interface Stored { platform: MetaPlatform; fbclid?: string; ad?: MetaAd; at: number }

const KEY = 'optica_meta_visit';
const KEEP_MS = 28 * 86400_000;
const INSTAGRAM = /instagram|^ig$/i;
const FACEBOOK = /facebook|^(fb|meta)$|^(fb|meta)[ _-]/i;
// links we send ourselves can pick up an fbclid on the way (WhatsApp's link page) — they are not Facebook visits
const OUR_OWN = /^wa|whats|bot|sms|chatgpt|google/i;

const hostOf = (url: string) => { try { return new URL(url).hostname; } catch { return ''; } };

export function adFromLink(search: string): MetaAd | undefined {
  const params = new URLSearchParams(search);
  const get = (k: string) => (params.get(k) || '').trim().slice(0, 200);
  const id = (k: string) => (/^\d{10,25}$/.test(get(k)) ? get(k) : '');
  const campaign = get('utm_campaign') || get('campaign') || id('utm_id');
  const adId = id('utm_content');
  const adsetId = id('utm_term');
  if (!campaign && !adId) return undefined;
  return { ...(campaign ? { campaign } : {}), ...(adId ? { adId } : {}), ...(adsetId ? { adsetId } : {}) };
}

/** What this page load says: a platform, null = clearly from elsewhere, undefined = says nothing. */
export function detectMeta(search: string, referrer: string, userAgent: string): Omit<Stored, 'at'> | null | undefined {
  const params = new URLSearchParams(search);
  const utm = (params.get('utm_source') || params.get('source') || '').trim();
  const fbclid = (params.get('fbclid') || '').trim().slice(0, 400) || undefined;
  const host = hostOf(referrer);
  if (OUR_OWN.test(utm) || /whatsapp\.(com|net)$|^l\.wl\.co$/i.test(host)) return null;
  const fromInstagram = INSTAGRAM.test(utm) || /(^|\.)instagram\.com$/i.test(host) || /Instagram/.test(userAgent);
  const fromFacebook = FACEBOOK.test(utm) || /(^|\.)(facebook\.com|fb\.com|fb\.me)$/i.test(host) || /FBAN|FBAV/.test(userAgent);
  if (!fbclid && !fromInstagram && !fromFacebook) return undefined;
  return { platform: fromInstagram ? 'instagram' : 'facebook', ...(fbclid ? { fbclid } : {}) };
}

let current: Stored | null = null;
let loaded = false;

export function metaVisit(): Stored | null {
  if (loaded || typeof window === 'undefined') return current;
  loaded = true;
  let kept: Stored | null = null;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && (raw.platform === 'facebook' || raw.platform === 'instagram') && Date.now() - raw.at < KEEP_MS) kept = raw;
  } catch { /* private mode */ }
  const now = detectMeta(window.location.search, document.referrer, navigator.userAgent);
  current = now === undefined ? kept : now && { ...now, fbclid: now.fbclid || kept?.fbclid, ad: adFromLink(window.location.search) || kept?.ad, at: Date.now() };
  try {
    if (current) localStorage.setItem(KEY, JSON.stringify(current));
    else localStorage.removeItem(KEY);
  } catch { /* private mode */ }
  return current;
}

// ── Every other visitor: what brought them (Haim, 2026-12-25 — a self-booked lead showed only "the calendar") ──
const ORIGIN_KEY = 'optica_origin';

/** The link's utm_source, a Google ad's click id, or the site / app they came from — undefined = nothing says. */
export function detectOrigin(search: string, referrer: string, ownHost: string): string | undefined {
  const params = new URLSearchParams(search);
  const utm = (params.get('utm_source') || params.get('source') || '').trim().slice(0, 80);
  if (utm) return utm;
  if (params.get('gclid') || params.get('gbraid') || params.get('wbraid')) return 'google-ads';
  const host = hostOf(referrer).replace(/^www\./, '');
  return host && host !== ownHost.replace(/^www\./, '') && !/(^|\.)cal\.com$/.test(host) ? host.slice(0, 80) : undefined;
}

let origin: string | undefined;
/** Kept 28 days like the Facebook visit; 'direct' = typed / a saved link / an app that doesn't say. */
export function visitOrigin(): string {
  if (origin || typeof window === 'undefined') return origin || 'direct';
  origin = detectOrigin(window.location.search, document.referrer, window.location.hostname);
  try {
    if (origin) localStorage.setItem(ORIGIN_KEY, JSON.stringify({ origin, at: Date.now() }));
    else {
      const raw = JSON.parse(localStorage.getItem(ORIGIN_KEY) || 'null');
      if (typeof raw?.origin === 'string' && Date.now() - raw.at < KEEP_MS) origin = raw.origin;
    }
  } catch { /* private mode */ }
  return (origin ||= 'direct');
}

/** The lead's source as the CRM knows it (server/webSource.ts there) — null when not from Facebook / Instagram. */
export function metaSourceName(): string | null {
  const v = metaVisit();
  return v ? (v.platform === 'instagram' ? 'אינסטגרם (אתר)' : 'פייסבוק (אתר)') : null;
}

const cookie = (name: string) => {
  try { return document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]+)`))?.[1] || ''; } catch { return ''; }
};

/** Facebook's click / browser ids, for the CRM's Conversions API */
export function metaIds(): Record<string, string> {
  const v = metaVisit();
  if (!v) return {};
  const fbp = cookie('_fbp');
  const fbc = cookie('_fbc');
  return { ...(v.fbclid ? { fbclid: v.fbclid } : {}), ...(fbc ? { fbc } : {}), ...(fbp ? { fbp } : {}) };
}

/** The ad that brought the visitor, also after the link's parameters are gone from the address */
export const metaAd = (): MetaAd => metaVisit()?.ad || {};

/** The same for a Cal.com booking: `metadata[...]` parameters come back in its booking webhook */
export function metaCalParams(): Record<string, string> {
  const v = metaVisit();
  // always said, so the CRM can tell a booking made on the site from one made on a bare cal.com link
  const out: Record<string, string> = { 'metadata[origin]': visitOrigin() };
  if (!v) return out;
  out['metadata[from]'] = v.platform;
  Object.entries(metaIds()).forEach(([k, value]) => { out[`metadata[${k}]`] = value; });
  Object.entries(metaAd()).forEach(([k, value]) => { if (value) out[`metadata[${k}]`] = value; });
  return out;
}

// ── What visitors do ────────────────────────────────────────────────────────────────────────────
export type VisitStep = 'visit' | 'stayed' | 'booking_page' | 'calendar' | 'form_open' | 'lead_sent' | 'booked' | 'whatsapp' | 'phone' | 'chat';

const sent = new Set<string>();
let visitId = '';
function getVisitId(): string {
  if (visitId) return visitId;
  try { visitId = sessionStorage.getItem('optica_visit') || ''; } catch { /* private mode */ }
  if (!visitId) {
    visitId = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
    try { sessionStorage.setItem('optica_visit', visitId); } catch { /* private mode */ }
  }
  return visitId;
}
const branchInUrl = () =>
  branchBySlug(window.location.pathname.split('/').filter(Boolean)[0])?.slug ||
  branchBySlug(new URLSearchParams(window.location.search).get('branch'))?.slug || '';

/** Counted once per visit and branch; never gets in the visitor's way. */
export function trackStep(step: VisitStep): void {
  try {
    const branch = branchInUrl();
    // a visitor who moved to another branch's page is a visit there too
    if (step !== 'visit' && !sent.has(`${branch}|visit`)) trackStep('visit');
    const key = `${branch}|${step}`;
    if (sent.has(key)) return;
    sent.add(key);
    const body = JSON.stringify({ visit: getVisitId(), step, branch, from: metaVisit()?.platform || 'other' });
    fetch('/api/visit-step', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
    const w = window as any;
    (w.dataLayer || (w.dataLayer = [])).push({ event: `site_${step}`, branch, from_meta: !!metaVisit() });
  } catch { /* counting is optional */ }
}

// A visitor from Facebook who writes on WhatsApp opens with the ads' agreed line: נועם (BotApp's isAdOpener)
// then opens a lead with a Meta source, when the phone has none. A text that says more (form details) stays.
export const AD_OPENER = 'היי, ראיתי את המודעה. אפשר פרטים נוספים';
export function whatsappHref(href: string): string {
  if (!metaVisit()) return href;
  try {
    const u = new URL(href);
    const text = u.searchParams.get('text') || '';
    if (/השארתי פרטים|ראיתי את המודעה/.test(text)) return href;
    const branch = text.match(/סניף [^,.\n]+/)?.[0];
    return `${u.origin}${u.pathname}?text=${encodeURIComponent(branch ? `${AD_OPENER} (${branch.trim()})` : AD_OPENER)}`;
  } catch { return href; }
}
export function openWhatsapp(branch: Branch | null): void {
  trackStep('whatsapp');
  window.open(whatsappHref(whatsappLink(branch)), '_blank');
}

export function startVisitTracking(): void {
  metaVisit();
  visitOrigin();
  trackStep('visit');
  // people who really looked, not a click by mistake
  setTimeout(() => { if (!document.hidden) trackStep('stayed'); }, 15_000);
  document.addEventListener('click', (e) => {
    const el = e.target as Element | null;
    if (el?.closest?.('#obw-fab')) trackStep('chat');
    const a = el?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!a) return;
    if (/^https:\/\/wa\.me\//.test(a.href)) {
      a.href = whatsappHref(a.href);
      trackStep('whatsapp');
    } else if (a.protocol === 'tel:') trackStep('phone');
  }, true);
}
