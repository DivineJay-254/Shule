import type {
  ExperimentSpec,
  FlashcardItem,
  LabReportSnapshot,
  LeaderboardEntry,
  MistakeItem,
  PracticalAssignment,
  UserAccount,
  UserBadge,
} from "./types";

export const DEMO_ACCOUNTS: UserAccount[] = [
  {
    id: "student-amani",
    displayName: "Amani Okello",
    email: "amani.okello@shule.ke",
    role: "student",
    curriculum: "8-4-4",
    gradeLabel: "S.2 East",
    xp: 1240,
    streakDays: 7,
    completedExperimentIds: [
      "bio-31",
      "phys-31",
      "chem-01",
      "chem-02",
      "chem-03",
      "phys-01",
      "phys-02",
      "phys-04",
      "bio-01",
      "bio-02",
      "bio-04",
      "bio-05",
    ],
    badges: [
      {
        id: "concordant-chemist",
        title: "Concordant Analyst",
        description: "Recorded 2+ valid trials within +/-0.35 mL spread.",
        earnedAt: "2026-11-20T09:15:00Z",
      },
      {
        id: "safety-first",
        title: "Clean Glassware Steward",
        description: "Completed a practical with zero safety hazards.",
        earnedAt: "2026-11-22T11:30:00Z",
      },
    ],
    reports: [
      {
        id: "rep-seed-chem01",
        experimentId: "chem-01",
        experimentCode: "CHEM-01",
        experimentTitle: "Acid–Base Titration: HCl against NaOH (Phenolphthalein)",
        discipline: "Chemistry",
        learnerId: "student-amani",
        learnerName: "Amani Okello",
        trials: [
          {
            trialNumber: 1,
            initialReading: 0,
            finalReading: 25.9,
            primaryValue: 25.9,
            secondaryValue: 11.4,
            unit: "mL",
            anomalous: true,
            anomalyReason: "Overshot pale pink endpoint (rough trial)",
            recordedAt: "2026-11-20T09:05:00Z",
            notes: "Rough titration; rapid stream past 24 mL.",
          },
          {
            trialNumber: 2,
            initialReading: 0,
            finalReading: 24.4,
            primaryValue: 24.4,
            secondaryValue: 8.4,
            unit: "mL",
            anomalous: false,
            recordedAt: "2026-11-20T09:10:00Z",
            notes: "Swirled dropwise; faint pink persisted 30 s.",
          },
          {
            trialNumber: 3,
            initialReading: 0,
            finalReading: 24.35,
            primaryValue: 24.35,
            secondaryValue: 8.3,
            unit: "mL",
            anomalous: false,
            recordedAt: "2026-11-20T09:14:00Z",
            notes: "Clean meniscus reading at eye level.",
          },
        ],
        summary: {
          totalTrials: 3,
          validTrials: 2,
          anomalousTrials: 1,
          cleanAverage: 24.38,
          spreadRange: 0.05,
          derivedValue: 0.0975,
          derivedLabel: "Calculated Analyte Molarity",
          derivedUnit: "mol/L",
          concordant: true,
        },
        observations:
          "Transient pink swirls faded rapidly until 22.5 mL, then persisted longer before a faint pink endpoint at 24.38 mL average.",
        reasoningAnswers: { "CHEM-01-q1": 0, "CHEM-01-q2": 0 },
        reasoningScore: 2,
        reasoningTotal: 2,
        safetyIncidentsCount: 0,
        safetySummary: [],
        feedback: {
          tableConsistency: {
            status: "pass",
            summary: "2 valid concordant trials recorded (spread 0.05 mL) with 1 rough trial excluded.",
          },
          averagesAndDerived: {
            status: "pass",
            summary: "Clean average 24.38 mL yields Calculated Analyte Molarity = 0.0975 mol/L.",
          },
          unitsAndSigFigs: {
            status: "pass",
            summary: "Consistent 2 d.p. burette precision and SI units (mL, mol/L) verified.",
          },
          postLabReasoning: {
            status: "pass",
            summary: "All 2/2 post-lab reasoning checks answered accurately.",
          },
          overallGrade: "Exemplary",
          missedReasoningTopics: [],
          tutorCoachingPrompt:
            "Coach me step-by-step on CHEM-01 (Acid–Base Titration, KCSE Chemistry Paper 233/3). Verify my table consistency, units/significant figures, and derived calculation steps.",
        },
        xpEarned: 250,
        submittedAt: "2026-11-20T09:15:00Z",
        synced: true,
      },
    ],
    offlineQueue: [],
  },
  {
    id: "student-fresh",
    displayName: "Brian Kamau",
    email: "brian.kamau@shule.ke",
    role: "student",
    curriculum: "CBC",
    gradeLabel: "Grade 8",
    xp: 0,
    streakDays: 0,
    completedExperimentIds: [],
    badges: [],
    reports: [],
    offlineQueue: [],
  },
  {
    id: "teacher-grace",
    displayName: "Mwalimu Grace Wanjiku",
    email: "grace.wanjiku@shule.ke",
    role: "teacher",
    curriculum: "8-4-4",
    gradeLabel: "Ridgeview High · S.2 East",
    xp: 0,
    streakDays: 0,
    completedExperimentIds: [],
    badges: [],
    reports: [],
    offlineQueue: [],
  },
  {
    id: "guardian-okello",
    displayName: "Beatrice Okello (Parent)",
    email: "beatrice.okello@shule.ke",
    role: "guardian",
    curriculum: "8-4-4",
    gradeLabel: "Parent of Amani Okello",
    xp: 0,
    streakDays: 0,
    completedExperimentIds: [],
    badges: [],
    reports: [],
    offlineQueue: [],
  },
  {
    id: "admin-shule",
    displayName: "David Mutua (Reviewer)",
    email: "david.mutua@shule.ke",
    role: "admin",
    curriculum: "CBC",
    gradeLabel: "Curriculum QA",
    xp: 0,
    streakDays: 0,
    completedExperimentIds: [],
    badges: [],
    reports: [],
    offlineQueue: [],
  },
];

