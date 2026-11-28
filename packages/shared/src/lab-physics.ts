import type {
  ExperimentSpec,
  FeedbackCheck,
  LabBenchState,
  LabReportSnapshot,
  PracticalReportFeedback,
  SafetyEvent,
  TrialRecord,
  TrialSummary,
  UserAccount,
} from "./types";

export type LabAction =
  | { type: "rinse_distilled" }
  | { type: "rinse_reagent" }
  | { type: "drain_residue" }
  | { type: "add_analyte" }
  | { type: "add_indicator" }
  | { type: "dispense_titrant"; volumeMl: number }
  | { type: "swirl" }
  | { type: "fill_vessel"; volumeMl?: number }
  | { type: "set_heater_power"; watts: number }
  | { type: "toggle_stirring" }
  | { type: "toggle_ice_bath" }
  | { type: "toggle_circuit" }
  | { type: "reset_fuse" }
  | { type: "set_voltage"; volts: number }
  | { type: "set_rheostat"; ohms: number }
  | { type: "set_coil_turns"; turns: number }
  | { type: "toggle_iron_core" }
  | { type: "sweep_magnet"; targetPosition: number }
  | { type: "set_external_molarity"; molarity: number }
  | { type: "select_food_sample"; sample: string }
  | { type: "select_food_reagent"; reagent: string }
  | { type: "test_magnet_material"; material: string }
  | { type: "reset_magnet_tray" };

export const FOOD_TEST_SAMPLES = [
  "Irish potato (crushed in water)",
  "Egg white",
  "Milk",
  "Groundnuts (crushed)",
  "Pineapple juice",
  "Glucose solution",
  "Water (control)",
] as const;

export const FOOD_TEST_REAGENTS = [
  { name: "Iodine solution", dotColor: "#b45309" },
  { name: "Benedict's solution", dotColor: "#2563eb" },
  { name: "Biuret reagent", dotColor: "#4f46e5" },
  { name: "Ethanol (emulsion)", dotColor: "#94a3b8" },
] as const;

export function evaluateFoodTest(sample: string, reagent: string): {
  observation: string;
  color: string;
  positive: boolean;
} {
  if (sample === "Water (control)") {
    if (reagent === "Iodine solution") {
      return { observation: "Remains amber-brown: no starch present (control).", color: "#b45309", positive: false };
    }
    if (reagent === "Benedict's solution") {
      return { observation: "Remains clear blue after heating: no reducing sugar (control).", color: "#2563eb", positive: false };
    }
    if (reagent === "Biuret reagent") {
      return { observation: "Remains pale blue: no protein present (control).", color: "#3b82f6", positive: false };
    }
    return { observation: "Remains clear liquid: no fat/lipid present (control).", color: "#cbd5e1", positive: false };
  }

  if (reagent === "Iodine solution") {
    if (sample === "Irish potato (crushed in water)") {
      return { observation: "Turns blue-black: starch present.", color: "#1e2440", positive: true };
    }
    return { observation: "Remains yellow-brown: starch absent in this sample.", color: "#a16207", positive: false };
  }

  if (reagent === "Benedict's solution") {
    if (sample === "Glucose solution" || sample === "Pineapple juice") {
      return { observation: "Turns brick-red precipitate on heating: reducing sugar present.", color: "#c2410c", positive: true };
    }
    if (sample === "Milk") {
      return { observation: "Turns orange-yellow precipitate on heating: lactose reducing sugar present.", color: "#d97706", positive: true };
    }
    return { observation: "Remains clear blue after warming: no reducing sugar detected.", color: "#2563eb", positive: false };
  }

  if (reagent === "Biuret reagent") {
    if (sample === "Egg white" || sample === "Milk") {
      return { observation: "Turns purple/violet: protein (peptide bonds) present.", color: "#7e22ce", positive: true };
    }
    if (sample === "Groundnuts (crushed)") {
      return { observation: "Turns faint violet: plant protein present.", color: "#9333ea", positive: true };
    }
    return { observation: "Remains pale blue: protein absent.", color: "#3b82f6", positive: false };
  }

  // Ethanol emulsion test
  if (sample === "Groundnuts (crushed)" || sample === "Milk") {
    return { observation: "Forms a cloudy white emulsion: fats/lipids present.", color: "#e2e8f0", positive: true };
  }
  return { observation: "Remains clear when mixed with water: fats/lipids absent.", color: "#cbd5e1", positive: false };
}

export const MAGNET_TRAY_OBJECTS = [
  { name: "Iron", magnetic: true, fill: "#5f666d" },
  { name: "Steel", magnetic: true, fill: "#949ba3" },
  { name: "Nickel", magnetic: true, fill: "#bdc3c7" },
  { name: "Copper", magnetic: false, fill: "#c46d3b" },
  { name: "Aluminium", magnetic: false, fill: "#d7dce0" },
  { name: "Brass", magnetic: false, fill: "#d4af37" },
] as const;

function pushSafetyEvent(
  state: LabBenchState,
  severity: SafetyEvent["severity"],
  title: string,
  explanation: string
): LabBenchState {
  // Avoid spamming identical consecutive events within 4 seconds
  const recentSame = state.safetyLog.find(
    (e) => e.title === title && state.elapsedSec - e.timestampSec < 4
  );
  if (recentSame) return state;

  const event: SafetyEvent = {
    id: `${state.experimentId}-${Math.round(state.elapsedSec * 10)}-${state.safetyLog.length + 1}`,
    timestampSec: Number(state.elapsedSec.toFixed(1)),
    severity,
    title,
    explanation,
  };
  return {
    ...state,
    hazardsTriggered: severity === "info" ? state.hazardsTriggered : state.hazardsTriggered + 1,
    safetyLog: [event, ...state.safetyLog].slice(0, 14),
  };
}

