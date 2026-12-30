// The optics' branches. Every page, button and form that shows an address, hours, a phone or the
// booking calendar reads it from here — add a branch here, not as new hardcoded text in a component.
//
// Opening hours, address, area note, phones, WhatsApp, Waze and the booking link are NOT typed here:
// they live in the portal's "כרטיס סניף" (one place for every system — Haim, 2026-12-15) and are laid
// onto these objects by branchLive.ts (in the browser, at build time and in the server). Here they
// start empty; a field left empty is simply not shown: the site then says "בתיאום מראש" /
// "נחזור אליכם" for that branch instead of inventing a detail.
//
// This file is also read by vite.config.ts (to write each branch's own HTML head for Google /
// Facebook / WhatsApp previews) and server.ts — keep it plain data, with no imports.

export type BranchSlug = 'amirim' | 'pardes-hanna' | 'shlomi';

/** One opening window: day 0 = Sunday … 5 = Friday, times "HH:MM". */
export interface BranchHours {
  day: number;
  from: string;
  to: string;
}

/** One of a branch's phones, as typed in the portal: label = the whole title shown above the number */
export interface BranchPhone {
  label: string;
  number: string;
}

export interface Branch {
  slug: BranchSlug;
  /** The branch's business in the portal — its "כרטיס סניף" holds the hours / address / phones */
  portalTenantId: number;
  /** Short name: "אמירים" */
  name: string;
  /** "באמירים" / "בפרדס חנה-כרכור" */
  inName: string;
  /** Street address — from the portal; empty = not published yet */
  address: string;
  /** A line under the address: area, parking */
  areaNote: string;
  /** How far from the nearby cities, for the booking page */
  distanceNote: string;
  wazeUrl: string;
  /** For the map and Google's structured data */
  geo?: { lat: number; lng: number };
  /** The branch's own Cal.com event: "<user>/<event>" — empty = no online calendar yet */
  calLink: string;
  /** The calendar the site opens when the card's booking link is the site's own page (what the bot sends
   *  customers) instead of a Cal.com link. A Cal.com link in the card always wins. */
  siteCalLink?: string;
  /** Opening hours — from the portal's card */
  hours: BranchHours[];
  /** The main phone, "055-250-2584" — the first of `phones` (Google, "call us") */
  phone: string;
  /** The branch's phones from the portal's card, in its order: each with the title typed there
   *  ("קביעת תור – חנה", "חנות – סמדר"), shown exactly as written */
  phones: BranchPhone[];
  /** WhatsApp, international digits "9725…" */
  whatsapp: string;
  /** Towns the branch serves — written on its page so a search from them finds it */
  nearby: string[];
  /** Region for Google: "גליל עליון" */
  region: string;
  seoTitle: string;
  seoDescription: string;
  /** Not open yet: shown as "נפתח בקרוב", and booking = leave details to hear when it opens */
  comingSoon?: boolean;
  /** Opening day "YYYY-MM-DD": the site's booking days start from it, not from today */
  opensOn?: string;
  /** The branch's own web chat bot (Smartesek). Left out = the main bot (DEFAULT_WEB_BOT) */
  webBot?: WebBot;
}

export interface WebBot {
  botId: string;
  title: string;
  welcomeMessage: string;
}

/** The main web bot — אמירים, and every page that isn't a branch with a bot of its own */
export const DEFAULT_WEB_BOT: WebBot = {
  botId: 'bot_generic_252',
  title: 'האופטיקה החברתית אמירים',
  welcomeMessage:
    'הגעת לאופטיקה החברתית במושב אמירים.\nאנחנו מאמינים שראייה טובה מתחילה מיחס טוב.\n\nלא צריך להתרוצץ - אצלנו תמצא את כל מה שצריך במקום אחד:\n✅ בדיקת ראייה מתקדמת ומדויקת בחינם.\n✅ מבחר עצום של מסגרות בכל סגנון ותקציב.\n✅ שירות אישי וחם, עם התאמה מושלמת לצרכים שלך.\nאפשרויות:\nתיאום תור \nאיך מגיעים אליכם\nעדשות מולטיפוקל \nמהי אופטיקה חברתית\nסוגי מסגרות ומחירים\nמהם מרשמים רגילים\n\nמתי המשקפיים מוכנים',
};

