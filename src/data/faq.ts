// The FAQ as the page shows it for a branch (or for the whole site when branch is null).
// Plain data, no React: vite.config.ts also reads it to put the same text into the static HTML.
import type { FAQItem } from '../types';
import { FAQ_ITEMS } from './opticsData';
import { Branch, BRANCHES, MULTI_BRANCH, displayPhone, branchWhatsapp } from './branches';

// The FAQ with the answers that depend on the branch (where we are, whom to tell about a cancellation)
export function faqFor(branch: Branch | null): FAQItem[] {
  return FAQ_ITEMS.map((item) => {
    if (item.showWazeButton) {
      if (branch?.slug === 'amirim') return item;
      if (branch) {
        return {
          ...item,
          answer: `סניף ${branch.name} נמצא ${branch.address ? `ב${branch.address}` : branch.inName} (${branch.distanceNote}). יום לפני הבדיקה נשלח אליך תזכורת עם הוראות הגעה מפורטות. מומלץ להביא משקפי ראייה קודמים אם יש.`,
          showWazeButton: !!branch.wazeUrl,
        };
      }
      return {
        ...item,
        question: 'איפה הסניפים שלכם ואיך מגיעים?',
        answer: !MULTI_BRANCH
          ? `הסניף שלנו ב${BRANCHES[0].address} (${BRANCHES[0].distanceNote}). יום לפני הבדיקה נשלח אליך תזכורת עם הוראות הגעה מפורטות.`
          : `יש לנו ${BRANCHES.length} סניפים: ${BRANCHES.map((b) => `${b.name}${b.address ? ` (${b.address})` : ''}`).join(', ')}. בוחרים סניף בראש הדף, ויום לפני הבדיקה נשלח אליך תזכורת עם הוראות הגעה מפורטות.`,
        showWazeButton: false,
      };
    }
    let answer = item.answer.replace('חלל עסקי באמירים בעלות נמוכה', 'חללים עסקיים בעלות נמוכה, הרחק מהקניונים');
    if (branch && branch.whatsapp && branch.slug !== 'amirim') answer = answer.replace('054-540-4183', displayPhone(branchWhatsapp(branch)));
    return { ...item, answer };
  });
}