export function createInitialBenchState(
  exp: ExperimentSpec,
  options?: { vesselStartState?: LabBenchState["vesselCleanState"] }
): LabBenchState {
  const cfg = exp.config;
  const startClean = options?.vesselStartState ?? "unrinsed";
  const residual = startClean === "unrinsed" ? 0.35 : startClean === "contaminated" ? 0.5 : 0;

  return {
    experimentId: exp.id,
    elapsedSec: 0,
    vesselCleanState: startClean,
    residualDropletsMl: residual,
    analyteAddedToFlask: false,
    indicatorDrops: 0,
    buretteLevelMl: 0,
    titrantAddedMl: 0,
    lastPourRateMlPerSec: 0,
    swirlIntensity: 0,
    transientSwirlColorStrength: 0,
    mixingHomogeneity: 1,
    currentPh: 1.4,
    endpointState: "before",

    liquidVolumeMl: cfg.engine === "thermal" ? 0 : 100,
    temperatureC: cfg.initialTempC ?? 22.0,
    heaterPowerW: 0,
    stirringActive: false,
    iceBathActive: false,
    phaseState: (cfg.initialTempC ?? 22) < (cfg.meltingPointC ?? 0) ? "solid" : "liquid",
    latentHeatProgress: 0,

    circuitClosed: false,
    supplyVoltageV: 4.5,
    rheostatOhm: 12,
    measuredCurrentA: 0,
    measuredVoltageV: 0,
    componentTempC: 22.0,
    overloadTripped: false,

    coilTurns: cfg.defaultCoilTurns ?? 100,
    ironCoreInserted: false,
    magnetPosition: -0.75,
    magnetVelocity: 0,
    magneticFieldMt: 2.4,
    inducedEmfMv: 0,

    externalSolutionMolarity: cfg.cellInternalMolarity ?? 0.35,
    sampleMassG: cfg.initialMassG ?? 4.5,
    turgorPercent: 62,
    osmosisState: "flaccid",

    foodSample: FOOD_TEST_SAMPLES[0],
    foodReagent: FOOD_TEST_REAGENTS[0].name,
    foodResultText: evaluateFoodTest(FOOD_TEST_SAMPLES[0], FOOD_TEST_REAGENTS[0].name).observation,
    foodTubeColor: evaluateFoodTest(FOOD_TEST_SAMPLES[0], FOOD_TEST_REAGENTS[0].name).color,
    foodTestsDoneCount: 1,

    magnetActiveMaterial: null,
    magnetTestedMaterials: [],
    magnetAttachedMaterials: [],

    hazardsTriggered: 0,
    safetyLog:
      startClean !== "rinsed_distilled" && cfg.engine !== "food_tests" && cfg.engine !== "magnet_tray"
        ? [
            {
              id: `${exp.id}-init-unrinsed`,
              timestampSec: 0,
              severity: "info",
              title:
                startClean === "contaminated"
                  ? "Used vessel contains reagent residue"
                  : "Glassware has not been rinsed",
              explanation:
                startClean === "contaminated"
                  ? `Approx. ${residual.toFixed(2)} mL of previous reagent droplets cling to the inner wall. Rinse with distilled water and drain before starting the next trial.`
                  : `Dry-storage dust or ${residual.toFixed(2)} mL residual droplets remain inside the vessel. Rinse and drain to avoid baseline shift.`,
            },
          ]
        : [],
    telemetry: [
      {
        t: 0,
        primary:
          cfg.engine === "food_tests"
            ? 1
            : cfg.engine === "magnet_tray"
              ? 0
              : cfg.engine === "thermal"
                ? cfg.initialTempC ?? 22.0
                : cfg.engine === "electromagnetism"
                  ? 2.4
                  : cfg.engine === "osmosis"
                    ? cfg.initialMassG ?? 4.5
                    : 0,
        secondary: cfg.engine === "titration" ? 1.4 : cfg.engine === "food_tests" ? 1 : 0,
      },
    ],
    lastActionNote:
      cfg.engine === "food_tests"
        ? "Select a food sample and reagent to test nutrients."
        : cfg.engine === "magnet_tray"
          ? "Drag the red magnet onto each object."
          : "Inspect glassware state and set up your bench before recording Trial 1.",
  };
}

export function getPrimaryReading(exp: ExperimentSpec, s: LabBenchState): number {
  switch (exp.config.engine) {
    case "titration":
      return Number(s.buretteLevelMl.toFixed(2));
    case "thermal":
      return Number(s.temperatureC.toFixed(1));
    case "circuit":
      return Number(s.measuredCurrentA.toFixed(2));
    case "electromagnetism":
      return Number(s.magneticFieldMt.toFixed(1));
    case "osmosis":
      return Number(s.sampleMassG.toFixed(2));
    case "food_tests":
      return s.foodTestsDoneCount;
    case "magnet_tray":
      return s.magnetAttachedMaterials.length;
  }
}

export function getSecondaryReading(exp: ExperimentSpec, s: LabBenchState): number {
  switch (exp.config.engine) {
    case "titration":
      return Number(s.currentPh.toFixed(2));
    case "thermal":
      return Number(s.liquidVolumeMl.toFixed(1));
    case "circuit":
      return Number(s.measuredVoltageV.toFixed(2));
    case "electromagnetism":
      return Number(s.inducedEmfMv.toFixed(1));
    case "osmosis":
      return Number(s.turgorPercent.toFixed(0));
    case "food_tests":
      return evaluateFoodTest(s.foodSample, s.foodReagent).positive ? 1 : 0;
    case "magnet_tray":
      return s.magnetTestedMaterials.length;
  }
}