/** BotApp's chat address every web bot talks to (it answers by the bot_id it gets) */
export const WEB_BOT_WEBHOOK = 'https://app.smartesek.com/api/public/chat';

export const SITE_URL = 'https://www.goodoptika.com';
export const BRAND_NAME = 'האופטיקה החברתית';

// ─── Turning a branch off / on ───────────────────────────────────────────────────────────────
// A branch listed here is taken off the whole site: its page, cards, booking picker, structured
// data and the AI bot's answers. Its details below stay as they are — to bring it back, just
// delete its slug from this list (or empty the list) and redeploy.
export const HIDDEN_BRANCHES: BranchSlug[] = [];

/** The fields the portal's card fills (branchLive.ts) — empty until it is read. */
const FROM_PORTAL = () => ({ address: '', areaNote: '', wazeUrl: '', calLink: '', hours: [] as BranchHours[], phone: '', phones: [] as BranchPhone[], whatsapp: '' });

/** Every branch, shown or hidden. The site reads BRANCHES (only the shown ones). */
export const ALL_BRANCHES: Branch[] = [
  {
    slug: 'amirim',
    portalTenantId: 1,
    name: 'אמירים',
    inName: 'באמירים',
    ...FROM_PORTAL(),
    siteCalLink: 'haoptika-hatova/30min',
    distanceNote: "15 דק' מכרמיאל, 20 דק' מצפת",
    geo: { lat: 32.936389, lng: 35.454517 },
    nearby: ['כרמיאל', 'צפת', 'ראש פינה', 'חצור הגלילית', 'מירון', 'ספסופה', 'כפר שמאי', 'פקיעין', 'מגדל תפן', 'מרום הגליל'],
    region: 'גליל עליון',
    seoTitle: 'האופטיקה החברתית אמירים | בדיקת ראייה ומשקפיים ב-150 ₪ ליד כרמיאל וצפת',
    seoDescription:
      'האופטיקה החברתית במצפה מנחם 86, אמירים: בדיקת ראייה חינם, משקפי ראייה מלאים ב-150 ₪ ועדשות מולטיפוקל מ-800 ₪. 15 דקות מכרמיאל, 20 דקות מצפת. קביעת תור ביומן.',
  },
  {
    slug: 'pardes-hanna',
    portalTenantId: 5,
    name: 'פרדס חנה-כרכור',
    inName: 'בפרדס חנה-כרכור',
    ...FROM_PORTAL(),
    siteCalLink: 'haoptika-hatova/pardes-hana-30min',
    distanceNote: 'ליד בנימינה, חדרה וזכרון יעקב',
    // Opened Tuesday 24.11.2026 — the site offers days from then (opensOn).
    opensOn: '2026-11-24',
    nearby: ['פרדס חנה', 'כרכור', 'בנימינה', 'גבעת עדה', 'עין שמר', 'חדרה', 'אור עקיבא', 'קיסריה', 'זכרון יעקב', 'תלמי אלעזר', 'כפר גליקסון'],
    region: 'השרון הצפוני',
    webBot: {
      botId: 'bot_485265',
      title: 'האופטיקה החברתית פרדס חנה-כרכור',
      welcomeMessage:
        'הגעת לאופטיקה החברתית בפרדס חנה-כרכור (נחלה 6, מרכז "שדות", כרכור).\nאנחנו מאמינים שראייה טובה מתחילה מיחס טוב.\n\nלא צריך להתרוצץ - אצלנו תמצא את כל מה שצריך במקום אחד:\n✅ בדיקת ראייה מתקדמת ומדויקת בחינם.\n✅ מבחר עצום של מסגרות בכל סגנון ותקציב.\n✅ שירות אישי וחם, עם התאמה מושלמת לצרכים שלך.\nאפשרויות:\nתיאום תור \nאיך מגיעים אליכם\nעדשות מולטיפוקל \nמהי אופטיקה חברתית\nסוגי מסגרות ומחירים\nמהם מרשמים רגילים\n\nמתי המשקפיים מוכנים',
    },
    seoTitle: 'האופטיקה החברתית פרדס חנה-כרכור | בדיקת ראייה ומשקפיים ב-150 ₪',
    seoDescription:
      'סניף חדש של האופטיקה החברתית בנחלה 6, מרכז "שדות" כרכור: בדיקת ראייה חינם ע"י אופטומטריסט מוסמך, משקפי ראייה מלאים ב-150 ₪ ועדשות מולטיפוקל מ-800 ₪. ליד בנימינה, חדרה וזכרון יעקב. קביעת תור ביומן.',
  },
  {
    slug: 'shlomi',
    portalTenantId: 6,
    name: 'שלומי',
    inName: 'בשלומי',
    ...FROM_PORTAL(),
    siteCalLink: 'haoptika-hatova/shlomi-30min',
    distanceNote: 'ליד נהריה, מעלות ומצובה',
    // Open since 15.12.2026, run by אמירים' team
    nearby: ['שלומי', 'נהריה', 'מעלות-תרשיחא', 'מצובה', 'בצת', 'חניתה', 'אילון', 'גורן', 'כפר ורדים', 'מטה אשר'],
    region: 'הגליל המערבי',
    seoTitle: 'האופטיקה החברתית שלומי | בדיקת ראייה ומשקפיים ב-150 ₪ ליד נהריה',
    seoDescription:
      'סניף חדש של האופטיקה החברתית בשלומי סנטר: בדיקת ראייה חינם ע"י אופטומטריסט מוסמך, משקפי ראייה מלאים ב-150 ₪ ועדשות מולטיפוקל מ-800 ₪. ליד נהריה ומעלות. קביעת תור ביומן.',
  },
];