export function createFreshStudentAccount(name: string, curriculum: "CBC" | "8-4-4", gradeLabel: string): UserAccount {
  const cleanName = name.trim() || "New Learner";
  const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 20) || "learner";
  return {
    id: `student-${slug}-${Date.now().toString(36)}`,
    displayName: cleanName,
    email: `${slug}@shule.ke`,
    role: "student",
    curriculum,
    gradeLabel,
    xp: 0,
    streakDays: 0,
    completedExperimentIds: [],
    badges: [],
    reports: [],
    offlineQueue: [],
  };
}

export function evaluateNewBadges(
  existing: UserBadge[],
  report: LabReportSnapshot,
  totalCompleted: number
): UserBadge[] {
  const have = new Set(existing.map((b) => b.id));
  const additions: UserBadge[] = [];
  const now = new Date().toISOString();

  if (report.summary.concordant && !have.has("concordant-chemist")) {
    additions.push({
      id: "concordant-chemist",
      title: "Concordant Analyst",
      description: "Recorded concordant multi-trial readings after filtering anomalies.",
      earnedAt: now,
    });
  }
  if (report.safetyIncidentsCount === 0 && !have.has("safety-first")) {
    additions.push({
      id: "safety-first",
      title: "Clean Glassware Steward",
      description: "Completed a practical with zero safety incidents.",
      earnedAt: now,
    });
  }
  if (report.summary.anomalousTrials > 0 && report.summary.validTrials >= 2 && !have.has("error-honesty")) {
    additions.push({
      id: "error-honesty",
      title: "Honest Experimentalist",
      description: "Flagged an anomalous/overshot trial and repeated cleanly.",
      earnedAt: now,
    });
  }
  if (totalCompleted >= 3 && !have.has("tri-lab-explorer")) {
    additions.push({
      id: "tri-lab-explorer",
      title: "Lab Explorer (3+ Practicals)",
      description: "Completed at least three full practical investigations.",
      earnedAt: now,
    });
  }
  return [...existing, ...additions];
}

