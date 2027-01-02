INDIAN CIVIL MATRIX — V43 3D SIMULATION STUDIO UPDATE
Created for Khushi Dave

Upload instructions
- This is a cumulative simulation-only update from V41; V42 does not need to be installed first.
- Extract the ZIP and upload the files at its root to your existing repository root (Add file > Upload files). Do not upload the containing folder. README is optional.
- Commit changes, wait for GitHub Pages to finish and open simulation.html?v=43.
- If the old page appears, Ctrl+F5 or an incognito window may help. Do not clear site data if you need saved projects.
- Existing V41 homepage, all calculator modules, CAD modules, and game physics engines remain unchanged.

What is new:
* Four genuine 3D mesh environments driven by existing game state: Bridge, Earthquake, Dam and Flood, Construction.
* Rotate, tilt, zoom, fit, drag orbit (Shift-drag to pan). Direct numbered bridge-joint tap/drag placement also works in 3D when orbit mode is off.
* WebGL depth-tested drawing with Canvas fallback; no external library or paid API.
* Engineering diagrams and V42 illustrative scenery views remain available.
* Mission briefs, derived pending/pass/fail goals, tension/compression legend, frame drift telemetry, 24 h synthetic inflow forecast, and construction production metrics.
* Town Planner has finer 45-degree rotations in both directions plus live planning-check progress; existing plot/camera tools retained.
* Existing game save keys, all 20 missions per game and calculators not changed.

Validation:
- 100 existing mission solution scenarios pass; instability/repair, model comparison, reservoir balance and flood failure, town road/drain and protected plot checks pass.
- All 251 calculator result snapshots exactly match V41/V42.
- Native Canvas rendering of four mesh environments inspected; model projection, rotated camera, direct projected bridge-joint pointer selection, 3D/diagram switching, hints, undo, dam step, contract acceptance and town plan/orbit controls tested in an emulated DOM with native Canvas.
- WebGL branch was implemented but could not be run in a real browser here; no physical Android/low-end laptop FPS test performed. Canvas fallback uses approximate depth sorting and some occlusion artifacts may occur. Visuals are original stylized 3D engineering models, not photorealistic or professional analysis models.
- Model assumptions unchanged: planar truss with visual depth, shear-building comparison, schematic reservoir geometry, illustrative work-unit progression, and fictional city planning scenarios. Not structural approval or real disaster forecasts. Existing educational limitations apply.

No automatic deployment has been performed.
