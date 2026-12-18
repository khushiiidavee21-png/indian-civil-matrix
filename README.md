# Indian Civil Matrix — Civil Engineering Design & Analysis

Founded by Khushi Dave. A browser-based educational collection of civil engineering calculators, including Rebar Studio RCC design. Data and calculation remain in the browser. No API key, installation, database or account is needed to use the static website.

## GitHub Pages deployment

1. Create a GitHub account and a new **public** repository named `indian-civil-matrix`.
2. Upload the contents of the GitHub-ready export ZIP into the repository root (keep all website files and the `brand/` directory together).
3. Commit to the `main` branch. Open repository **Settings → Pages**.
4. Set Source to **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. When GitHub completes the deployment, open the URL GitHub Pages displays (typically `https://USERNAME.github.io/indian-civil-matrix/`).

## Running locally

Serve the repository root over HTTP (for example, `python -m http.server 8000`).

## Scope and limitations

IS 456:2000 education-focused RCC trials, with relevant calculations cross-checked against the supplied copy including Amendments 1 and 2. This source does not include the standard PDF, user uploads, or credentials. Question recognition and numerical extraction from typed or pasted text are local and rule-based. No question-file upload is included. Always review extracted data. The site does not provide unrestricted AI or professional construction-ready designs. Refer to current relevant standards and consult a qualified civil/structural engineer for real-world design decisions. See About & references in the website for details.

## Numerical regression checks

The GitHub-ready export also contains `tests/engine.test.js` and `tests/extras.test.js`. From the export root, with Node.js installed, run `node tests/engine.test.js` followed by `node tests/extras.test.js`. These are sample regression and benchmark tests, not independent validation of the full design standard.

## Design Lab
One-way slab, straight waist-slab stair, concentric square footing trial checks, and drained Rankine retaining-wall external stability screen. Run `node tests/design-lab.test.js` for numerical regression examples. Local calculation history and exportable issue reports are browser-only. This is not a complete code-compliance or construction design platform.

## Structural Analysis
Elastic simple/cantilever beam analysis for multiple point and partial UDL loads, reactions, shear, moment, deflection, and 2D truss axial stiffness analysis. Design Lab includes simply supported two-way slab flexural trials using Annex D-2 and Table 27. Both are bounded methods; serviceability and special detailing require separate verification. Rectangular RCC reinforcement is shown in an interactive conceptual model.

## Report download
Reports generate a locally downloadable A4 PDF with formulas, calculation checks, and graphical diagrams. This does not use the browser print dialog or upload any question data. PDF pages preserve Unicode as rendered page images (text is not selectable).

## Quantity & Load Workspace
BBS mass from verified cutting lengths, editable multi-item BOQ measurement and rate estimates, IS 456 Table 18 signed scalar action combinations (including the supplied-copy amendment correction for DL + IL), and a manual engineering review register. All reports support local PDF/CSV downloads and local project records. Run `node tests/practice.test.js`. The project review register does not establish professional certification; wind/seismic actions, all other companion-standard requirements, drawings, shape-based cutting lengths and project-specific quantities are separately verified by the user. No IS 875/1893/13920 automatic design or load generation is claimed.