const COHORT_BENCHMARKS: LeaderboardEntry[] = [
  {
    userId: "peer-1",
    displayName: "Faith Njeri",
    gradeLabel: "Form 4",
    curriculum: "8-4-4",
    xp: 640,
    completedLabs: 5,
    concordantReports: 4,
  },
  {
    userId: "peer-2",
    displayName: "Kelvin Kiprop",
    gradeLabel: "Form 3",
    curriculum: "8-4-4",
    xp: 520,
    completedLabs: 4,
    concordantReports: 3,
  },
  {
    userId: "peer-3",
    displayName: "Zainab Hassan",
    gradeLabel: "Grade 9",
    curriculum: "CBC",
    xp: 310,
    completedLabs: 2,
    concordantReports: 2,
  },
];

export function buildLeaderboard(activeAccount: UserAccount, savedStudent?: UserAccount): LeaderboardEntry[] {
  const entries: LeaderboardEntry[] = [...COHORT_BENCHMARKS];

  const addOrUpdate = (acc: UserAccount, isCurrent: boolean) => {
    if (acc.role !== "student") return;
    const existingIdx = entries.findIndex((e) => e.userId === acc.id);
    const entry: LeaderboardEntry = {
      userId: acc.id,
      displayName: acc.displayName,
      gradeLabel: acc.gradeLabel,
      curriculum: acc.curriculum,
      xp: acc.xp,
      completedLabs: acc.completedExperimentIds.length,
      concordantReports: acc.reports.filter((r) => r.summary.concordant).length,
      isCurrentUser: isCurrent,
    };
    if (existingIdx >= 0) entries[existingIdx] = entry;
    else entries.push(entry);
  };

  if (savedStudent && savedStudent.id !== activeAccount.id) {
    addOrUpdate(savedStudent, false);
  }
  addOrUpdate(activeAccount, true);

  return entries.sort((a, b) => b.xp - a.xp || b.completedLabs - a.completedLabs);
}

export const SEED_ASSIGNMENTS: PracticalAssignment[] = [
  {
    id: "assign-kcse-233",
    experimentId: "chem-01",
    experimentCode: "CHEM-01",
    title: "KCSE 233/3 Volumetric Titration Practical",
    paperCode: "233/3",
    dueLabel: "Term 2 · Week 4",
    instructions:
      "Complete 3 trials (flag any rough/overshot run as anomalous), verify ±0.20 mL concordance, and answer both glassware reasoning checks.",
    assignedBy: "Mwalimu Grace Wanjiku",
    createdAt: "2026-11-18T08:00:00Z",
  },
  {
    id: "assign-kcse-232",
    experimentId: "phys-01",
    experimentCode: "PHYS-01",
    title: "KCSE 232/3 Ohm's Law & Circuit Safety Check",
    paperCode: "232/3",
    dueLabel: "Term 2 · Week 5",
    instructions:
      "Record at least 3 V-I pairs without tripping the fuse, check gradient resistance, and review Joule heating reasoning.",
    assignedBy: "Mwalimu Grace Wanjiku",
    createdAt: "2026-11-19T10:30:00Z",
  },
  {
    id: "assign-cbc-bio",
    experimentId: "bio-01",
    experimentCode: "BIO-01",
    title: "CBC Grade 8 / 231/3 Potato Osmosis & Turgor",
    paperCode: "231/3",
    dueLabel: "Term 2 · Week 6",
    instructions:
      "Test hypotonic vs hypertonic baths across 3 trials, compare mass change, and explain plasmolysis using water potential terms.",
    assignedBy: "Mwalimu Grace Wanjiku",
    createdAt: "2026-11-21T09:00:00Z",
  },
];

export type ReasoningGapSummary = {
  topic: string;
  experimentCode: string;
  missCount: number;
};

