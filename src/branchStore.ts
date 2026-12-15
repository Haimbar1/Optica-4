// The browser side of the portal's branch cards (src/data/branchLive.ts): before the first render
// the copy the build read (__PORTAL_BRANCH_CARDS__) and the last copy this browser saw
// (localStorage) are laid onto the branches — whichever the portal saved last; then a fresh read,
// and every screen re-renders when it brings something new.

import { useSyncExternalStore } from 'react';
import { applyCards, fetchBranchCards, newerCards, PortalCards } from './data/branchLive';

declare const __PORTAL_BRANCH_CARDS__: PortalCards | undefined;

const CACHE_KEY = 'optica_branch_cards_v1';

let version = 0;
const listeners = new Set<() => void>();
const bump = () => {
  version += 1;
  listeners.forEach((l) => l());
};

/** Changes whenever the branch data changed — for useMemo / effects that read branch fields. */
export function useBranchDataVersion(): number {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => version,
    () => version,
  );
}

function readCache(): PortalCards | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as PortalCards) : null;
  } catch {
    return null;
  }
}

/** Synchronously, before the first render: the build's copy, then this browser's last copy. */
export function applyStoredBranchCards(): void {
  const built = typeof __PORTAL_BRANCH_CARDS__ !== 'undefined' ? __PORTAL_BRANCH_CARDS__ : null;
  applyCards(newerCards(built, readCache()));
}

/** After the first render: read the portal and re-render if anything shown changed. */
export async function refreshBranchCards(): Promise<void> {
  const fresh = await fetchBranchCards(4000);
  if (!Object.keys(fresh).length) return; // portal unreachable — keep what we show
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(newerCards(readCache(), fresh)));
  } catch {
    /* private mode / full storage */
  }
  if (applyCards(fresh)) bump();
}