export function applyLabAction(
  exp: ExperimentSpec,
  prev: LabBenchState,
  action: LabAction
): LabBenchState {
  const cfg = exp.config;
  let next: LabBenchState = { ...prev };

  switch (action.type) {
    case "rinse_distilled": {
      next.vesselCleanState = "rinsed_distilled";
      next.residualDropletsMl = 0.15;
      next.lastActionNote = "Rinsed vessel with distilled water. Drain residual droplets if an exact dry mass/volume is required.";
      break;
    }
    case "rinse_reagent": {
      next.vesselCleanState = "rinsed_reagent";
      next.residualDropletsMl = 0.25;
      next.lastActionNote = "Rinsed vessel with working reagent.";
      if (cfg.engine === "titration") {
        next = pushSafetyEvent(
          next,
          "warning",
          "Conical flask rinsed with analyte instead of distilled water",
          "Rinsing a titration conical flask with analyte leaves extra moles of analyte inside, requiring more titrant to reach the endpoint. Only pipettes and burettes should be rinsed with their working solution; conical flasks take distilled water only."
        );
      }
      break;
    }
    case "drain_residue": {
      next.residualDropletsMl = 0;
      next.lastActionNote = "Drained residual droplets from vessel wall.";
      break;
    }
    case "add_analyte": {
      const wasUnrinsed = next.vesselCleanState === "unrinsed" || next.vesselCleanState === "contaminated";
      next.analyteAddedToFlask = true;
      next.liquidVolumeMl = (cfg.analyteVolumeMl ?? 25) + next.residualDropletsMl;
      next.currentPh = 1.4;
      next.lastActionNote = `Pipetted ${(cfg.analyteVolumeMl ?? 25).toFixed(1)} mL analyte into the conical flask.`;
      if (wasUnrinsed) {
        next = pushSafetyEvent(
          next,
          "warning",
          "Analyte added into an un-rinsed flask",
          `Residual contaminants (${next.residualDropletsMl.toFixed(2)} mL) on the flask wall partially pre-reacted with or contaminated the analyte, shifting the effective endpoint.`
        );
      }
      break;
    }
    case "add_indicator": {
      next.indicatorDrops = Math.min(6, next.indicatorDrops + 2);
      next.lastActionNote = `Added ${next.indicatorDrops} drops of ${cfg.indicatorName ?? "indicator"}.`;
      if (next.indicatorDrops > 4) {
        next = pushSafetyEvent(
          next,
          "info",
          "Excess indicator added",
          "Most indicators are weak organic acids or bases themselves; adding more than 2–3 drops can slightly shift the observed equivalence volume."
        );
      }
      break;
    }
    case "dispense_titrant": {
      if (!next.analyteAddedToFlask) {
        next = pushSafetyEvent(
          next,
          "warning",
          "Titrant dispensed into an empty flask",
          "Without measured analyte in the conical flask, the first drop immediately creates an alkaline excess with no valid stoichiometric endpoint."
        );
      }
      if (next.buretteLevelMl + action.volumeMl > 50) {
        next.buretteLevelMl = 50;
        next.lastActionNote = "Burette reached 50.00 mL mark. Reset glassware or refill before continuing.";
        break;
      }

      const added = action.volumeMl;
      next.buretteLevelMl = Number((next.buretteLevelMl + added).toFixed(2));
      next.titrantAddedMl = Number((next.titrantAddedMl + added).toFixed(2));
      next.lastPourRateMlPerSec = added;

      // Localized swirl plume spikes whenever titrant enters
      next.transientSwirlColorStrength = Math.min(1, next.transientSwirlColorStrength + (added >= 1 ? 0.95 : 0.65));
      next.mixingHomogeneity = Math.max(0.15, next.mixingHomogeneity - (added >= 1 ? 0.55 : 0.2));

      const baseEndpoint = cfg.expectedEndpointMl ?? 22.5;
      // Physical error offset from un-rinsed / contaminated flask or excess indicator
      const contaminationOffset =
        next.vesselCleanState === "contaminated"
          ? -0.55
          : next.vesselCleanState === "rinsed_reagent"
            ? 0.45
            : 0;
      const effectiveEndpoint = baseEndpoint + contaminationOffset;
      const ratio = next.titrantAddedMl / Math.max(1, effectiveEndpoint);

      // Smooth S-curve pH progression
      const pH =
        ratio < 0.95
          ? 1.4 + ratio * 2.2
          : ratio < 1.0
            ? 3.6 + (ratio - 0.95) * 68
            : ratio <= 1.03
              ? 7.0 + (ratio - 1.0) * 90
              : Math.min(12.8, 9.7 + (ratio - 1.03) * 14);
      next.currentPh = Number(pH.toFixed(2));

      const diff = next.titrantAddedMl - effectiveEndpoint;
      if (diff > 0.4) {
        next.endpointState = "overshot";
        next.lastActionNote = `Dispensed +${added.toFixed(2)} mL. Endpoint overshot!`;
        next = pushSafetyEvent(
          next,
          "failure",
          "Titration endpoint overshot",
          `You added ${next.titrantAddedMl.toFixed(2)} mL, exceeding the stoichiometric equivalence (~${effectiveEndpoint.toFixed(2)} mL) by ${diff.toFixed(2)} mL. Unneutralised excess OH- turned the entire bulk solution deep ${cfg.indicatorName ?? "indicator"} shade. Mark this trial as anomalous/overshot and reset glassware.`
        );
      } else if (diff >= -0.25 && diff <= 0.4) {
        next.endpointState = "endpoint";
        next.lastActionNote = `Dispensed +${added.toFixed(2)} mL. Swirl to verify faint persistent endpoint!`;
      } else if (diff >= -2.5) {
        next.endpointState = "approaching";
        next.lastActionNote = `Dispensed +${added.toFixed(2)} mL — transient swirl is lingering longer; switch to dropwise (+0.10 mL).`;
      } else {
        next.endpointState = "before";
        next.lastActionNote = `Dispensed +${added.toFixed(2)} mL (Total: ${next.buretteLevelMl.toFixed(2)} mL).`;
      }
      break;
    }
    case "swirl": {
      next.swirlIntensity = 1.0;
      next.mixingHomogeneity = Math.min(1, next.mixingHomogeneity + 0.45);
      // Swirling dissipates transient local color before true endpoint
      if (next.endpointState === "before" || next.endpointState === "approaching") {
        next.transientSwirlColorStrength = Math.max(0, next.transientSwirlColorStrength - 0.55);
      }
      next.lastActionNote =
        next.endpointState === "endpoint"
          ? "Swirled flask — faint endpoint colour persists cleanly!"
          : next.endpointState === "overshot"
            ? "Swirled flask — deep overshoot colour remains permanent."
            : "Swirled flask — localized indicator plume dispersed back into clear solution.";
      break;
    }
    case "fill_vessel": {
      const vol = action.volumeMl ?? 100;
      const wasUnrinsed = next.vesselCleanState === "unrinsed" || next.vesselCleanState === "contaminated";
      next.liquidVolumeMl = vol + next.residualDropletsMl;
      if (next.phaseState === "boiled_dry") {
        next.phaseState = "liquid";
      }
      next.lastActionNote = `Filled vessel with ${vol.toFixed(0)} mL liquid.`;
      if (wasUnrinsed) {
        next = pushSafetyEvent(
          next,
          "warning",
          "Liquid added to un-rinsed beaker",
          `Residual solutes (${next.residualDropletsMl.toFixed(2)} mL) left in the un-rinsed beaker may alter boiling elevation or osmotic concentration.`
        );
      }
      if (next.temperatureC > 95 && vol > 0) {
        next = pushSafetyEvent(
          next,
          "failure",
          "Thermal shock on hot dry glassware",
          "Pouring cool liquid onto superheated (>95 °C) dry glassware causes rapid uneven contraction and thermal stress cracking. Always let dry vessels cool before refilling."
        );
      }
      break;
    }
    case "set_heater_power": {
      next.heaterPowerW = Math.max(0, Math.min(600, action.watts));
      if (next.heaterPowerW > 0 && next.liquidVolumeMl <= 0) {
        next = pushSafetyEvent(
          next,
          "failure",
          "Heating an empty beaker",
          "Turning on the burner with 0 mL liquid heats the glass directly without liquid heat-sink capacity, risking rapid thermal cracking."
        );
      }
      next.lastActionNote = `Heater set to ${next.heaterPowerW} W.`;
      break;
    }
    case "toggle_stirring": {
      next.stirringActive = !next.stirringActive;
      next.lastActionNote = next.stirringActive
        ? "Stirring rod active — convection distributing heat evenly."
        : "Stirring paused — thermal lag may form near beaker base.";
      break;
    }
    case "toggle_ice_bath": {
      next.iceBathActive = !next.iceBathActive;
      if (next.iceBathActive && next.temperatureC > 85) {
        next = pushSafetyEvent(
          next,
          "warning",
          "Rapid cooling thermal shock risk",
          `Plunging a ${next.temperatureC.toFixed(1)} °C glass beaker directly into an ice bath creates steep temperature gradients across the glass wall.`
        );
      }
      next.lastActionNote = next.iceBathActive ? "Ice bath engaged." : "Ice bath removed.";
      break;
    }
    case "toggle_circuit": {
      if (next.overloadTripped) {
        next = pushSafetyEvent(
          next,
          "warning",
          "Fuse is tripped",
          "Increase rheostat resistance or lower supply voltage, then reset the safety fuse before closing the switch."
        );
        break;
      }
      next.circuitClosed = !next.circuitClosed;
      next.lastActionNote = next.circuitClosed ? "Circuit switch closed — current flowing." : "Circuit switch opened.";
      break;
    }
    case "reset_fuse": {
      next.overloadTripped = false;
      next.componentTempC = Math.max(22, next.componentTempC - 25);
      next.lastActionNote = "Safety fuse replaced/reset. Ensure resistance is high enough before closing switch.";
      break;
    }
    case "set_voltage": {
      next.supplyVoltageV = Math.max(0, Math.min(cfg.maxVoltageV ?? 12, action.volts));
      next.lastActionNote = `DC supply set to ${next.supplyVoltageV.toFixed(1)} V.`;
      break;
    }
    case "set_rheostat": {
      next.rheostatOhm = Math.max(0.5, Math.min(100, action.ohms));
      next.lastActionNote = `Rheostat adjusted to ${next.rheostatOhm.toFixed(1)} Ω.`;
      break;
    }
    case "set_coil_turns": {
      next.coilTurns = Math.max(20, Math.min(200, action.turns));
      next.lastActionNote = `Solenoid coil set to ${next.coilTurns} turns.`;
      break;
    }
    case "toggle_iron_core": {
      next.ironCoreInserted = !next.ironCoreInserted;
      next.lastActionNote = next.ironCoreInserted
        ? "Soft-iron core inserted inside solenoid — magnetic flux concentrated."
        : "Soft-iron core removed (air core).";
      break;
    }
    case "sweep_magnet": {
      const delta = action.targetPosition - next.magnetPosition;
      next.magnetVelocity = Math.max(-3, Math.min(3, delta * 3.5));
      next.magnetPosition = Math.max(-1, Math.min(1, action.targetPosition));
      next.lastActionNote = `Moved bar magnet to position ${next.magnetPosition.toFixed(2)}.`;
      break;
    }
    case "set_external_molarity": {
      next.externalSolutionMolarity = Math.max(0, Math.min(1.0, Number(action.molarity.toFixed(2))));
      next.lastActionNote = `External bath set to ${next.externalSolutionMolarity.toFixed(2)} mol/L.`;
      if (next.vesselCleanState === "unrinsed" || next.vesselCleanState === "contaminated") {
        next = pushSafetyEvent(
          next,
          "info",
          "Un-rinsed osmosis bath vessel",
          "Residual solution droplets in an un-rinsed beaker slightly shift the true external molarity."
        );
      }
      break;
    }
    case "select_food_sample": {
      next.foodSample = action.sample;
      const res = evaluateFoodTest(next.foodSample, next.foodReagent);
      next.foodResultText = res.observation;
      next.foodTubeColor = res.color;
      next.foodTestsDoneCount = next.foodTestsDoneCount + 1;
      next.lastActionNote = `${next.foodSample} + ${next.foodReagent}: ${res.observation}`;
      break;
    }
    case "select_food_reagent": {
      next.foodReagent = action.reagent;
      const res = evaluateFoodTest(next.foodSample, next.foodReagent);
      next.foodResultText = res.observation;
      next.foodTubeColor = res.color;
      next.foodTestsDoneCount = next.foodTestsDoneCount + 1;
      next.lastActionNote = `${next.foodSample} + ${next.foodReagent}: ${res.observation}`;
      break;
    }
    case "test_magnet_material": {
      const obj = MAGNET_TRAY_OBJECTS.find((m) => m.name === action.material);
      if (obj) {
        next.magnetActiveMaterial = obj.name;
        if (!next.magnetTestedMaterials.includes(obj.name)) {
          next.magnetTestedMaterials = [...next.magnetTestedMaterials, obj.name];
        }
        if (obj.magnetic && !next.magnetAttachedMaterials.includes(obj.name)) {
          next.magnetAttachedMaterials = [...next.magnetAttachedMaterials, obj.name];
        }
        next.lastActionNote = obj.magnetic
          ? `${obj.name} jumped up and stuck to the horseshoe magnet (ferromagnetic).`
          : `${obj.name} stayed on the tray (non-magnetic).`;
      }
      break;
    }
    case "reset_magnet_tray": {
      next.magnetActiveMaterial = null;
      next.magnetTestedMaterials = [];
      next.magnetAttachedMaterials = [];
      next.lastActionNote = "Drag the red magnet onto each object.";
      break;
    }
  }

  return next;
}

