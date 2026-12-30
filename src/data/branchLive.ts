// A branch's opening hours, address, phones, Waze and booking link live in ONE place: the portal's
// "כרטיס סניף" (Haim, 2026-12-15 — "everyone reads from the portal"). This file reads that card and
// lays it onto the branch objects of branches.ts, which keep only what the portal doesn't hold
// (slug, names, nearby towns, SEO texts, map point, web bot…).
//
// Used in three places:
// - the browser (main.tsx): the build's copy / the last copy in localStorage first, then a fresh read;
// - the build (vite.config.ts): read before the HTML heads / JSON-LD / crawler text are written;
// - the server (server.ts): the AI bot's branch lines, read at request time.
// Keep it free of React and browser-only code at import time.

import { ALL_BRANCHES, Branch, BranchHours, BranchPhone, BRANCHES, SITE_URL, displayPhone, hoursRows, branchPath, telHref } from './branches.js';

export const PORTAL_BRANCH_URL = 'https://portal.smartesek.com/api/public/branch/';

/** What the portal's public branch card answers. Every text may be "" (= not set). */
export interface PortalBranchCard {
  tenantId: number;
  name?: string;
  shortName?: string;
  /** weekday "0".."6" → "HH:MM-HH:MM" (several windows comma-separated); a missing day = closed */
  hours?: Record<string, string>;
  examHours?: Record<string, string>;
  hasHours?: boolean;
  branchName?: string;
  address?: string;
  areaNote?: string;
  phone?: string;
  phoneContact?: string;
  /** The branch's phones in order, each { label: the whole title, number }; the first = `phone` */
  phones?: { label?: string; number?: string }[];
  whatsapp?: string;
  wazeUrl?: string;
  bookingLink?: string;
  updatedAt?: string;
}

/** tenantId → card */
export type PortalCards = Record<number, PortalBranchCard>;

const hhmm = (t: string) => {
  const [h, m] = t.split(':');
  return `${h.padStart(2, '0')}:${m}`;
};

/** The portal's per-day strings → one BranchHours per opening window. */
export function hoursFromCard(hours: Record<string, string> | undefined): BranchHours[] {
  const out: BranchHours[] = [];
  if (!hours || typeof hours !== 'object') return out;
  for (const [k, v] of Object.entries(hours)) {
    const day = Number(k);
    if (!Number.isInteger(day) || day < 0 || day > 6 || typeof v !== 'string') continue;
    const re = /(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(v))) out.push({ day, from: hhmm(m[1]), to: hhmm(m[2]) });
  }
  return out.sort((a, b) => a.day - b.day || a.from.localeCompare(b.from));
}

