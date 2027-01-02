ICM V42 — SIMULATION STUDIO VIEW UPDATE
Created for Khushi Dave / Indian Civil Matrix.
Installation (GitHub Pages)
1. Extract this ZIP.
2. On your existing Indian Civil Matrix repository, open Add file -> Upload files.
3. Upload the files directly into the repository root, replacing same-name files. Do not upload the containing folder or the ZIP itself. README_V42.txt is optional.
4. Commit changes. Wait for the Pages deployment to turn green.
5. Open simulation.html?v=42 on the live site. If a previous local version appears, try Ctrl+F5 / Incognito. Do not clear site storage, since this may erase saved project progress.

What changed
- Simulation Studio dashboard: live model-derived preview cards and professional project selection.
- Bridge, earthquake, reservoir and construction: shaded Canvas 2.5D site views default; engineering diagram toggle retained. Original generated landscape plates serve only as illustrative surroundings; actual structure, loads, displacement, water, and progress remain driven by the game state.
- Town Planner: 3D site view opens by default. 2D coordinates, contours, storm/traffic layers and hint-guided actions still work.
- All existing game models, calculator files, CAD module and homepage preserved. Existing storage keys unchanged.
- No libraries or external APIs added. New compressed scenery is embedded as a local WebP; procedural fallback if unavailable.
- Existing model limitations apply. Site views are educational 2.5D renderings, not photorealistic 3D engineering software, nor verified real-site conditions.

Verification
- 80 existing bridge/quake/dam/works mission solution tests passed; 20 town planning solution tests passed, plus failure/repair/balance checks.
- All 251 calculator result snapshots match V41 exactly. Calculator engine files unchanged.
- Four site views render and switch to engineering diagrams, bridge hint/place/undo, reservoir step, construction accept, Town 3D/2D/hint, and all five dashboard previews tested in emulated DOM + native Canvas. All rendered views inspected locally.
- Native Chromium executable was unavailable in this environment, so actual desktop/mobile browser layout/performance could not be verified this turn. Layout CSS is responsive; test on-device before public launch.
- Not deployed. Upload this patch only after V41. All files at ZIP root.