export const BRANCHES: Branch[] = ALL_BRANCHES.filter((b) => !HIDDEN_BRANCHES.includes(b.slug));

export const DEFAULT_BRANCH = BRANCHES[0];

/** More than one branch on the site — else branch pickers and "our branches" lists are left out. */
export const MULTI_BRANCH = BRANCHES.length > 1;

/** The phone / WhatsApp the brand uses when a branch has none of its own yet. */
export const MAIN_WHATSAPP = '972545404183';
export const MAIN_PHONE = '055-250-2584';

export function branchBySlug(slug: string | null | undefined): Branch | null {
  if (!slug) return null;
  const s = slug.toLowerCase().replace(/^\/+|\/+$/g, '');
  return BRANCHES.find((b) => b.slug === s) || null;
}

/** All branch names joined: "אמירים, פרדס חנה-כרכור ושלומי" */
export const ALL_BRANCH_NAMES = BRANCHES.map((b) => b.name).reduce(
  (acc, n, i, arr) => (i === 0 ? n : i === arr.length - 1 ? `${acc} ו${n}` : `${acc}, ${n}`),
  '',
);

/** "3 סניפים: אמירים, פרדס חנה-כרכור ושלומי" — or just the address when there is one branch */
export const BRANCHES_SUMMARY = MULTI_BRANCH ? `${BRANCHES.length} סניפים: ${ALL_BRANCH_NAMES}` : DEFAULT_BRANCH.address;

/** The page of a branch: "/pardes-hanna" */
export const branchPath = (b: Branch) => `/${b.slug}`;

const DAY_LETTERS = ["א'", "ב'", "ג'", "ד'", "ה'", "ו'", "ש'"];
const DAY_NAMES = ['יום ראשון', 'יום שני', 'יום שלישי', 'יום רביעי', 'יום חמישי', 'יום שישי', 'שבת'];
export const dayName = (d: number) => DAY_NAMES[d] || '';

