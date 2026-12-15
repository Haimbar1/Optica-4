import React from 'react';
import { InfoPage as InfoPageData } from '../data/infoPages';
import { INFO_HTML } from '../data/infoHtml';
import { fillInfoHtml } from '../data/branchLive';
import { useBranchDataVersion } from '../branchStore';

// The text of /about, /privacy and /terms, shown inside the normal site frame (Navbar + Footer come from App).
// The branches' addresses / hours / phones in it come from the portal's card ("<!--branches-->").
export const InfoPageContent: React.FC<{ page: InfoPageData }> = ({ page }) => {
  useBranchDataVersion();
  return <main className="info-doc flex-1" dangerouslySetInnerHTML={{ __html: fillInfoHtml(INFO_HTML[page.id]) }} />;
};
