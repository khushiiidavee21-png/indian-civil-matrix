INDIAN CIVIL MATRIX — V44 VIRTUAL LABORATORY & HOME UPDATE
Created for Khushi Dave
Calculate. Design. Simulate. Build.

DEPLOYMENT (one cumulative update)
This ZIP is an UPDATE for the existing Indian Civil Matrix GitHub Pages repository at V41, V42 or V43. It includes all differences from V41 through V44, including the V42/V43 simulation improvements. It is not a standalone copy of all unchanged repository files.
1. Extract this ZIP.
2. Open the existing indian-civil-matrix repository, on its existing main branch.
3. Add file > Upload files. Upload the extracted files directly into the repository root, not a new folder and not the ZIP itself. README_V44.txt is optional. Leave all other existing repository files in place.
4. Commit. Wait for GitHub Pages deployment to finish.
5. Open https://khushiiidavee21-png.github.io/indian-civil-matrix/?v=44
   Direct lab link: https://khushiiidavee21-png.github.io/indian-civil-matrix/virtual-lab.html?v=44
   If an old page appears, reload using Ctrl+F5 or a private window. Do not erase site data if you want to preserve project or calculation history.
No automatic deployment has been performed. The V41/V43 source was not overwritten.

NEW FEATURES
- Four prominent home cards: Calculators, 3D CAD Studio, ICM Simulation Studio and Virtual Lab. ICM wordmark with tricolour accent, approved wine/cream theme, full-width bridge panorama. Subject-first catalogue (24 categories; topics appear after choosing a subject), search, favourites, dark mode and question solver retained.
- Original Virtual Laboratory: 44 interactive, staged experiment exercises across 8 civil engineering laboratory subjects. Independent HTML/CSS/ES modules; no external library, paid API, mandatory login or backend.
- Guided and independent practice, editable specimen dimensions, editable supplied synthetic observations, procedural apparatus controls, manual observations mode, explicit units, input checks, results and equation breakdowns.
- Slump compaction sequence includes three simulated 25-stroke layers and ruler alignment. Other equipment uses task-specific procedural controls and an original illustrative apparatus view; a progress control represents operation completion, not a validated apparatus motor or material solver.
- Manual reading transcription, repeated trials, persistent local history, selectable trial-variable scatter graph, sieve semi-log gradation curve, observed Proctor and jar-test trial comparisons, CSV export, standalone PDF download and print.
- Local save key is separate from all other ICM features; records are stored on this browser/device, not in cloud storage. Data can be cleared by the user. Export before clearing browser data. Up to 100 trials per experiment are stored.
- V44 service worker includes the lab files for caching following a successful installation from the main site. Offline behaviour is not verified on a real phone.

HOW TO USE
Choose a subject, then an experiment. Guided Practice: choose specimen dimensions and optionally change supplied exercise endpoint values BEFORE confirming setup. Follow the apparatus stages. For each stage move the appropriate virtual control or operate the compaction button. For slump, align the ruler cursor with the sample top. Once the endpoint stage is finished, transfer the supplied instrument readings by hand or copy them in Guided mode. Calculate and record a trial. New Trial lets you change input dimensions/data to compare observations. The chart permits a meaningful independent variable (e.g. water content for Proctor), and a result on the vertical axis. Download PDF or CSV.
Independent Practice: operation names remain visible; guided hints and copy-reading shortcut are removed.
Manual Observations: enter your already measured laboratory data directly and calculate. No actual measurements or instrument calibration are performed by the website.

VALIDATION PERFORMED
- All 251 calculator result snapshots (24 subjects) byte-for-byte equal V43. All 251 calculator UI controls exercised for provided input case and missing/invalid/extreme first field; no reported errors (existing emulated DOM test).
- Existing calculator test suite: 212 tests passed, 0 failed. Calculator engines, engineering formulas and existing result outputs were not modified.
- All 100 existing game mission solution cases passed (20 each bridge, earthquake, dam, construction and town), including instability, repair, mass balance, flood failure and urban planning checks.
- CAD regression: 25 commands, 100 project offers, 20 rubrics, residence geometry, shared-wall/plot guards, DXF/model output, multiple samples, native import/export, 89 library types and municipal capacity checks passed.
- 44 new experiments in 8 subjects: 83 independent numeric fixture assertions across all experiment output fields, 797 invalid-input rejection assertions, 201 native Canvas apparatus states rendered. Every default calculation evaluated without NaN/Infinity. All 44 full guided workflows and 157 procedure actions passed; tested invalid transcription, an invalid/valid manual trial, local restoration, independent mode, trial graph, clear, dark mode, CSV download and PDF generation in emulated DOM + native Canvas. A sample 2-page PDF was parsed as a valid A4 PDF and inspected.
- Home: 24 subject cards, 251 links, search/filter, solver, RCC workspace, favourites, formulas, dark mode, four workspace links and local assets checked. V44 precache manifest files exist.
- The existing PDF helper has an opt-in lab-specific ICM header; other PDF routes retain their previous output path.
- Actual Chrome/Android browser binary was unavailable in this environment: responsive CSS and touch-size controls were implemented, but real-device layout, GPU performance and mobile browser testing remain unverified. V43 WebGL path is not newly verified. User should perform an actual phone/desktop smoke test after deployment.

