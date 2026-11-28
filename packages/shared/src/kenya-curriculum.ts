import type {
  Curriculum,
  ExperimentDiscipline,
  ExperimentEngineType,
  KcsePaperCode,
  KcsePastPracticalScenario,
  KcsePracticalSkill,
  KcseResourceLink,
  LessonSummary,
} from "./types";

export type KenyanCurriculumMeta = {
  strand: string;
  subStrand: string;
  examPaperRef: string;
  kenyanContext: string;
};

export function resolveKenyanCurriculumMeta(
  discipline: ExperimentDiscipline,
  curriculum: Curriculum,
  gradeLabel: string,
  title: string,
  engine: ExperimentEngineType
): KenyanCurriculumMeta {
  const lower = title.toLowerCase();

  if (discipline === "Chemistry") {
    if (curriculum === "CBC") {
      if (lower.includes("soil") || lower.includes("lime")) {
        return {
          strand: "Mixtures, Elements and Compounds",
          subStrand: "Acids, Bases and Indicators in Agriculture",
          examPaperRef: `KICD ${gradeLabel} Integrated Science (KJSEA)`,
          kenyanContext:
            "Models soil pH correction using agricultural lime as practised by smallholder farmers in Kiambu, Kericho, and Nyeri.",
        };
      }
      if (lower.includes("altitude") || lower.includes("boiling") || lower.includes("latent")) {
        return {
          strand: "Mixtures, Elements and Compounds",
          subStrand: "Changes of State & Boiling Point Factors",
          examPaperRef: `KICD ${gradeLabel} Integrated Science (KJSEA)`,
          kenyanContext:
            "Compares lower atmospheric boiling temperatures in Nairobi (~1,795 m, ~94.5 °C) against sea-level Mombasa (~100 °C).",
        };
      }
      return {
        strand: "Mixtures, Elements and Compounds",
        subStrand: "Acids, Bases, Indicators & Neutralisation",
        examPaperRef: `KICD ${gradeLabel} Integrated Science (KJSEA)`,
        kenyanContext:
          "Connects everyday Kenyan household substances—citrus juice, wood ash leachate, and baking soda—to safe neutralisation.",
      };
    }

    // 8-4-4 KNEC KCSE Chemistry (233/1, 233/2, 233/3)
    if (engine === "titration") {
      if (lower.includes("manganate") || lower.includes("permanganate") || lower.includes("redox")) {
        return {
          strand: "Quantitative Analysis (Mole Concept)",
          subStrand: "Redox Volumetric Analysis (MnO4- / Fe2+)",
          examPaperRef: `KNEC KCSE Chemistry 233/3 (${gradeLabel})`,
          kenyanContext:
            "Classic KNEC KCSE Paper 3 self-indicating KMnO4 titration requiring concordant burette readings within +/-0.20 cm3.",
        };
      }
      if (lower.includes("hardness") || lower.includes("well water")) {
        return {
          strand: "Water, Salts & Hardness",
          subStrand: "Temporary vs Permanent Water Hardness Assay",
          examPaperRef: `KNEC KCSE Chemistry 233/3 (${gradeLabel})`,
          kenyanContext:
            "Reflects Rift Valley and arid-county borehole water hardness testing for Ca2+/Mg2+ mineral ions.",
        };
      }
      if (lower.includes("carbonate") || lower.includes("soda")) {
        return {
          strand: "Quantitative Analysis (Mole Concept)",
          subStrand: "Standardisation & Carbonate Stoichiometry",
          examPaperRef: `KNEC KCSE Chemistry 233/3 (${gradeLabel})`,
          kenyanContext:
            "Links sodium carbonate volumetric standardisation to Lake Magadi trona (soda ash) processing.",
        };
      }
      return {
        strand: "Quantitative Analysis (Mole Concept)",
        subStrand: "Acid–Base Volumetric Analysis & Indicators",
        examPaperRef: `KNEC KCSE Chemistry 233/3 (${gradeLabel})`,
        kenyanContext:
          "Follows KNEC KCSE Chemistry Paper 3 standard 25.0 cm3 pipette and 50.0 cm3 burette titration procedure.",
      };
    }

    if (lower.includes("enthalpy") || lower.includes("heat of") || lower.includes("dissolution")) {
      return {
        strand: "Energy Changes in Physical & Chemical Processes",
        subStrand: "Molar Heat of Neutralisation & Solution",
        examPaperRef: `KNEC KCSE Chemistry 233/3 (${gradeLabel})`,
        kenyanContext:
          "Measures ΔT using the standard KCSE plastic-cup calorimeter method to compute ΔH in kJ/mol.",
      };
    }
    if (lower.includes("naphthalene") || lower.includes("stearic") || lower.includes("heating curve")) {
      return {
        strand: "Classification of Substances & Kinetic Theory",
        subStrand: "Heating/Cooling Curves & Criteria for Purity",
        examPaperRef: `KNEC KCSE Chemistry 233/1 (${gradeLabel})`,
        kenyanContext:
          "Demonstrates sharp melting/boiling plateaus as the KNEC criterion for pure substances vs impure mixtures.",
      };
    }
    return {
      strand: "Classification of Substances & Salts",
      subStrand: "Thermal Effects, Solubility & Phase Transitions",
      examPaperRef: `KNEC KCSE Chemistry 233/3 (${gradeLabel})`,
      kenyanContext:
        "Models Kenyan Form 1–4 thermal practicals with emphasis on boiling-point purity and safe heating.",
    };
  }

  if (discipline === "Physics") {
    if (curriculum === "CBC") {
      if (engine === "electromagnetism") {
        return {
          strand: "Force and Energy",
          subStrand: "Magnetism, Coils & Simple Generators",
          examPaperRef: `KICD ${gradeLabel} Integrated Science (KJSEA)`,
          kenyanContext:
            "Connects electromagnetic induction to Kenya's Olkaria geothermal and Tana hydro turbine generators.",
        };
      }
      if (engine === "thermal") {
        return {
          strand: "Force and Energy",
          subStrand: "Heat Transfer & Solar Thermal Applications",
          examPaperRef: `KICD ${gradeLabel} Integrated Science (KJSEA)`,
          kenyanContext:
            "Applies controlled water heating rates to domestic solar water heaters common across Kenyan homes.",
        };
      }
      return {
        strand: "Force and Energy",
        subStrand: "Simple Electric Circuits & Domestic Safety",
        examPaperRef: `KICD ${gradeLabel} Integrated Science (KJSEA)`,
        kenyanContext:
          "Demonstrates why Kenya Power domestic circuits rely on rated fuses/MCBs to interrupt overload currents.",
      };
    }

    if (engine === "magnet_tray") {
      return {
        strand: "Magnetism",
        subStrand: "Magnetism: magnetic materials",
        examPaperRef: `KNEC KCSE Physics 232/3 (${gradeLabel})`,
        kenyanContext:
          "Classifies ferromagnetic metals (iron, steel, nickel) against non-magnetic metals (copper, aluminium, brass) used in Kenyan school workshops.",
      };
    }
    if (engine === "circuit") {
      return {
        strand: "Current Electricity II",
        subStrand: "Ohm's Law, Internal Resistance & Joule Heating",
        examPaperRef: `KNEC KCSE Physics 232/3 (${gradeLabel})`,
        kenyanContext:
          "Standard KNEC Physics Paper 3 ammeter–voltmeter practical with rheostat control and thermal resistance drift.",
      };
    }
    if (engine === "electromagnetism") {
      return {
        strand: "Electromagnetic Induction",
        subStrand: "Faraday's Law, Lenz's Law & Flux Linkage",
        examPaperRef: `KNEC KCSE Physics 232/2 & 232/3 (${gradeLabel})`,
        kenyanContext:
          "Models solenoid turn ratios and soft-iron core amplification used in power-grid step-up/down transformers.",
      };
    }
    return {
      strand: "Quantity of Heat",
      subStrand: "Specific Heat Capacity & Latent Heat Plateaus",
      examPaperRef: `KNEC KCSE Physics 232/3 (${gradeLabel})`,
      kenyanContext:
        "Standard KNEC calorimetry investigation with continuous stirring to prevent convection lag.",
    };
  }

  // Biology
  if (engine === "food_tests") {
    return {
      strand: "Nutrition in plants and animals",
      subStrand: "Nutrition types and nutrient compounds",
      examPaperRef: `KNEC KCSE Biology 231/3 (${gradeLabel})`,
      kenyanContext:
        "Tests locally available Kenyan foods—Irish potato, egg white, milk, groundnuts, and pineapple juice—for starch, reducing sugar, protein, and lipids.",
    };
  }
  if (curriculum === "CBC") {
    if (engine === "osmosis") {
      return {
        strand: "Living Things and Their Environment",
        subStrand: "Cell Membrane Transport & Water Balance",
        examPaperRef: `KICD ${gradeLabel} Integrated Science (KJSEA)`,
        kenyanContext:
          "Uses locally sourced Irish potato, pawpaw strips, and kitchen salt solutions to explain wilting and food preservation.",
      };
    }
    return {
      strand: "Living Things and Their Environment",
      subStrand: "Nutrition, Respiration & Metabolic Assays",
      examPaperRef: `KICD ${gradeLabel} Integrated Science (KJSEA)`,
      kenyanContext:
        "Connects nutrient and fermentation assays to Kenyan dairy (mala) and fruit vitamin C preservation.",
    };
  }

  // 8-4-4 KNEC KCSE Biology (231/1, 231/2, 231/3)
  if (engine === "osmosis") {
    return {
      strand: "Cell Physiology",
      subStrand: "Osmosis, Turgor & Plasmolysis in Plant Tissue",
      examPaperRef: `KNEC KCSE Biology 231/3 (${gradeLabel})`,
      kenyanContext:
        "Classic KNEC Biology Paper 3 potato cylinder / visking tubing practical to find isotonic cell sap molarity.",
    };
  }
  if (engine === "titration") {
    return {
      strand: "Nutrition & Gaseous Exchange",
      subStrand: "DCPIP Ascorbic Acid & Respiratory CO2 Assays",
      examPaperRef: `KNEC KCSE Biology 231/3 (${gradeLabel})`,
      kenyanContext:
        "KNEC Biology Paper 3 food test & titrimetric assay comparing fresh vs heat-treated Kenyan citrus juices.",
    };
  }
  return {
    strand: "Enzymes & Physiological Temperature",
    subStrand: "Temperature Effects & Thermal Denaturation",
    examPaperRef: `KNEC KCSE Biology 231/3 (${gradeLabel})`,
    kenyanContext:
      "Demonstrates optimal 37 °C enzyme water-bath control vs protein denaturation above 55–60 °C.",
  };
}