export function stepLabSimulation(
  exp: ExperimentSpec,
  prev: LabBenchState,
  dtSec: number
): LabBenchState {
  if (dtSec <= 0) return prev;
  const cfg = exp.config;
  let next: LabBenchState = {
    ...prev,
    elapsedSec: Number((prev.elapsedSec + dtSec).toFixed(2)),
  };

  if (cfg.engine === "titration") {
    // Decay swirl intensity gradually
    next.swirlIntensity = Math.max(0, next.swirlIntensity - dtSec * 0.65);
    // Near endpoint, transient swirl persists longer!
    const endpoint = cfg.expectedEndpointMl ?? 22.5;
    const proximity = Math.max(0, 1 - Math.abs(endpoint - next.titrantAddedMl) / 5);
    const fadeRate = next.swirlIntensity > 0.1 ? 0.55 - proximity * 0.35 : 0.12 - proximity * 0.08;

    if (next.endpointState === "before" || next.endpointState === "approaching") {
      next.transientSwirlColorStrength = Math.max(0, next.transientSwirlColorStrength - dtSec * Math.max(0.03, fadeRate));
      next.mixingHomogeneity = Math.min(1, next.mixingHomogeneity + dtSec * (next.swirlIntensity > 0.1 ? 0.5 : 0.08));
    } else {
      // At endpoint or overshot, color persists
      next.transientSwirlColorStrength = Math.max(0.65, next.transientSwirlColorStrength);
      next.mixingHomogeneity = Math.min(1, next.mixingHomogeneity + dtSec * 0.25);
    }
  }

  if (cfg.engine === "thermal") {
    const ambientC = next.iceBathActive ? 1.5 : 22.0;
    const boilingC = cfg.boilingPointC ?? 97.5;
    const meltingC = cfg.meltingPointC ?? 0;
    const effectivePower = next.heaterPowerW * (next.stirringActive ? 1.0 : 0.88);
    const coolingCoeff = next.iceBathActive ? 16 : 3.2;
    const netWatts = effectivePower - coolingCoeff * (next.temperatureC - ambientC);

    if (next.liquidVolumeMl <= 0 && next.heaterPowerW > 0) {
      // Boiled dry thermal runaway!
      next.phaseState = "boiled_dry";
      next.temperatureC = Math.min(260, next.temperatureC + (next.heaterPowerW / 35) * dtSec);
      next = pushSafetyEvent(
        next,
        "failure",
        "Vessel boiled dry — severe thermal hazard",
        "All liquid has vaporised, removing latent-heat cooling. Glass temperature is surging past safe limits—switch off heat immediately!"
      );
    } else if (next.liquidVolumeMl > 0) {
      const heatCap = Math.max(30, next.liquidVolumeMl * (cfg.specificHeatJPerGC ?? 4.18));
      const rawDeltaT = (netWatts * dtSec) / heatCap;

      // Boiling plateau physics
      if (next.temperatureC >= boilingC - 0.15 && netWatts > 0) {
        next.temperatureC = boilingC;
        next.phaseState = "boiling_plateau";
        const vaporisedMl = (netWatts * dtSec) / 2260 * 3.8; // scaled for responsive lab pace
        next.liquidVolumeMl = Math.max(0, next.liquidVolumeMl - vaporisedMl);
        next.latentHeatProgress = Math.min(1, 1 - next.liquidVolumeMl / 100);
        if (next.liquidVolumeMl < 18 && next.liquidVolumeMl > 0) {
          next = pushSafetyEvent(
            next,
            "warning",
            "Low liquid volume while boiling",
            `Only ${next.liquidVolumeMl.toFixed(1)} mL remains. Reduce or turn off heat before the vessel boils dry.`
          );
        }
      } else if (
        meltingC > 5 &&
        Math.abs(next.temperatureC - meltingC) < 0.4 &&
        next.latentHeatProgress < 1 &&
        netWatts > 0
      ) {
        // Melting plateau for substances like naphthalene or stearic acid
        next.temperatureC = meltingC;
        next.phaseState = "melting_plateau";
        next.latentHeatProgress = Math.min(1, next.latentHeatProgress + (netWatts * dtSec) / 3500);
      } else {
        next.temperatureC = Math.max(ambientC - 1, next.temperatureC + rawDeltaT);
        next.phaseState = next.temperatureC < meltingC ? "solid" : "liquid";
      }

      if (next.heaterPowerW > 420 && !next.stirringActive && next.temperatureC > 65) {
        next = pushSafetyEvent(
          next,
          "warning",
          "Localised superheating without stirring",
          "High burner power without stirring causes uneven convection bubbles and thermometer lag. Engage the stirring rod."
        );
      }
    } else {
      // Empty vessel cooling down
      next.temperatureC = next.temperatureC - (next.temperatureC - ambientC) * 0.08 * dtSec;
    }
  }

  if (cfg.engine === "circuit") {
    const baseR = cfg.nominalResistanceOhm ?? 8.0;
    const maxI = cfg.maxSafeCurrentA ?? 1.4;
    // Resistance rises slightly with temperature (metallic thermal coefficient)
    const thermalFactor = 1 + 0.0045 * (next.componentTempC - 22);
    const totalR = baseR * thermalFactor + next.rheostatOhm;

    if (next.circuitClosed && !next.overloadTripped) {
      const targetI = next.supplyVoltageV / Math.max(0.5, totalR);
      const targetV = targetI * (baseR * thermalFactor); // potential drop across test resistor
      const damp = Math.min(1, dtSec * 4.5);
      next.measuredCurrentA = next.measuredCurrentA + (targetI - next.measuredCurrentA) * damp;
      next.measuredVoltageV = next.measuredVoltageV + (targetV - next.measuredVoltageV) * damp;

      // Joule heating P = I^2 * R
      const powerW = next.measuredCurrentA * next.measuredCurrentA * baseR;
      next.componentTempC = Math.min(
        180,
        next.componentTempC + (powerW * 0.85 - (next.componentTempC - 22) * 0.14) * dtSec
      );

      if (next.measuredCurrentA > maxI * 1.25 || next.componentTempC > 105) {
        next.overloadTripped = true;
        next.circuitClosed = false;
        next.measuredCurrentA = 0;
        next.measuredVoltageV = 0;
        next = pushSafetyEvent(
          next,
          "failure",
          "Circuit overload — safety fuse tripped",
          `Current reached ${targetI.toFixed(2)} A (safe limit ${maxI.toFixed(2)} A), generating excessive Joule heat (P = I^2R = ${powerW.toFixed(1)} W) that melted the safety fuse. Increase rheostat resistance before resetting.`
        );
      } else if (next.measuredCurrentA > maxI * 0.92) {
        next = pushSafetyEvent(
          next,
          "warning",
          "Resistor warming near current rating",
          `At ${next.measuredCurrentA.toFixed(2)} A, wire temperature (${next.componentTempC.toFixed(0)} °C) is climbing and increasing resistance slightly.`
        );
      }
    } else {
      const damp = Math.min(1, dtSec * 6);
      next.measuredCurrentA = next.measuredCurrentA * (1 - damp);
      next.measuredVoltageV = next.measuredVoltageV * (1 - damp);
      next.componentTempC = Math.max(22, next.componentTempC - (next.componentTempC - 22) * 0.15 * dtSec);
    }
  }

  if (cfg.engine === "electromagnetism") {
    const baseB = cfg.magnetStrengthMt ?? 40;
    const coreBoost = next.ironCoreInserted ? 2.8 : 1.0;
    const turnsFactor = next.coilTurns / 100;
    const proximity = Math.exp(-Math.pow(next.magnetPosition * 1.8, 2));
    const targetB = Math.max(0.4, baseB * coreBoost * turnsFactor * proximity);

    // Faraday EMF proportional to velocity * gradient * turns
    const grad = -2 * next.magnetPosition * 1.8 * proximity;
    const targetEmf = next.magnetVelocity * grad * coreBoost * turnsFactor * 26;

    const damp = Math.min(1, dtSec * 5);
    next.magneticFieldMt = next.magneticFieldMt + (targetB - next.magneticFieldMt) * damp;
    next.inducedEmfMv = next.inducedEmfMv + (targetEmf - next.inducedEmfMv) * damp;
    next.magnetVelocity = next.magnetVelocity * Math.max(0, 1 - dtSec * 2.8);
  }

  if (cfg.engine === "osmosis") {
    const internalM = cfg.cellInternalMolarity ?? 0.35;
    const residualSaltShift =
      next.vesselCleanState === "contaminated" ? 0.08 : next.vesselCleanState === "unrinsed" ? 0.04 : 0;
    const effectiveExtM = next.externalSolutionMolarity + residualSaltShift;
    const gradient = internalM - effectiveExtM; // + means water enters cell (hypotonic)
    const baseMass = cfg.initialMassG ?? 4.5;
    const targetMass = Math.max(baseMass * 0.68, Math.min(baseMass * 1.32, baseMass * (1 + gradient * 0.48)));
    const targetTurgor = Math.max(8, Math.min(100, 62 + gradient * 95));

    const rate = Math.min(1, dtSec * 0.32);
    next.sampleMassG = next.sampleMassG + (targetMass - next.sampleMassG) * rate;
    next.turgorPercent = next.turgorPercent + (targetTurgor - next.turgorPercent) * rate;
    next.osmosisState =
      next.turgorPercent < 38 ? "plasmolysed" : next.turgorPercent > 75 ? "turgid" : "flaccid";
  }

  // Append telemetry sample every ~0.5s simulated time
  const lastSample = next.telemetry[next.telemetry.length - 1];
  if (!lastSample || next.elapsedSec - lastSample.t >= 0.45) {
    next.telemetry = [
      ...next.telemetry,
      {
        t: Number(next.elapsedSec.toFixed(1)),
        primary: getPrimaryReading(exp, next),
        secondary: getSecondaryReading(exp, next),
      },
    ].slice(-80);
  }

  return next;
}

