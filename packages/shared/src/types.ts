export type Curriculum = "CBC" | "8-4-4";
export type LearnerLevel = "primary" | "junior_secondary" | "senior_secondary";
export type UserRole =
  | "student"
  | "teacher"
  | "school_admin"
  | "guardian"
  | "sponsor"
  | "content_reviewer"
  | "admin";

export type ExperimentDiscipline = "Chemistry" | "Physics" | "Biology";
export type ExperimentEngineType =
  | "titration"
  | "thermal"
  | "circuit"
  | "electromagnetism"
  | "osmosis"
  | "food_tests"
  | "magnet_tray";

export type LearningProgress = {
  lessonId: string;
  completedAt: string;
  score?: number;
  synced: boolean;
};

export type LessonSummary = {
  id: string;
  title: string;
  subject: string;
  gradeLabel: string;
  curriculum: Curriculum;
  strand: string;
  subStrand: string;
  examPaperRef: string;
  linkedExperimentId: string;
  durationMinutes: number;
};

export type ReasoningQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type ExperimentSimulationConfig = {
  engine: ExperimentEngineType;
  primaryInstrument: string;
  primaryUnit: string;
  secondaryInstrument: string;
  secondaryUnit: string;
  derivedMetricLabel: string;
  derivedMetricUnit: string;
  // Chemistry titration / volumetric parameters
  analyteVolumeMl?: number;
  analyteMolarity?: number;
  titrantMolarity?: number;
  expectedEndpointMl?: number;
  indicatorName?: string;
  indicatorAcidColor?: string;
  indicatorEndpointColor?: string;
  indicatorOvershootColor?: string;
  // Thermal parameters
  initialTempC?: number;
  meltingPointC?: number;
  boilingPointC?: number;
  sampleMassG?: number;
  specificHeatJPerGC?: number;
  // Circuit parameters
  nominalResistanceOhm?: number;
  maxSafeCurrentA?: number;
  maxVoltageV?: number;
  // Electromagnetism parameters
  defaultCoilTurns?: number;
  magnetStrengthMt?: number;
  // Osmosis / biology parameters
  cellInternalMolarity?: number;
  initialMassG?: number;
};

export type ExperimentSpec = {
  id: string;
  code: string;
  title: string;
  discipline: ExperimentDiscipline;
  curriculum: Curriculum;
  gradeLabel: string;
  strand: string;
  subStrand: string;
  examPaperRef: string;
  kenyanContext: string;
  durationMinutes: number;
  difficulty: "Foundation" | "Intermediate" | "Exam Practical";
  xpReward: number;
  aim: string;
  apparatus: string[];
  safetyNotes: string;
  protocolHints: string[];
  config: ExperimentSimulationConfig;
  reasoningChecks: ReasoningQuestion[];
};

export type VesselCleanState = "unrinsed" | "rinsed_distilled" | "rinsed_reagent" | "contaminated";

export type SafetyEvent = {
  id: string;
  timestampSec: number;
  severity: "info" | "warning" | "failure";
  title: string;
  explanation: string;
};

export type TelemetryPoint = {
  t: number;
  primary: number;
  secondary: number;
};

export type LabBenchState = {
  experimentId: string;
  elapsedSec: number;
  vesselCleanState: VesselCleanState;
  residualDropletsMl: number;
  analyteAddedToFlask: boolean;
  indicatorDrops: number;
  buretteLevelMl: number;
  titrantAddedMl: number;
  lastPourRateMlPerSec: number;
  swirlIntensity: number; // 0..1
  transientSwirlColorStrength: number; // 0..1 temporary local swirl before mixing
  mixingHomogeneity: number; // 0..1
  currentPh: number;
  endpointState: "before" | "approaching" | "endpoint" | "overshot";
  // Thermal state
  liquidVolumeMl: number;
  temperatureC: number;
  heaterPowerW: number;
  stirringActive: boolean;
  iceBathActive: boolean;
  phaseState: "solid" | "melting_plateau" | "liquid" | "boiling_plateau" | "boiled_dry";
  latentHeatProgress: number; // 0..1 across phase plateau
  // Circuit state
  circuitClosed: boolean;
  supplyVoltageV: number;
  rheostatOhm: number;
  measuredCurrentA: number;
  measuredVoltageV: number;
  componentTempC: number;
  overloadTripped: boolean;
  // Electromagnetism state
  coilTurns: number;
  ironCoreInserted: boolean;
  magnetPosition: number; // -1..1
  magnetVelocity: number;
  magneticFieldMt: number;
  inducedEmfMv: number;
  // Biology / Osmosis state
  externalSolutionMolarity: number;
  sampleMassG: number;
  turgorPercent: number; // 0..100
  osmosisState: "plasmolysed" | "flaccid" | "turgid";
  // Food tests state
  foodSample: string;
  foodReagent: string;
  foodResultText: string;
  foodTubeColor: string;
  foodTestsDoneCount: number;
  // Magnet tray state
  magnetActiveMaterial: string | null;
  magnetTestedMaterials: string[];
  magnetAttachedMaterials: string[];
  // Shared
  hazardsTriggered: number;
  safetyLog: SafetyEvent[];
  telemetry: TelemetryPoint[];
  lastActionNote: string;
};

