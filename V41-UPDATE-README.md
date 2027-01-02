# ICM V41 — Final subject-first homepage

Created by Khushi Dave · Founder

## Update from V40
Extract this ZIP into a folder, upload all files inside that folder into the existing GitHub repository root, and commit. Keep all other existing files. Do not upload the ZIP as a single file. GitHub Pages will deploy after HTTPS build completes. Refresh or Ctrl+F5. Service worker cache version advanced to 41. No live deployment performed by this update.

## Changes
- Approved homepage layout: compact full-width cable-stayed bridge panorama, centred search, subtle animated drafting line and direct links to CAD and Simulation Studio.
- Actual Signature Residence CAD model render in the CAD card. Simulation card uses an illustrative generated site image; it is not a screenshot of current gameplay.
- Subject-only default directory (24 actual subjects). No individual popular-calculator cards or topic shortcuts on homepage. Choose a subject to show its calculators; count, back navigation, subject-local filtering, global search, favourites, recent, formulas, written-question solver, full RCC design and other existing workspaces retained.
- Three compressed local WebP images: approximately 244 KB in total. No CAD or game renderer loaded on homepage, no external visual API, no new tracking or credentials. Responsive CSS and reduced-motion treatment.
- All game and CAD engine files, calculator engines/formulas and PDF reporting source files byte-for-byte unchanged from V40. This release is homepage-only: the future realistic gameplay upgrade is not included.

## Testing
- The homepage DOM test exercised every subject button and counted all 251 calculator links, local search and global search, question form opening, RCC workspace access, favourites, formula dialogue, theme, CAD/simulation navigation links and all local assets.
- All 251 calculator default report snapshots byte-identical to V40.
- All 251 calculator form tests executed with zero reported errors.
- 212 automated engineering calculator tests passed.
- ZIP checked for integrity; overlay verified to reproduce V41 from V40.
- Browser executable unavailable in this workspace, so actual mobile/desktop pixel rendering and live deployment remain unverified. Responsive CSS is provided; verify visual layout after deploying. Existing V40 simulations are unchanged.