export function resetGlasswareForNextTrial(
  exp: ExperimentSpec,
  prev: LabBenchState
): LabBenchState {
  // If reagents or liquids were used, the reset vessel starts contaminated/unrinsed unless the student rinses it!
  const usedReagent =
    prev.analyteAddedToFlask ||
    prev.titrantAddedMl > 0 ||
    prev.liquidVolumeMl > 0 ||
    prev.hazardsTriggered > 0;
  return createInitialBenchState(exp, {
    vesselStartState: usedReagent ? "contaminated" : "rinsed_distilled",
  });
}

export function computeTrialSummary(
  exp: ExperimentSpec,
  trials: TrialRecord[]
): TrialSummary {
  const valid = trials.filter((t) => !t.anomalous);
  const anomalousCount = trials.length - valid.length;
  const cleanAverage =
    valid.length > 0
      ? Number((valid.reduce((acc, t) => acc + t.primaryValue, 0) / valid.length).toFixed(2))
      : null;

  const spreadRange =
    valid.length >= 2
      ? Number(
          (
            Math.max(...valid.map((t) => t.primaryValue)) -
            Math.min(...valid.map((t) => t.primaryValue))
          ).toFixed(2)
        )
      : null;

  let derivedValue: number | null = null;
  if (cleanAverage !== null) {
    switch (exp.config.engine) {
      case "titration": {
        const titrantM = exp.config.titrantMolarity ?? 0.1;
        const analyteVol = exp.config.analyteVolumeMl ?? 25;
        derivedValue = Number(((titrantM * cleanAverage) / analyteVol).toFixed(4));
        break;
      }
      case "thermal": {
        const initialT = exp.config.initialTempC ?? 22;
        const avgDurationMin = Math.max(
          0.5,
          valid.reduce((acc, t) => acc + Math.max(0.5, t.secondaryValue / 60), 0) / valid.length
        );
        derivedValue = Number(((cleanAverage - initialT) / avgDurationMin).toFixed(2));
        break;
      }
      case "circuit": {
        const avgV = valid.reduce((acc, t) => acc + t.secondaryValue, 0) / valid.length;
        derivedValue = cleanAverage > 0.02 ? Number((avgV / cleanAverage).toFixed(2)) : null;
        break;
      }
      case "electromagnetism": {
        const turns = exp.config.defaultCoilTurns ?? 100;
        derivedValue = Number((cleanAverage / Math.max(1, turns)).toFixed(3));
        break;
      }
      case "osmosis": {
        const baseMass = exp.config.initialMassG ?? 4.5;
        derivedValue = Number((cleanAverage - baseMass).toFixed(2));
        break;
      }
      case "food_tests": {
        derivedValue = Math.min(100, Math.round((cleanAverage / 4) * 100));
        break;
      }
      case "magnet_tray": {
        derivedValue = Math.min(100, Math.round((cleanAverage / 6) * 100));
        break;
      }
    }
  }

  const concordant =
    valid.length >= 2 &&
    spreadRange !== null &&
    (exp.config.engine === "titration" ? spreadRange <= 0.2 : spreadRange <= 4.0);

  return {
    totalTrials: trials.length,
    validTrials: valid.length,
    anomalousTrials: anomalousCount,
    cleanAverage,
    spreadRange,
    derivedValue,
    derivedLabel: exp.config.derivedMetricLabel,
    derivedUnit: exp.config.derivedMetricUnit,
    concordant,
  };
}

