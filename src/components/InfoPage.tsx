import React from 'react';
import { InfoPage as InfoPageData } from '../data/infoPages';
import { INFO_HTML } from '../data/infoHtml';

// The text of /about, /privacy and /terms, shown inside the normal site frame (Navbar + Footer come from App)
export const InfoPageContent: React.FC<{ page: InfoPageData }> = ({ page }) => (
  <main className="info-doc flex-1" dangerouslySetInnerHTML={{ __html: INFO_HTML[page.id] }} />
);