export function aggregateReasoningGaps(
  reports: LabReportSnapshot[],
  experiments: ExperimentSpec[]
): ReasoningGapSummary[] {
  const expById = new Map(experiments.map((e) => [e.id, e]));
  const gapMap = new Map<string, ReasoningGapSummary>();

  for (const rep of reports) {
    const exp = expById.get(rep.experimentId);
    if (!exp) continue;
    for (const q of exp.reasoningChecks) {
      const picked = rep.reasoningAnswers[q.id];
      if (picked !== q.correctIndex) {
        const key = `${exp.code}::${q.prompt}`;
        const existing = gapMap.get(key);
        if (existing) {
          existing.missCount += 1;
        } else {
          gapMap.set(key, {
            topic: q.prompt,
            experimentCode: exp.code,
            missCount: 1,
          });
        }
      }
    }
    if (rep.feedback?.tableConsistency.status !== "pass") {
      const key = `${rep.experimentCode}::Table consistency & concordance`;
      const existing = gapMap.get(key);
      if (existing) existing.missCount += 1;
      else
        gapMap.set(key, {
          topic: "Table consistency & concordance (flagging overshot/anomalous trials)",
          experimentCode: rep.experimentCode,
          missCount: 1,
        });
    }
    if (rep.feedback?.unitsAndSigFigs.status !== "pass") {
      const key = `${rep.experimentCode}::SI units & decimal precision`;
      const existing = gapMap.get(key);
      if (existing) existing.missCount += 1;
      else
        gapMap.set(key, {
          topic: "SI units & consistent decimal places in observations",
          experimentCode: rep.experimentCode,
          missCount: 1,
        });
    }
    if (rep.feedback?.averagesAndDerived.status !== "pass") {
      const key = `${rep.experimentCode}::Clean average & derived calculation`;
      const existing = gapMap.get(key);
      if (existing) existing.missCount += 1;
      else
        gapMap.set(key, {
          topic: "Clean concordant averaging & derived Paper 3 calculation",
          experimentCode: rep.experimentCode,
          missCount: 1,
        });
    }
  }

  return Array.from(gapMap.values()).sort((a, b) => b.missCount - a.missCount);
}

export const INITIAL_MISTAKE_BANK: MistakeItem[] = [
  {
    id: "m-1",
    subject: "Biology",
    topic: "Benedict's test",
    question: "What step is essential for Benedict's solution to change colour with glucose?",
    wrongAnswer: "Leave the mixture standing cold for 2 minutes",
    correction: "Heat gently in a boiling water bath so Cu2+ reduces to brick-red Cu2O precipitate.",
    fixed: false,
    createdAt: "2026-11-24T15:10:00Z",
  },
  {
    id: "m-2",
    subject: "Biology",
    topic: "Non-reducing sugar",
    question: "Why must sucrose be boiled with dilute HCl before adding Benedict's solution?",
    wrongAnswer: "To remove starch impurities",
    correction: "Dilute HCl hydrolyses sucrose into reducing sugars (glucose + fructose), then NaHCO3 neutralises excess acid.",
    fixed: false,
    createdAt: "2026-11-23T14:20:00Z",
  },
  {
    id: "m-3",
    subject: "Chemistry",
    topic: "Conical flask rinsing",
    question: "Which liquid should be used to rinse the conical flask before pipetting analyte?",
    wrongAnswer: "Rinse with analyte solution",
    correction: "Distilled water only; rinsing with analyte leaves extra moles that inflate the titre.",
    fixed: false,
    createdAt: "2026-11-22T11:00:00Z",
  },
  {
    id: "m-4",
    subject: "Physics",
    topic: "Magnetic materials",
    question: "Why does brass stay on the tray when tested with a horseshoe magnet?",
    wrongAnswer: "Because brass is too heavy to lift",
    correction: "Brass is a copper–zinc alloy with no ferromagnetic domains (unlike iron, steel, or nickel).",
    fixed: false,
    createdAt: "2026-11-21T09:40:00Z",
  },
  {
    id: "m-5",
    subject: "Biology",
    topic: "Biuret test",
    question: "What positive colour change confirms protein in egg white?",
    wrongAnswer: "Blue-black precipitate",
    correction: "Purple / violet colour confirms peptide bonds; blue-black is iodine + starch.",
    fixed: false,
    createdAt: "2026-11-20T16:05:00Z",
  },
];