export function evaluatePracticalReportFeedback(params: {
  exp: ExperimentSpec;
  trials: TrialRecord[];
  summary: TrialSummary;
  observations: string;
  reasoningAnswers: Record<string, number>;
  hazardsTriggered: number;
}): PracticalReportFeedback {
  const { exp, trials, summary, observations, reasoningAnswers, hazardsTriggered } = params;
  const obsTrimmed = observations.trim();
  const engine = exp.config.engine;
  const isTitration = engine === "titration";
  const isQualitative = engine === "food_tests" || engine === "magnet_tray";
  const targetSpread = isTitration ? 0.2 : 4.0;

  // Check burette / table arithmetic (Final - Initial = PrimaryValue) and anomaly explanations
  const arithmeticMismatch = isTitration
    ? trials.some(
        (t) =>
          !Number.isFinite(t.initialReading) ||
          !Number.isFinite(t.finalReading) ||
          Math.abs(t.finalReading - t.initialReading - t.primaryValue) > 0.02
      )
    : false;
  const missingAnomalyReason = trials.some(
    (t) => t.anomalous && (!t.anomalyReason || t.anomalyReason.trim().length < 3)
  );
  const nonSequentialTrials = trials.some((t, idx) => t.trialNumber !== idx + 1);

  // 1. Table consistency
  let tableConsistency: FeedbackCheck;
  if (trials.length === 0) {
    tableConsistency = {
      status: "missing",
      summary: "No trials recorded yet. Record Trial 1–3 instrument readings in the multi-trial log.",
    };
  } else if (arithmeticMismatch) {
    tableConsistency = {
      status: "needs_attention",
      summary:
        "Table subtraction mismatch: Final − Initial burette reading must equal the recorded titre volume to 2 d.p.",
    };
  } else if (missingAnomalyReason) {
    tableConsistency = {
      status: "needs_attention",
      summary:
        "Anomalous trial(s) flagged without a brief reason. Note the experimental fault (e.g. rough run or overshot endpoint).",
    };
  } else if (summary.validTrials < 2) {
    tableConsistency = {
      status: "needs_attention",
      summary: `Only ${summary.validTrials} valid trial recorded (${summary.anomalousTrials} marked anomalous). KNEC practical tables require at least 2 valid concordant trials.`,
    };
  } else if (summary.spreadRange !== null && summary.spreadRange > targetSpread) {
    tableConsistency = {
      status: "needs_attention",
      summary: `Valid trials spread by ${summary.spreadRange.toFixed(2)} ${exp.config.primaryUnit} (KCSE limit <= ${targetSpread.toFixed(2)}). Flag any overshot or un-rinsed run as anomalous and repeat cleanly.`,
    };
  } else if (hazardsTriggered > 0 && summary.anomalousTrials === 0) {
    tableConsistency = {
      status: "needs_attention",
      summary: `${hazardsTriggered} safety/protocol incident(s) occurred, but no trial was flagged anomalous. Inspect your table for contaminated or overshot readings.`,
    };
  } else if (nonSequentialTrials) {
    tableConsistency = {
      status: "needs_attention",
      summary:
        "Trial numbers have gaps; record sequential Trial 1, Trial 2, Trial 3 entries in your KCSE practical table.",
    };
  } else {
    tableConsistency = {
      status: "pass",
      summary: `${summary.validTrials} valid concordant trial(s) recorded (spread ${
        summary.spreadRange !== null ? summary.spreadRange.toFixed(2) : "0.00"
      } ${exp.config.primaryUnit})${
        summary.anomalousTrials > 0 ? ` with ${summary.anomalousTrials} outlier excluded` : ""
      }.`,
    };
  }

  // 2. Averages & derived calculations
  let averagesAndDerived: FeedbackCheck;
  if (summary.cleanAverage === null || summary.derivedValue === null) {
    averagesAndDerived = {
      status: "missing",
      summary: `Clean average and ${exp.config.derivedMetricLabel} cannot be computed until at least one valid trial is logged.`,
    };
  } else if (summary.validTrials < 2) {
    averagesAndDerived = {
      status: "needs_attention",
      summary: `Preliminary average ${summary.cleanAverage.toFixed(2)} ${exp.config.primaryUnit} (${summary.derivedValue} ${summary.derivedUnit}) rests on a single valid trial — repeat to confirm reproducibility.`,
    };
  } else if (summary.spreadRange !== null && summary.spreadRange > targetSpread) {
    averagesAndDerived = {
      status: "needs_attention",
      summary: `Cannot average non-concordant readings (spread ${summary.spreadRange.toFixed(2)} > ${targetSpread.toFixed(2)} ${exp.config.primaryUnit}). Exclude the outlier first before computing ${exp.config.derivedMetricLabel}.`,
    };
  } else if (!isQualitative && summary.derivedValue <= 0 && engine !== "osmosis") {
    averagesAndDerived = {
      status: "needs_attention",
      summary: `Derived ${exp.config.derivedMetricLabel} (${summary.derivedValue} ${summary.derivedUnit}) is non-positive — recheck apparatus readings and units.`,
    };
  } else {
    averagesAndDerived = {
      status: "pass",
      summary: `Clean average ${summary.cleanAverage.toFixed(2)} ${exp.config.primaryUnit} yields ${exp.config.derivedMetricLabel} = ${summary.derivedValue} ${summary.derivedUnit}.`,
    };
  }

  // 3. Units & significant figures (strict KCSE Paper 3 checks)
  const expectedUnitPatterns: Record<ExperimentSpec["config"]["engine"], RegExp> = {
    titration: /(ml|cm3|cm³|cm\^3|mol\/l|mol\s*dm|m\b)/i,
    thermal: /(°c|deg\s*c|c\b|k\b|°c\/min)/i,
    circuit: /(\bv\b|volts?|\ba\b|amps?|ohm|ω)/i,
    electromagnetism: /(mt|mv|turns)/i,
    osmosis: /(\bg\b|mol\/l|%|turgor|plasmol|turgid|isotonic)/i,
    food_tests: /(iodine|benedict|biuret|ethanol|starch|sugar|protein|fat|lipid|blue-black|brick-red|violet|purple|emulsion|control)/i,
    magnet_tray: /(iron|steel|nickel|copper|aluminium|brass|ferromagnetic|non-magnetic|magnet)/i,
  };
  const hasRelevantUnit = expectedUnitPatterns[engine].test(obsTrimmed);
  const twoDpMatches = obsTrimmed.match(/\b\d+\.\d{2}\b/g) ?? [];
  const oneDpMatches = obsTrimmed.match(/\b\d+\.\d{1}\b/g) ?? [];
  const bareIntOrOneDpInTitration =
    isTitration && /\b\d+(?:\.\d{1})?\s*(?:ml|cm3|cm³)/i.test(obsTrimmed) && twoDpMatches.length === 0;

  let unitsAndSigFigs: FeedbackCheck;
  if (!obsTrimmed) {
    unitsAndSigFigs = {
      status: "missing",
      summary: isQualitative
        ? "Add observation notes describing colour changes or magnetic separation for each tested sample and control."
        : `Add observation notes stating readings to ${isTitration ? "2 d.p." : "consistent decimal places"} with SI units (${exp.config.primaryUnit}, ${exp.config.derivedMetricUnit}).`,
    };
  } else if (obsTrimmed.length < 24 || !hasRelevantUnit) {
    unitsAndSigFigs = {
      status: "needs_attention",
      summary: isQualitative
        ? "Observations are brief or missing key reagent/material terms (colour change, control comparison, or ferromagnetic vs non-magnetic)."
        : `Observations must include explicit SI units (${exp.config.primaryUnit}, ${exp.config.derivedMetricUnit}) and measured values.`,
    };
  } else if (bareIntOrOneDpInTitration) {
    unitsAndSigFigs = {
      status: "needs_attention",
      summary: `KNEC 233/3 precision rule: write burette readings and average titre to 2 decimal places (e.g. ${
        summary.cleanAverage !== null ? summary.cleanAverage.toFixed(2) : "24.40"
      } ${exp.config.primaryUnit}), not 0 or 1 d.p.`,
    };
  } else if (!isQualitative && twoDpMatches.length === 0 && oneDpMatches.length === 0) {
    unitsAndSigFigs = {
      status: "needs_attention",
      summary: `Include instrument precision (${
        isTitration || engine === "circuit" || engine === "osmosis" ? "2 d.p." : "1 d.p."
      } e.g. ${summary.cleanAverage !== null ? summary.cleanAverage.toFixed(isTitration ? 2 : 1) : "0.00"} ${
        exp.config.primaryUnit
      }) in your conclusion.`,
    };
  } else {
    unitsAndSigFigs = {
      status: "pass",
      summary: isQualitative
        ? `Qualitative reagent/material observations and controls verified.`
        : `Consistent instrument precision (${isTitration ? "2 d.p." : "verified d.p."}, ${exp.config.primaryUnit}) and SI units (${summary.derivedUnit}) verified.`,
    };
  }

  // 4. Post-lab reasoning
  const missedReasoningTopics: string[] = [];
  let answeredCount = 0;
  let correctCount = 0;
  for (const q of exp.reasoningChecks) {
    const picked = reasoningAnswers[q.id];
    if (picked !== undefined) {
      answeredCount += 1;
      if (picked === q.correctIndex) {
        correctCount += 1;
      } else {
        missedReasoningTopics.push(q.prompt);
      }
    } else {
      missedReasoningTopics.push(q.prompt);
    }
  }

  let postLabReasoning: FeedbackCheck;
  if (answeredCount === 0) {
    postLabReasoning = {
      status: "missing",
      summary: `0/${exp.reasoningChecks.length} post-lab reasoning checks answered. Complete all checks to unlock full KCSE Paper 3 justification credit.`,
    };
  } else if (correctCount < exp.reasoningChecks.length) {
    postLabReasoning = {
      status: "needs_attention",
      summary: `${correctCount}/${exp.reasoningChecks.length} post-lab reasoning checks correct. Review missed physical cause-and-effect explanations before final submission.`,
    };
  } else {
    postLabReasoning = {
      status: "pass",
      summary: `All ${correctCount}/${exp.reasoningChecks.length} post-lab reasoning checks answered accurately.`,
    };
  }

  const statuses = [
    tableConsistency.status,
    averagesAndDerived.status,
    unitsAndSigFigs.status,
    postLabReasoning.status,
  ];
  const passCount = statuses.filter((s) => s === "pass").length;
  const missingCount = statuses.filter((s) => s === "missing").length;

  const overallGrade: PracticalReportFeedback["overallGrade"] =
    passCount === 4 ? "Exemplary" : passCount >= 2 && missingCount <= 1 ? "Developing" : "Needs Revision";

  const trialNumbersSummary =
    trials.length > 0
      ? trials
          .map(
            (t) =>
              `Trial ${t.trialNumber}: ${t.primaryValue.toFixed(2)} ${t.unit}${
                t.anomalous ? " (anomalous)" : ""
              }`
          )
          .join(", ")
      : "No trials recorded yet";

  const tutorCoachingPrompt = `Coach me step-by-step on ${exp.code} (${exp.title}, ${exp.examPaperRef}). My trials: ${trialNumbersSummary}. Clean average: ${
    summary.cleanAverage !== null ? `${summary.cleanAverage.toFixed(2)} ${exp.config.primaryUnit}` : "N/A"
  }. ${
    missedReasoningTopics.length > 0
      ? `I need help understanding: ${missedReasoningTopics[0]}`
      : "Verify my table consistency, units/significant figures, and derived calculation steps without giving away the final answer."
  }`;

  return {
    tableConsistency,
    averagesAndDerived,
    unitsAndSigFigs,
    postLabReasoning,
    overallGrade,
    missedReasoningTopics,
    tutorCoachingPrompt,
  };
}