export const KENYAN_CURRICULUM_UNITS: LessonSummary[] = [
  {
    id: "kicd-g7-acids",
    title: "Acids, Bases and Indicators (Vinegar & Household Extracts)",
    subject: "Integrated Science",
    gradeLabel: "Grade 7",
    curriculum: "CBC",
    strand: "Mixtures, Elements and Compounds",
    subStrand: "Acids, Bases and Indicators",
    examPaperRef: "KICD Grade 7 Integrated Science",
    linkedExperimentId: "chem-16",
    durationMinutes: 25,
  },
  {
    id: "kicd-g7-altitude",
    title: "Boiling Point & Altitude: Nairobi vs Mombasa Water Profile",
    subject: "Integrated Science",
    gradeLabel: "Grade 7",
    curriculum: "CBC",
    strand: "Mixtures, Elements and Compounds",
    subStrand: "Heating Curves & Changes of State",
    examPaperRef: "KICD Grade 7 Integrated Science",
    linkedExperimentId: "chem-24",
    durationMinutes: 20,
  },
  {
    id: "kicd-g8-circuits",
    title: "Series vs Parallel Circuits & Domestic Fuse Safety",
    subject: "Integrated Science",
    gradeLabel: "Grade 8",
    curriculum: "CBC",
    strand: "Force and Energy",
    subStrand: "Simple Electric Circuits",
    examPaperRef: "KICD Grade 8 Integrated Science",
    linkedExperimentId: "phys-03",
    durationMinutes: 25,
  },
  {
    id: "kicd-g8-osmosis",
    title: "Osmosis & Wilting in Local Crops (Food Preservation by Salting)",
    subject: "Integrated Science",
    gradeLabel: "Grade 8",
    curriculum: "CBC",
    strand: "Living Things and Their Environment",
    subStrand: "Movement of Materials Across Cell Membranes",
    examPaperRef: "KICD Grade 8 Integrated Science",
    linkedExperimentId: "bio-22",
    durationMinutes: 25,
  },
  {
    id: "kicd-g9-soil",
    title: "Neutralising Acidic Agricultural Soil with Lime",
    subject: "Integrated Science",
    gradeLabel: "Grade 9",
    curriculum: "CBC",
    strand: "Mixtures, Elements and Compounds",
    subStrand: "Applications of Neutralisation (KJSEA)",
    examPaperRef: "KICD Grade 9 Integrated Science (KJSEA)",
    linkedExperimentId: "chem-28",
    durationMinutes: 25,
  },
  {
    id: "kicd-g9-electromagnet",
    title: "Electromagnet Winding Density & Soft-Iron Core Amplification",
    subject: "Integrated Science",
    gradeLabel: "Grade 9",
    curriculum: "CBC",
    strand: "Force and Energy",
    subStrand: "Electromagnetism (KJSEA)",
    examPaperRef: "KICD Grade 9 Integrated Science (KJSEA)",
    linkedExperimentId: "phys-12",
    durationMinutes: 20,
  },
  {
    id: "knec-f1-osmosis",
    title: "Cell Physiology: Osmosis in Irish Potato Cylinders",
    subject: "Biology",
    gradeLabel: "Form 1",
    curriculum: "8-4-4",
    strand: "Cell Physiology",
    subStrand: "Osmosis & Isotonic Concentration",
    examPaperRef: "KNEC KCSE Biology 231/3",
    linkedExperimentId: "bio-01",
    durationMinutes: 25,
  },
  {
    id: "knec-f1-purity",
    title: "Heating Curve & Purity Check (Naphthalene & Pure Water)",
    subject: "Chemistry",
    gradeLabel: "Form 1",
    curriculum: "8-4-4",
    strand: "Simple Classification of Substances",
    subStrand: "Melting & Boiling Point Plateaus",
    examPaperRef: "KNEC KCSE Chemistry 233/1",
    linkedExperimentId: "chem-07",
    durationMinutes: 25,
  },
  {
    id: "knec-f3-titration",
    title: "Mole Concept: Volumetric Analysis (HCl vs Standard NaOH)",
    subject: "Chemistry",
    gradeLabel: "Form 3",
    curriculum: "8-4-4",
    strand: "Quantitative Analysis (The Mole)",
    subStrand: "Acid–Base Titration & Concordant Titres",
    examPaperRef: "KNEC KCSE Chemistry 233/3",
    linkedExperimentId: "chem-01",
    durationMinutes: 30,
  },
  {
    id: "knec-f3-ohms",
    title: "Current Electricity II: Ohm's Law & Internal Resistance",
    subject: "Physics",
    gradeLabel: "Form 3",
    curriculum: "8-4-4",
    strand: "Current Electricity II",
    subStrand: "I–V Characteristics & Joule Heating",
    examPaperRef: "KNEC KCSE Physics 232/3",
    linkedExperimentId: "phys-01",
    durationMinutes: 25,
  },
  {
    id: "knec-f4-faraday",
    title: "Electromagnetic Induction: Faraday's & Lenz's Laws",
    subject: "Physics",
    gradeLabel: "Form 4",
    curriculum: "8-4-4",
    strand: "Electromagnetic Induction",
    subStrand: "Induced EMF & Rate of Flux Change",
    examPaperRef: "KNEC KCSE Physics 232/2 & 232/3",
    linkedExperimentId: "phys-04",
    durationMinutes: 25,
  },
  {
    id: "knec-f4-redox",
    title: "Redox Titration: Potassium Manganate(VII) & Iron(II) Sulphate",
    subject: "Chemistry",
    gradeLabel: "Form 4",
    curriculum: "8-4-4",
    strand: "Quantitative Analysis (Redox)",
    subStrand: "Self-Indicating MnO4- Titration",
    examPaperRef: "KNEC KCSE Chemistry 233/3",
    linkedExperimentId: "chem-03",
    durationMinutes: 25,
  },
];

