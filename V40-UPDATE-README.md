# Indian Civil Matrix V40 — Homepage and Simulation Studio update
Created by Khushi Dave.

## Installation
This is one cumulative update for a site that already contains V35 (also works over V36–V39). Extract it, then upload the files inside the extracted folder to your existing GitHub repository root. Do not upload the ZIP itself. Commit to the branch used by GitHub Pages. Once the deployment finishes, refresh / Ctrl+F5. No automatic deployment was performed. Do not remove existing files.

## What changed
- Full-width panoramic bridge illustration with centered calculator search, wine/ivory theme, restrained animated drafting line, reduced-motion support, dark mode, no one-sided image card.
- All five simulation disciplines retained. New engineering views use actual model geometry and state; the original site view is still optional. In-game guidance shows a project brief, current action, and model-based feedback. Bridge has numbered joint selection. Earthquake has a comparison of tested alternatives and revision workflow. Reservoir has next-step water balance and gate recommendations. Construction has production and budget guidance and prevents premature handover. Town planning defaults to a clean map, with highlighted plot addresses and action suggestions.
- Existing CAD workflow and V36–V39 cumulative enhancements preserved. No calculator formulas changed in V40; no new data collection or login.

## Verification
- All 251 default displayed calculator inputs/results identical to V35; one earlier explanation/detail hash differs. Full 251 result snapshots identical to V39; 24 subjects counted.
- 212 automated calculator tests passed. Calculator form checks ran with no reported errors for the supported forms.
- All 20 missions in each of the five game models cleared with test solutions; 84 bridge/quake/dam/construction screens (including sandbox) initialized and rendered using JavaScript DOM and Canvas emulation. Town UI initialized. Guide checks: level 1 bridge assembled from guidance, 20/20 dam missions and 20/20 construction missions cleared using guide recommendations, one quake tested alternative, town level 1 guidance met all measurable plan checks.
- Existing CAD test scripts passed: 25 commands, 89 object types, 20 initial rubrics, feasible project generator, supported geometry and exports. 
- New Canvas drawings visually inspected; changed clipped labels.
- The desktop/mobile layouts contain responsive controls and reduced-motion alternatives, but real desktop/mobile browsers and deployed GitHub Pages were not tested in this workspace. Game models are simplified educational simulations, not construction-ready designs or code-certified structural analysis. Original illustrations and existing 3D CAD renderer are retained; the engineering view is intentionally a live 2D technical representation, not photorealistic 3D.