export type TrialRecord = {
  trialNumber: number;
  initialReading: number;
  finalReading: number;
  primaryValue: number;
  secondaryValue: number;
  unit: string;
  anomalous: boolean;
  anomalyReason?: string;
  recordedAt: string;
  notes: string;
};

export type TrialSummary = {
  totalTrials: number;
  validTrials: number;
  anomalousTrials: number;
  cleanAverage: number | null;
  spreadRange: number | null;
  derivedValue: number | null;
  derivedLabel: string;
  derivedUnit: string;
  concordant: boolean;
};

export type FeedbackCheck = {
  status: "pass" | "needs_attention" | "missing";
  summary: string;
};

export type PracticalReportFeedback = {
  tableConsistency: FeedbackCheck;
  averagesAndDerived: FeedbackCheck;
  unitsAndSigFigs: FeedbackCheck;
  postLabReasoning: FeedbackCheck;
  overallGrade: "Exemplary" | "Developing" | "Needs Revision";
  missedReasoningTopics: string[];
  tutorCoachingPrompt: string;
};

export type LabReportSnapshot = {
  id: string;
  experimentId: string;
  experimentCode: string;
  experimentTitle: string;
  discipline: ExperimentDiscipline;
  learnerId: string;
  learnerName: string;
  trials: TrialRecord[];
  summary: TrialSummary;
  observations: string;
  reasoningAnswers: Record<string, number>;
  reasoningScore: number;
  reasoningTotal: number;
  safetyIncidentsCount: number;
  safetySummary: string[];
  feedback?: PracticalReportFeedback;
  xpEarned: number;
  submittedAt: string;
  synced: boolean;
};

export type PracticalAssignment = {
  id: string;
  experimentId: string;
  experimentCode: string;
  title: string;
  paperCode?: KcsePaperCode;
  dueLabel: string;
  instructions: string;
  assignedBy: string;
  createdAt: string;
};

export type OfflineQueueItem = {
  id: string;
  kind: "lab_report" | "quiz_attempt" | "xp_award";
  payloadId: string;
  label: string;
  createdAt: string;
  attempts: number;
};

export type UserBadge = {
  id: string;
  title: string;
  description: string;
  earnedAt: string;
};

export type UserAccount = {
  id: string;
  displayName: string;
  email: string;
  role: UserRole;
  curriculum: Curriculum;
  gradeLabel: string;
  xp: number;
  streakDays: number;
  completedExperimentIds: string[];
  badges: UserBadge[];
  reports: LabReportSnapshot[];
  offlineQueue: OfflineQueueItem[];
};

export type LeaderboardEntry = {
  userId: string;
  displayName: string;
  gradeLabel: string;
  curriculum: Curriculum;
  xp: number;
  completedLabs: number;
  concordantReports: number;
  isCurrentUser?: boolean;
};

export type KcsePaperCode = "231/3" | "232/3" | "233/3";

export type KcsePracticalSkill =
  | "titration_observations"
  | "graph_gradients_intercepts"
  | "apparatus_error_analysis"
  | "biological_chemical_tests";

export type KcsePastPracticalScenario = {
  id: string;
  title: string;
  subject: ExperimentDiscipline;
  paperCode: KcsePaperCode;
  yearStyle: string;
  strand: string;
  skill: KcsePracticalSkill;
  linkedExperimentId: string;
  prompt: string;
  tableAndGraphConvention: string;
  markingChecklist: string[];
  tutorPrompt: string;
};

export type KcseResourceLink = {
  id: string;
  title: string;
  publisher: string;
  description: string;
  url: string;
};

export type MistakeItem = {
  id: string;
  subject: ExperimentDiscipline;
  topic: string;
  question: string;
  wrongAnswer: string;
  correction: string;
  fixed: boolean;
  createdAt: string;
};

export type FlashcardItem = {
  id: string;
  subject: ExperimentDiscipline;
  front: string;
  back: string;
  mastered?: boolean;
};
