import aboutHtml from '../content/about.html?raw';
import privacyHtml from '../content/privacy.html?raw';
import termsHtml from '../content/terms.html?raw';
import type { InfoPageId } from './infoPages';

export const INFO_HTML: Record<InfoPageId, string> = { about: aboutHtml, privacy: privacyHtml, terms: termsHtml };