ENGINEERING LIMITATIONS
This is an educational procedural laboratory, not a virtual certified material testing lab. The supplied readings are synthetic user-editable teaching observations, not mechanically or chemically predicted results. No claim of real physical failure, test certification, safety, or complete regulatory compliance is made. The calculations use engineering relationships scoped to the described inputs, units and assumptions. For tests that depend on sample conditioning, calibration, reading tolerance, corrections, temperature, test duration, apparatus dimensions or an official procedure, those must be established independently before real-world use. Standard families mentioned are starting references; current BIS editions/clauses were not independently verified because official authenticated standards were not supplied. Examples: CBR selection/retest, BOD seed correction and incubation, Proctor fitted optimum, shear cohesion/friction envelope, liquid limit flow-curve fitting, aggregate conditioning and Vicat setting endpoints require proper lab procedures. A passing software test is not proof of every possible input combination or a professional design certificate.
Original instrument illustrations and original educational content were authored for ICM; cover photographs are generated representative illustrations. No third-party virtual laboratory interface, text or code was copied. Actual site readiness still requires real device review and independent civil-engineering validation for professional use.

EXPERIMENT CATALOGUE AND DEFAULT BENCHMARK OUTPUTS

CONCRETE TECHNOLOGY (4)
- Concrete slump test: Slump = 75 mm
- Compacting factor test: Compacting factor = 0.875 
- Concrete cube compression: Loaded area = 22500 mm²; Compressive strength = 30 MPa
- Split tensile strength: Splitting tensile strength = 2.54648 MPa

GEOTECHNICAL ENGINEERING (6)
- Sieve analysis: 4.75 mm passing = 95 %; 2.00 mm passing = 80 %; 0.425 mm passing = 50 %; 0.075 mm passing = 10 %; Pan balance = 0 %
- Atterberg limits: Plasticity index = 23 %
- Moisture–density (Proctor): Wet density = 2 g/cm³; Dry density = 1.78571 g/cm³
- Constant-head permeability: Hydraulic conductivity = 0.01667 cm/s
- Falling-head permeability: Hydraulic conductivity = 0.00229 cm/s
- Direct shear test: Normal stress = 100 kPa; Peak shear stress = 58.33333 kPa

TRANSPORTATION ENGINEERING (9)
- California bearing ratio (CBR): CBR at 2.5 mm = 20 %; CBR at 5 mm = 18.001 %
- Aggregate impact value: Mass loss / value = 18 %
- Aggregate crushing value: Mass loss / value = 20 %
- Los Angeles abrasion value: Mass loss / value = 27 %
- Bitumen penetration: Mean penetration = 63 0.1 mm
- Bitumen ductility: Ductility = 82 cm
- Ring-and-ball softening point: Mean softening point = 49 °C
- Aggregate water absorption: Water absorption = 15 %
- Aggregate flakiness index: Flakiness index = 18 %

STRENGTH OF MATERIALS (4)
- Universal testing machine — tension: Original area = 113.09734 mm²; Yield stress = 397.88736 MPa; Ultimate tensile stress = 530.51648 MPa; Elongation = 25 %; Reduction of area = 43.75 %
- Torsion of a circular shaft: Polar second moment = 15707.96327 mm⁴; Shear modulus = 81056.94691 MPa; Maximum shear stress = 25.46479 MPa
- Simply supported beam bending: Second moment of area = 20000 mm⁴; Elastic modulus = 200000.00005 MPa; Maximum bending stress = 50 MPa
- Brinell hardness: Mean indentation diameter = 4.1 mm; Brinell hardness = 217.24059 HBW

FLUID MECHANICS & HYDRAULICS (6)
- Venturimeter calibration: Theoretical discharge = 0.001 m³/s; Actual discharge = 8.3333e-4 m³/s; Discharge coefficient = 0.82979 
- Bernoulli energy equation: Total head 1 = 0.90846 m; Total head 2 = 0.88538 m; Head difference 1 − 2 = 0.02309 m
- Reynolds number: Mean velocity = 0.12732 m/s; Reynolds number = 2536.33375 
- Rectangular sharp-crested weir: Ideal discharge = 0.02801 m³/s; Measured flow = 0.01714 m³/s; Discharge coefficient = 0.61193 
- V-notch calibration: Ideal discharge = 0.00747 m³/s; Measured flow = 0.00444 m³/s; Discharge coefficient = 0.59493 
- Orifice discharge: Ideal discharge = 5.5349e-4 m³/s; Actual discharge = 3.3333e-4 m³/s; Discharge coefficient = 0.60224 

ENVIRONMENTAL ENGINEERING (6)
- Jar test — coagulation: Coagulant dose = 30 mg/L; Turbidity removal = 86.66667 %
- pH measurement: Mean pH = 7.2 pH; Hydrogen ion activity = 6.3096e-8 
- Turbidity measurement: Dilution factor = 2 ; Original sample turbidity (approx.) = 24 NTU
- Biochemical oxygen demand: Sample fraction = 0.05 ; BOD (unseeded) = 100 mg/L
- Chemical oxygen demand: COD = 320 mg/L
- Dissolved oxygen — titration: Dissolved oxygen = 7.5 mg/L

SURVEYING (4)
- Differential levelling: Height of instrument = 101.25 m; Reduced level = 99.15 m; Elevation change = -0.85 m
- Theodolite horizontal angle: Clockwise angle = 57 °
- Total station coordinate survey: Horizontal distance = 49.80973 m; Point easting = 543.1365 m; Point northing = 1024.90487 m; Point reduced level = 104.05779 m
- Contour interpolation: Distance from start = 20 m

BUILDING MATERIALS (5)
- Brick compressive strength: Face area = 17100 mm²; Compressive strength = 10 MPa
- Brick water absorption: Water absorption = 15 %
- Cement fineness by sieving: Residue by mass = 6 %
- Vicat consistency: Standard consistency = 30 %
- Vicat setting time: Initial setting time = 45 min; Final setting time = 240 min
