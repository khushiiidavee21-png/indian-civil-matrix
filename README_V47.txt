INDIAN CIVIL MATRIX — V47 VIRTUAL LAB ONLY
Created by Khushi Dave
Calculate. Design. Simulate. Build.

INSTALL (existing Indian Civil Matrix GitHub Pages repository):
1. Extract the ZIP. Upload ALL extracted files to the same repository directory that already contains index.html and virtual-lab.html. Replace virtual-lab.html if prompted.
2. Commit to the existing publishing branch. No files from the calculator, homepage, CAD, or Simulation Studio need to be removed or replaced.
3. When GitHub Pages deploys, open the existing Virtual Lab menu or /virtual-lab.html.
4. If older cached files show, hard refresh (Ctrl+Shift+R on desktop). The site must already have a Virtual Lab link for menu access; direct URL works without modifying homepage.
Local use: keep all extracted files together and open virtual-lab.html in a modern browser. The page is buildless and uses no CDN, APIs, or web fonts. Other navigation links require the existing website files.

WORKFLOW FOR ALL 44 EXPERIMENTS
Overview: aim, theory, formula, result interpretation, trial plan, method family, ordered procedure, precautions.
Apparatus: original drawn instrument + individual equipment specifications and purpose; choose a component. Sieve and slump have section-view controls.
Experiment: guided or independent operation, one current step, editable test setup before a trial, prepared teaching specimens, animated controls, readings captured after required operation. Manual observations permits direct user-entered readings rather than simulated samples.
Observations & results: instrument readings beside editable values, numerical validation, calculation breakdown, record multiple trials, per-experiment graphs, CSV.
Practical report: aim, apparatus, principle, formula, procedure, actual recorded observations, calculations, interpretation, precautions, references and limitations; copy, PDF, print. Existing local trial records use the same storage namespace as V46.

SIEVE EXERCISE
The original procedural shaker, balance, mesh stack, visible cutaway and soil fractions are drawn by Canvas. Section view illustrates separation. Five retained mass readings are captured separately after shaking. The table shows grams, percent retained, cumulative percent retained, percent passing and mass difference; semilog passing curve uses the recorded values. 500 g default sample: retained 25, 75, 150, 200, 50 g; passing 95, 80, 50, 10, 0%. Pan is a collection container, not a sieve opening or log-scale graph point.

VALIDATION PERFORMED
- 44 lab workflows, 184 operations, 190 individual strokes, 45 rejected incorrect interactions; module and bundled browser-script tests passed.
- 136 prepared data sets, 83 independent numeric checks, 797 invalid inputs rejected, 684 rendered frames across operations; 44 graphs rendered.
- Local saving and hold pause/resume, manual invalid input, CSV and PDF file generation passed automated tests.
- Real cloud desktop Chrome: opened via existing homepage, selected sieve, opened apparatus, toggled section view, ran all eight operations, recorded, verified 500 g mass balance and grading table, opened and copied report.
- 251 calculator sample snapshots across 24 subjects identical to V46 (includes outputs and full result hashes). Nine existing regression test files executed and passed. All non-lab V46 files are byte-identical.
- Responsive CSS and touch/pointer controls included. Physical Android/iOS device testing not performed; local Chromium launch unavailable. Desktop browser QA performed before final minor instruction positioning update; bundle automation rerun after update.

IMPORTANT LIMITATIONS
This is a guided educational model, not a real calibrated apparatus or material physics solver. Practice data are synthetic and clearly labelled; user-entered readings are not certified. Diagrams are original procedural 2D/2.5D Canvas representations, not photorealistic scans; instrument detail varies. Motion is illustrative and accelerated, not predictive. Component specifications may describe teaching configurations only. References are relevant method families, not independently validated current BIS clauses; official standards, editions, amendments, tolerances and method-specific preparation and acceptance criteria still need professional review. No 100% IS Code compliance or accreditation claim. It is not a substitute for hands-on lab testing.
No automatic deployment. Homepage, CAD, games and calculators remain unchanged.

EDITABLE SOURCE
virtual-lab47.mjs, virtual-models44.mjs, virtual-operations46.mjs, virtual-apparatus47.mjs, virtual-bench47.mjs, virtual-practicals47.mjs and the CSS/HTML. virtual-report47.js is the isolated PDF helper. virtual-lab47.bundle.js is generated for direct browser/file:// loading. Run python build-lab47.py from the extracted directory after editing the modules; it updates only the local lab bundle.
