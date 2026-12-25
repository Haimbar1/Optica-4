import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import {applyStoredBranchCards, refreshBranchCards, useBranchDataVersion} from './branchStore';
import { startFloatingClose } from './floatingClose';
import { startVisitTracking } from './utils/visitSource';

// a popup's X stays in reach when the popup is scrolled
startFloatingClose();

// where the visitor came from (Facebook's fbclid) and what they do on the site
startVisitTracking();

// Branch hours / address / phones come from the portal's "כרטיס סניף": the last known copy now,
// a fresh one right after the first render.
applyStoredBranchCards();

// Re-renders the whole app when a fresh card brings new branch details (the branch objects are
// updated in place, so every screen just renders again — no state is lost). Memoized values that
// read branch fields take useBranchDataVersion() in their deps.
function Root() {
  useBranchDataVersion();
  return <App />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);

refreshBranchCards();