/** "https://cal.com/<user>/<event>" → "<user>/<event>"; any other link → "" (no Cal.com calendar). */
export function calLinkFrom(link: string | undefined): string {
  const m = /^https?:\/\/(?:www\.)?cal\.com\/([^?#]+?)\/?(?:[?#].*)?$/i.exec((link || '').trim());
  return m ? m[1] : '';
}

/** The card's booking link is a page of this site (the bot sends customers here, 2026-12-30). */
const isOwnSite = (link: string | undefined) => /^https?:\/\/(?:www\.)?goodoptika\.com(?:[/?#]|$)/i.test((link || '').trim());

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

/** The card's phones; a card from before the list (one phone + "who answers") → that one phone. */
export function phonesFromCard(card: PortalBranchCard): BranchPhone[] {
  if (Array.isArray(card.phones))
    return card.phones.map((p) => ({ label: str(p?.label), number: str(p?.number) })).filter((p) => p.number);
  const phone = str(card.phone);
  const who = str(card.phoneContact);
  return phone ? [{ label: who ? `חנות – ${who}` : 'חנות', number: phone }] : [];
}

/** Lay one card onto a branch (in place, so every module that holds the branch sees it). */
export function applyCard(b: Branch, card: PortalBranchCard): void {
  b.hours = hoursFromCard(card.hours);
  b.address = str(card.address);
  b.areaNote = str(card.areaNote);
  b.phones = phonesFromCard(card);
  b.phone = b.phones[0]?.number || '';
  b.whatsapp = str(card.whatsapp).replace(/\D/g, '');
  b.wazeUrl = str(card.wazeUrl);
  b.calLink = calLinkFrom(card.bookingLink) || (isOwnSite(card.bookingLink) ? b.siteCalLink || '' : '');
}

/** Lay every card we have onto its branch. Returns whether anything shown changed. */
export function applyCards(cards: PortalCards | null | undefined): boolean {
  if (!cards) return false;
  let changed = false;
  for (const b of ALL_BRANCHES) {
    const card = cards[b.portalTenantId];
    if (!card) continue;
    const before = JSON.stringify(b);
    applyCard(b, card);
    if (JSON.stringify(b) !== before) changed = true;
  }
  return changed;
}

/** Of two copies, per branch the card the portal saved last. */
export function newerCards(a: PortalCards | null | undefined, b: PortalCards | null | undefined): PortalCards {
  const out: PortalCards = { ...(a || {}) };
  for (const [k, card] of Object.entries(b || {})) {
    const id = Number(k);
    const cur = out[id];
    if (!cur || str(card.updatedAt) >= str(cur.updatedAt)) out[id] = card;
  }
  return out;
}

/** Read every branch's card in parallel. A card that fails / times out is simply left out. */
export async function fetchBranchCards(timeoutMs = 4000): Promise<PortalCards> {
  const ids = [...new Set(ALL_BRANCHES.map((b) => b.portalTenantId))];
  const results = await Promise.all(
    ids.map(async (id) => {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), timeoutMs);
      try {
        const r = await fetch(`${PORTAL_BRANCH_URL}${id}`, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
        if (!r.ok) return null;
        const card = (await r.json()) as PortalBranchCard;
        return card && typeof card === 'object' && Number(card.tenantId) === id ? card : null;
      } catch {
        return null;
      } finally {
        clearTimeout(t);
      }
    }),
  );
  const out: PortalCards = {};
  results.forEach((c, i) => { if (c) out[ids[i]] = c; });
  return out;
}

// ─── Texts built from the cards (crawler pages, llms.txt, the AI bot) ─────────────────────────

const esc = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** "יום א' 10:00-15:00, ד', ה' 12:00-18:00" — '' when the branch has no hours */
export const hoursText = (b: Branch) => hoursRows(b).map((r) => `${r.days} ${r.hours}`).join(', ');

/** The branches part of /about ("<!--branches-->" in src/content/about.html). */
export function aboutBranchesHtml(list: Branch[] = BRANCHES): string {
  return list
    .map((b) => {
      const hours = hoursText(b);
      const items = [
        `<li>שעות פתיחה: ${hours ? esc(hours) : 'בתיאום מראש – השעות מתפרסמות בעמוד הסניף'}</li>`,
        ...b.phones.map((p) => `<li>${esc(p.label || 'טלפון')}: <a href="${telHref(p.number)}">${esc(p.number)}</a></li>`),
        b.whatsapp ? `<li>וואטסאפ: <a href="https://wa.me/${b.whatsapp}">${esc(displayPhone(b.whatsapp))}</a></li>` : '',
        `<li>${b.wazeUrl ? `<a href="${esc(b.wazeUrl)}">ניווט ב-Waze</a> · ` : ''}<a href="${branchPath(b)}">עמוד הסניף</a> · <a href="${branchPath(b)}?page=campaign">קביעת תור ${esc(b.inName)}</a></li>`,
        b.nearby.length ? `<li>מגיעים אלינו מ: ${esc(b.nearby.join(', '))}</li>` : '',
      ].filter(Boolean);
      const place = b.address ? `הכתובת: ${esc(b.address)}${b.areaNote ? ` (${esc(b.areaNote)})` : ''}.` : '';
      const near = b.distanceNote ? ` הסניף נמצא ${esc(b.distanceNote)}.` : '';
      return `<h3>סניף ${esc(b.name)}</h3>\n      <p>${place}${near}</p>\n      <ul>\n        ${items.join('\n        ')}\n      </ul>`;
    })
    .join('\n\n      ');
}

/** The branches part of /llms.txt */
export function llmsBranchesText(list: Branch[] = BRANCHES): string {
  return list
    .map((b) =>
      [
        `### ${b.name}`,
        b.address ? `- כתובת: ${b.address}` : '',
        ...b.phones.map((p) => `- ${p.label || 'טלפון'}: ${p.number}`),
        `- שעות פעילות: ${hoursText(b) || 'בתיאום מראש'}`,
        `- עמוד הסניף: ${SITE_URL}${branchPath(b)}`,
        b.nearby.length ? `- אזורי שירות: ${b.nearby.join(', ')}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    )
    .join('\n\n');
}

/** An info page's HTML with its "<!--branches-->" filled from the branch data (app and build alike). */
export const fillInfoHtml = (html: string) => html.replace('<!--branches-->', () => aboutBranchesHtml());
