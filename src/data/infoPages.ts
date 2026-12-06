// (The text itself is loaded by src/data/infoHtml.ts for the app and read from disk by vite.config.ts.)
// The site's "document" pages (/about, /privacy, /terms). Their text lives in src/content/<id>.html and is used twice:
// the app shows it inside the normal site frame (header + footer), and the build writes it as plain HTML into
// dist/<id>.html so crawlers that don't run JavaScript read it.

export type InfoPageId = 'about' | 'privacy' | 'terms';

export interface InfoPage {
  id: InfoPageId;
  title: string;
  description: string;
}

export const INFO_PAGES: InfoPage[] = [
  {
    id: 'about',
    title: 'האופטיקה החברתית – מי אנחנו ואיך מגיעים אלינו',
    description: 'מי אנחנו ומה זו אופטיקה חברתית: כתובת, טלפון, שעות פתיחה והוראות הגעה לסניף אמירים ולסניף פרדס חנה-כרכור, וקישור לקביעת תור לבדיקת ראייה.',
  },
  {
    id: 'privacy',
    title: 'מדיניות פרטיות | האופטיקה החברתית אמירים',
    description: 'מדיניות הפרטיות ואבטחת המידע של האופטיקה החברתית, מצפה מנחם 86, אמירים: איזה מידע נאסף, למה, עם מי הוא משותף, עוגיות וכלי מדידה, והזכויות שלכם.',
  },
  {
    id: 'terms',
    title: 'תנאי שימוש | האופטיקה החברתית אמירים',
    description: 'תנאי השימוש והשירות של האופטיקה החברתית, מצפה מנחם 86, אמירים.',
  },
];

export function infoPageBySlug(slug: string | null | undefined): InfoPage | null {
  return INFO_PAGES.find((p) => p.id === slug) || null;
}

export function detectInfoPage(): InfoPage | null {
  if (typeof window === 'undefined') return null;
  const first = window.location.pathname.split('/').filter(Boolean)[0];
  return infoPageBySlug(first);
}