export const KCSE_SKILL_LABELS: Record<KcsePracticalSkill, string> = {
  titration_observations: "Titration & Observations",
  graph_gradients_intercepts: "Graph Plotting, Gradients & Intercepts",
  apparatus_error_analysis: "Apparatus & Error Analysis",
  biological_chemical_tests: "Biological & Chemical Tests",
};

export const KCSE_PAPER_SUBJECTS: Record<KcsePaperCode, ExperimentDiscipline> = {
  "231/3": "Biology",
  "232/3": "Physics",
  "233/3": "Chemistry",
};

export const KCSE_PAST_PRACTICALS: KcsePastPracticalScenario[] = [
  {
    id: "kcse-233-titration-1",
    title: "Volumetric Analysis: Standardising HCl (Solution A) against 0.10 M NaOH",
    subject: "Chemistry",
    paperCode: "233/3",
    yearStyle: "KCSE 233/3 Q1 Format",
    strand: "Quantitative Analysis (Mole Concept)",
    skill: "titration_observations",
    linkedExperimentId: "chem-01",
    prompt:
      "Pipette 25.0 cm3 of Solution A into a clean conical flask, add 2–3 drops of phenolphthalein indicator, and titrate against 0.10 M NaOH until a faint pink colour persists. Perform Trial 1–3, flag any overshot rough trial as anomalous, and compute the clean average titre and molarity of Solution A.",
    tableAndGraphConvention:
      "Record initial and final burette readings to 2 decimal places (e.g. 0.00, 24.40 cm3). Average only concordant titres within +/-0.20 cm3.",
    markingChecklist: [
      "Complete 2 d.p. burette table (Final - Initial = Volume used)",
      "Concordant titres averaged honestly (overshot rough trial excluded)",
      "Stepwise mole ratio calculation: Moles NaOH -> Moles HCl -> Molarity (mol/dm3)",
    ],
    tutorPrompt:
      "Coach me step-by-step on KCSE Chemistry 233/3 Question 1: how do I format the burette table, exclude an overshot rough trial, and calculate the molarity of HCl from my average titre?",
  },
  {
    id: "kcse-233-redox-2",
    title: "Self-Indicating Redox Titration: KMnO4 against Iron(II) Sulphate",
    subject: "Chemistry",
    paperCode: "233/3",
    yearStyle: "KCSE 233/3 Q1 Redox Format",
    strand: "Quantitative Analysis (Redox)",
    skill: "titration_observations",
    linkedExperimentId: "chem-03",
    prompt:
      "Titrate acidified Iron(II) sulphate using potassium manganate(VII) without an external indicator until the first permanent pale pink colour remains on swirling. Record 3 trials and determine the Fe2+ concentration using the 1:5 MnO4- to Fe2+ mole ratio.",
    tableAndGraphConvention:
      "Read the upper meniscus for deeply coloured KMnO4 if dark, keeping consistent eye-level readings across Trial 1–3.",
    markingChecklist: [
      "Explain why no external indicator is added (self-indicating MnO4-)",
      "Account for 1:5 stoichiometric ratio in mole working",
      "Flag any contaminated/un-rinsed flask trial in your lab log",
    ],
    tutorPrompt:
      "Walk me through the KCSE 233/3 KMnO4 vs FeSO4 redox titration calculation step by step, including why MnO4- is self-indicating.",
  },
  {
    id: "kcse-233-enthalpy-3",
    title: "Thermochemistry: Molar Heat of Neutralisation & Temperature Rise Graph",
    subject: "Chemistry",
    paperCode: "233/3",
    yearStyle: "KCSE 233/3 Q2 Enthalpy Format",
    strand: "Energy Changes in Physical & Chemical Processes",
    skill: "graph_gradients_intercepts",
    linkedExperimentId: "chem-10",
    prompt:
      "Track temperature progression during acid–alkali heating/neutralisation in an insulated vessel, inspect the live time-temperature trace, and determine ΔT and heating/cooling rate for ΔH = mcΔT calculations.",
    tableAndGraphConvention:
      "Plot Temperature (°C) on vertical axis vs Time/Volume on horizontal axis covering >=50% of the grid; extrapolate cooling lines to obtain ΔT.",
    markingChecklist: [
      "Uniform temperature readings to 0.5 °C or 0.1 °C",
      "Labelled axes with units and linear scale",
      "ΔH = mcΔT / moles with correct negative sign for exothermic reaction",
    ],
    tutorPrompt:
      "Guide me on how KCSE 233/3 examiners mark a Temperature vs Volume/Time graph for ΔH = mcΔT without doing the arithmetic for me first.",
  },
  {
    id: "kcse-233-errors-4",
    title: "Qualitative & Hardness Assay: Glassware Rinsing & Residual Error Analysis",
    subject: "Chemistry",
    paperCode: "233/3",
    yearStyle: "KCSE 233/3 Qualitative & Error Format",
    strand: "Water, Salts & Hardness",
    skill: "apparatus_error_analysis",
    linkedExperimentId: "chem-09",
    prompt:
      "Compare borehole water hardness titration results when a conical flask is un-rinsed, rinsed with distilled water, or rinsed incorrectly with analyte. Diagnose the direction of systematic error in your diagnostics log.",
    tableAndGraphConvention:
      "State clear observations (colour change, lather/precipitate persistence) and pair every unexpected titre shift with its chemical/apparatus cause.",
    markingChecklist: [
      "Distinguish rinsing rules for burette/pipette vs conical flask",
      "Identify direction of titre error from residual reagent droplets",
      "Record honest anomalous flags before repeating clean trials",
    ],
    tutorPrompt:
      "Help me analyse apparatus errors for KCSE 233/3: what happens to my titre if I rinse the conical flask with analyte instead of distilled water?",
  },
  {
    id: "kcse-232-ohms-1",
    title: "Current Electricity: Ohm's Law I–V Graph, Gradient & Nichrome Resistance",
    subject: "Physics",
    paperCode: "232/3",
    yearStyle: "KCSE 232/3 Q2 Electricity Format",
    strand: "Current Electricity II",
    skill: "graph_gradients_intercepts",
    linkedExperimentId: "phys-01",
    prompt:
      "Vary the rheostat and supply voltage across 3+ trials, record steady ammeter (A) and voltmeter (V) readings, flag any trial where Joule heating drifted resistance or tripped the fuse, and compute empirical resistance V/I.",
    tableAndGraphConvention:
      "Tabulate V (2 d.p.) and I (2 d.p.). Plot V (V) against I (A), draw line of best fit, and draw a large right-angled gradient triangle (ΔV/ΔI) covering >50% of the line.",
    markingChecklist: [
      "Ammeter & voltmeter readings recorded consistently to 2 d.p.",
      "Line of best fit drawn with large gradient triangle shown on graph",
      "Explain slight upward curvature / drift via Joule heating (P = I^2 R)",
    ],
    tutorPrompt:
      "Coach me step-by-step on KCSE Physics 232/3 Ohm's Law graph plotting: how do I choose scales, draw the best-fit line, and compute gradient ΔV/ΔI properly?",
  },
  {
    id: "kcse-232-internal-r-2",
    title: "Dry Cell EMF & Internal Resistance (V vs I Intercept Analysis)",
    subject: "Physics",
    paperCode: "232/3",
    yearStyle: "KCSE 232/3 Cell Internal Resistance Format",
    strand: "Current Electricity II",
    skill: "apparatus_error_analysis",
    linkedExperimentId: "phys-02",
    prompt:
      "Measure terminal potential difference V and current I as rheostat resistance changes. Open the switch between trials to prevent cell polarisation and overheating, and flag overloaded trials as anomalous.",
    tableAndGraphConvention:
      "From V = E - Ir, plot V against I: y-intercept gives EMF (E) and negative gradient (-r) gives internal resistance r in ohms.",
    markingChecklist: [
      "Switch opened between readings to limit Joule heating/polarisation",
      "Intercept E read directly where I = 0 A",
      "Gradient = -r calculated with SI units (Ω)",
    ],
    tutorPrompt:
      "Guide me through finding EMF E and internal resistance r from a V against I graph in KCSE Physics 232/3.",
  },
  {
    id: "kcse-232-heat-3",
    title: "Quantity of Heat: Cooling Curve, Latent Heat Plateau & Boil-Dry Hazard",
    subject: "Physics",
    paperCode: "232/3",
    yearStyle: "KCSE 232/3 Thermal Practical Format",
    strand: "Quantity of Heat",
    skill: "apparatus_error_analysis",
    linkedExperimentId: "phys-06",
    prompt:
      "Heat 100 mL of water electrically with continuous stirring, record temperatures across Trial 1–3, and examine why un-stirred heating lags and why boiling dry causes thermal runaway.",
    tableAndGraphConvention:
      "Record Time (s or min) and Temperature (°C) at fixed intervals; identify linear ramp vs horizontal phase-change plateau.",
    markingChecklist: [
      "Stirring kept active to prevent convection hot spots",
      "Heating rate ΔT/Δt derived from linear portion before plateau",
      "Correct SI unit conversion (J, kg, °C or K)",
    ],
    tutorPrompt:
      "Explain step-by-step how to find the heating rate and specific heat capacity in KCSE Physics 232/3 while avoiding convection errors.",
  },
  {
    id: "kcse-232-faraday-4",
    title: "Electromagnetic Induction: Solenoid Turns, Iron Core & Flux Linkage",
    subject: "Physics",
    paperCode: "232/3",
    yearStyle: "KCSE 232/3 Electromagnetism Investigation",
    strand: "Electromagnetic Induction",
    skill: "graph_gradients_intercepts",
    linkedExperimentId: "phys-04",
    prompt:
      "Sweep the bar magnet through 40, 80, and 120 turns (with air core vs soft-iron core) and record magnetic flux density (mT) and induced EMF spikes across repeated trials.",
    tableAndGraphConvention:
      "Tabulate coil turns N and peak B (mT); compute flux per turn (mT/turn) and verify proportionality.",
    markingChecklist: [
      "Compare stationary magnet (0 mV EMF) vs moving magnet (dΦ/dt)",
      "Quantify soft-iron core amplification ratio",
      "Average repeated sweep trials cleanly",
    ],
    tutorPrompt:
      "Help me reason through KCSE Physics electromagnetic induction observations: why does EMF drop to 0 mV when the magnet stops inside the coil?",
  },
  {
    id: "kcse-231-osmosis-1",
    title: "Cell Physiology: Irish Potato Cylinders Across Sucrose Concentrations",
    subject: "Biology",
    paperCode: "231/3",
    yearStyle: "KCSE 231/3 Q1 Osmosis Format",
    strand: "Cell Physiology",
    skill: "graph_gradients_intercepts",
    linkedExperimentId: "bio-01",
    prompt:
      "Immerse weighed potato tissue in hypotonic (0.0 M), near-isotonic (0.35 M), and hypertonic (0.85 M) sucrose across Trial 1–3. Rinse vessels between concentrations so residual salt does not skew the gradient, then locate the isotonic molarity.",
    tableAndGraphConvention:
      "Record Initial Mass (g), Final Mass (g), Change in Mass (g), and % Change in Mass. Plot % Mass Change vs Sucrose Molarity; x-intercept (0% change) is isotonic.",
    markingChecklist: [
      "Clean vessel rinsing between different sucrose concentrations",
      "Correct formula: % Change = ((Final - Initial) / Initial) x 100",
      "Biological explanation using water potential, turgor & plasmolysis",
    ],
    tutorPrompt:
      "Coach me step-by-step on KCSE Biology 231/3 osmosis: how do I calculate percentage change in mass and read the isotonic point from my graph?",
  },
  {
    id: "kcse-231-dcpip-2",
    title: "Food Test & Assay: DCPIP Vitamin C Titration (Fresh vs Boiled Juice)",
    subject: "Biology",
    paperCode: "231/3",
    yearStyle: "KCSE 231/3 Food Test Assay Format",
    strand: "Nutrition & Gaseous Exchange",
    skill: "biological_chemical_tests",
    linkedExperimentId: "bio-05",
    prompt:
      "Titrate citrus extract against DCPIP across Trial 1–3, swirl gently to mix, flag any overshot endpoint, and explain why boiling destroys ascorbic acid (requiring a larger juice volume to decolourise DCPIP).",
    tableAndGraphConvention:
      "State colour change clearly (blue DCPIP -> colourless) and compare average titre volumes between fresh and boiled samples.",
    markingChecklist: [
      "Record accurate titre volume until colour persists",
      "Exclude overshot runs before computing sample mean",
      "Connect higher boiled titre volume to lower remaining Vitamin C",
    ],
    tutorPrompt:
      "Walk me through KCSE Biology 231/3 DCPIP Vitamin C testing: why does boiled fruit juice require more drops/volume to decolourise DCPIP?",
  },
  {
    id: "kcse-231-catalase-3",
    title: "Enzyme Kinetics: Water Bath Temperature Control & Denaturation Check",
    subject: "Biology",
    paperCode: "231/3",
    yearStyle: "KCSE 231/3 Enzyme Activity Format",
    strand: "Enzymes & Physiological Temperature",
    skill: "biological_chemical_tests",
    linkedExperimentId: "bio-04",
    prompt:
      "Use the thermal water bath with stirring to compare physiological warmth (~37 °C) against overheating (>60 °C). Flag overheated/boiled-dry trials and explain active-site denaturation.",
    tableAndGraphConvention:
      "Record water bath temperature (°C) across trials and pair temperature zones with enzyme structural state (inactive cold, optimal ~37 °C, denatured >55 °C).",
    markingChecklist: [
      "Stir water bath so sample matches bulk thermometer reading",
      "Identify optimum vs thermal denaturation threshold",
      "Explain hydrogen-bond disruption of enzyme tertiary structure",
    ],
    tutorPrompt:
      "Coach me on KCSE Biology 231/3 enzyme temperature questions: how do examiners expect me to explain low activity at 10 °C vs 70 °C?",
  },
  {
    id: "kcse-231-plasmolysis-4",
    title: "Microscopy & Turgor: Epidermal Plasmolysis & Vessel Contamination Check",
    subject: "Biology",
    paperCode: "231/3",
    yearStyle: "KCSE 231/3 Cell Structure Format",
    strand: "Cell Physiology",
    skill: "apparatus_error_analysis",
    linkedExperimentId: "bio-02",
    prompt:
      "Observe gradual vacuole contraction and turgor percentage drop in hypertonic saline, verify how un-rinsed residual salt shifts expected mass change, and record clean observations.",
    tableAndGraphConvention:
      "Use accurate biological terms: turgid, incipient plasmolysis, plasmolysed, cell wall, plasma membrane, vacuole.",
    markingChecklist: [
      "Distinguish rigid cellulose cell wall from shrinking protoplast",
      "Account for residual solute contamination in un-rinsed beakers",
      "Link osmotic water efflux to turgor pressure loss",
    ],
    tutorPrompt:
      "Help me answer KCSE Biology 231/3 microscopy questions on why the cell wall keeps its shape even when the cell becomes plasmolysed.",
  },
];