export const INITIAL_FLASHCARDS: FlashcardItem[] = [
  { id: "fc-1", subject: "Biology", front: "Starch test reagent & positive colour", back: "Iodine solution → turns blue-black" },
  { id: "fc-2", subject: "Biology", front: "Reducing sugar test & condition", back: "Benedict's solution + heat in water bath → brick-red precipitate" },
  { id: "fc-3", subject: "Biology", front: "Protein test reagent & positive colour", back: "Biuret reagent (NaOH + CuSO4) → violet / purple" },
  { id: "fc-4", subject: "Biology", front: "Fats / lipids emulsion test", back: "Ethanol + water → cloudy white emulsion" },
  { id: "fc-5", subject: "Biology", front: "Role of Water (control) in food tests", back: "Confirms colour change comes from the food sample, not the reagent" },
  { id: "fc-6", subject: "Biology", front: "Photosynthesis word equation", back: "Carbon dioxide + Water --(light, chlorophyll)--> Glucose + Oxygen" },
  { id: "fc-7", subject: "Biology", front: "Why boil a leaf in ethanol before starch test?", back: "To decolourise chlorophyll so the blue-black iodine colour is clearly visible" },
  { id: "fc-8", subject: "Biology", front: "Isotonic point on potato osmosis graph", back: "External sucrose molarity where % change in mass equals 0%" },
  { id: "fc-9", subject: "Physics", front: "Three common ferromagnetic metals", back: "Iron, Steel, and Nickel (Cobalt is also ferromagnetic)" },
  { id: "fc-10", subject: "Physics", front: "Why do copper, aluminium & brass stay on tray?", back: "They are non-magnetic metals lacking magnetic domains" },
  { id: "fc-11", subject: "Physics", front: "Ohm's Law gradient on V vs I graph", back: "Gradient = ΔV / ΔI = Resistance (Ω)" },
  { id: "fc-12", subject: "Physics", front: "Why does nichrome wire resistance rise slightly at high current?", back: "Joule heating (P = I^2R) increases atomic lattice vibrations" },
  { id: "fc-13", subject: "Physics", front: "Faraday's Law condition for induced EMF", back: "Relative motion changing linked magnetic flux (dΦ/dt != 0)" },
  { id: "fc-14", subject: "Chemistry", front: "Conical flask rinsing rule (KCSE 233/3)", back: "Rinse with distilled water only (never analyte)" },
  { id: "fc-15", subject: "Chemistry", front: "Burette reading decimal precision", back: "Always record to 2 decimal places (e.g. 24.40 cm3)" },
  { id: "fc-16", subject: "Chemistry", front: "KCSE titration concordance tolerance", back: "Average concordant titres within +/-0.20 cm3; exclude rough/overshot runs" },
  { id: "fc-17", subject: "Chemistry", front: "Phenolphthalein colour in acid vs alkali", back: "Colourless in acid → faint pink at endpoint" },
  { id: "fc-18", subject: "Chemistry", front: "Why Nairobi water boils near 94.5 °C", back: "Higher altitude (~1,795 m) means lower atmospheric pressure" },
];

export const TEACHER_QUIZ_SEED = {
  id: "quiz-food-tests",
  eyebrow: "BIOLOGY · S.2 EAST",
  title: "Food tests quiz",
  totalStudents: 42,
  doneCount: 38,
  classAverage: 74,
  scoreDistribution: [16, 26, 36, 52, 74, 86, 70, 52, 34, 18],
  weakSpot: "Shared weak spot: Benedict's test · 14 students",
};
