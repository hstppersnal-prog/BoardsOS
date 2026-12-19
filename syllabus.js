/* BoardTopper OS — editable CBSE Class 12 planning seed.
   Mathematics and other legacy marks follow the supplied blueprint, not an official CBSE chapter-wise notification.
   Biology Units VI–X and 70 theory marks follow the official CBSE 2025-26 curriculum; chapter allocations are editable study allocations.
   Verify chapter inclusion and exercise numbering against the latest rationalised NCERT/CBSE curriculum and school edition. */
(() => {
  "use strict";

  const c = (id, subject, name, marks, tier, subtopics, keyItems, ncert, watch, stepTip, group = "") => ({
    id, subject, name, marks, tier, group, subtopics,
    keyItems: keyItems.map((item) => typeof item === "string" ? { name: item, type: "Recall item" } : item),
    ncert: typeof ncert === "string" ? { reference: ncert, exercises: [] } : ncert,
    watch,
    stepTip
  });

  const chapters = [
    // PHYSICS — 70 marks in the supplied blueprint.
    c("phy-ray", "Physics", "Ray Optics & Optical Instruments", 9, 1,
      ["Reflection at spherical surfaces", "Refraction, total internal reflection and prisms", "Lens formula and lens maker's formula", "Microscopes and telescopes", "Power of a lens"],
      [{name:"Derive the lens maker's formula",type:"Derivation"},{name:"Mirror and lens sign convention",type:"Formula"},{name:"Compound microscope magnifying power",type:"Derivation"},{name:"Prism: deviation and minimum deviation",type:"Derivation"}],
      {reference:"NCERT Physics Part II, Chapter 9",exercises:["Ex. 9.1","Ex. 9.2","Ex. 9.3","Ex. 9.4","Ex. 9.5","Solved examples"]},
      ["Apply the Cartesian sign convention before substitution; a wrong sign changes the image nature.","Label every ray, principal axis, focus, centre and image in diagrams; unlabelled diagrams lose presentation marks.","Convert focal length and object distance to the same unit and state whether the image is real/virtual and erect/inverted.","For instruments, state final image position, magnification and near-point/far-point assumption separately."],
      "Ray diagram with labels → formula and sign convention → substitution → image position, nature and magnification with units.", "Optics (Ray + Wave)"),
    c("phy-wave", "Physics", "Wave Optics", 9, 1,
      ["Huygens' principle", "Interference and Young's double-slit experiment", "Diffraction at a single slit", "Polarisation and Malus' law", "Resolving power of optical instruments"],
      [{name:"Derive fringe width β = λD/d",type:"Derivation"},{name:"Resultant intensity in interference",type:"Derivation"},{name:"Malus' law: I = I₀cos²θ",type:"Formula"},{name:"Single-slit central maximum width",type:"Formula"}],
      {reference:"NCERT Physics Part II, Chapter 10",exercises:["Ex. 10.1","Ex. 10.2","Ex. 10.3","Ex. 10.4","Ex. 10.5","Solved examples"]},
      ["Distinguish path difference from phase difference and use Δφ = 2πΔx/λ correctly.","Use wavelength in the medium when refraction is involved; do not carry air wavelength blindly into glass or water.","Separate fringe width from central-maximum width in diffraction and keep D, d and λ in consistent units.","In polarisation, write the angle between transmission axes and use cos²θ, not cosθ."],
      "Huygens construction or labelled setup → path/phase difference → required relation → substitution with units and a concluding statement.", "Optics (Ray + Wave)"),
    c("phy-charges", "Physics", "Electric Charges & Fields", 5, 1,
      ["Electric charge and conservation", "Coulomb's law and superposition", "Electric field and field lines", "Electric dipole in uniform field", "Electric flux and Gauss' law"],
      [{name:"Electric field due to a dipole on axial and equatorial lines",type:"Derivation"},{name:"Torque on a dipole: τ = pE sinθ",type:"Formula"},{name:"Apply Gauss' law to symmetric charge distributions",type:"Derivation"}],
      {reference:"NCERT Physics Part I, Chapter 1",exercises:["Ex. 1.1–1.5","Ex. 1.6–1.10","Ex. 1.11–1.15","Solved examples"]},
      ["Electric field and force are vectors: show direction, not only magnitude.","Use coulomb, metre and newton consistently; check micro/nano prefixes before calculation.","For Gauss' law, flux depends on enclosed charge; external charges can alter field but not net flux.","Do not confuse dipole axial and equatorial expressions or omit the dipole-moment direction."],
      "Labelled charge diagram → vector statement → formula → substitution → magnitude, direction and SI unit.", "Electrostatics + Current Electricity"),
    c("phy-potential", "Physics", "Electrostatic Potential & Capacitance", 5, 1,
      ["Electric potential and potential energy", "Equipotential surfaces", "Capacitors and capacitance", "Dielectrics and capacitor combinations", "Energy stored and charge sharing"],
      [{name:"Potential due to a dipole",type:"Derivation"},{name:"Series and parallel capacitor equivalents",type:"Formula"},{name:"Energy U = ½CV² and dielectric cases",type:"Derivation"}],
      {reference:"NCERT Physics Part I, Chapter 2",exercises:["Ex. 2.1–2.5","Ex. 2.6–2.10","Ex. 2.11–2.15","Solved examples"]},
      ["Do not interchange electric potential (volt) with electric field (volt per metre).","Series capacitors use reciprocal addition; parallel capacitors add directly.","Convert µF and pF correctly and state whether a battery remains connected in dielectric problems.","Use U = ½CV² = Q²/2C = ½QV as appropriate; do not drop the factor one-half."],
      "Circuit diagram → charge/potential relations → equivalent capacitance → energy or charge with unit and battery condition.", "Electrostatics + Current Electricity"),
    c("phy-current", "Physics", "Current Electricity", 6, 1,
      ["Ohm's law and drift of electrons", "Resistance, resistivity and temperature dependence", "Cells, EMF and internal resistance", "Kirchhoff's laws and network simplification", "Meter bridge and potentiometer"],
      [{name:"Drift velocity and current relation",type:"Derivation"},{name:"Kirchhoff's laws in a two-loop network",type:"Derivation"},{name:"Potentiometer principle and EMF comparison",type:"Derivation"}],
      {reference:"NCERT Physics Part I, Chapter 3",exercises:["Ex. 3.1–3.5","Ex. 3.6–3.10","Ex. 3.11–3.16","Solved examples"]},
      ["Mark current directions and loop polarities before writing Kirchhoff equations.","Distinguish EMF from terminal potential difference, especially when current flows through internal resistance.","Keep series/parallel resistance rules distinct and convert kΩ, mA and mV systematically.","At potentiometer balance, state that no current flows through the galvanometer branch."],
      "Labelled circuit → junction/loop equations → simplified relation → substitution → current/potential with sign and unit.", "Electrostatics + Current Electricity"),
    c("phy-moving", "Physics", "Moving Charges & Magnetism", 5, 1,
      ["Lorentz force and motion in magnetic field", "Biot–Savart law and Ampere's circuital law", "Field due to wires, loops and solenoids", "Force between parallel currents", "Torque and moving-coil galvanometer"],
      [{name:"Magnetic field on the axis of a circular coil",type:"Derivation"},{name:"Ampere's law for a solenoid",type:"Derivation"},{name:"Current and voltage sensitivity of a galvanometer",type:"Formula"}],
      {reference:"NCERT Physics Part I, Chapter 4",exercises:["Ex. 4.1–4.5","Ex. 4.6–4.10","Ex. 4.11–4.16","Solved examples"]},
      ["State the relevant right-hand rule and the direction of force/field explicitly.","Use cross products in the correct order; reversing v and B reverses the magnetic force.","Convert cm to m and express tesla, ampere and weber units correctly.","For a galvanometer, mention radial magnetic field and distinguish current from voltage sensitivity."],
      "Diagram with current/field directions → law and vector relation → magnitude → direction and unit.", "Magnetic Effects + EMI & AC"),
    c("phy-magnetism", "Physics", "Magnetism & Matter", 3, 1,
      ["Bar magnet as a magnetic dipole", "Magnetic field lines and Gauss' law for magnetism", "Earth's magnetism: declination and dip", "Dia-, para- and ferromagnetism"],
      [{name:"Axial and equatorial fields of a magnetic dipole",type:"Derivation"},{name:"Tangent law and angle of dip relations",type:"Formula"},{name:"Magnetic properties of materials",type:"Concept"}],
      {reference:"NCERT Physics Part I, Chapter 5",exercises:["Ex. 5.1–5.5","Ex. 5.6–5.10","Solved examples"]},
      ["Distinguish magnetic declination from angle of dip and mark both on a clear diagram.","Take the magnetic dipole moment direction from south to north inside the magnet.","Do not confuse magnetic moment (A·m²) with magnetic field (T).","Link dia/para/ferro behaviour to susceptibility and domain alignment rather than memorising labels only."],
      "Labelled magnet/Earth diagram → dipole relation → substitution → magnitude, direction and unit.", "Magnetic Effects + EMI & AC"),
    c("phy-emi", "Physics", "Electromagnetic Induction", 4, 1,
      ["Magnetic flux and Faraday's law", "Lenz's law and conservation of energy", "Motional EMF", "Self and mutual inductance", "Energy stored in an inductor"],
      [{name:"Derive motional EMF ε = Blv",type:"Derivation"},{name:"Self-inductance of a solenoid",type:"Derivation"},{name:"Inductor energy U = ½LI²",type:"Formula"}],
      {reference:"NCERT Physics Part I, Chapter 6",exercises:["Ex. 6.1–6.5","Ex. 6.6–6.10","Ex. 6.11–6.15","Solved examples"]},
      ["Induced EMF depends on change of flux, not merely the presence of magnetic flux.","Use Lenz's law to state the induced-current direction and oppose the change causing it.","Keep area vector orientation consistent when calculating flux and its sign.","Use henry for inductance and include the factor one-half in stored magnetic energy."],
      "Flux diagram → Faraday/Lenz statement → derivative or motional relation → EMF/current direction with unit.", "Magnetic Effects + EMI & AC"),
    c("phy-ac", "Physics", "Alternating Current", 5, 1,
      ["AC voltage, RMS value and phasors", "R, L and C in AC circuits", "Series LCR circuit and resonance", "Power and power factor", "Transformers"],
      [{name:"Derive series LCR impedance and phase angle",type:"Derivation"},{name:"Resonance frequency and Q factor",type:"Formula"},{name:"Average AC power P = VᵣₘₛIᵣₘₛcosφ",type:"Formula"},{name:"Ideal transformer relations",type:"Derivation"}],
      {reference:"NCERT Physics Part I, Chapter 7",exercises:["Ex. 7.1–7.5","Ex. 7.6–7.11","Ex. 7.12–7.18","Solved examples"]},
      ["Label values as peak or RMS; use Iᵣₘₛ = I₀/√2 only when required.","State whether current leads or lags voltage and justify it from the reactive component.","Impedances are not generally added algebraically; use the LCR phasor relation.","Average power needs cosφ; an ideal transformer does not work with steady DC."],
      "Phasor/circuit diagram → impedance and phase relation → substitution → RMS current/power with unit and power factor.", "Magnetic Effects + EMI & AC"),
    c("phy-dual", "Physics", "Dual Nature of Radiation & Matter", 4, 2,
      ["Photoelectric effect and its experimental features", "Einstein's photoelectric equation", "Wave nature of matter and de Broglie relation", "Davisson–Germer experiment"],
      [{name:"Einstein's photoelectric equation",type:"Formula"},{name:"de Broglie wavelength λ = h/p",type:"Formula"},{name:"Photoelectric graphs and threshold interpretation",type:"Concept"}],
      {reference:"NCERT Physics Part II, Chapter 11",exercises:["Ex. 11.1–11.5","Ex. 11.6–11.11","Solved examples"]},
      ["Distinguish work function, threshold frequency and stopping potential.","Convert electronvolt to joule when using SI constants and retain significant figures.","Higher intensity at fixed frequency increases photon number, not each photon's energy.","Use λ = h/p with the correct momentum; do not mix kinetic-energy and accelerating-voltage relations."],
      "Given data with converted units → Einstein/de Broglie relation → substitution → energy/wavelength with unit and physical interpretation.", "Modern Physics"),
    c("phy-atoms", "Physics", "Atoms", 4, 2,
      ["Rutherford's nuclear model", "Bohr model and quantisation", "Hydrogen spectral series", "Energy-level transitions and de Broglie explanation"],
      [{name:"Bohr radius and energy-level expressions",type:"Derivation"},{name:"Rydberg relation for emitted photon wavelength",type:"Formula"},{name:"Angular momentum quantisation",type:"Formula"}],
      {reference:"NCERT Physics Part II, Chapter 12",exercises:["Ex. 12.1–12.5","Ex. 12.6–12.12","Solved examples"]},
      ["Hydrogen energy levels are negative; emission uses the positive difference between initial and final energies.","Check n² dependence for radius and 1/n² dependence for energy.","Identify the spectral series from the final level before calculating wavelength.","State angular momentum as nh/2π and do not confuse orbit radius with impact parameter."],
      "Energy-level diagram → transition relation → substitution → photon energy/wavelength with unit and series name.", "Modern Physics"),
    c("phy-nuclei", "Physics", "Nuclei", 4, 2,
      ["Nuclear composition, size and density", "Mass defect and binding energy", "Nuclear forces and stability", "Radioactive decay, half-life and mean life"],
      [{name:"Binding energy from mass defect",type:"Formula"},{name:"Radioactive decay N = N₀e^(−λt)",type:"Formula"},{name:"Half-life and mean-life relations",type:"Formula"}],
      {reference:"NCERT Physics Part II, Chapter 13",exercises:["Ex. 13.1–13.5","Ex. 13.6–13.11","Solved examples"]},
      ["Convert atomic mass units using 1 u = 931.5 MeV/c² and keep total versus per-nucleon binding energy distinct.","Activity is measured in becquerel; decay constant is per second in SI calculations.","Do not interchange half-life with mean life; T½ = ln2/λ and τ = 1/λ.","Use the remaining number N, not the decayed number, when the question asks what is left."],
      "Given masses/decay data → define quantity → formula → substitution → answer with MeV, Bq or time unit.", "Modern Physics"),
    c("phy-devices", "Physics", "Electronic Devices & Semiconductor Basics", 7, 2,
      ["Intrinsic and extrinsic semiconductors", "p–n junction and junction diode", "Zener diode as a voltage regulator", "Transistor action and configurations", "Digital logic gates"],
      [{name:"p–n junction formation and bias behaviour",type:"Concept"},{name:"Zener regulator circuit calculation",type:"Derivation"},{name:"Transistor current relation Iₑ = Iᵦ + I𝚌",type:"Formula"},{name:"Logic-gate truth tables",type:"Recall item"}],
      {reference:"NCERT Physics Part II, Chapter 14",exercises:["Ex. 14.1–14.5","Ex. 14.6–14.10","Ex. 14.11–14.15","Solved examples"]},
      ["State forward/reverse bias with terminal polarity; do not confuse barrier potential with applied voltage.","A Zener regulates in reverse breakdown and needs a suitable series resistance.","Use transistor current and voltage relations for the specified configuration, not a generic formula.","Draw complete truth tables and identify the gate from all input combinations."],
      "Labelled circuit(symbol and bias) → device relation → substitution → current/voltage/output state with unit.", "Electronic Devices"),

    // CHEMISTRY — 70 marks in the supplied blueprint.
    c("chem-solutions", "Chemistry", "Solutions", 7, 1,
      ["Types of solutions and concentration terms", "Solubility and Henry's law", "Raoult's law and ideal/non-ideal solutions", "Colligative properties", "Abnormal molar masses and van't Hoff factor"],
      [{name:"Molality, molarity and mole fraction interconversion",type:"Formula"},{name:"Henry's law and Raoult's law",type:"Formula"},{name:"ΔTb, ΔTf, osmotic pressure and relative lowering",type:"Formula"}],
      {reference:"NCERT Chemistry Part I, Unit 1",exercises:["In-text questions","End-of-unit exercise","Solved examples"]},
      ["Do not interchange molality (mol kg⁻¹ solvent) with molarity (mol L⁻¹ solution).","Include the van't Hoff factor only when association/dissociation is relevant and state its assumed value.","Boiling point elevation and freezing point depression have opposite signs; report the new temperature correctly.","Use solvent mass in kg for molality-based colligative calculations."],
      "Given composition → define concentration → correct colligative relation with i → substitution → answer with unit and sign.", "Physical Chemistry"),
    c("chem-electro", "Chemistry", "Electrochemistry", 9, 1,
      ["Galvanic and electrolytic cells", "Standard electrode potential and EMF", "Nernst equation and equilibrium", "Conductance and Kohlrausch law", "Electrolysis and Faraday's laws"],
      [{name:"Nernst equation and cell EMF",type:"Formula"},{name:"ΔG = −nFEcell and equilibrium constant",type:"Derivation"},{name:"Faraday's laws of electrolysis",type:"Formula"},{name:"Kohlrausch law applications",type:"Formula"}],
      {reference:"NCERT Chemistry Part I, Unit 2",exercises:["In-text questions","End-of-unit exercise","Solved examples"]},
      ["Oxidation occurs at the anode and reduction at the cathode; identify electrode polarity for the cell type.","Use n as electrons transferred in the balanced reaction; E° is not multiplied by stoichiometric coefficients.","Use log base 10 with the 2.303 factor at 298 K and keep concentration terms in the correct order.","Match charge, current × time and Faraday constant units in electrolysis calculations."],
      "Half-reactions → balanced cell reaction → Nernst/Faraday relation → substitution → EMF/mass/charge with unit.", "Physical Chemistry"),
    c("chem-kinetics", "Chemistry", "Chemical Kinetics", 7, 1,
      ["Rate, rate law and rate constant", "Order versus molecularity", "Integrated rate laws and half-life", "Temperature dependence and Arrhenius equation", "Collision theory and activation energy"],
      [{name:"Integrated first-order rate equation",type:"Derivation"},{name:"Half-life relations for zero, first and second order",type:"Formula"},{name:"Arrhenius equation and activation energy",type:"Formula"}],
      {reference:"NCERT Chemistry Part I, Unit 3",exercises:["In-text questions","End-of-unit exercise","Solved examples"]},
      ["Order is experimentally determined; molecularity applies to an elementary step and is not copied from overall order.","Write the unit of k for the established order and keep concentration in mol L⁻¹ and time in the stated unit.","For first-order plots, use ln or log consistently with the corresponding slope.","Convert temperature to kelvin and interpret the Arrhenius slope sign correctly."],
      "Rate data → determine order → integrated/Arrhenius relation → substitution → k/rate/energy with correct unit.", "Physical Chemistry"),
    c("chem-dblock", "Chemistry", "d- & f-Block Elements", 7, 1,
      ["Electronic configurations and general properties", "Oxidation states and chemical reactivity", "Colour, magnetism and catalytic behaviour", "Important compounds of Cr and Mn", "Lanthanoids, actinoids and contraction"],
      [{name:"Electronic configurations including Cr and Cu exceptions",type:"Recall item"},{name:"Magnetic moment from unpaired electrons",type:"Formula"},{name:"Reactions of KMnO₄ and K₂Cr₂O₇",type:"Mechanism"}],
      {reference:"NCERT Chemistry Part I, Unit 4",exercises:["In-text questions","End-of-unit exercise","Solved examples"]},
      ["Write exceptional configurations such as Cr and Cu explicitly rather than applying a blind filling rule.","Relate colour and paramagnetism to d-d transitions and unpaired electrons where applicable.","Balance redox reactions with the stated acidic/alkaline medium and include all spectator-free species.","Distinguish lanthanoid contraction from actinoid contraction and state its consequence."],
      "Configuration/oxidation state → property explanation with NCERT keyword → balanced equation or magnetic calculation → conclusion.", "Inorganic Chemistry"),
    c("chem-coordination", "Chemistry", "Coordination Compounds", 7, 1,
      ["Werner's theory and coordination terminology", "IUPAC nomenclature", "Isomerism", "Valence bond and crystal field theories", "Stability, bonding and applications"],
      [{name:"IUPAC names of coordination entities",type:"Recall item"},{name:"CFT splitting in octahedral and tetrahedral fields",type:"Concept"},{name:"Spin-only magnetic moment",type:"Formula"},{name:"Geometrical and optical isomer examples",type:"Recall item"}],
      {reference:"NCERT Chemistry Part I, Unit 5",exercises:["In-text questions","End-of-unit exercise","Solved examples"]},
      ["Calculate oxidation state before naming and list ligands alphabetically with correct prefixes.","Do not confuse coordination number, oxidation state and total complex charge.","State geometry and ligand-field strength before predicting CFT splitting or unpaired electrons.","For optical isomerism, verify non-superimposable mirror images rather than labelling every chiral-looking complex."],
      "Formula → oxidation state/coordination number → IUPAC name or CFT diagram → magnetic/isomer conclusion with reason.", "Inorganic Chemistry"),
    c("chem-halo", "Chemistry", "Haloalkanes & Haloarenes", 6, 2,
      ["Classification, nomenclature and nature of C–X bond", "Preparation of haloalkanes and haloarenes", "Nucleophilic substitution: SN1 and SN2", "Elimination and reactions with metals", "Polyhalogen compounds and environmental effects"],
      [{name:"SN1 versus SN2 mechanism and stereochemistry",type:"Mechanism"},{name:"KCN versus AgCN substitution products",type:"Mechanism"},{name:"Preparation of haloarenes",type:"Mechanism"}],
      {reference:"NCERT Chemistry Part II, Unit 6",exercises:["In-text questions","End-of-unit exercise","Solved examples"]},
      ["KCN gives predominantly nitrile through carbon; AgCN gives predominantly isocyanide through nitrogen—write the attacking atom.","SN2 gives inversion while SN1 proceeds through a carbocation and can give racemisation.","Include reagents and conditions such as aqueous KOH, heat or ether wherever the marking scheme expects them.","Explain low haloarene reactivity using resonance and partial double-bond character."],
      "Substrate and reagent → mechanism with curved arrows/intermediate → product structure → stereochemistry and conditions.", "Organic Chemistry"),
    c("chem-alcohols", "Chemistry", "Alcohols, Phenols & Ethers", 6, 2,
      ["Classification, nomenclature and preparation", "Physical properties and hydrogen bonding", "Reactions of alcohols and oxidation control", "Phenol acidity and electrophilic substitution", "Ether preparation and cleavage"],
      [{name:"Acid-catalysed dehydration mechanism",type:"Mechanism"},{name:"Williamson ether synthesis",type:"Mechanism"},{name:"Kolbe and Reimer–Tiemann reactions",type:"Mechanism"},{name:"Lucas test and oxidation products",type:"Recall item"}],
      {reference:"NCERT Chemistry Part II, Unit 7",exercises:["In-text questions","End-of-unit exercise","Solved examples"]},
      ["Choose oxidation reagent and conditions according to the required aldehyde, ketone or acid; avoid over-oxidation.","In dehydration, show protonation, carbocation/water loss and deprotonation with possible rearrangement.","Compare phenol and alcohol acidity using resonance stabilization of phenoxide.","For Williamson synthesis, choose the alkyl halide that minimises elimination and gives the intended ether."],
      "Reactant structure → reagent/condition → mechanism or product → name and explanation of regiochemistry/acidity.", "Organic Chemistry"),
    c("chem-carbonyl", "Chemistry", "Aldehydes, Ketones & Carboxylic Acids", 8, 1,
      ["Structure, nomenclature and preparation", "Nucleophilic addition to carbonyl group", "Oxidation, reduction and alpha-hydrogen reactions", "Important name reactions", "Carboxylic acid acidity and derivatives"],
      [{name:"Aldol addition and condensation",type:"Mechanism"},{name:"Cannizzaro reaction",type:"Mechanism"},{name:"Clemmensen and Wolff–Kishner reductions",type:"Mechanism"},{name:"HVZ reaction",type:"Mechanism"},{name:"Five name reactions with reagents and conditions",type:"Recall item"}],
      {reference:"NCERT Chemistry Part II, Unit 8",exercises:["In-text questions","End-of-unit exercise","Solved examples"]},
      ["Check for alpha-hydrogen before choosing aldol chemistry; aldehydes without alpha-H may undergo Cannizzaro reaction.","Write reagent and condition with every conversion; product alone rarely earns full conversion marks.","Distinguish Clemmensen (acidic) from Wolff–Kishner (strongly basic) reduction conditions.","Compare carboxylic acid acidity using conjugate-base resonance and substituent effects."],
      "Carbonyl/acid structure → reagent and condition → mechanism/intermediate → product with name and stereochemistry where relevant.", "Organic Chemistry"),
    c("chem-amines", "Chemistry", "Amines", 6, 2,
      ["Structure, classification and nomenclature", "Preparation of amines", "Basicity and physical properties", "Reactions including diazotisation", "Diazonium salts and coupling reactions"],
      [{name:"Hofmann bromamide degradation",type:"Mechanism"},{name:"Gabriel phthalimide synthesis",type:"Mechanism"},{name:"Carbylamine test",type:"Mechanism"},{name:"Diazotisation and azo coupling",type:"Mechanism"}],
      {reference:"NCERT Chemistry Part II, Unit 9",exercises:["In-text questions","End-of-unit exercise","Solved examples"]},
      ["Compare basicity with the specified medium; aqueous solvation can change the expected gas-phase order.","Track carbon number in amide-to-amine conversions and state the limitation of each preparation method.","Write diazotisation at 273–278 K with NaNO₂/HCl and keep diazonium chemistry distinct from coupling.","Azo coupling requires a suitably activated aromatic ring and correct para/ortho direction."],
      "Starting compound → named reaction/reagent/condition → mechanism or product → basicity/uses conclusion.", "Organic Chemistry"),
    c("chem-biomolecules", "Chemistry", "Biomolecules", 7, 2,
      ["Carbohydrates and glycosidic linkage", "Proteins, amino acids and peptide bonds", "Enzymes and hormones", "Vitamins and their deficiency diseases", "Nucleic acids: DNA and RNA"],
      [{name:"Glucose open-chain and cyclic structures",type:"Concept"},{name:"Peptide linkage and protein structures",type:"Concept"},{name:"DNA/RNA bases, sugars and base pairing",type:"Recall item"},{name:"Enzyme action and specificity",type:"Concept"}],
      {reference:"NCERT Chemistry Part II, Unit 10",exercises:["In-text questions","End-of-unit exercise","Solved examples"]},
      ["Do not confuse D/L configuration with dextrorotatory/laevorotatory optical sign.","Name the exact carbon atoms in a glycosidic or peptide linkage.","Alpha-helix stability comes from intramolecular hydrogen bonding; state the correct level of protein structure.","Pair DNA bases correctly and distinguish DNA from RNA by sugar, base and strandedness."],
      "Structure diagram → identify linkage/base/functional group → NCERT term → function or property with a precise reason.", "Biomolecules"),

    // MATHEMATICS — 80 marks in the supplied blueprint.
    c("math-relations", "Mathematics", "Relations & Functions", 4, 2,
      ["Types of relations", "Reflexive, symmetric and transitive relations", "Equivalence relations", "One-one, onto and bijective functions", "Composition and invertibility of functions"],
      [{name:"Prove a relation is an equivalence relation",type:"Derivation"},{name:"Check one-one and onto functions",type:"Derivation"},{name:"Inverse of a bijective function",type:"Formula"}],
      {reference:"NCERT Mathematics Part I, Chapter 1",exercises:["Ex. 1.1","Ex. 1.2","Ex. 1.3","Miscellaneous Exercise"]},
      ["Prove reflexive, symmetric and transitive properties separately with algebraic steps.","State domain, codomain and the meaning of one-one versus onto before declaring a bijection.","An inverse exists only for a bijective function; show the bijection or restrict the domain.","Compose in the stated order: (f∘g)(x) = f(g(x)), not g(f(x))."],
      "Define sets/function → verify each required property → algebraic proof → conclusion with domain/range.", "Relations & Functions + Inverse Trig"),
    c("math-inverse", "Mathematics", "Inverse Trigonometric Functions", 4, 2,
      ["Principal value branches", "Domain and range", "Graphs of inverse trigonometric functions", "Properties and identities", "Simplification of inverse expressions"],
      [{name:"Principal-value branch table",type:"Recall item"},{name:"sin⁻¹x + cos⁻¹x = π/2 and related identities",type:"Formula"},{name:"tan⁻¹x + tan⁻¹y identity with conditions",type:"Formula"}],
      {reference:"NCERT Mathematics Part I, Chapter 2",exercises:["Ex. 2.1","Ex. 2.2","Miscellaneous Exercise"]},
      ["State the principal-value branch and domain/range before evaluating an inverse trigonometric expression.","Check quadrant and sign; a calculator value need not lie in the required branch.","Use inverse identities only within their valid domain and product/sign conditions.","Do not cancel inverse functions without verifying that the input lies in the permitted interval."],
      "State branch and domain → reduce using a valid identity → evaluate principal value → boxed answer in radians/degrees as asked.", "Relations & Functions + Inverse Trig"),
    c("math-matrices", "Mathematics", "Matrices", 5, 2,
      ["Matrix order, types and equality", "Addition, subtraction and scalar multiplication", "Matrix multiplication", "Transpose and symmetric/skew-symmetric matrices", "Elementary operations and inverse of a matrix"],
      [{name:"Matrix multiplication and non-commutativity",type:"Concept"},{name:"Properties of transpose",type:"Formula"},{name:"Inverse using elementary operations",type:"Derivation"}],
      {reference:"NCERT Mathematics Part I, Chapter 3",exercises:["Ex. 3.1","Ex. 3.2","Ex. 3.3","Ex. 3.4","Miscellaneous Exercise"]},
      ["Check that the number of columns of the first matrix equals the number of rows of the second.","Matrix multiplication is generally non-commutative; do not assume AB = BA.","For elementary inversion, apply the same operation to A and I and state row versus column operation.","A square matrix is invertible only when its determinant is non-zero."],
      "Write orders → perform operation stepwise → verify dimensions/determinant → final matrix or inverse with check AA⁻¹ = I.", "Matrices & Determinants"),
    c("math-determinants", "Mathematics", "Determinants", 5, 2,
      ["Determinant of a square matrix", "Minors and cofactors", "Properties of determinants", "Adjoint and inverse", "Applications to systems of linear equations"],
      [{name:"Cofactor expansion of a determinant",type:"Derivation"},{name:"Adjoint and A⁻¹ = adj(A)/|A|",type:"Formula"},{name:"Consistency test using determinants",type:"Derivation"}],
      {reference:"NCERT Mathematics Part I, Chapter 4",exercises:["Ex. 4.1–4.3","Ex. 4.4–4.6","Miscellaneous Exercise"]},
      ["Attach the sign (−1)^(i+j) to every cofactor and expand along a convenient row or column.","For det(kA) in order n, the scalar factor is kⁿ, not k.","Adjoint is the transpose of the cofactor matrix; do not submit the cofactor matrix directly.","Use determinant conditions carefully for unique, inconsistent and infinite-solution cases."],
      "Choose row/column → minors with cofactor signs → determinant/adjoint → inverse or consistency conclusion with justification.", "Matrices & Determinants"),
    c("math-continuity", "Mathematics", "Continuity & Differentiability", 7, 1,
      ["Continuity at a point and over an interval", "Algebra of continuous functions", "Differentiability and standard derivatives", "Chain rule and derivative of inverse functions", "Implicit, parametric and higher-order derivatives"],
      [{name:"Continuity of a piecewise function using LHL = RHL = f(a)",type:"Derivation"},{name:"Chain rule",type:"Formula"},{name:"Implicit and parametric differentiation",type:"Derivation"}],
      {reference:"NCERT Mathematics Part I, Chapter 5",exercises:["Ex. 5.1–5.3","Ex. 5.4–5.6","Ex. 5.7–5.8","Miscellaneous Exercise"]},
      ["For piecewise functions, evaluate left-hand limit, right-hand limit and function value separately.","State domain restrictions for logarithms, roots and inverse functions before differentiating.","Apply the chain rule to every composite layer and retain the inner derivative.","For parametric derivatives, use dy/dx = (dy/dt)/(dx/dt), with dx/dt ≠ 0."],
      "State domain → LHL/RHL or derivative rule → stepwise differentiation → simplified answer with condition.", "Calculus"),
    c("math-aod", "Mathematics", "Application of Derivatives", 8, 1,
      ["Rate of change of quantities", "Tangents and normals", "Increasing and decreasing functions", "Maxima, minima and first/second derivative tests", "Approximation and critical points"],
      [{name:"Equations of tangent and normal",type:"Derivation"},{name:"First and second derivative tests",type:"Derivation"},{name:"Approximation using differentials",type:"Formula"}],
      {reference:"NCERT Mathematics Part I, Chapter 6",exercises:["Ex. 6.1–6.3","Ex. 6.4–6.5","Miscellaneous Exercise"]},
      ["The tangent slope is dy/dx at the given point; the normal slope is its negative reciprocal when defined.","Find critical points and check endpoints where the interval is closed.","Use the sign of the first derivative or second derivative with a clear maxima/minima conclusion.","Attach units to rate-of-change answers and do not omit the point of contact."],
      "Given curve/quantity → derivative at point → tangent/normal or test → conclusion with point, interval and unit.", "Calculus"),
    c("math-integrals", "Mathematics", "Integrals", 8, 1,
      ["Indefinite integrals and standard formulae", "Integration by substitution", "Integration by parts and partial fractions", "Definite integrals as limit of a sum", "Properties of definite integrals"],
      [{name:"Integration by substitution",type:"Derivation"},{name:"Integration by parts formula",type:"Formula"},{name:"Definite-integral properties",type:"Derivation"}],
      {reference:"NCERT Mathematics Part I, Chapter 7",exercises:["Ex. 7.1–7.4","Ex. 7.5–7.7","Ex. 7.8–7.11","Miscellaneous Exercise"]},
      ["Add +C to every indefinite integral; definite integrals have limits and no arbitrary constant.","Use modulus inside logarithms where required and simplify using logarithm laws.","When substituting in a definite integral, change the limits or revert carefully before evaluation.","Check partial-fraction degree and include dx throughout the working."],
      "Choose method → substitution/parts setup → integrate → apply limits or add +C → simplified boxed answer.", "Calculus"),
    c("math-area", "Mathematics", "Application of Integrals", 6, 1,
      ["Area under simple curves", "Area between a curve and a line", "Area between two curves", "Areas of circles, parabolas and ellipses using integration", "Symmetry in area problems"],
      [{name:"Area bounded by a curve and the x-axis",type:"Derivation"},{name:"Area between two curves",type:"Formula"},{name:"Standard circle area by integration",type:"Derivation"}],
      {reference:"NCERT Mathematics Part I, Chapter 8",exercises:["Ex. 8.1","Ex. 8.2","Miscellaneous Exercise"]},
      ["Draw the region and solve intersections before selecting integration limits.","Integrate upper function minus lower function, or use modulus where the difference changes sign.","Area is non-negative and carries square units; do not cancel a negative sign without explanation.","Use symmetry only after identifying the symmetric bounds and functions correctly."],
      "Sketch and label region → intersections/limits → upper − lower integrand → evaluate → positive area with square units.", "Calculus"),
    c("math-de", "Mathematics", "Differential Equations", 6, 1,
      ["Order and degree", "Formation and general/particular solutions", "Variable separable equations", "Homogeneous differential equations", "Linear differential equations and integrating factor"],
      [{name:"Variable separable method",type:"Derivation"},{name:"Homogeneous substitution y = vx",type:"Derivation"},{name:"Integrating factor for dy/dx + Py = Q",type:"Derivation"}],
      {reference:"NCERT Mathematics Part II, Chapter 9",exercises:["Ex. 9.1–9.2","Ex. 9.3–9.4","Ex. 9.5–9.6","Miscellaneous Exercise"]},
      ["Distinguish order from degree and confirm the equation is polynomial in derivatives before stating degree.","General solutions contain arbitrary constants; apply the initial condition to obtain a particular solution.","For linear equations, write dy/dx + Py = Q before computing IF = e^(∫P dx).","State any domain restriction introduced by division, logarithms or substitution."],
      "Identify type/order → arrange standard form → integrate with method → apply condition → solution with domain/constant.", "Calculus"),
    c("math-vectors", "Mathematics", "Vector Algebra", 7, 1,
      ["Scalars, vectors and position vectors", "Vector addition and components", "Dot product and projection", "Cross product", "Scalar triple product and vector identities"],
      [{name:"Dot product and angle between vectors",type:"Formula"},{name:"Cross product magnitude and direction",type:"Formula"},{name:"Scalar triple product and coplanarity",type:"Derivation"}],
      {reference:"NCERT Mathematics Part II, Chapter 10",exercises:["Ex. 10.1–10.2","Ex. 10.3–10.4","Ex. 10.5","Miscellaneous Exercise"]},
      ["A vector answer needs both magnitude and direction; a scalar answer must not be written as a vector.","Cross product order matters: a×b = −(b×a).","Divide by the vector's magnitude when asked for a unit vector.","Use scalar triple product zero as a coplanarity condition and show the determinant calculation."],
      "Write component vectors → dot/cross/triple product → determinant or magnitude → scalar/vector answer with direction and unit.", "Vectors & 3D Geometry"),
    c("math-3d", "Mathematics", "Three Dimensional Geometry", 7, 1,
      ["Direction cosines and direction ratios", "Equation of a line in space", "Equation of a plane", "Angle between lines/planes and line–plane angle", "Distance and shortest distance between skew lines"],
      [{name:"Vector and Cartesian equations of a line",type:"Formula"},{name:"Plane through a point with normal vector",type:"Formula"},{name:"Distance of a point from a plane",type:"Formula"},{name:"Shortest distance between skew lines",type:"Derivation"}],
      {reference:"NCERT Mathematics Part II, Chapter 11",exercises:["Ex. 11.1","Ex. 11.2","Ex. 11.3","Miscellaneous Exercise"]},
      ["Direction cosines satisfy l² + m² + n² = 1; direction ratios need normalisation when converted.","Use the plane's normal vector correctly and keep Cartesian/vector forms consistent.","Put modulus in point-to-plane distance and simplify the denominator as a magnitude.","For skew lines, verify non-intersection/non-parallelism and give shortest distance with direction where asked."],
      "Identify point/direction/normal → standard equation → substitution → distance/angle with modulus and unit.", "Vectors & 3D Geometry"),
    c("math-probability", "Mathematics", "Probability", 8, 2,
      ["Conditional probability", "Multiplication theorem", "Independent events", "Bayes' theorem and total probability", "Random variables, probability distributions and binomial distribution"],
      [{name:"Conditional probability and multiplication theorem",type:"Formula"},{name:"Theorem of total probability",type:"Derivation"},{name:"Bayes' theorem",type:"Derivation"},{name:"Binomial probability P(X=r)",type:"Formula"}],
      {reference:"NCERT Mathematics Part II, Chapter 13",exercises:["Ex. 13.1–13.2","Ex. 13.3","Miscellaneous Exercise"]},
      ["For P(A|B), restrict attention to B and divide by P(B), not by P(A).","Distinguish independent events from mutually exclusive events; their probability rules differ.","State whether draws are with or without replacement and update the sample space accordingly.","For binomial distribution, verify independent trials, fixed p and write nCr pʳqⁿ⁻ʳ."],
      "Define events → tree/table of probabilities → total probability/Bayes/binomial formula → substitution → simplified probability.", "Probability"),
    c("math-lpp", "Mathematics", "Linear Programming", 5, 2,
      ["Mathematical formulation of LPP", "Objective function and constraints", "Graphical method and feasible region", "Corner-point method", "Bounded, unbounded and infeasible cases"],
      [{name:"Formulate an optimisation problem from a word problem",type:"Derivation"},{name:"Corner-point method",type:"Derivation"}],
      {reference:"NCERT Mathematics Part II, Chapter 12",exercises:["Ex. 12.1","Ex. 12.2","Miscellaneous Exercise"]},
      ["Include non-negativity constraints and define decision variables with units.","Shade only the region satisfying every constraint; an attractive corner outside it is invalid.","Evaluate the objective at all relevant corner points for a bounded feasible region.","State maximum/minimum with variable values and context, and identify unbounded/infeasible cases honestly."],
      "Define variables → objective and constraints → labelled graph/feasible region → corner evaluation → contextual optimum.", "Linear Programming"),

    // BIOLOGY — 70 theory marks. Unit totals follow CBSE 2025-26; per-chapter marks
    // are editable planning allocations, not an official chapter-wise notification.
    c("bio-flowers", "Biology", "Sexual Reproduction in Flowering Plants", 5, 1,
      ["Flower structure and male/female gametophytes", "Pollination types, agencies and outbreeding devices", "Pollen–pistil interaction and double fertilization", "Endosperm, embryo, seed and fruit development", "Apomixis, parthenocarpy, polyembryony and seed dispersal"],
      [{name:"Double fertilization and its two products",type:"Process"},{name:"Development of the embryo sac",type:"Diagram"},{name:"Pollination agencies and floral adaptations",type:"Recall item"}],
      {reference:"NCERT Class 12 Biology, Chapter 1",exercises:["In-text questions","End-of-chapter exercise","Labelled diagram practice"]},
      ["Label flower whorls and identify the site of each event before writing the process.","Distinguish pollination from fertilization; mention the agency and adaptation where asked.","Double fertilization produces the diploid zygote and triploid primary endosperm nucleus; do not interchange them.","Keep apomixis, parthenocarpy and polyembryony distinct and define each term precisely."],
      "Labelled flower → gametophyte development → pollination → pollen–pistil events → double fertilization → seed/fruit formation.", "Unit VI · Reproduction · 16 marks"),
    c("bio-human-repro", "Biology", "Human Reproduction", 6, 1,
      ["Male and female reproductive systems", "Testis/ovary anatomy and gametogenesis", "Menstrual cycle and hormonal regulation", "Fertilisation, cleavage, blastocyst and implantation", "Pregnancy, placenta, parturition and lactation"],
      [{name:"Spermatogenesis versus oogenesis",type:"Comparison"},{name:"Menstrual-cycle hormone sequence",type:"Process"},{name:"Placenta structure and functions",type:"Diagram"}],
      {reference:"NCERT Class 12 Biology, Chapter 2",exercises:["In-text questions","End-of-chapter exercise","Labelled system diagrams"]},
      ["Name the exact organ and site: gamete formation, fertilisation and implantation are not interchangeable.","Compare spermatogenesis and oogenesis by location, timing and products rather than memorising isolated facts.","Link each menstrual hormone to its source, target and role in the correct phase.","Use elementary-language precision for placenta, parturition and lactation; do not add unsupported detail."],
      "Label system → gametogenesis → hormonal cycle → fertilisation/implantation → pregnancy and birth events.", "Unit VI · Reproduction · 16 marks"),
    c("bio-repro-health", "Biology", "Reproductive Health", 5, 1,
      ["Reproductive health and STD prevention", "Birth-control need, methods and contraception", "Medical termination of pregnancy and amniocentesis", "Infertility and assisted reproductive technologies", "Responsible, precise health terminology"],
      [{name:"Contraceptive methods and their categories",type:"Classification"},{name:"IVF, ZIFT and GIFT distinctions",type:"Comparison"},{name:"STD prevention and reproductive-health measures",type:"Recall item"}],
      {reference:"NCERT Class 12 Biology, Chapter 3",exercises:["In-text questions","End-of-chapter exercise","Term-definition practice"]},
      ["Define every abbreviation and use respectful, non-judgemental health language.","Compare contraceptive methods by category, action and limitation instead of claiming one is universally best.","Verify current legal/medical conditions for MTP and amniocentesis with authoritative current guidance.","Distinguish IVF, ZIFT and GIFT by where fertilization and transfer occur."],
      "Define the issue → state need/prevention → classify method or technology → give one precise limitation or precaution.", "Unit VI · Reproduction · 16 marks"),
    c("bio-inheritance", "Biology", "Principles of Inheritance and Variation", 7, 1,
      ["Mendelian inheritance and laws", "Incomplete dominance, co-dominance, multiple alleles and pleiotropy", "Blood groups and elementary polygenic inheritance", "Chromosome theory, sex determination, linkage and crossing over", "Sex-linked, Mendelian and chromosomal disorders"],
      [{name:"Monohybrid and dihybrid ratios with conditions",type:"Derivation"},{name:"Pedigree analysis and genotype prediction",type:"Problem solving"},{name:"Linkage and crossing-over concepts",type:"Concept"}],
      {reference:"NCERT Class 12 Biology, Chapter 4",exercises:["In-text questions","End-of-chapter exercise","Genetics problems and pedigree charts"]},
      ["Write parental genotypes, gametes and offspring ratios in an ordered cross; ratios depend on the stated conditions.","Distinguish genotype from phenotype and incomplete dominance from co-dominance.","Trace sex-linked alleles through each generation instead of assigning them without evidence.","Separate Mendelian disorders from chromosomal disorders and name the chromosome/condition accurately."],
      "Define alleles → parental cross → gametes → Punnett/pedigree logic → genotype and phenotype ratio with conditions.", "Unit VII · Genetics and Evolution · 20 marks"),
    c("bio-molecular", "Biology", "Molecular Basis of Inheritance", 7, 1,
      ["DNA as genetic material and DNA/RNA structure", "DNA packaging and replication", "Transcription, genetic code and translation", "Central dogma and lac-operon regulation", "Genome projects and DNA fingerprinting"],
      [{name:"Central dogma with enzyme/location labels",type:"Process"},{name:"DNA replication machinery and direction",type:"Derivation"},{name:"Lac operon in switched and induced states",type:"Diagram"}],
      {reference:"NCERT Class 12 Biology, Chapter 5",exercises:["In-text questions","End-of-chapter exercise","Process diagrams and terminology"]},
      ["Maintain 5' → 3' direction and distinguish template, coding, codon and anticodon correctly.","Name the enzyme and step instead of writing a generic replication or transcription statement.","Explain lac-operon regulation in both absence and presence of lactose with precise molecular logic.","Do not confuse genome, gene, codon, chromosome and DNA fingerprinting terminology."],
      "Identify molecule/location → enzyme and direction → transcription/translation sequence → regulation or application.", "Unit VII · Genetics and Evolution · 20 marks"),
    c("bio-evolution", "Biology", "Evolution", 6, 1,
      ["Origin of life and evidences for evolution", "Darwin and the modern synthetic theory", "Variation, natural selection and its types", "Gene flow, genetic drift and Hardy–Weinberg principle", "Adaptive radiation and human evolution"],
      [{name:"Hardy–Weinberg allele and genotype frequencies",type:"Formula"},{name:"Homologous versus analogous evidence",type:"Comparison"},{name:"Natural selection versus genetic drift",type:"Concept"}],
      {reference:"NCERT Class 12 Biology, Chapter 6",exercises:["In-text questions","End-of-chapter exercise","Evidence and frequency problems"]},
      ["Evolution is not purposeful; avoid teleological wording such as organisms trying to evolve a feature.","Match each evidence to the correct conclusion and distinguish homologous from analogous structures.","State every Hardy–Weinberg condition and distinguish allele frequency from genotype frequency.","Compare selection, gene flow and drift by mechanism and population consequence."],
      "State evidence/mechanism → define variables → apply selection/drift or Hardy–Weinberg relation → interpret the population result.", "Unit VII · Genetics and Evolution · 20 marks"),
    c("bio-health-diseases", "Biology", "Human Health and Diseases", 6, 2,
      ["Pathogens, parasites and common human diseases", "Malaria, dengue, typhoid, pneumonia and other examples", "Basic immunology, vaccines and disease prevention", "Cancer, HIV and AIDS", "Adolescence, drug and alcohol abuse"],
      [{name:"Pathogen–disease–prevention matching",type:"Recall item"},{name:"Innate versus acquired immunity",type:"Comparison"},{name:"Malaria parasite life-cycle stages",type:"Process"}],
      {reference:"NCERT Class 12 Biology, Chapter 7",exercises:["In-text questions","End-of-chapter exercise","Disease and immunity tables"]},
      ["Match pathogen, vector, target site, symptoms and prevention without mixing similar diseases.","Distinguish innate from acquired immunity and active from passive immunization where required.","Use accurate, non-stigmatising language for HIV/AIDS, cancer and substance abuse.","For a life cycle, label organism, host, site and stage rather than drawing an unlabelled cycle."],
      "Identify pathogen/condition → host or target → immune response/symptoms → precise prevention or control measure.", "Unit VIII · Biology and Human Welfare · 12 marks"),
    c("bio-microbes", "Biology", "Microbes in Human Welfare", 6, 2,
      ["Microbes in food processing and household products", "Industrial production, sewage treatment and energy generation", "Microbes as biocontrol agents and biofertilizers", "Antibiotic production and judicious use", "Organism–product–application relationships"],
      [{name:"Microbe–product–use examples",type:"Recall item"},{name:"Sewage-treatment stages and microbial role",type:"Process"},{name:"Biocontrol versus biofertilizer",type:"Comparison"}],
      {reference:"NCERT Class 12 Biology, Chapter 8",exercises:["In-text questions","End-of-chapter exercise","Application tables"]},
      ["Write the microorganism, product and application together; a product name alone earns incomplete recall.","Separate primary from secondary sewage treatment and state the microbial role correctly.","Distinguish biocontrol agents from biofertilizers by mechanism and example.","Antibiotics act on susceptible bacteria, not viruses; emphasize judicious use and resistance."],
      "Name microbe → product/process → human application → one limitation, precaution or environmental benefit.", "Unit VIII · Biology and Human Welfare · 12 marks"),
    c("bio-biotech-principles", "Biology", "Biotechnology – Principles and Processes", 6, 2,
      ["Genetic engineering and recombinant DNA technology", "Restriction enzymes, vectors, hosts and DNA ligase", "PCR and gel electrophoresis", "Cloning, selection and recombinant identification", "Downstream processing and product recovery"],
      [{name:"Recombinant DNA construction flowchart",type:"Process"},{name:"PCR stages and purpose",type:"Process"},{name:"Cloning vector features",type:"Diagram"}],
      {reference:"NCERT Class 12 Biology, Chapter 9",exercises:["In-text questions","End-of-chapter exercise","Biotechnology flowcharts"]},
      ["Name the enzyme, vector feature or host step responsible for each stage; do not compress the whole process into ‘gene cutting’.","Keep restriction digestion, ligation, transformation, selection and expression in a logical order.","State PCR purposes and stage order accurately; verify numerical conditions against the prescribed NCERT text.","Distinguish gel separation, recombinant selection and downstream purification."],
      "Isolate DNA → cut/join with enzymes → vector/host → selection and expression → downstream product recovery.", "Unit IX · Biotechnology and its Applications · 12 marks"),
    c("bio-biotech-apps", "Biology", "Biotechnology and its Applications", 6, 2,
      ["Human insulin and vaccine production", "Stem-cell technology and gene therapy", "Genetically modified organisms and Bt crops", "Transgenic animals", "Biosafety, biopiracy and patents"],
      [{name:"Recombinant human insulin production",type:"Process"},{name:"Bt crop mechanism and cry proteins",type:"Concept"},{name:"Gene therapy versus stem-cell technology",type:"Comparison"}],
      {reference:"NCERT Class 12 Biology, Chapter 10",exercises:["In-text questions","End-of-chapter exercise","Application and ethics questions"]},
      ["Separate the biotechnology process from its health or agricultural application.","For Bt crops, name the relevant cry protein/gene context and intended pest rather than making a blanket safety claim.","Distinguish gene therapy from stem-cell technology by objective and method.","Define biosafety, biopiracy and patent terminology precisely and present ethical issues with evidence."],
      "Name application → biological mechanism → intended benefit → one risk, ethical issue or biosafety precaution.", "Unit IX · Biotechnology and its Applications · 12 marks"),
    c("bio-organisms", "Biology", "Organisms and Populations", 3, 2,
      ["Population attributes and age distribution", "Population growth, birth rate and death rate", "Mutualism, competition, predation and parasitism", "Population interactions and examples", "Organism responses and adaptations"],
      [{name:"Population growth attributes and calculations",type:"Problem solving"},{name:"Interaction types with examples",type:"Classification"},{name:"Adaptations and their adaptive value",type:"Concept"}],
      {reference:"NCERT Class 12 Biology, Chapter 11",exercises:["In-text questions","End-of-chapter exercise","Population and interaction problems"]},
      ["Define population attributes before substituting values; state units and time period in growth calculations.","Classify interactions by benefit/harm to each species and supply a valid example.","Do not confuse predation with parasitism or competition with mutualism.","Link each adaptation to the environmental challenge and its adaptive value."],
      "Define population/variables → calculate or classify interaction → give example → explain ecological consequence.", "Unit X · Ecology and Environment · 10 marks"),
    c("bio-ecosystem", "Biology", "Ecosystem", 4, 2,
      ["Ecosystem components, patterns and food webs", "Productivity and decomposition", "Energy flow and trophic levels", "Pyramids of number, biomass and energy", "Ecosystem services and structural interpretation"],
      [{name:"Energy flow and trophic-level transfer",type:"Process"},{name:"Ecological pyramid identification",type:"Diagram"},{name:"Productivity and decomposition distinctions",type:"Comparison"}],
      {reference:"NCERT Class 12 Biology, Chapter 12",exercises:["In-text questions","End-of-chapter exercise","Ecosystem diagrams and problems"]},
      ["Label producers, consumers, decomposers and trophic levels before interpreting energy flow.","Do not use one pyramid shape for every ecosystem; identify the ecosystem and pyramid type.","Distinguish gross/net productivity and the roles of producers and decomposers.","Energy flow is directional; avoid writing that energy cycles like nutrients."],
      "Label ecosystem components → trophic pathway → productivity/energy relation → pyramid or ecological interpretation.", "Unit X · Ecology and Environment · 10 marks"),
    c("bio-biodiversity", "Biology", "Biodiversity and its Conservation", 3, 2,
      ["Biodiversity concept, patterns and importance", "Biodiversity loss, endangered organisms and extinction", "Hotspots, Red Data Book and conservation needs", "Sacred groves, biosphere reserves, national parks and sanctuaries", "Ramsar sites and in-situ/ex-situ conservation"],
      [{name:"Biodiversity patterns and species–area relation",type:"Concept"},{name:"In-situ versus ex-situ conservation",type:"Comparison"},{name:"Protected-area and Ramsar-site examples",type:"Recall item"}],
      {reference:"NCERT Class 12 Biology, Chapter 13",exercises:["In-text questions","End-of-chapter exercise","Conservation terminology and examples"]},
      ["Distinguish genetic, species and ecosystem diversity and use endangered/extinct terminology precisely.","Classify each example as in-situ or ex-situ and justify the classification.","Do not treat national park, sanctuary, biosphere reserve and Ramsar site as interchangeable labels.","Link biodiversity loss to a cause and a specific conservation response rather than generic slogans."],
      "Define diversity/term → identify pattern, threat or site → classify conservation method → justify with an example.", "Unit X · Ecology and Environment · 10 marks"),

    // ENGLISH CORE — 80 marks. Lesson inclusion must be checked against the student's prescribed edition.
    c("eng-reading", "English Core", "Reading Comprehension", 22, 1,
      ["Factual passage and inference", "Literary passage and vocabulary in context", "Note-making and summary", "Evidence-based short answers"],
      [{name:"Inference supported by textual evidence",type:"Recall item"},{name:"Vocabulary in context",type:"Recall item"},{name:"Note-making with indentation and key",type:"Formula"},{name:"Summary within the prescribed word limit",type:"Recall item"}],
      {reference:"CBSE English Core sample paper — Reading section",exercises:["Timed unseen passage 1","Timed unseen passage 2","Note-making and summary"]},
      ["Base every inference on textual evidence rather than personal opinion or outside knowledge.","Answer the exact question and mark allocation; do not turn a one-mark answer into a paragraph.","For vocabulary, use the contextual meaning and preserve the required part of speech.","Follow note-making format, indentation, recognisable abbreviations with key, and the summary word limit."],
      "Read question → locate evidence → formulate concise answer → check words, tense, spelling and mark allocation.", "Reading"),
    c("eng-writing", "English Core", "Writing Skills & Formats", 18, 1,
      ["Notice", "Invitation and reply", "Formal/informal letter", "Report", "Timed planning and word-count control"],
      [{name:"Notice format",type:"Formula"},{name:"Invitation/reply format",type:"Formula"},{name:"Letter format",type:"Formula"},{name:"Report format",type:"Formula"}],
      {reference:"CBSE English Core sample paper — Writing section",exercises:["1 timed Notice","1 timed Invitation/Reply","1 timed Letter","1 timed Report"]},
      ["Use the exact prescribed format: heading, date, salutation, subject, subscription and other relevant elements.","Respect the word limit and include every content cue without inventing contradictory details.","Match register and tone to the audience; a formal letter is not a diary entry.","Do not add addresses, names or dates outside the format when the question forbids them."],
      "Audit purpose/audience → recall format → plan value points → timed draft → word-count and format check.", "Writing"),
    c("eng-flamingo-prose", "English Core", "Flamingo — Prose", 16, 1,
      ["The Last Lesson","Lost Spring","Deep Water","The Rattrap","Indigo","Poets and Pancakes","The Interview","Going Places"],
      [{name:"Character sketch with textual evidence",type:"Recall item"},{name:"Theme and message",type:"Recall item"},{name:"Long-answer value points",type:"Recall item"}],
      {reference:"Prescribed Flamingo prose lessons — verify latest CBSE list",exercises:["Character sketch per lesson","Theme per lesson","One timed long answer per week"]},
      ["Support character and theme answers with a specific incident, phrase or textual detail.","Name the author and lesson accurately and avoid confusing similar plots or characters.","Address all parts of a multi-part question within the word limit.","Use relevant value points rather than retelling the entire story."],
      "Question demand → 4–6 value points with evidence → structured paragraph → author/text accuracy and word-limit check.", "Literature — Flamingo"),
    c("eng-flamingo-poetry", "English Core", "Flamingo — Poetry", 8, 1,
      ["My Mother at Sixty-six","Keeping Quiet","A Thing of Beauty","A Roadside Stand","Aunt Jennifer's Tigers"],
      [{name:"Central idea and theme",type:"Recall item"},{name:"Poetic devices with examples",type:"Recall item"},{name:"Explanation with reference to context",type:"Recall item"}],
      {reference:"Prescribed Flamingo poems — verify latest CBSE list",exercises:["Theme per poem","Poetic devices per poem","One timed poetry answer per week"]},
      ["Name the poet correctly and interpret the poem rather than paraphrasing every line.","Link each poetic device to a short, accurate example and its effect.","Distinguish literal meaning from symbolism and thematic message.","Keep explanations within the word limit and answer the exact cognitive demand."],
      "Poem/question → central idea → device or line evidence → explanation of effect → concise conclusion.", "Literature — Flamingo"),
    c("eng-vistas", "English Core", "Vistas — Supplementary Reader", 16, 1,
      ["The Third Level","The Tiger King","Journey to the End of the Earth","The Enemy","On the Face of It","Memories of Childhood"],
      [{name:"Character sketch with textual evidence",type:"Recall item"},{name:"Theme, values and message",type:"Recall item"},{name:"Long-answer value points",type:"Recall item"}],
      {reference:"Prescribed Vistas lessons — verify latest CBSE list",exercises:["Character sketch per lesson","Theme/value points per lesson","One timed long answer per week"]},
      ["Separate the literal plot from the deeper theme, irony, satire or value highlighted by the question.","Use accurate character names, incidents and author details from the prescribed edition.","Answer comparative or value-based questions with evidence from more than one moment where required.","Avoid unsupported moralising and stay within the prescribed word limit."],
      "Identify theme/value → select precise incidents → organise value points → write concise evidence-based answer.", "Literature — Vistas"),

    // PHYSICAL EDUCATION — editable high-yield allocation from the supplied blueprint.
    c("pe-events", "Physical Education", "Management of Sporting Events", 18, 1,
      ["Tournaments and fixture planning", "Knock-out tournaments and byes", "League tournaments", "Committees and responsibilities", "Fixture scheduling and evaluation"],
      [{name:"Knock-out byes, matches and rounds",type:"Formula"},{name:"Single league matches and rounds",type:"Formula"},{name:"Byes fixture construction",type:"Derivation"},{name:"League fixture rotation",type:"Derivation"}],
      {reference:"CBSE Physical Education — Management of Sporting Events",exercises:["Knock-out fixture with byes","Single league fixture","Committee responsibility questions"]},
      ["Use the next power of two to calculate knock-out byes and state n−1 total matches.","Distinguish total league matches n(n−1)/2 from rounds in a single round-robin.","Place byes in the recognised upper/lower half pattern and number teams consistently.","Link each organising committee to its exact responsibility rather than listing generic duties."],
      "Given teams → choose fixture type → formula and bracket/rotation → byes, matches, rounds with a labelled fixture.", "High-yield PE"),
    c("pe-biomechanics", "Physical Education", "Biomechanics & Sports", 18, 1,
      ["Meaning and importance of biomechanics", "Newton's laws of motion", "Levers and their classes", "Equilibrium and centre of gravity", "Projectile motion and friction in sport"],
      [{name:"Newton's three laws with sporting examples",type:"Recall item"},{name:"Classes of levers and mechanical advantage",type:"Formula"},{name:"Projectile range, height and time of flight",type:"Formula"}],
      {reference:"CBSE Physical Education — Biomechanics and Sports",exercises:["Newton's laws application","Lever identification and examples","Projectile numerical"]},
      ["State the law, formula and a correct sporting example as three separate steps.","Identify fulcrum, load and effort positions before naming a lever class.","Resolve projectile velocity into components and use consistent units and angle mode.","Include direction where force, velocity or acceleration is a vector."],
      "Sporting situation → law/lever/projectile model → diagram and formula → substitution → result with direction/unit.", "High-yield PE"),
    c("pe-injuries", "Physical Education", "Physiology & Sports Injuries", 18, 1,
      ["Physiological changes due to exercise", "Soft-tissue injuries", "Hard-tissue injuries and fractures", "First aid and PRICE", "Rehabilitation and prevention"],
      [{name:"Soft versus hard tissue injury classification",type:"Recall item"},{name:"PRICE first-aid sequence",type:"Formula"},{name:"Types of fractures",type:"Recall item"},{name:"Immediate physiological responses to exercise",type:"Concept"}],
      {reference:"CBSE Physical Education — Physiology, Injuries and First Aid",exercises:["Injury classification flowchart","PRICE sequence","Fracture and first-aid questions"]},
      ["Classify the tissue before naming the injury; sprain and strain are not interchangeable.","Write PRICE in the correct sequence and expand every letter accurately.","Distinguish fracture types by the described bone pattern, not by guesswork.","Give immediate first aid before rehabilitation and avoid harmful advice such as HARM in the acute phase."],
      "Scenario → tissue/injury classification → first-aid sequence → prevention/rehabilitation point in structured order.", "High-yield PE"),
    c("pe-yoga", "Physical Education", "Yoga for Lifestyle Diseases", 16, 1,
      ["Meaning and importance of yoga", "Yogic practices and asanas", "Obesity, diabetes and hypertension", "Asthma and back pain", "Lifestyle disease prevention through yoga"],
      [{name:"Asana–lifestyle disease correspondence",type:"Recall item"},{name:"Contraindications and precautions",type:"Recall item"},{name:"Yoga flowchart for prevention and management",type:"Derivation"}],
      {reference:"CBSE Physical Education — Yoga and Lifestyle Diseases",exercises:["Asana and precaution table","Disease-wise yoga flowchart","Short/long answer practice"]},
      ["Name the asana correctly and connect it to the targeted system or lifestyle condition.","Mention contraindications and precautions instead of presenting yoga as a universal cure.","Use precise NCERT terminology for obesity, diabetes, hypertension, asthma and back pain.","Structure answers as cause → yogic practice → benefit → precaution."],
      "Lifestyle condition → relevant asana/practice → physiological benefit → contraindication and precaution.", "High-yield PE")
  ];

  // Personal recovery defaults supplied by the student, not an official CBSE
  // chapter-wise marks notification. Edit these arrays or use Settings in the app.
  const priorityOrders = {
    "Physics": ["phy-ray","phy-current","phy-moving","phy-magnetism","phy-devices","phy-charges","phy-potential"],
    "Chemistry": ["chem-electro","chem-dblock","chem-coordination","chem-carbonyl","chem-biomolecules"],
    "Mathematics": ["math-matrices","math-determinants","math-vectors","math-3d","math-probability","math-continuity","math-aod","math-integrals","math-area","math-de"],
    "Biology": ["bio-flowers","bio-human-repro","bio-repro-health","bio-inheritance","bio-molecular","bio-evolution","bio-health-diseases","bio-microbes","bio-biotech-principles","bio-biotech-apps","bio-organisms","bio-ecosystem","bio-biodiversity"],
    "English Core": ["eng-reading","eng-writing","eng-flamingo-prose","eng-flamingo-poetry","eng-vistas"],
    "Physical Education": ["pe-events","pe-biomechanics","pe-injuries","pe-yoga"]
  };
  const requiredPrerequisites = {
    "phy-wave":["phy-ray"], "phy-emi":["phy-moving"], "phy-ac":["phy-emi"],
    "phy-atoms":["phy-dual"], "phy-nuclei":["phy-atoms"],
    "chem-coordination":["chem-dblock"], "chem-amines":["chem-carbonyl"],
    "math-determinants":["math-matrices"], "math-aod":["math-continuity"],
    "math-integrals":["math-continuity"], "math-area":["math-integrals"],
    "math-de":["math-integrals"], "math-3d":["math-vectors"],
    "bio-biotech-principles":["bio-molecular"], "bio-biotech-apps":["bio-biotech-principles"]
  };
  const recommendedPrerequisites = {
    "phy-current":["phy-charges","phy-potential"], "phy-moving":["phy-current"],
    "phy-magnetism":["phy-moving"], "phy-devices":["phy-current"],
    "chem-electro":["chem-solutions"], "chem-carbonyl":["chem-halo","chem-alcohols"],
    "chem-biomolecules":["chem-carbonyl"],
    "math-lpp":["math-matrices"], "math-probability":["math-relations"],
    "bio-repro-health":["bio-human-repro"], "bio-evolution":["bio-inheritance","bio-molecular"],
    "bio-microbes":["bio-health-diseases"], "bio-ecosystem":["bio-organisms"],
    "bio-biodiversity":["bio-ecosystem"]
  };

  const chapterIds = new Set(chapters.map((chapter) => chapter.id));
  function validateSeedRuleMap(map, label) {
    Object.entries(map).forEach(([id, dependencies]) => {
      if (!chapterIds.has(id)) throw new Error(`${label}: unknown chapter ID ${id}`);
      if (!Array.isArray(dependencies)) throw new Error(`${label}: ${id} must contain an array`);
      dependencies.forEach((dependency) => {
        if (!chapterIds.has(dependency)) throw new Error(`${label}: ${id} maps unknown prerequisite ${dependency}`);
        if (dependency === id) throw new Error(`${label}: ${id} cannot require itself`);
      });
    });
  }
  // Priority maps use subject keys, so validate their chapter arrays separately.
  const subjectNames = new Set(chapters.map((chapter) => chapter.subject));
  subjectNames.forEach((subject) => { if (!Array.isArray(priorityOrders[subject])) throw new Error(`Priority orders: missing array for ${subject}`); });
  Object.entries(priorityOrders).forEach(([subject, order]) => {
    if (!subjectNames.has(subject)) throw new Error(`Priority orders: unknown subject ${subject}`);
    if (!Array.isArray(order)) throw new Error(`Priority orders: ${subject} must contain an array`);
    if (new Set(order).size !== order.length) throw new Error(`Priority orders: duplicate chapter ID in ${subject}`);
    order.forEach((id) => {
      const chapter = chapters.find((item) => item.id === id);
      if (!chapter) throw new Error(`Priority orders: unknown chapter ID ${id}`);
      if (chapter.subject !== subject) throw new Error(`Priority orders: ${id} belongs to ${chapter.subject}, not ${subject}`);
    });
  });
  validateSeedRuleMap(requiredPrerequisites, "Required prerequisites");
  validateSeedRuleMap(recommendedPrerequisites, "Recommended prerequisites");

  Object.entries(priorityOrders).forEach(([subject, listed]) => {
    const remaining = chapters.filter((chapter) => chapter.subject === subject && !listed.includes(chapter.id)).map((chapter) => chapter.id);
    [...listed,...remaining].forEach((id,index) => { const chapter = chapters.find((item) => item.id === id); chapter.priority = index + 1; });
  });
  chapters.forEach((chapter) => {
    chapter.prerequisites = [...new Set(requiredPrerequisites[chapter.id] || [])];
    chapter.recommended = [...new Set(recommendedPrerequisites[chapter.id] || [])].filter((id) => !chapter.prerequisites.includes(id));
  });

  function validateSeedAcyclic() {
    const visiting = new Set(), visited = new Set();
    function visit(id) {
      if (visited.has(id)) return;
      if (visiting.has(id)) throw new Error(`Required prerequisites contain a cycle at ${id}`);
      visiting.add(id);
      (requiredPrerequisites[id] || []).forEach(visit);
      visiting.delete(id); visited.add(id);
    }
    chapters.forEach((chapter) => visit(chapter.id));
  }
  validateSeedAcyclic();

  const schedule = [
    {id:"phy-theory",title:"Physics Theory & Derivations",start:"05:00",end:"06:30",subject:"Physics",kind:"study",slot:"SLOT 1 · Theory & Concepts",mode:"theory"},
    {id:"chem-theory",title:"Chemistry Theory & Mechanisms",start:"06:30",end:"08:00",subject:"Chemistry",kind:"study",slot:"SLOT 1 · Theory & Concepts",mode:"theory"},
    {id:"eng-literature",title:"English Literature / Writing Formats",start:"08:00",end:"09:00",subject:"English Core",kind:"study",slot:"SLOT 1 · Theory & Concepts",mode:"theory"},
    {id:"break-am",title:"Rest · Breakfast · Zero Books",start:"09:00",end:"11:00",subject:"",kind:"break",slot:"BREAK"},
    {id:"phy-practice",title:"Physics Numericals / PYQs",start:"11:00",end:"11:45",subject:"Physics",kind:"study",slot:"SLOT 2 · Targeted Question Practice",mode:"practice"},
    {id:"chem-practice",title:"Chemistry Conversions / NCERT Back Exercise",start:"11:45",end:"12:30",subject:"Chemistry",kind:"study",slot:"SLOT 2 · Targeted Question Practice",mode:"practice"},
    {id:"eng-output",title:"English Output — Timed Writing / Long Answer",start:"12:30",end:"13:00",subject:"English Core",kind:"study",slot:"SLOT 2 · Targeted Question Practice",mode:"practice"},
    {id:"break-lunch",title:"Light Lunch",start:"13:00",end:"13:30",subject:"",kind:"break",slot:"BREAK"},
    {id:"maths-concepts",title:"Mathematics Concepts & NCERT Solved Examples",start:"13:30",end:"15:00",subject:"Mathematics",kind:"study",slot:"SLOT 3 · Mathematics",mode:"theory"},
    {id:"break-nap",title:"Power Nap (20–30 min) & Rest",start:"15:00",end:"16:00",subject:"",kind:"break",slot:"BREAK"},
    {id:"pe-theory",title:"Physical Education — Theory & Flowcharts",start:"16:00",end:"17:00",subject:"Physical Education",kind:"study",slot:"SLOT 4 · Physical Education",mode:"practice"},
    {id:"break-pm",title:"Physical Activity · Family · Mental Reset",start:"17:00",end:"19:00",subject:"",kind:"break",slot:"BREAK"},
    {id:"maths-sprint",title:"High-Intensity Maths PYQ Solving",start:"19:00",end:"19:35",subject:"Mathematics",kind:"study",slot:"SLOT 5 · Problem Sprint & Closure",mode:"practice"},
    {id:"brain-dump",title:"Cumulative Brain Dump & Mistakes Log",start:"19:35",end:"20:00",subject:"Revision",kind:"study",slot:"SLOT 5 · Problem Sprint & Closure",mode:"revision"},
    {id:"wind-down",title:"Hard Rest · Wind Down · Sleep by 22:00",start:"20:00",end:"22:00",subject:"",kind:"rest",slot:"HARD REST"}
  ];

  const sundaySchedule = [
    {id:"sun-mock",title:"Sunday Full Mock Paper",start:"05:00",end:"08:00",subject:"Mock",kind:"mock",slot:"SUNDAY · MOCK",mode:"mock"},
    {id:"sun-review",title:"Mock Analysis & Weekly Review",start:"08:00",end:"09:00",subject:"Revision",kind:"study",slot:"SUNDAY · REVIEW",mode:"revision"},
    {id:"break-am",title:"Rest · Breakfast · Zero Books",start:"09:00",end:"11:00",subject:"",kind:"break",slot:"BREAK"},
    {id:"sun-mistakes",title:"Mistake Log & Targeted Repair",start:"11:00",end:"12:00",subject:"Revision",kind:"study",slot:"SUNDAY · REPAIR",mode:"revision"},
    {id:"sun-next",title:"Next Week Targets & Light Recall",start:"12:00",end:"13:00",subject:"Revision",kind:"study",slot:"SUNDAY · PLAN",mode:"revision"},
    {id:"break-lunch",title:"Light Lunch",start:"13:00",end:"13:30",subject:"",kind:"break",slot:"BREAK"},
    {id:"sun-revision",title:"Tier-wise Cumulative Revision",start:"13:30",end:"15:00",subject:"Revision",kind:"study",slot:"SUNDAY · REVISION",mode:"revision"},
    {id:"break-nap",title:"Power Nap & Rest",start:"15:00",end:"16:00",subject:"",kind:"break",slot:"BREAK"},
    {id:"pe-theory",title:"PE Light Recall & Flowchart",start:"16:00",end:"17:00",subject:"Physical Education",kind:"study",slot:"SUNDAY · PE",mode:"practice"},
    {id:"break-pm",title:"Physical Activity · Family · Mental Reset",start:"17:00",end:"19:00",subject:"",kind:"break",slot:"BREAK"},
    {id:"sun-recall",title:"Formula / Reaction Recall",start:"19:00",end:"19:35",subject:"Revision",kind:"study",slot:"SUNDAY · RECALL",mode:"revision"},
    {id:"brain-dump",title:"Brain Dump & Mistakes Log",start:"19:35",end:"20:00",subject:"Revision",kind:"study",slot:"SUNDAY · CLOSURE",mode:"revision"},
    {id:"wind-down",title:"Hard Rest · Sleep by 22:00",start:"20:00",end:"22:00",subject:"",kind:"rest",slot:"HARD REST"}
  ];

  const literature = [
    {book:"Flamingo Prose",title:"The Last Lesson"},{book:"Flamingo Prose",title:"Lost Spring"},
    {book:"Flamingo Prose",title:"Deep Water"},{book:"Flamingo Prose",title:"The Rattrap"},
    {book:"Flamingo Prose",title:"Indigo"},{book:"Flamingo Prose",title:"Poets and Pancakes"},
    {book:"Flamingo Prose",title:"The Interview"},{book:"Flamingo Prose",title:"Going Places"},
    {book:"Flamingo Poetry",title:"My Mother at Sixty-six"},{book:"Flamingo Poetry",title:"Keeping Quiet"},
    {book:"Flamingo Poetry",title:"A Thing of Beauty"},{book:"Flamingo Poetry",title:"A Roadside Stand"},
    {book:"Flamingo Poetry",title:"Aunt Jennifer's Tigers"},
    {book:"Vistas",title:"The Third Level"},{book:"Vistas",title:"The Tiger King"},
    {book:"Vistas",title:"Journey to the End of the Earth"},{book:"Vistas",title:"The Enemy"},
    {book:"Vistas",title:"On the Face of It"},{book:"Vistas",title:"Memories of Childhood"}
  ];

  window.BOARD_TOPPER_DATA = {
    version: 1,
    priorityOrders,
    requiredPrerequisites,
    recommendedPrerequisites,
    subjects: {
      "Physics": {maxMarks:70, color:"#70a5fd"},
      "Chemistry": {maxMarks:70, color:"#62d6b3"},
      "Mathematics": {maxMarks:80, color:"#f6c76d"},
      "Biology": {maxMarks:70, color:"#78d89b"},
      "English Core": {maxMarks:80, color:"#e89ac7"},
      "Physical Education": {maxMarks:70, color:"#a99bf5"}
    },
    biologyCurriculum: {
      source: "CBSE Class XII Biology curriculum 2025-26",
      sourceYear: "2025-26",
      theoryMarks: 70,
      practicalMarks: 30,
      note: "CBSE publishes unit-level marks, not official chapter-wise allocations. Verify the latest curriculum and prescribed NCERT edition with your school; an NCERT 2026-27 reprint notice does not confirm a CBSE 2026-27 curriculum.",
      units: [
        {unit:"VI",name:"Reproduction",marks:16,chapters:["bio-flowers","bio-human-repro","bio-repro-health"]},
        {unit:"VII",name:"Genetics and Evolution",marks:20,chapters:["bio-inheritance","bio-molecular","bio-evolution"]},
        {unit:"VIII",name:"Biology and Human Welfare",marks:12,chapters:["bio-health-diseases","bio-microbes"]},
        {unit:"IX",name:"Biotechnology and its Applications",marks:12,chapters:["bio-biotech-principles","bio-biotech-apps"]},
        {unit:"X",name:"Ecology and Environment",marks:10,chapters:["bio-organisms","bio-ecosystem","bio-biodiversity"]}
      ]
    },
    chapters,
    examinerWatch: Object.fromEntries(chapters.map((chapter) => [chapter.id, chapter.watch])),
    schedule,
    sundaySchedule,
    stages: [
      {id:"theory",label:"Theory"},{id:"ncert",label:"NCERT"},{id:"pyqs",label:"PYQs"},
      {id:"revision1",label:"Revision 1"},{id:"revision2",label:"Revision 2"},{id:"mock",label:"Mock-tested"}
    ],
    onboardingStatuses: ["Not started","Theory done","NCERT done","PYQs done","Revised"],
    targets: {physicsNumericals:25,derivations:1,mathsPYQs:15,biologyPYQs:15,writing:1,peFlowcharts:1},
    writingFormats: [
      {name:"Notice",words:50,minutes:15},{name:"Invitation/Reply",words:50,minutes:15},
      {name:"Letter",words:120,minutes:20},{name:"Report",words:120,minutes:20}
    ],
    literature,
    officialLinks: [
      {label:"NCERT official textbooks portal",url:"https://ncert.nic.in/textbook.php",verified:true},
      {label:"CBSE official sample question papers",url:"https://www.cbse.gov.in/cbsenew/samplepaper.html",verified:true},
      {label:"CBSE official marking schemes",url:"https://www.cbse.gov.in/cbsenew/marking-scheme.html",verified:true},
      {label:"CBSE Academic sample-paper archive",url:"https://cbseacademic.nic.in/sqp_archive.html",verified:true},
      {label:"CBSE Academic curriculum and resources",url:"https://cbseacademic.nic.in/",verified:true},
      {label:"CBSE Class 12 Biology curriculum 2025-26",url:"https://cbseacademic.nic.in/web_material/CurriculumMain26/SrSec/Biology_SrSec_2025-26.pdf",verified:true},
      {label:"NCERT Class 12 Biology textbook",url:"https://ncert.nic.in/textbook/pdf/lebo1ps.pdf",verified:true},
      {label:"Previous-year papers — add your verified official URL",url:"",verified:false}
    ],
    peQuickReference: {
      newton:["First law: a body remains at rest or uniform motion unless an external resultant force acts.","Second law: F = ma; acceleration is proportional to resultant force and inversely proportional to mass.","Third law: every action has an equal and opposite reaction, acting on different bodies."],
      levers:["Class I: fulcrum between effort and load — example: seesaw.","Class II: load between fulcrum and effort — example: wheelbarrow.","Class III: effort between fulcrum and load — example: forearm lifting a load."],
      projectile:["Resolve u into u·cosθ and u·sinθ.","Time of flight = 2u·sinθ/g; maximum height = u²sin²θ/(2g); range = u²sin2θ/g."]
    },
    quotes: [
      {subject:"Physics",quote:"Draw the diagram, state the law, then substitute. Step marks reward visible thinking.",rule:"Always write the formula before substitution; it can earn a step mark."},
      {subject:"Chemistry",quote:"A conversion is incomplete until the reagent and condition are written.",rule:"For every mechanism, show the intermediate and the electron movement."},
      {subject:"Mathematics",quote:"The final answer is only one line; the method is where most marks live.",rule:"Never forget +C, limits, modulus and domain conditions."},
      {subject:"Biology",quote:"Name the structure, process and condition precisely; a labelled diagram makes thinking visible.",rule:"Write the term, site, sequence and example — then explain the biological significance."},
      {subject:"English Core",quote:"Format first, evidence second, word limit always.",rule:"Plan value points before writing a timed answer."},
      {subject:"Physical Education",quote:"Define, classify, exemplify — precise NCERT language earns precise marks.",rule:"Turn every PE unit into a flowchart you can reproduce from memory."},
      {subject:"Revision",quote:"Recall without looking is revision; rereading is only recognition.",rule:"Close the book and reproduce the formula, diagram or mechanism."}
    ]
  };
})();