export const KCSE_PAST_PAPER_RESOURCES: KcseResourceLink[] = [
  {
    id: "knec-official",
    title: "KNEC Official Portal (Past Papers & Circulars)",
    publisher: "Kenya National Examinations Council (knec.ac.ke)",
    description:
      "Official examination timetables, practical apparatus guidelines, KNEC subject reports, and candidate notices.",
    url: "https://www.knec.ac.ke/",
  },
  {
    id: "knec-bookshop",
    title: "KNEC Online Bookshop & Past Examination Publications",
    publisher: "KNEC Bookshop / Publications",
    description:
      "Official KNEC past question papers, KNEC KCSE examiner reports, and KICD-aligned practical booklets.",
    url: "https://www.knec.ac.ke/knp/",
  },
  {
    id: "kicd-portal",
    title: "KICD Curriculum & Competency-Based Designs",
    publisher: "Kenya Institute of Curriculum Development (kicd.ac.ke)",
    description:
      "Official CBC/CBE Integrated Science (Grade 7–9) and Senior STEM (Grade 10–12) curriculum designs and strand maps.",
    url: "https://kicd.ac.ke/",
  },
  {
    id: "kcse-archive-teacher",
    title: "KCSE Past Papers & Marking Schemes Archive",
    publisher: "Teacher.co.ke KCSE Archive",
    description:
      "Searchable archive of past KCSE Biology 231/3, Physics 232/3, and Chemistry 233/3 practical papers and marking schemes.",
    url: "https://teacher.co.ke/kcse-past-papers/",
  },
  {
    id: "kcse-archive-free",
    title: "Free KCSE Past Papers Repository",
    publisher: "FreeKCSEPastPapers.com",
    description:
      "Multi-year KCSE Paper 3 practicals and confidential instructions for school science laboratory revision.",
    url: "https://www.freekcsepastpapers.com/",
  },
];