/** Hours grouped for display: [{ days: "ד', ה'", hours: "12:00-18:00" }, …] — a day with two windows: "09:00-13:00, 16:00-19:00" */
export function hoursRows(b: Branch): { days: string; hours: string }[] {
  const perDay = new Map<number, string[]>();
  [...b.hours]
    .sort((a, c) => a.day - c.day || a.from.localeCompare(c.from))
    .forEach((h) => perDay.set(h.day, [...(perDay.get(h.day) || []), `${h.from}-${h.to}`]));
  const rows: { days: number[]; hours: string }[] = [];
  perDay.forEach((windows, day) => {
    const hours = windows.join(', ');
    const same = rows.find((r) => r.hours === hours);
    if (same) same.days.push(day);
    else rows.push({ days: [day], hours });
  });
  return rows.map((r) => ({
    days: r.days.length === 1 ? `יום ${DAY_LETTERS[r.days[0]]}` : r.days.map((d) => DAY_LETTERS[d]).join(', '),
    hours: r.hours,
  }));
}

/** The web bot for a page: the branch's own, else the main one */
export const webBotFor = (b: Branch | null): WebBot => (b && b.webBot) || DEFAULT_WEB_BOT;

export const branchWhatsapp = (b: Branch | null) => (b && b.whatsapp) || MAIN_WHATSAPP;
export const branchPhone = (b: Branch | null) => (b && b.phone) || MAIN_PHONE;
/** The title of the main phone ("חנות – חנה"), as typed in the portal */
export const branchPhoneLabel = (b: Branch | null) => (b && b.phones[0]?.label) || 'טלפון';

/** "tel:0549131704" */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`;

/** wa.me link; a branch without its own number gets a first line naming the branch. */
export function whatsappLink(b: Branch | null, text?: string): string {
  const own = !!(b && b.whatsapp);
  const msg = text || (b && !own ? `שלום, אשמח לפרטים על סניף ${b.name}` : '');
  return `https://wa.me/${branchWhatsapp(b)}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`;
}

/** "054-540-4183" from "972545404183" */
export function displayPhone(intl: string): string {
  const local = intl.replace(/^972/, '0');
  return local.length === 10 ? `${local.slice(0, 3)}-${local.slice(3, 6)}-${local.slice(6)}` : local;
}

/** Google Maps embed for the branch (by its coordinates, else its address, else the town). */
export function mapEmbedUrl(b: Branch): string {
  const q = b.geo ? `${b.geo.lat},${b.geo.lng}` : b.address || b.name;
  return `https://www.google.com/maps?q=${encodeURIComponent(q)}&hl=iw&z=15&output=embed`;
}

/** The business's official profiles (the same links the site footer shows) — written as sameAs. */
export const SOCIAL_PROFILES = [
  'https://www.instagram.com/hopticahatova/',
  'https://www.facebook.com/profile.php?id=61561077188241',
];

/** schema.org Optician for the branch — Google's local results read this. */
export function branchJsonLd(b: Branch): Record<string, unknown> {
  const url = `${SITE_URL}${branchPath(b)}`;
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return {
    '@context': 'https://schema.org',
    '@type': 'Optician',
    '@id': `${url}#branch`,
    name: `${BRAND_NAME} ${b.name}`,
    url,
    image: `${SITE_URL}/og-image.jpg`,
    priceRange: '₪150-₪1200',
    sameAs: SOCIAL_PROFILES,
    ...(b.phone ? { telephone: `+972${b.phone.replace(/\D/g, '').replace(/^0/, '')}` } : {}),
    address: {
      '@type': 'PostalAddress',
      ...(b.address ? { streetAddress: b.address } : {}),
      addressLocality: b.name,
      addressRegion: b.region,
      addressCountry: 'IL',
    },
    ...(b.geo ? { geo: { '@type': 'GeoCoordinates', latitude: b.geo.lat, longitude: b.geo.lng } } : {}),
    ...(b.geo || b.address
      ? {
          hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            b.geo ? `${b.geo.lat},${b.geo.lng}` : b.address,
          )}`,
        }
      : {}),
    ...(b.hours.length
      ? {
          openingHoursSpecification: b.hours.map((h) => ({
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: days[h.day],
            opens: h.from,
            closes: h.to,
          })),
        }
      : {}),
    areaServed: b.nearby.map((n) => ({ '@type': 'City', name: n })),
    parentOrganization: { '@type': 'Organization', name: BRAND_NAME, url: SITE_URL },
  };
}