export function buildLabReportSnapshot(params: {
  exp: ExperimentSpec;
  account: UserAccount;
  trials: TrialRecord[];
  observations: string;
  reasoningAnswers: Record<string, number>;
  safetyLog: SafetyEvent[];
  hazardsTriggered: number;
  synced: boolean;
}): LabReportSnapshot {
  const { exp, account, trials, observations, reasoningAnswers, safetyLog, hazardsTriggered, synced } = params;
  const summary = computeTrialSummary(exp, trials);

  const reasoningScore = exp.reasoningChecks.reduce(
    (score, q) => score + (reasoningAnswers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  const feedback = evaluatePracticalReportFeedback({
    exp,
    trials,
    summary,
    observations,
    reasoningAnswers,
    hazardsTriggered,
  });

  const bonusConcordant = summary.concordant ? 35 : 0;
  const bonusSafety = hazardsTriggered === 0 ? 25 : 0;
  const bonusReasoning = reasoningScore * 20;
  const xpEarned = exp.xpReward + bonusConcordant + bonusSafety + bonusReasoning;

  return {
    id: `rep-${exp.id}-${Date.now()}`,
    experimentId: exp.id,
    experimentCode: exp.code,
    experimentTitle: exp.title,
    discipline: exp.discipline,
    learnerId: account.id,
    learnerName: account.displayName,
    trials,
    summary,
    observations: observations.trim(),
    reasoningAnswers,
    reasoningScore,
    reasoningTotal: exp.reasoningChecks.length,
    safetyIncidentsCount: hazardsTriggered,
    safetySummary: safetyLog.slice(0, 5).map((e) => `${e.title}: ${e.explanation}`),
    feedback,
    xpEarned,
    submittedAt: new Date().toISOString(),
    synced,
  };
}
