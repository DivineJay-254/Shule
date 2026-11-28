import React, { useEffect, useMemo, useState } from "react";
import {
  Linking,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  aggregateReasoningGaps,
  applyLabAction,
  buildLabReportSnapshot,
  buildLeaderboard,
  computeTrialSummary,
  createFreshStudentAccount,
  createInitialBenchState,
  DEMO_ACCOUNTS,
  evaluateNewBadges,
  evaluatePracticalReportFeedback,
  EXPERIMENTS_CATALOG,
  FOOD_TEST_REAGENTS,
  FOOD_TEST_SAMPLES,
  generateOfflineTutorCoaching,
  getExperimentById,
  getPrimaryReading,
  getSecondaryReading,
  getShuleTranslations,
  INITIAL_FLASHCARDS,
  INITIAL_MISTAKE_BANK,
  KCSE_PAPER_SUBJECTS,
  KCSE_PAST_PAPER_RESOURCES,
  KCSE_PAST_PRACTICALS,
  KCSE_SKILL_LABELS,
  MAGNET_TRAY_OBJECTS,
  resetGlasswareForNextTrial,
  SEED_ASSIGNMENTS,
  SHULE_LANGUAGES,
  stepLabSimulation,
  TEACHER_QUIZ_SEED,
  translateSubjectName,
  type ExperimentDiscipline,
  type ExperimentSpec,
  type FlashcardItem,
  type KcsePaperCode,
  type KcsePastPracticalScenario,
  type KcsePracticalSkill,
  type LabBenchState,
  type MistakeItem,
  type OfflineQueueItem,
  type ShuleLanguage,
  type TrialRecord,
  type UserAccount,
} from "../../packages/shared/src";

type BottomTab = "home" | "library" | "assessments" | "tutor" | "profile";
type LibraryMode = "labs" | "kcse";
type BenchTab = "do_it" | "conclude" | "score";
type TutorMessage = { role: "user" | "assistant"; content: string; offline?: boolean };
type TutorTopicMode = ExperimentDiscipline | "KCSE Paper 3";

const QUIZ_QUESTIONS = [
  {
    subject: "Biology",
    q: "Food tests: Which reagent turns brick-red precipitate when heated with glucose or pineapple juice?",
    options: ["Benedict's solution", "Iodine solution", "Biuret reagent"],
    answer: 0,
    explain:
      "Benedict's solution reduces copper(II) ions to red-brown copper(I) oxide on heating with reducing sugar.",
  },
  {
    subject: "Biology",
    q: "Food tests: Why does iodine turn starch in Irish potato blue-black?",
    options: [
      "Iodine fits inside the spiral glucose chains of starch",
      "Iodine melts glucose into carbon",
      "Starch turns purple in Biuret",
    ],
    answer: 0,
    explain:
      "Starch is made of long chains of glucose that coil into a spiral; iodine fits inside the coil and turns blue-black.",
  },
  {
    subject: "Physics",
    q: "Magnetic materials: Which metals on the lab tray stick to a magnet?",
    options: [
      "Iron, Steel, and Nickel",
      "Copper, Aluminium, and Brass",
      "Copper, Iron, and Brass",
    ],
    answer: 0,
    explain:
      "Iron, steel, and nickel are ferromagnetic; copper, aluminium, and brass are non-magnetic.",
  },
];

export default function App() {
  const [accounts, setAccounts] = useState<UserAccount[]>(DEMO_ACCOUNTS);
  const [activeId, setActiveId] = useState<string>(DEMO_ACCOUNTS[0].id);
  const [tab, setTab] = useState<BottomTab>("home");
  const [libraryMode, setLibraryMode] = useState<LibraryMode>("labs");
  const [discipline, setDiscipline] = useState<"All" | ExperimentDiscipline>("All");
  const [kcsePaper, setKcsePaper] = useState<"All" | KcsePaperCode>("All");
  const [kcseSkill, setKcseSkill] = useState<"All" | KcsePracticalSkill>("All");
  const [search, setSearch] = useState<string>("");

  // Active lab bench modal/screen
  const [benchOpen, setBenchOpen] = useState<boolean>(false);
  const [selectedExp, setSelectedExp] = useState<ExperimentSpec>(() => getExperimentById("bio-31"));
  const [activeKcseScenario, setActiveKcseScenario] = useState<KcsePastPracticalScenario | null>(null);
  const [benchTab, setBenchTab] = useState<BenchTab>("do_it");
  const [bench, setBench] = useState<LabBenchState>(() =>
    createInitialBenchState(getExperimentById("bio-31"))
  );
  const [activeTrial, setActiveTrial] = useState<number>(1);
  const [trialCount, setTrialCount] = useState<number>(3);
  const [trials, setTrials] = useState<TrialRecord[]>([]);
  const [observations, setObservations] = useState<string>("");
  const [reasoningAnswers, setReasoningAnswers] = useState<Record<string, number>>({});
  const [submittedNotice, setSubmittedNotice] = useState<string>("");

  // Student home / Mistake Bank / Flashcards / Sync
  const [mistakes, setMistakes] = useState<MistakeItem[]>(INITIAL_MISTAKE_BANK);
  const [flashcards, setFlashcards] = useState<FlashcardItem[]>(INITIAL_FLASHCARDS);
  const [showMistakesModal, setShowMistakesModal] = useState(false);
  const [showFlashcardsModal, setShowFlashcardsModal] = useState(false);
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashFlipped, setFlashFlipped] = useState(false);
  const [quizScoreBanner, setQuizScoreBanner] = useState<number | null>(86);
  const [syncedLabel, setSyncedLabel] = useState("Synced 2 hours ago");

  // Assessments quiz state
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Tutor state (Screenshots 3 & 4)
  const [tutorSubject, setTutorSubject] = useState<TutorTopicMode>("Biology");
  const [tutorPaperCode, setTutorPaperCode] = useState<KcsePaperCode>("233/3");
  const [tutorMode, setTutorMode] = useState<"general" | "kcse_practical">("general");
  const [tutorInput, setTutorInput] = useState<string>("");
  const [tutorMessages, setTutorMessages] = useState<TutorMessage[]>([]);

  // Offline, language & account controls
  const [online, setOnline] = useState<boolean>(true);
  const [lowDataMode, setLowDataMode] = useState<boolean>(false);
  const [language, setLanguage] = useState<ShuleLanguage>("en");
  const [langPickerOpen, setLangPickerOpen] = useState<boolean>(false);
  const [newStudentName, setNewStudentName] = useState<string>("");
  const [profileSubView, setProfileSubView] = useState<"account" | "parent" | "teacher">("account");
  const [teacherQuizSent, setTeacherQuizSent] = useState<boolean>(true);

  const t = useMemo(() => getShuleTranslations(language), [language]);
  const rtlStyle = language === "ar" ? ({ writingDirection: "rtl" as const } as const) : undefined;
  const activeLanguageConfig = useMemo(
    () => SHULE_LANGUAGES.find((l) => l.code === language) ?? SHULE_LANGUAGES[0],
    [language]
  );

  function renderLanguageDropdown(opts?: { compact?: boolean; light?: boolean; fullWidth?: boolean }) {
    const compact = Boolean(opts?.compact);
    const light = Boolean(opts?.light);
    const fullWidth = Boolean(opts?.fullWidth);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t.languageTitle}
        onPress={() => setLangPickerOpen(true)}
        style={[
          s.langDropdownBtn,
          compact && s.langDropdownBtnCompact,
          light && s.langDropdownBtnLight,
          fullWidth && { width: "100%", justifyContent: "space-between" },
        ]}
      >
        <Text
          style={[
            s.langDropdownText,
            light && { color: "#ffffff" },
          ]}
          numberOfLines={1}
        >
          🌐 {compact ? activeLanguageConfig.code.toUpperCase() : `${activeLanguageConfig.nativeName} (${activeLanguageConfig.name})`}
        </Text>
        <Text style={[s.langDropdownChevron, light && { color: "#ffffff" }]}>▾</Text>
      </Pressable>
    );
  }

  function renderLanguageModal() {
    return (
      <Modal
        visible={langPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setLangPickerOpen(false)}
      >
        <Pressable style={s.modalBackdrop} onPress={() => setLangPickerOpen(false)}>
          <View style={s.modalCard}>
            <View style={s.sectionRow}>
              <Text style={s.cardTitle}>{t.languageTitle}</Text>
              <Pressable onPress={() => setLangPickerOpen(false)}>
                <Text style={{ fontWeight: "800", color: "#136d47" }}>✕</Text>
              </Pressable>
            </View>
            {SHULE_LANGUAGES.map((lang) => {
              const selected = language === lang.code;
              return (
                <Pressable
                  key={lang.code}
                  style={[s.optionRow, selected && s.optionRowActive]}
                  onPress={() => {
                    setLanguage(lang.code);
                    setLangPickerOpen(false);
                  }}
                >
                  <View style={s.sectionRow}>
                    <Text style={{ fontWeight: selected ? "800" : "600", color: "#161e19", fontSize: 14 }}>
                      {lang.nativeName} ({lang.name})
                    </Text>
                    <Text style={{ fontWeight: "800", color: selected ? "#136d47" : "#6b726c", fontSize: 12 }}>
                      {selected ? "✓" : lang.dir.toUpperCase()}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    );
  }

  const activeAccount = useMemo(
    () => accounts.find((a) => a.id === activeId) ?? accounts[0],
    [accounts, activeId]
  );

  const initials = useMemo(() => {
    const parts = activeAccount.displayName.trim().split(/\s+/);
    return ((parts[0]?.[0] ?? "A") + (parts[1]?.[0] ?? "")).toUpperCase();
  }, [activeAccount.displayName]);

  const firstName = activeAccount.displayName.split(" ")[0];
  const unfixedCount = mistakes.filter((m) => !m.fixed).length;
  const fixedCount = mistakes.filter((m) => m.fixed).length;

  useEffect(() => {
    if (!benchOpen) return;
    const stepMs = lowDataMode ? 800 : 250;
    const dtSec = stepMs / 1000;
    const id = setInterval(() => {
      setBench((prev) => stepLabSimulation(selectedExp, prev, dtSec));
    }, stepMs);
    return () => clearInterval(id);
  }, [benchOpen, selectedExp, lowDataMode]);

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return EXPERIMENTS_CATALOG.filter((e) => {
      if (discipline !== "All" && e.discipline !== discipline) return false;
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.code.toLowerCase().includes(q) ||
        e.strand.toLowerCase().includes(q) ||
        e.examPaperRef.toLowerCase().includes(q)
      );
    });
  }, [discipline, search]);

  const trialSummary = useMemo(
    () => computeTrialSummary(selectedExp, trials),
    [selectedExp, trials]
  );

  const liveFeedback = useMemo(
    () =>
      evaluatePracticalReportFeedback({
        exp: selectedExp,
        trials,
        summary: trialSummary,
        observations,
        reasoningAnswers,
        hazardsTriggered: bench.hazardsTriggered,
      }),
    [selectedExp, trials, trialSummary, observations, reasoningAnswers, bench.hazardsTriggered]
  );

  const leaderboard = useMemo(() => {
    const saved = accounts.find((a) => a.id === "student-amani");
    return buildLeaderboard(activeAccount, saved);
  }, [accounts, activeAccount]);

  const allStudentReports = useMemo(
    () =>
      accounts
        .filter((a) => a.role === "student")
        .flatMap((a) => a.reports)
        .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)),
    [accounts]
  );

  const reasoningGaps = useMemo(
    () => aggregateReasoningGaps(allStudentReports, EXPERIMENTS_CATALOG),
    [allStudentReports]
  );

  function openExperiment(exp: ExperimentSpec, kcseScenario: KcsePastPracticalScenario | null = null) {
    setSelectedExp(exp);
    setActiveKcseScenario(kcseScenario);
    setBench(createInitialBenchState(exp));
    setActiveTrial(1);
    setTrialCount(3);
    setTrials([]);
    setObservations("");
    setReasoningAnswers({});
    setSubmittedNotice("");
    setBenchTab("do_it");
    setBenchOpen(true);
  }

  function askTutor(
    promptText?: string,
    overrideSubject?: TutorTopicMode,
    overrideMode?: "general" | "kcse_practical",
    overridePaper?: KcsePaperCode
  ) {
    const q = (promptText ?? tutorInput).trim();
    if (!q) return;
    const topic = overrideSubject ?? tutorSubject;
    const paper = overridePaper ?? (topic === "Chemistry" ? "233/3" : topic === "Physics" ? "232/3" : topic === "Biology" ? "231/3" : tutorPaperCode);
    const modeToUse = overrideMode ?? (topic === "KCSE Paper 3" ? "kcse_practical" : tutorMode);
    const resolvedSubject: ExperimentDiscipline =
      topic === "KCSE Paper 3" ? KCSE_PAPER_SUBJECTS[paper] : topic;
    const reply = generateOfflineTutorCoaching({
      question: q,
      subject: resolvedSubject,
      curriculum: activeAccount.curriculum,
      mode: modeToUse,
      paperCode: modeToUse === "kcse_practical" ? paper : undefined,
      language,
    });
    setTutorMessages((prev) => [
      ...prev,
      { role: "user", content: q },
      { role: "assistant", content: reply, offline: true },
    ]);
    if (!promptText) setTutorInput("");
  }

  function handleRecordTrial() {
    const pVal = getPrimaryReading(selectedExp, bench);
    const sVal = getSecondaryReading(selectedExp, bench);
    const autoAnomalous =
      bench.endpointState === "overshot" ||
      bench.overloadTripped ||
      bench.phaseState === "boiled_dry" ||
      bench.vesselCleanState === "contaminated";

    const autoReason =
      bench.endpointState === "overshot"
        ? "Overshot indicator endpoint"
        : bench.overloadTripped
          ? "Circuit fuse overload"
          : bench.phaseState === "boiled_dry"
            ? "Boiled vessel dry"
            : bench.vesselCleanState === "contaminated"
              ? "Un-rinsed contaminated glassware"
              : undefined;

    const nextTrial: TrialRecord = {
      trialNumber: activeTrial,
      initialReading: selectedExp.config.engine === "thermal" ? selectedExp.config.initialTempC ?? 22 : 0,
      finalReading: pVal,
      primaryValue: pVal,
      secondaryValue: selectedExp.config.engine === "thermal" ? bench.elapsedSec : sVal,
      unit: selectedExp.config.primaryUnit,
      anomalous: autoAnomalous,
      anomalyReason: autoReason,
      recordedAt: new Date().toISOString(),
      notes: bench.lastActionNote,
    };
    setTrials((prev) =>
      [...prev.filter((t) => t.trialNumber !== activeTrial), nextTrial].sort(
        (a, b) => a.trialNumber - b.trialNumber
      )
    );
  }

  function handleResetForNextTrial() {
    const nextNum = Math.min(trialCount + 1, activeTrial + 1);
    if (nextNum > trialCount) setTrialCount(nextNum);
    setActiveTrial(nextNum);
    setBench((prev) => resetGlasswareForNextTrial(selectedExp, prev));
  }

  function toggleAnomalous(num: number) {
    setTrials((prev) =>
      prev.map((t) =>
        t.trialNumber === num
          ? {
              ...t,
              anomalous: !t.anomalous,
              anomalyReason: !t.anomalous ? t.anomalyReason || "Marked anomalous by learner" : undefined,
            }
          : t
      )
    );
  }

  function updateMobileAnomalyReason(num: number, reason: string) {
    setTrials((prev) =>
      prev.map((t) => (t.trialNumber === num ? { ...t, anomalyReason: reason } : t))
    );
  }

  function handleSubmitReport() {
    const snapshot = buildLabReportSnapshot({
      exp: selectedExp,
      account: activeAccount,
      trials,
      observations,
      reasoningAnswers,
      safetyLog: bench.safetyLog,
      hazardsTriggered: bench.hazardsTriggered,
      synced: online,
    });

    setAccounts((prev) =>
      prev.map((acc) => {
        if (acc.id !== activeAccount.id) return acc;
        const done = Array.from(new Set([...acc.completedExperimentIds, selectedExp.id]));
        const nextBadges = evaluateNewBadges(acc.badges, snapshot, done.length);
        const queueItem = online
          ? []
          : [
              {
                id: `mq-${snapshot.id}`,
                kind: "lab_report" as const,
                payloadId: snapshot.id,
                label: `${selectedExp.code} (${snapshot.summary.validTrials} valid)`,
                createdAt: snapshot.submittedAt,
                attempts: 1,
              },
            ];
        return {
          ...acc,
          xp: acc.xp + snapshot.xpEarned,
          completedExperimentIds: done,
          badges: nextBadges,
          reports: [snapshot, ...acc.reports],
          offlineQueue: [...queueItem, ...acc.offlineQueue],
        };
      })
    );

    setSubmittedNotice(`Saved +${snapshot.xpEarned} XP (${online ? "Synced" : "Queued offline"})`);
  }

  function handleSyncQueue() {
    if (!online) return;
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === activeAccount.id
          ? {
              ...acc,
              reports: acc.reports.map((r) => ({ ...r, synced: true })),
              offlineQueue: [],
            }
          : acc
      )
    );
    setSyncedLabel("Synced just now");
  }

  function handleSubmitQuiz() {
    setQuizSubmitted(true);
    const correct = QUIZ_QUESTIONS.reduce((n, q, i) => n + (quizAnswers[i] === q.answer ? 1 : 0), 0);
    const pct = Math.round((correct / QUIZ_QUESTIONS.length) * 100);
    setQuizScoreBanner(pct);

    const missedItems: MistakeItem[] = QUIZ_QUESTIONS.flatMap((q, i) =>
      quizAnswers[i] !== q.answer
        ? [
            {
              id: `m-mob-${Date.now()}-${i}`,
              subject: q.subject as ExperimentDiscipline,
              topic: "Practical assessment",
              question: q.q,
              wrongAnswer:
                typeof quizAnswers[i] === "number" ? q.options[quizAnswers[i]] : "Unanswered",
              correction: q.explain,
              fixed: false,
              createdAt: new Date().toISOString(),
            },
          ]
        : []
    );
    if (missedItems.length > 0) {
      setMistakes((prev) => [...missedItems, ...prev]);
    }

    const quizQueueItem: OfflineQueueItem[] = online
      ? []
      : [
          {
            id: `mq-quiz-${Date.now()}`,
            kind: "quiz_attempt",
            payloadId: `quiz-${Date.now()}`,
            label: `Quiz (${correct}/${QUIZ_QUESTIONS.length})`,
            createdAt: new Date().toISOString(),
            attempts: 0,
          },
        ];

    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === activeAccount.id
          ? {
              ...acc,
              xp: acc.xp + correct * 20,
              offlineQueue: [...quizQueueItem, ...acc.offlineQueue],
            }
          : acc
      )
    );
  }

  const pVal = getPrimaryReading(selectedExp, bench);
  const sVal = getSecondaryReading(selectedExp, bench);
  const engine = selectedExp.config.engine;
  const bannerColor =
    selectedExp.discipline === "Physics"
      ? "#4338CA"
      : selectedExp.discipline === "Biology"
        ? "#136D47"
        : "#B91C1C";

  // Dedicated Virtual Lab Screen (Screenshots 5 & 6)
  if (benchOpen) {
    return (
      <SafeAreaView style={s.safe}>
        <StatusBar style="light" />
        {/* Colored Banner */}
        <View style={[s.labBanner, { backgroundColor: bannerColor }]}>
          <Pressable style={s.labBackBtn} onPress={() => setBenchOpen(false)}>
            <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700" }}>‹</Text>
          </Pressable>
          <View style={s.labIconBox}>
            <Text style={{ color: "#fff", fontSize: 18, fontWeight: "800" }}>
              {engine === "magnet_tray" ? "U" : "⚗"}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.labBannerTitle} numberOfLines={2}>
              {selectedExp.title}
            </Text>
            <Text style={s.labBannerSub} numberOfLines={1}>
              {translateSubjectName(selectedExp.discipline, language)} · {selectedExp.gradeLabel} · {selectedExp.subStrand}
            </Text>
          </View>
          {renderLanguageDropdown({ compact: true, light: true })}
        </View>

        {/* Do it | Conclude | Score Tabs */}
        <View style={s.underlineTabs}>
          {(
            [
              ["do_it", t.tabDoIt],
              ["conclude", t.tabConclude],
              ["score", t.tabScore],
            ] as Array<[BenchTab, string]>
          ).map(([k, lbl]) => (
            <Pressable
              key={k}
              style={[
                s.underlineTabItem,
                benchTab === k && { borderBottomColor: bannerColor },
              ]}
              onPress={() => setBenchTab(k)}
            >
              <Text style={[s.underlineTabText, benchTab === k && s.underlineTabTextActive]}>
                {lbl}
              </Text>
            </Pressable>
          ))}
        </View>

        <ScrollView contentContainerStyle={[s.page, { paddingBottom: 92 }]}>
          {activeKcseScenario && (
            <View style={[s.card, { backgroundColor: "#e6f4ee" }]}>
              <Text style={s.kicker}>
                KCSE Paper {activeKcseScenario.paperCode} · {KCSE_SKILL_LABELS[activeKcseScenario.skill]}
              </Text>
              <Text style={s.body}>{activeKcseScenario.prompt}</Text>
            </View>
          )}

          {benchTab === "do_it" && (
            <>
              {engine === "magnet_tray" ? (
                <>
                  <View style={s.card}>
                    <View style={s.magnetStage}>
                      <View style={s.magnetIconWrap}>
                        <Text style={{ fontSize: 22, fontWeight: "900", color: "#dc2626" }}>∩</Text>
                      </View>
                      <Text style={s.muted}>
                        Attached: {(bench.magnetAttachedMaterials ?? []).join(", ") || "None yet"}
                      </Text>
                      <View style={s.trayBox}>
                        {MAGNET_TRAY_OBJECTS.map((obj) => {
                          const stuck = (bench.magnetAttachedMaterials ?? []).includes(obj.name);
                          return (
                            <Pressable
                              key={obj.name}
                              style={[s.trayChip, stuck && { backgroundColor: "#eef2ff", borderColor: "#4338ca" }]}
                              onPress={() =>
                                setBench((p) =>
                                  applyLabAction(selectedExp, p, {
                                    type: "test_magnet_material",
                                    material: obj.name,
                                  })
                                )
                              }
                            >
                              <View style={[s.trayDisc, { backgroundColor: obj.fill }]} />
                              <Text style={{ fontSize: 11, fontWeight: "700", color: "#161e19" }}>
                                {obj.name}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                      <Text style={{ fontSize: 11, color: "#6b728c", marginTop: 4 }}>
                        tray of objects — tap each metal to test
                      </Text>
                    </View>
                  </View>

                  <View style={s.card}>
                    <View style={s.pillIndigo}>
                      <Text style={{ fontSize: 11, fontWeight: "700", color: "#4338ca" }}>{t.physics}</Text>
                    </View>
                    <Text style={s.body}>
                      Tap or drag the magnet over each object on the tray. Magnetic ones jump up and stick to it; the others stay put.
                    </Text>
                    <View style={s.rowWrap}>
                      <Pressable
                        style={[s.secondaryBtn, { flex: 1 }]}
                        onPress={() =>
                          setBench((p) => applyLabAction(selectedExp, p, { type: "reset_magnet_tray" }))
                        }
                      >
                        <Text style={s.secondaryBtnText}>{t.resetBench}</Text>
                      </Pressable>
                      <Pressable style={s.primaryBtn} onPress={handleRecordTrial}>
                        <Text style={s.primaryBtnText}>{t.recordTrial} {activeTrial}</Text>
                      </Pressable>
                    </View>
                  </View>
                </>
              ) : engine === "food_tests" ? (
                <>
                  <View style={s.card}>
                    <View style={s.pillEmerald}>
                      <Text style={{ fontSize: 11, fontWeight: "700", color: "#136d47" }}>{t.testTubes}</Text>
                    </View>
                    <View style={s.tubeStage}>
                      <View style={s.tubeOuter}>
                        <View
                          style={[
                            s.tubeFill,
                            { backgroundColor: bench.foodTubeColor || "#1e2440" },
                          ]}
                        />
                      </View>
                      <Text style={{ fontWeight: "700", fontSize: 13, color: "#161e19" }}>
                        {bench.foodSample || FOOD_TEST_SAMPLES[0]}
                      </Text>
                      <View style={s.resultBox}>
                        <Text style={{ fontSize: 13, color: "#161e19" }}>
                          {bench.foodResultText || "Turns blue-black: starch present."}
                        </Text>
                      </View>
                    </View>
                  </View>

                  <View style={s.card}>
                    <View style={s.pillLavender}>
                      <Text style={{ fontSize: 11, fontWeight: "700", color: "#6d28d9" }}>
                        {t.testTheSamples}
                      </Text>
                    </View>
                    <Text style={s.body}>
                      Test foods for starch, reducing sugar, protein and fat. Water is the control.
                    </Text>
                    <Text style={s.muted}>1 · Sample</Text>
                    <View style={s.rowWrap}>
                      {FOOD_TEST_SAMPLES.map((sample) => {
                        const active = (bench.foodSample || FOOD_TEST_SAMPLES[0]) === sample;
                        return (
                          <Pressable
                            key={sample}
                            style={[s.chipBtn, active && s.chipBtnActive]}
                            onPress={() =>
                              setBench((p) =>
                                applyLabAction(selectedExp, p, { type: "select_food_sample", sample })
                              )
                            }
                          >
                            <Text style={{ fontSize: 12, fontWeight: active ? "700" : "500" }}>
                              {sample}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>

                    <Text style={s.muted}>2 · Reagent</Text>
                    <View style={s.rowWrap}>
                      {FOOD_TEST_REAGENTS.map((reagent) => {
                        const active =
                          (bench.foodReagent || FOOD_TEST_REAGENTS[0].name) === reagent.name;
                        return (
                          <Pressable
                            key={reagent.name}
                            style={[s.chipBtn, active && s.chipBtnActive]}
                            onPress={() =>
                              setBench((p) =>
                                applyLabAction(selectedExp, p, {
                                  type: "select_food_reagent",
                                  reagent: reagent.name,
                                })
                              )
                            }
                          >
                            <View style={[s.dot, { backgroundColor: reagent.dotColor }]} />
                            <Text style={{ fontSize: 12, fontWeight: active ? "700" : "500" }}>
                              {reagent.name}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>

                    <Pressable style={[s.primaryBtn, { marginTop: 8 }]} onPress={handleRecordTrial}>
                      <Text style={s.primaryBtnText}>{t.recordTrial} {activeTrial}</Text>
                    </Pressable>
                  </View>
                </>
              ) : (
                <>
                  <View style={s.readoutCard}>
                    <View>
                      <Text style={s.kicker}>{selectedExp.config.primaryInstrument}</Text>
                      <Text style={s.readoutVal}>
                        {pVal.toFixed(2)} {selectedExp.config.primaryUnit}
                      </Text>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                      <Text style={s.kicker}>{selectedExp.config.secondaryInstrument}</Text>
                      <Text style={s.readoutVal}>
                        {sVal.toFixed(1)} {selectedExp.config.secondaryUnit}
                      </Text>
                    </View>
                  </View>

                  <View style={s.card}>
                    <Text style={s.cardTitle}>Hands-On Bench</Text>
                    <Text style={s.body}>{bench.lastActionNote}</Text>
                    {(engine === "titration" || engine === "thermal" || engine === "osmosis") && (
                      <View style={s.rowWrap}>
                        <Pressable
                          style={s.secondaryBtn}
                          onPress={() => setBench((p) => applyLabAction(selectedExp, p, { type: "rinse_distilled" }))}
                        >
                          <Text style={s.secondaryBtnText}>Rinse distilled H2O</Text>
                        </Pressable>
                        <Pressable
                          style={s.secondaryBtn}
                          onPress={() => setBench((p) => applyLabAction(selectedExp, p, { type: "drain_residue" }))}
                        >
                          <Text style={s.secondaryBtnText}>Drain ({bench.residualDropletsMl.toFixed(2)} mL)</Text>
                        </Pressable>
                      </View>
                    )}
                    {engine === "titration" && (
                      <View style={s.rowWrap}>
                        <Pressable
                          style={s.secondaryBtn}
                          onPress={() => setBench((p) => applyLabAction(selectedExp, p, { type: "add_analyte" }))}
                        >
                          <Text style={s.secondaryBtnText}>Pipette 25 mL</Text>
                        </Pressable>
                        <Pressable
                          style={s.secondaryBtn}
                          onPress={() => setBench((p) => applyLabAction(selectedExp, p, { type: "add_indicator" }))}
                        >
                          <Text style={s.secondaryBtnText}>Indicator</Text>
                        </Pressable>
                        <Pressable
                          style={s.primaryBtn}
                          onPress={() =>
                            setBench((p) =>
                              applyLabAction(selectedExp, p, { type: "dispense_titrant", volumeMl: 0.1 })
                            )
                          }
                        >
                          <Text style={s.primaryBtnText}>Drop +0.1 mL</Text>
                        </Pressable>
                        <Pressable
                          style={s.secondaryBtn}
                          onPress={() => setBench((p) => applyLabAction(selectedExp, p, { type: "swirl" }))}
                        >
                          <Text style={s.secondaryBtnText}>Swirl</Text>
                        </Pressable>
                      </View>
                    )}
                    {engine === "thermal" && (
                      <View style={s.rowWrap}>
                        <Pressable
                          style={s.secondaryBtn}
                          onPress={() =>
                            setBench((p) => applyLabAction(selectedExp, p, { type: "fill_vessel", volumeMl: 100 }))
                          }
                        >
                          <Text style={s.secondaryBtnText}>Fill 100 mL</Text>
                        </Pressable>
                        {[0, 200, 450].map((w) => (
                          <Pressable
                            key={w}
                            style={s.primaryBtn}
                            onPress={() =>
                              setBench((p) => applyLabAction(selectedExp, p, { type: "set_heater_power", watts: w }))
                            }
                          >
                            <Text style={s.primaryBtnText}>{w === 0 ? "Heat Off" : `${w} W`}</Text>
                          </Pressable>
                        ))}
                      </View>
                    )}
                    {engine === "circuit" && (
                      <View style={s.rowWrap}>
                        <Pressable
                          style={s.primaryBtn}
                          onPress={() => setBench((p) => applyLabAction(selectedExp, p, { type: "toggle_circuit" }))}
                        >
                          <Text style={s.primaryBtnText}>
                            {bench.circuitClosed ? "Open switch" : "Close switch"}
                          </Text>
                        </Pressable>
                        <Pressable
                          style={s.secondaryBtn}
                          onPress={() =>
                            setBench((p) =>
                              applyLabAction(selectedExp, p, {
                                type: "set_voltage",
                                volts: Math.min(12, bench.supplyVoltageV + 1.5),
                              })
                            )
                          }
                        >
                          <Text style={s.secondaryBtnText}>+1.5 V ({bench.supplyVoltageV.toFixed(1)}V)</Text>
                        </Pressable>
                      </View>
                    )}
                    {engine === "electromagnetism" && (
                      <View style={s.rowWrap}>
                        <Pressable
                          style={s.primaryBtn}
                          onPress={() =>
                            setBench((p) =>
                              applyLabAction(selectedExp, p, {
                                type: "sweep_magnet",
                                targetPosition: bench.magnetPosition > 0 ? -0.8 : 0.8,
                              })
                            )
                          }
                        >
                          <Text style={s.primaryBtnText}>Sweep magnet</Text>
                        </Pressable>
                        <Pressable
                          style={s.secondaryBtn}
                          onPress={() => setBench((p) => applyLabAction(selectedExp, p, { type: "toggle_iron_core" }))}
                        >
                          <Text style={s.secondaryBtnText}>
                            {bench.ironCoreInserted ? "Iron core: IN" : "Insert iron core"}
                          </Text>
                        </Pressable>
                      </View>
                    )}
                    {engine === "osmosis" && (
                      <View style={s.rowWrap}>
                        {[0.0, 0.35, 0.85].map((m) => (
                          <Pressable
                            key={m}
                            style={s.secondaryBtn}
                            onPress={() =>
                              setBench((p) =>
                                applyLabAction(selectedExp, p, { type: "set_external_molarity", molarity: m })
                              )
                            }
                          >
                            <Text style={s.secondaryBtnText}>{m.toFixed(2)} mol/L</Text>
                          </Pressable>
                        ))}
                      </View>
                    )}

                    <View style={[s.rowWrap, { marginTop: 10 }]}>
                      <Pressable style={s.primaryBtn} onPress={handleRecordTrial}>
                        <Text style={s.primaryBtnText}>{t.recordTrial} {activeTrial}</Text>
                      </Pressable>
                      <Pressable style={s.secondaryBtn} onPress={handleResetForNextTrial}>
                        <Text style={s.secondaryBtnText}>{t.resetNextTrial}</Text>
                      </Pressable>
                    </View>
                  </View>
                </>
              )}
            </>
          )}

          {benchTab === "conclude" && (
            <>
              <View style={s.card}>
                <View style={s.sectionRow}>
                  <Text style={s.cardTitle}>{t.multiTrialTitle}</Text>
                  <View style={s.rowWrap}>
                    {Array.from({ length: trialCount }, (_, i) => i + 1).map((num) => (
                      <Pressable
                        key={num}
                        style={[s.filterBtn, activeTrial === num && s.filterBtnActive]}
                        onPress={() => setActiveTrial(num)}
                      >
                        <Text style={[s.filterText, activeTrial === num && s.filterTextActive]}>
                          T{num}
                        </Text>
                      </Pressable>
                    ))}
                    <Pressable
                      style={s.filterBtn}
                      onPress={() => {
                        setTrialCount((c) => c + 1);
                        setActiveTrial(trialCount + 1);
                      }}
                    >
                      <Text style={s.filterText}>+</Text>
                    </Pressable>
                  </View>
                </View>

                <Text style={s.body}>
                  Clean avg ({trialSummary.validTrials}/{trialSummary.totalTrials}):{" "}
                  {trialSummary.cleanAverage !== null
                    ? `${trialSummary.cleanAverage.toFixed(2)} ${selectedExp.config.primaryUnit}`
                    : "—"}{" "}
                  · Spread:{" "}
                  {trialSummary.spreadRange !== null
                    ? `±${trialSummary.spreadRange.toFixed(2)}`
                    : "—"}{" "}
                  · {trialSummary.derivedLabel}:{" "}
                  {trialSummary.derivedValue !== null
                    ? `${trialSummary.derivedValue} ${trialSummary.derivedUnit}`
                    : "—"}
                </Text>

                {trials.length === 0 ? (
                  <Text style={s.muted}>
                    No trials logged yet. Manipulate apparatus in Do it and tap Record Trial {activeTrial}.
                  </Text>
                ) : (
                  trials.map((t) => (
                    <View key={t.trialNumber} style={{ borderBottomWidth: 1, borderBottomColor: "#e5e7e1", paddingVertical: 10, gap: 6 }}>
                      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontWeight: "700", color: "#161e19" }}>
                            Trial {t.trialNumber}: {t.primaryValue.toFixed(2)} {t.unit}
                          </Text>
                          {engine === "titration" && (
                            <Text style={{ fontSize: 11, color: "#6b726c" }}>
                              {t.initialReading.toFixed(2)} → {t.finalReading.toFixed(2)} {t.unit}
                            </Text>
                          )}
                          {!t.anomalous && (
                            <Text style={s.muted}>{t.notes || "Valid run"}</Text>
                          )}
                        </View>
                        <Pressable
                          style={t.anomalous ? s.dangerBtn : s.secondaryBtn}
                          onPress={() => toggleAnomalous(t.trialNumber)}
                        >
                          <Text style={t.anomalous ? s.dangerBtnText : s.secondaryBtnText}>
                            {t.anomalous ? "✖ Anomalous" : "● Valid"}
                          </Text>
                        </Pressable>
                      </View>
                      {t.anomalous && (
                        <TextInput
                          style={[s.input, { paddingVertical: 7, fontSize: 12 }]}
                          value={t.anomalyReason ?? ""}
                          onChangeText={(txt) => updateMobileAnomalyReason(t.trialNumber, txt)}
                          placeholder="Reason (e.g. overshot endpoint)"
                          placeholderTextColor="#6b726c"
                        />
                      )}
                    </View>
                  ))
                )}
              </View>

              <View style={s.card}>
                <Text style={s.cardTitle}>{t.safetyDiagnosticsTitle} ({bench.safetyLog.length})</Text>
                {bench.safetyLog.length === 0 ? (
                  <Text style={s.muted}>No hazards triggered. Residue or overload events appear here.</Text>
                ) : (
                  bench.safetyLog.map((ev) => (
                    <View
                      key={ev.id}
                      style={[
                        s.diagItem,
                        ev.severity === "failure" && { backgroundColor: "#fee2e2" },
                      ]}
                    >
                      <Text style={{ fontWeight: "700", fontSize: 13, color: ev.severity === "failure" ? "#b91c1c" : "#b86b11" }}>
                        {ev.title} (t={ev.timestampSec.toFixed(1)}s)
                      </Text>
                      <Text style={{ fontSize: 12, color: "#161e19", marginTop: 2 }}>
                        {ev.explanation}
                      </Text>
                    </View>
                  ))
                )}
              </View>

              <View style={s.card}>
                <Text style={s.cardTitle}>{t.observationsTitle}</Text>
                <TextInput
                  style={[s.input, { minHeight: 88 }]}
                  multiline
                  value={observations}
                  onChangeText={setObservations}
                  placeholder="Write what changed, units (e.g. 24.40 mL), and note any anomalous runs..."
                  placeholderTextColor="#6b726c"
                />
              </View>
            </>
          )}

          {benchTab === "score" && (
            <>
              <View style={s.card}>
                <Text style={s.cardTitle}>{t.postLabCheckTitle}</Text>
                {selectedExp.reasoningChecks.map((q, idx) => (
                  <View key={q.id} style={{ marginTop: 10 }}>
                    <Text style={{ fontWeight: "700", marginBottom: 6 }}>
                      {idx + 1}. {q.prompt}
                    </Text>
                    {q.options.map((opt, optIdx) => {
                      const chosen = reasoningAnswers[q.id] === optIdx;
                      return (
                        <Pressable
                          key={opt}
                          style={[s.optionRow, chosen && s.optionRowActive]}
                          onPress={() =>
                            setReasoningAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                          }
                        >
                          <Text style={{ color: "#161e19" }}>{opt}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                ))}

                <Pressable style={[s.primaryBtn, { marginTop: 14 }]} onPress={handleSubmitReport}>
                  <Text style={s.primaryBtnText}>{t.submitReport}</Text>
                </Pressable>
                {submittedNotice !== "" && (
                  <Text style={{ marginTop: 8, fontWeight: "700", color: online ? "#136d47" : "#b86b11" }}>
                    {online ? "● " : "▲ "}
                    {submittedNotice}
                  </Text>
                )}
              </View>

              <View style={s.card}>
                <Text style={s.cardTitle}>{t.kcseCheckTitle} ({liveFeedback.overallGrade})</Text>
                {(
                  [
                    ["1. Table Consistency", liveFeedback.tableConsistency],
                    ["2. Averages & Derived", liveFeedback.averagesAndDerived],
                    ["3. Units & Precision", liveFeedback.unitsAndSigFigs],
                    ["4. Post-Lab Reasoning", liveFeedback.postLabReasoning],
                  ] as const
                ).map(([label, check]) => (
                  <View key={label} style={s.trialRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontWeight: "700", fontSize: 13 }}>{label}</Text>
                      <Text style={s.muted}>{check.summary}</Text>
                    </View>
                    <Text
                      style={{
                        fontWeight: "800",
                        fontSize: 12,
                        color:
                          check.status === "pass"
                            ? "#136d47"
                            : check.status === "needs_attention"
                              ? "#b86b11"
                              : "#b91c1c",
                      }}
                    >
                      {check.status === "pass" ? "● Verified" : check.status === "needs_attention" ? "▲ Check" : "✖ Missing"}
                    </Text>
                  </View>
                ))}

                {liveFeedback.missedReasoningTopics.length > 0 && (
                  <View style={s.diagItem}>
                    <Text style={{ fontWeight: "700", fontSize: 12, color: "#b86b11" }}>
                      Reasoning gap to review: {liveFeedback.missedReasoningTopics[0]}
                    </Text>
                  </View>
                )}

                <Pressable
                  style={[s.secondaryBtn, { marginTop: 6 }]}
                  onPress={() => {
                    const paper: KcsePaperCode =
                      selectedExp.discipline === "Chemistry"
                        ? "233/3"
                        : selectedExp.discipline === "Physics"
                          ? "232/3"
                          : "231/3";
                    setBenchOpen(false);
                    setTutorSubject("KCSE Paper 3");
                    setTutorMode("kcse_practical");
                    setTutorPaperCode(paper);
                    setTab("tutor");
                    askTutor(liveFeedback.tutorCoachingPrompt, "KCSE Paper 3", "kcse_practical", paper);
                  }}
                >
                  <Text style={s.secondaryBtnText}>{t.coachOnGaps}</Text>
                </Pressable>
              </View>
            </>
          )}
        </ScrollView>

        {/* Floating Ask Pill (Screenshots 5 & 6) */}
        <Pressable
          style={s.floatingAskPill}
          onPress={() => {
            setBenchOpen(false);
            setTutorSubject(selectedExp.discipline);
            setTutorMode("general");
            setTab("tutor");
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "800", fontSize: 13 }}>💡 {t.askPill}</Text>
        </Pressable>
        {renderLanguageModal()}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar style="dark" />

      {/* Main Screen Content */}
      {tab === "tutor" ? (
        /* AI TUTOR SCREEN (Screenshots 3 & 4) */
        <View style={{ flex: 1 }}>
          <View style={s.tutorHeader}>
            <Pressable onPress={() => setTab("home")} style={{ padding: 6 }}>
              <Text style={{ fontSize: 20, fontWeight: "700", color: "#161e19" }}>‹</Text>
            </Pressable>
            <Pressable
              onPress={() => {
                const order: TutorTopicMode[] = ["Biology", "Chemistry", "Physics", "KCSE Paper 3"];
                const next = order[(order.indexOf(tutorSubject) + 1) % order.length];
                setTutorSubject(next);
                setTutorMode(next === "KCSE Paper 3" ? "kcse_practical" : "general");
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: "700", color: "#161e19" }}>
                {tutorSubject === "KCSE Paper 3"
                  ? t.kcseTutorLabel
                  : `${translateSubjectName(tutorSubject, language)} ${t.tutorSuffix}`}{" "}
                ▾
              </Text>
            </Pressable>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              {renderLanguageDropdown({ compact: true })}
              <Pressable onPress={() => setTutorMessages([])} style={{ padding: 6 }}>
                <Text style={{ fontSize: 14, color: "#6b726c" }}>{t.clear}</Text>
              </Pressable>
            </View>
          </View>

          <ScrollView contentContainerStyle={s.tutorBody}>
            {tutorMessages.length === 0 ? (
              <View style={{ paddingTop: 28, gap: 12 }}>
                <Text style={[{ fontSize: 24, fontWeight: "800", color: "#161e19" }, rtlStyle]}>
                  {t.goodEvening}, {firstName}.
                </Text>
                <Text style={[{ fontSize: 14, color: "#6b726c", marginBottom: 8 }, rtlStyle]}>
                  {t.tutorWorkingOn} {translateSubjectName(tutorSubject, language)} {t.today}
                </Text>

                {[
                  {
                    badge: t.tagExplain,
                    bg: "#e6f4ee",
                    fg: "#136d47",
                    label:
                      tutorSubject === "Biology"
                        ? t.promptExplainBio
                        : tutorSubject === "Chemistry"
                          ? "Explain why we rinse the flask with water"
                          : tutorSubject === "Physics"
                            ? "Explain magnetic vs non-magnetic metals"
                            : "Explain KCSE 233/3 burette 2 d.p. and concordance rules",
                  },
                  {
                    badge: t.tagPractise,
                    bg: "#f1f1ec",
                    fg: "#6b726c",
                    label:
                      tutorSubject === "KCSE Paper 3"
                        ? "Coach me on KCSE 232/3 V-I gradient and intercept"
                        : t.promptThreeQuestions,
                  },
                  {
                    badge: t.tagRevise,
                    bg: "#fdf3e1",
                    fg: "#b86b11",
                    label: t.promptWrongLastTime,
                  },
                ].map((item) => (
                  <Pressable
                    key={item.badge}
                    style={s.tutorPromptRow}
                    onPress={() => askTutor(item.label)}
                  >
                    <View style={[s.tutorTag, { backgroundColor: item.bg }]}>
                      <Text style={{ fontSize: 10, fontWeight: "800", color: item.fg }}>
                        {item.badge}
                      </Text>
                    </View>
                    <Text style={[{ flex: 1, fontSize: 14, fontWeight: "600", color: "#161e19" }, rtlStyle]}>
                      {item.label}
                    </Text>
                  </Pressable>
                ))}
              </View>
            ) : (
              <View style={{ gap: 18 }}>
                {tutorMessages.map((msg, idx) =>
                  msg.role === "user" ? (
                    <View key={idx} style={{ alignItems: "flex-end" }}>
                      <View style={s.userBubble}>
                        <Text style={[{ color: "#ffffff", fontSize: 14 }, rtlStyle]}>{msg.content}</Text>
                      </View>
                    </View>
                  ) : (
                    <View key={idx} style={{ gap: 6 }}>
                      <Text style={{ fontSize: 11, fontWeight: "800", color: "#6b726c" }}>
                        🤖 {t.tutorRoleLabel}
                      </Text>
                      <Text style={[{ fontSize: 15, lineHeight: 23, color: "#161e19" }, rtlStyle]}>
                        {msg.content}
                      </Text>
                    </View>
                  )
                )}
              </View>
            )}
          </ScrollView>

          <View style={s.tutorComposerWrap}>
            <View style={s.tutorInputPill}>
              <TextInput
                style={[{ flex: 1, fontSize: 14, color: "#161e19" }, rtlStyle]}
                value={tutorInput}
                onChangeText={setTutorInput}
                placeholder={`${t.askYourPrefix} ${translateSubjectName(tutorSubject, language)} ${t.tutorPlaceholderSuffix}`}
                placeholderTextColor="#6b726c"
              />
              <Pressable
                style={[
                  s.tutorSendBtn,
                  { backgroundColor: tutorInput.trim() ? "#136d47" : "#cfd5ce" },
                ]}
                onPress={() => askTutor()}
              >
                <Text style={{ color: "#ffffff", fontWeight: "800" }}>↑</Text>
              </Pressable>
            </View>
            <Text style={{ fontSize: 11, color: "#6b726c", textAlign: "center", marginTop: 6 }}>
              {t.tutorDisclaimer}
            </Text>
          </View>
        </View>
      ) : (
        <ScrollView contentContainerStyle={[s.page, { paddingBottom: 88 }]}>
          {/* TAB 1: STUDENT HOME (Screenshots 1, 2, 8, 9) */}
          {tab === "home" && (
            <>
              {quizScoreBanner !== null && (
                <View style={s.quizToast}>
                  <View style={s.toastCheck}>
                    <Text style={{ color: "#136d47", fontWeight: "800" }}>✓</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: "800", fontSize: 13, color: "#161e19" }}>
                      {t.quizDone} · {quizScoreBanner}%
                    </Text>
                    <Text style={{ fontSize: 11, color: "#6b726c" }}>
                      {t.markedInstantlySchool}
                    </Text>
                  </View>
                  <Pressable onPress={() => setQuizScoreBanner(null)}>
                    <Text style={{ color: "#6b726c", fontWeight: "700" }}>✕</Text>
                  </Pressable>
                </View>
              )}

              {/* Header Row */}
              <View style={s.homeHeader}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <View style={s.avatarCircle}>
                    <Text style={{ color: "#136d47", fontWeight: "800", fontSize: 14 }}>
                      {initials}
                    </Text>
                  </View>
                  <View>
                    <Text style={[{ fontSize: 12, color: "#6b726c" }, rtlStyle]}>{t.goodEvening}</Text>
                    <Text style={{ fontSize: 18, fontWeight: "800", color: "#161e19" }}>
                      {activeAccount.displayName}
                    </Text>
                  </View>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  {renderLanguageDropdown({ compact: true })}
                  <View style={s.xpPill}>
                    <Text style={{ fontSize: 13, fontWeight: "800", color: "#b86b11" }}>
                      ☆ {activeAccount.xp.toLocaleString("en-US")}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Emerald Hero Card */}
              <View style={s.heroCard}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <View style={s.heroIconBox}>
                    <Text style={{ color: "#fff", fontSize: 18 }}>🌿</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[s.heroEyebrow, rtlStyle]}>{t.continueStopped}</Text>
                    <Text style={[s.heroTitle, rtlStyle]}>{t.bioNutrition}</Text>
                  </View>
                </View>

                <View style={s.heroBarTrack}>
                  <View style={[s.heroBarFill, { width: activeAccount.xp > 0 ? "42%" : "8%" }]} />
                </View>

                <View style={s.heroFooter}>
                  <Text style={[{ color: "rgba(255,255,255,0.92)", fontSize: 12 }, rtlStyle]}>
                    {activeAccount.xp > 0 ? `42% ${t.readPhotosynthesis}` : `0% ${t.readPhotosynthesis}`}
                  </Text>
                  <Pressable style={s.resumeBtn} onPress={() => setTab("library")}>
                    <Text style={{ color: "#136d47", fontWeight: "800", fontSize: 13 }}>{t.resume}</Text>
                  </Pressable>
                </View>
              </View>

              {/* 2x2 Quick Action Cards */}
              <View style={s.gridTwo}>
                <Pressable style={s.quickCard} onPress={() => setTab("tutor")}>
                  <View style={[s.quickBadge, { backgroundColor: "#f1ecfa" }]}>
                    <Text style={{ color: "#7c4dff", fontWeight: "800" }}>💬</Text>
                  </View>
                  <Text style={[s.quickTitle, rtlStyle]}>{t.askStudyHelp}</Text>
                  <Text style={[s.quickSub, rtlStyle]}>{t.offlineAiReady}</Text>
                </Pressable>

                <Pressable style={s.quickCard} onPress={() => setTab("assessments")}>
                  <View style={[s.quickBadge, { backgroundColor: "#eaf1fc" }]}>
                    <Text style={{ color: "#2563eb", fontWeight: "800" }}>☑</Text>
                  </View>
                  <Text style={[s.quickTitle, rtlStyle]}>{t.takeQuiz}</Text>
                  <Text style={[s.quickSub, rtlStyle]}>{t.twoWaiting}</Text>
                </Pressable>

                <Pressable style={s.quickCard} onPress={() => setShowMistakesModal(true)}>
                  <View style={[s.quickBadge, { backgroundColor: "#fdf3e1" }]}>
                    <Text style={{ color: "#b86b11", fontWeight: "800" }}>⚠</Text>
                  </View>
                  <Text style={[s.quickTitle, rtlStyle]}>{t.mistakeBank}</Text>
                  <Text style={[s.quickSub, rtlStyle]}>{unfixedCount} {t.toFix}</Text>
                </Pressable>

                <Pressable style={s.quickCard} onPress={() => setShowFlashcardsModal(true)}>
                  <View style={[s.quickBadge, { backgroundColor: "#e6f4ee" }]}>
                    <Text style={{ color: "#136d47", fontWeight: "800" }}>▤</Text>
                  </View>
                  <Text style={[s.quickTitle, rtlStyle]}>{t.flashcards}</Text>
                  <Text style={[s.quickSub, rtlStyle]}>{flashcards.length} {t.saved}</Text>
                </Pressable>
              </View>

              {/* Virtual Labs Strip */}
              <View style={s.sectionRow}>
                <Text style={s.sectionHeading}>{t.virtualLabs}</Text>
                <Pressable onPress={() => setTab("library")}>
                  <Text style={s.sectionLink}>{t.labLibrary}</Text>
                </Pressable>
              </View>

              <View style={s.gridTwo}>
                <Pressable
                  style={s.labThumbCard}
                  onPress={() => openExperiment(getExperimentById("bio-31"))}
                >
                  <View style={s.labThumbArt}>
                    <Text style={{ fontSize: 22, color: "#136d47" }}>⚗</Text>
                  </View>
                  <Text style={[s.quickTitle, rtlStyle]}>{t.foodTests}</Text>
                  <Text style={[s.quickSub, rtlStyle]}>{t.bioPractical}</Text>
                </Pressable>

                <Pressable
                  style={s.labThumbCard}
                  onPress={() => openExperiment(getExperimentById("phys-31"))}
                >
                  <View style={s.labThumbArt}>
                    <Text style={{ fontSize: 22, color: "#136d47" }}>∩</Text>
                  </View>
                  <Text style={[s.quickTitle, rtlStyle]}>{t.magneticMaterials}</Text>
                  <Text style={[s.quickSub, rtlStyle]}>{t.physPractical}</Text>
                </Pressable>
              </View>

              {/* Your Subjects Strip */}
              <View style={s.sectionRow}>
                <Text style={s.sectionHeading}>{t.yourSubjects}</Text>
                <Pressable onPress={() => setTab("library")}>
                  <Text style={s.sectionLink}>{t.seeAll}</Text>
                </Pressable>
              </View>

              <View style={s.gridThree}>
                {[
                  { name: t.biology, pct: activeAccount.xp > 0 ? 78 : 0, color: "#136d47" },
                  { name: t.chemistry, pct: activeAccount.xp > 0 ? 64 : 0, color: "#b91c1c" },
                  { name: t.physics, pct: activeAccount.xp > 0 ? 71 : 0, color: "#2563eb" },
                ].map((sub) => (
                  <Pressable key={sub.name} style={s.subjectCard} onPress={() => setTab("library")}>
                    <View style={[s.subjectSquare, { backgroundColor: sub.color }]}>
                      <Text style={{ color: "#fff", fontWeight: "800", fontSize: 13 }}>
                        {sub.name[0]}
                      </Text>
                    </View>
                    <Text style={{ fontWeight: "800", fontSize: 13, color: "#161e19" }}>
                      {sub.name}
                    </Text>
                    <View style={s.subjBarTrack}>
                      <View
                        style={[
                          s.subjBarFill,
                          { width: `${sub.pct}%`, backgroundColor: sub.color },
                        ]}
                      />
                    </View>
                    <Text style={{ fontSize: 11, color: "#6b726c" }}>{sub.pct}% {t.average}</Text>
                  </Pressable>
                ))}
              </View>

              {/* Sync Footer */}
              <View style={{ alignItems: "center", paddingTop: 10, gap: 4 }}>
                <Text style={{ fontSize: 12, color: activeAccount.offlineQueue.length > 0 || !online ? "#b86b11" : "#6b726c" }}>
                  {!online
                    ? `${t.offlineModeLabel} · ${activeAccount.offlineQueue.length}`
                    : activeAccount.offlineQueue.length > 0
                      ? `${activeAccount.offlineQueue.length} ${t.queuedBadge}`
                      : syncedLabel === "Synced just now"
                        ? t.syncedJustNow
                        : t.synced2HoursAgo}
                </Text>
                <Pressable onPress={handleSyncQueue}>
                  <Text style={{ fontSize: 13, fontWeight: "800", color: "#136d47" }}>
                    {t.syncNow}
                  </Text>
                </Pressable>
              </View>
            </>
          )}

          {/* TAB 2: LIBRARY (93 LABS + KCSE) */}
          {tab === "library" && (
            <>
              <View style={s.sectionRow}>
                <Text style={[s.title, { flex: 1 }, rtlStyle]}>{t.experimentsHeadline}</Text>
                {renderLanguageDropdown({ compact: true })}
              </View>
              <Text style={[s.muted, rtlStyle]}>{t.experimentsSub}</Text>

              <View style={s.rowWrap}>
                <Pressable
                  style={[s.filterBtn, libraryMode === "labs" && s.filterBtnActive]}
                  onPress={() => setLibraryMode("labs")}
                >
                  <Text style={[s.filterText, libraryMode === "labs" && s.filterTextActive]}>
                    {t.tab93Labs}
                  </Text>
                </Pressable>
                <Pressable
                  style={[s.filterBtn, libraryMode === "kcse" && s.filterBtnActive]}
                  onPress={() => setLibraryMode("kcse")}
                >
                  <Text style={[s.filterText, libraryMode === "kcse" && s.filterTextActive]}>
                    {t.tabKcsePaper3}
                  </Text>
                </Pressable>
              </View>

              {libraryMode === "labs" ? (
                <>
                  <TextInput
                    style={s.input}
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Search Chemistry, Physics, Biology..."
                    placeholderTextColor="#6b726c"
                  />
                  <View style={s.rowWrap}>
                    {(["All", "Biology", "Chemistry", "Physics"] as const).map((d) => (
                      <Pressable
                        key={d}
                        style={[s.filterBtn, discipline === d && s.filterBtnActive]}
                        onPress={() => setDiscipline(d)}
                      >
                        <Text style={[s.filterText, discipline === d && s.filterTextActive]}>
                          {d}
                        </Text>
                      </Pressable>
                    ))}
                  </View>

                  {filteredCatalog.map((exp) => (
                    <View key={exp.id} style={s.card}>
                      <Text style={s.kicker}>
                        {exp.code} · {exp.examPaperRef}
                      </Text>
                      <Text style={s.cardTitle}>{exp.title}</Text>
                      <Text style={s.muted}>{exp.aim}</Text>
                      <Pressable style={s.primaryBtn} onPress={() => openExperiment(exp)}>
                        <Text style={s.primaryBtnText}>Open hands-on lab</Text>
                      </Pressable>
                    </View>
                  ))}
                </>
              ) : (
                <>
                  <View style={s.rowWrap}>
                    {(["All", "233/3", "232/3", "231/3"] as const).map((code) => (
                      <Pressable
                        key={code}
                        style={[s.filterBtn, kcsePaper === code && s.filterBtnActive]}
                        onPress={() => setKcsePaper(code)}
                      >
                        <Text style={[s.filterText, kcsePaper === code && s.filterTextActive]}>
                          {code === "All" ? "All Papers" : code}
                        </Text>
                      </Pressable>
                    ))}
                  </View>

                  <View style={s.rowWrap}>
                    {(["All", ...(Object.keys(KCSE_SKILL_LABELS) as KcsePracticalSkill[])] as const).map((sk) => (
                      <Pressable
                        key={sk}
                        style={[s.filterBtn, kcseSkill === sk && s.filterBtnActive]}
                        onPress={() => setKcseSkill(sk)}
                      >
                        <Text style={[s.filterText, kcseSkill === sk && s.filterTextActive]}>
                          {sk === "All" ? "All Skills" : KCSE_SKILL_LABELS[sk]}
                        </Text>
                      </Pressable>
                    ))}
                  </View>

                  {KCSE_PAST_PRACTICALS.filter(
                    (p) =>
                      (kcsePaper === "All" || p.paperCode === kcsePaper) &&
                      (kcseSkill === "All" || p.skill === kcseSkill)
                  ).map((item) => (
                    <View key={item.id} style={s.card}>
                      <Text style={s.kicker}>
                        {item.subject} {item.paperCode} · {item.strand} · {KCSE_SKILL_LABELS[item.skill]}
                      </Text>
                      <Text style={s.cardTitle}>{item.title}</Text>
                      <Text style={s.muted}>{item.prompt}</Text>
                      <Text style={{ fontSize: 12, color: "#161e19" }}>
                        Table/Graph: {item.tableAndGraphConvention}
                      </Text>
                      <View style={s.rowWrap}>
                        <Pressable
                          style={s.primaryBtn}
                          onPress={() => openExperiment(getExperimentById(item.linkedExperimentId), item)}
                        >
                          <Text style={s.primaryBtnText}>Practise in Lab</Text>
                        </Pressable>
                        <Pressable
                          style={s.secondaryBtn}
                          onPress={() => {
                            setTutorSubject("KCSE Paper 3");
                            setTutorMode("kcse_practical");
                            setTutorPaperCode(item.paperCode);
                            setTab("tutor");
                            askTutor(item.tutorPrompt, "KCSE Paper 3", "kcse_practical", item.paperCode);
                          }}
                        >
                          <Text style={s.secondaryBtnText}>Ask AI Coach</Text>
                        </Pressable>
                      </View>
                    </View>
                  ))}

                  <View style={s.card}>
                    <Text style={s.cardTitle}>Past Papers &amp; Marking Resources</Text>
                    {KCSE_PAST_PAPER_RESOURCES.map((res) => (
                      <Pressable
                        key={res.id}
                        style={s.optionRow}
                        onPress={() => Linking.openURL(res.url)}
                      >
                        <Text style={{ fontWeight: "700", color: "#136d47" }}>{res.title}</Text>
                        <Text style={s.muted}>{res.publisher}</Text>
                      </Pressable>
                    ))}
                  </View>
                </>
              )}
            </>
          )}

          {/* TAB 3: ASSESSMENTS */}
          {tab === "assessments" && (
            <>
              <View style={s.sectionRow}>
                <Text style={[s.title, { flex: 1 }, rtlStyle]}>{t.quizTitle}</Text>
                {renderLanguageDropdown({ compact: true })}
              </View>
              <Text style={s.muted}>{t.quizKicker}</Text>

              {QUIZ_QUESTIONS.map((q, i) => (
                <View key={q.q} style={s.card}>
                  <Text style={s.kicker}>{translateSubjectName(q.subject, language)}</Text>
                  <Text style={s.cardTitle}>
                    {i + 1}. {q.q}
                  </Text>
                  {q.options.map((opt, j) => {
                    const selected = quizAnswers[i] === j;
                    return (
                      <Pressable
                        key={opt}
                        disabled={quizSubmitted}
                        style={[s.optionRow, selected && s.optionRowActive]}
                        onPress={() =>
                          setQuizAnswers((prev) => {
                            const next = [...prev];
                            next[i] = j;
                            return next;
                          })
                        }
                      >
                        <Text style={{ color: "#161e19" }}>{opt}</Text>
                      </Pressable>
                    );
                  })}
                  {quizSubmitted && (
                    <Text
                      style={{
                        fontSize: 12,
                        color: quizAnswers[i] === q.answer ? "#136d47" : "#b86b11",
                      }}
                    >
                      {q.explain}
                    </Text>
                  )}
                </View>
              ))}

              {!quizSubmitted ? (
                <Pressable style={s.primaryBtn} onPress={handleSubmitQuiz}>
                  <Text style={s.primaryBtnText}>{t.submitQuiz}</Text>
                </Pressable>
              ) : (
                <View style={s.card}>
                  <Text style={s.cardTitle}>Quiz done · {quizScoreBanner}%</Text>
                  <Text style={s.muted}>Marked instantly · sent to school &amp; parent view</Text>
                  <Pressable
                    style={s.secondaryBtn}
                    onPress={() => {
                      setQuizAnswers([]);
                      setQuizSubmitted(false);
                    }}
                  >
                    <Text style={s.secondaryBtnText}>Try again</Text>
                  </Pressable>
                </View>
              )}
            </>
          )}

          {/* TAB 5: PROFILE (Accounts, Parent Report View, Teacher Quiz View, Offline Sync) */}
          {tab === "profile" && (
            <>
              <View style={s.sectionRow}>
                <Text style={s.title}>{t.navProfile}</Text>
                {renderLanguageDropdown({ compact: true })}
              </View>
              <View style={s.rowWrap}>
                {(
                  [
                    ["account", t.navProfile],
                    ["parent", t.parentViewTitle],
                    ["teacher", t.schoolName],
                  ] as const
                ).map(([k, lbl]) => (
                  <Pressable
                    key={k}
                    style={[s.filterBtn, profileSubView === k && s.filterBtnActive]}
                    onPress={() => setProfileSubView(k)}
                  >
                    <Text style={[s.filterText, profileSubView === k && s.filterTextActive]}>
                      {lbl}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {profileSubView === "parent" && (
                /* PARENT SCREEN (Screenshot 9 bottom-right) */
                <View style={{ gap: 12 }}>
                  <View style={s.card}>
                    <Text style={[{ fontWeight: "800", fontSize: 14, color: "#161e19" }, rtlStyle]}>
                      🔔 {t.amaniScored} {quizScoreBanner ?? 86}%
                    </Text>
                    <Text style={s.muted}>Food tests quiz · {t.biology}</Text>
                  </View>

                  <View style={[s.card, { alignItems: "center", paddingVertical: 24 }]}>
                    <View style={s.parentCircle}>
                      <Text style={{ fontSize: 28, fontWeight: "900", color: "#136d47" }}>
                        {quizScoreBanner ?? 86}%
                      </Text>
                    </View>
                    <Text style={{ fontSize: 16, fontWeight: "800", marginTop: 10 }}>
                      Food tests quiz
                    </Text>
                    <Text style={s.muted}>{t.biology} · {t.syncedJustNow}</Text>
                  </View>

                  <View style={s.card}>
                    <View style={s.trialRow}>
                      <Text style={{ fontWeight: "700" }}>{t.biologyAverage}</Text>
                      <Text style={{ fontWeight: "800", color: "#136d47" }}>78%</Text>
                    </View>
                    <View style={s.trialRow}>
                      <Text style={{ fontWeight: "700" }}>{t.labsCompleted}</Text>
                      <Text style={{ fontWeight: "800", color: "#0284c7" }}>
                        {activeAccount.completedExperimentIds.length}
                      </Text>
                    </View>
                    <View style={[s.trialRow, { borderBottomWidth: 0 }]}>
                      <Text style={{ fontWeight: "700" }}>{t.mistakesFixed}</Text>
                      <Text style={{ fontWeight: "800", color: "#b86b11" }}>{fixedCount}</Text>
                    </View>
                  </View>
                </View>
              )}

              {profileSubView === "teacher" && (
                /* TEACHER QUIZ VIEW (Screenshots 7–9) + Reasoning Gaps */
                <View style={{ gap: 12 }}>
                  <View style={s.card}>
                    <Text style={s.kicker}>RIDGEVIEW HIGH · BIOLOGY · S.2 EAST</Text>
                    <Text style={s.cardTitle}>{TEACHER_QUIZ_SEED.title}</Text>
                    <Pressable
                      style={[s.primaryBtn, { marginVertical: 6 }]}
                      onPress={() => setTeacherQuizSent((v) => !v)}
                    >
                      <Text style={s.primaryBtnText}>
                        {teacherQuizSent ? `✓ ${t.sentToClass}` : `↑ ${t.sendToClass}`}
                      </Text>
                    </Pressable>
                    <Text style={s.body}>
                      {t.doneLabel}: {teacherQuizSent ? `${TEACHER_QUIZ_SEED.doneCount}/42` : "0/42"} · {t.classAvgLabel}:{" "}
                      {teacherQuizSent ? `${TEACHER_QUIZ_SEED.classAverage}%` : "—"}
                    </Text>
                    {teacherQuizSent && (
                      <View style={s.diagItem}>
                        <Text style={{ fontWeight: "700", color: "#b86b11" }}>
                          ⚠ {TEACHER_QUIZ_SEED.weakSpot}
                        </Text>
                      </View>
                    )}
                  </View>

                  <View style={s.card}>
                    <Text style={s.cardTitle}>{t.commonGapsTitle}</Text>
                    {reasoningGaps.length === 0 ? (
                      <Text style={s.muted}>No lab reasoning gaps flagged across student submissions.</Text>
                    ) : (
                      reasoningGaps.slice(0, 4).map((gap) => (
                        <View key={`${gap.experimentCode}-${gap.topic}`} style={s.trialRow}>
                          <View style={{ flex: 1 }}>
                            <Text style={s.kicker}>{gap.experimentCode}</Text>
                            <Text style={{ fontSize: 13, fontWeight: "600" }}>{gap.topic}</Text>
                          </View>
                          <Text style={{ fontWeight: "800", color: "#b86b11", fontSize: 12 }}>
                            {gap.missCount} report(s)
                          </Text>
                        </View>
                      ))
                    )}
                  </View>

                  <View style={s.card}>
                    <Text style={s.cardTitle}>{t.tabLabLog}</Text>
                    {allStudentReports.slice(0, 4).map((rep) => (
                      <View key={rep.id} style={s.trialRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontWeight: "700", fontSize: 13 }}>
                            {rep.learnerName} · {rep.experimentCode}
                          </Text>
                          <Text style={s.muted}>
                            {rep.summary.validTrials}/{rep.summary.totalTrials} valid · {rep.feedback?.overallGrade ?? "Logged"}
                          </Text>
                        </View>
                        <Text style={{ fontWeight: "700", fontSize: 12, color: rep.synced ? "#136d47" : "#b86b11" }}>
                          {rep.synced ? t.syncedBadge : t.queuedBadge}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {profileSubView === "account" && (
                <>
                  <View style={s.card}>
                    <Text style={s.cardTitle}>{t.languageTitle}</Text>
                    {renderLanguageDropdown({ fullWidth: true })}
                  </View>

                  <View style={s.card}>
                    <Text style={s.cardTitle}>Offline Sync &amp; Low-Data</Text>
                    <Text style={{ fontSize: 13, fontWeight: "700", color: online ? "#136d47" : "#b86b11" }}>
                      {online ? t.onlineLabel : t.offlineModeLabel} · {activeAccount.offlineQueue.length}
                    </Text>
                    {activeAccount.offlineQueue.length > 0 && (
                      <Text style={s.muted}>
                        Pending: {activeAccount.offlineQueue.map((q) => q.label).slice(0, 3).join(" · ")}
                      </Text>
                    )}
                    <View style={s.rowWrap}>
                      <Pressable style={s.secondaryBtn} onPress={() => setOnline((v) => !v)}>
                        <Text style={s.secondaryBtnText}>
                          {online ? "Go Offline" : "Go Online"}
                        </Text>
                      </Pressable>
                      <Pressable style={s.secondaryBtn} onPress={handleSyncQueue}>
                        <Text style={s.secondaryBtnText}>{t.syncNow}</Text>
                      </Pressable>
                      <Pressable
                        style={lowDataMode ? s.primaryBtn : s.secondaryBtn}
                        onPress={() => setLowDataMode((v) => !v)}
                      >
                        <Text style={lowDataMode ? s.primaryBtnText : s.secondaryBtnText}>
                          {lowDataMode ? t.lowDataOn : t.lowDataOff}
                        </Text>
                      </Pressable>
                    </View>
                  </View>

                  <View style={s.card}>
                    <Text style={s.cardTitle}>Saved Lab Reports ({activeAccount.reports.length})</Text>
                    {activeAccount.reports.length === 0 ? (
                      <Text style={s.muted}>No saved lab reports yet.</Text>
                    ) : (
                      activeAccount.reports.slice(0, 4).map((rep) => (
                        <View key={rep.id} style={s.trialRow}>
                          <View style={{ flex: 1 }}>
                            <Text style={{ fontWeight: "700", fontSize: 13 }}>
                              {rep.experimentCode} · {rep.experimentTitle}
                            </Text>
                            <Text style={s.muted}>
                              {rep.summary.validTrials}/{rep.summary.totalTrials} valid · {rep.feedback?.overallGrade ?? "Logged"}
                            </Text>
                          </View>
                          <Text style={{ fontWeight: "700", fontSize: 12, color: rep.synced ? "#136d47" : "#b86b11" }}>
                            {rep.synced ? "● Synced" : "▲ Queued"}
                          </Text>
                        </View>
                      ))
                    )}
                  </View>

                  <View style={s.card}>
                    <Text style={s.cardTitle}>Switch Account / Role</Text>
                    {accounts.map((acc) => (
                      <Pressable
                        key={acc.id}
                        style={[s.optionRow, acc.id === activeAccount.id && s.optionRowActive]}
                        onPress={() => {
                          setActiveId(acc.id);
                          setTab("home");
                        }}
                      >
                        <Text style={{ fontWeight: "700" }}>
                          {acc.displayName} ({acc.role}) — {acc.xp} XP · {acc.completedExperimentIds.length} labs
                        </Text>
                      </Pressable>
                    ))}
                  </View>

                  <View style={s.card}>
                    <Text style={s.cardTitle}>Create 0 XP Student Account</Text>
                    <TextInput
                      style={s.input}
                      value={newStudentName}
                      onChangeText={setNewStudentName}
                      placeholder="Student name..."
                      placeholderTextColor="#6b726c"
                    />
                    <Pressable
                      style={s.primaryBtn}
                      onPress={() => {
                        if (!newStudentName.trim()) return;
                        const created = createFreshStudentAccount(newStudentName, "CBC", "S.2 East");
                        setAccounts((p) => [...p, created]);
                        setActiveId(created.id);
                        setNewStudentName("");
                        setTab("home");
                      }}
                    >
                      <Text style={s.primaryBtnText}>Create 0 XP account</Text>
                    </Pressable>
                  </View>

                  <View style={s.card}>
                    <Text style={s.cardTitle}>Lab Leaderboard</Text>
                    {leaderboard.slice(0, 5).map((entry, idx) => (
                      <View key={entry.userId} style={s.trialRow}>
                        <Text style={{ fontWeight: entry.isCurrentUser ? "800" : "600" }}>
                          #{idx + 1} {entry.displayName}
                        </Text>
                        <Text style={{ fontWeight: "800", color: "#136d47" }}>{entry.xp} XP</Text>
                      </View>
                    ))}
                  </View>
                </>
              )}
            </>
          )}
        </ScrollView>
      )}

      {/* 5-TAB BOTTOM BAR (Screenshots 1 & 2) */}
      <View style={s.bottomBar}>
        {(
          [
            ["home", t.navLearning, "⌂"],
            ["library", t.navLibrary, "📖"],
            ["assessments", t.navAssessments, "☑"],
            ["tutor", t.navStudyHelp, "💬"],
            ["profile", t.navProfile, "👤"],
          ] as Array<[BottomTab, string, string]>
        ).map(([key, label, icon]) => (
          <Pressable key={key} style={s.bottomTab} onPress={() => setTab(key)}>
            <Text style={{ fontSize: 16, color: tab === key ? "#136d47" : "#6b726c" }}>{icon}</Text>
            <Text style={[s.bottomLabel, tab === key && s.bottomLabelActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {/* MISTAKE BANK MODAL */}
      <Modal visible={showMistakesModal} transparent animationType="slide">
        <View style={s.modalBackdrop}>
          <View style={s.modalCard}>
            <View style={s.sectionRow}>
              <Text style={s.cardTitle}>Mistake Bank ({unfixedCount} to fix)</Text>
              <Pressable onPress={() => setShowMistakesModal(false)}>
                <Text style={{ fontWeight: "800", color: "#136d47" }}>Close</Text>
              </Pressable>
            </View>
            <ScrollView style={{ maxHeight: 400 }}>
              {mistakes.map((m) => (
                <View key={m.id} style={[s.card, { marginBottom: 10 }]}>
                  <Text style={s.kicker}>{m.subject}</Text>
                  <Text style={{ fontWeight: "700", fontSize: 14 }}>{m.question}</Text>
                  <Text style={s.muted}>{m.correction}</Text>
                  <Pressable
                    style={m.fixed ? s.primaryBtn : s.secondaryBtn}
                    onPress={() =>
                      setMistakes((prev) =>
                        prev.map((x) => (x.id === m.id ? { ...x, fixed: !x.fixed } : x))
                      )
                    }
                  >
                    <Text style={m.fixed ? s.primaryBtnText : s.secondaryBtnText}>
                      {m.fixed ? "✓ Fixed" : "Mark fixed"}
                    </Text>
                  </Pressable>
                </View>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* FLASHCARDS MODAL */}
      <Modal visible={showFlashcardsModal} transparent animationType="slide">
        <View style={s.modalBackdrop}>
          <View style={s.modalCard}>
            <View style={s.sectionRow}>
              <Text style={s.cardTitle}>
                Flashcards ({flashIdx + 1}/{flashcards.length})
              </Text>
              <Pressable onPress={() => setShowFlashcardsModal(false)}>
                <Text style={{ fontWeight: "800", color: "#136d47" }}>Close</Text>
              </Pressable>
            </View>
            {flashcards[flashIdx] && (
              <Pressable
                style={[s.card, { minHeight: 160, justifyContent: "center", alignItems: "center" }]}
                onPress={() => setFlashFlipped((f) => !f)}
              >
                <Text style={s.kicker}>{flashcards[flashIdx].subject}</Text>
                <Text style={{ fontWeight: "800", fontSize: 16, textAlign: "center", marginTop: 8 }}>
                  {flashFlipped ? flashcards[flashIdx].back : flashcards[flashIdx].front}
                </Text>
                <Text style={[s.muted, { marginTop: 12 }]}>
                  {flashFlipped ? "Tap to flip back" : "Tap to reveal answer"}
                </Text>
              </Pressable>
            )}
            <View style={[s.rowWrap, { justifyContent: "space-between", marginTop: 12 }]}>
              <Pressable
                style={s.secondaryBtn}
                onPress={() => {
                  setFlashFlipped(false);
                  setFlashIdx((i) => (i - 1 + flashcards.length) % flashcards.length);
                }}
              >
                <Text style={s.secondaryBtnText}>Previous</Text>
              </Pressable>
              <Pressable
                style={s.primaryBtn}
                onPress={() => {
                  setFlashFlipped(false);
                  setFlashIdx((i) => (i + 1) % flashcards.length);
                }}
              >
                <Text style={s.primaryBtnText}>Next card</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {renderLanguageModal()}
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F7F7F2" },
  page: { padding: 16, gap: 14 },
  quizToast: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7e1",
    borderRadius: 14,
    padding: 12,
  },
  toastCheck: {
    width: 30,
    height: 30,
    borderRadius: 999,
    backgroundColor: "#e6f4ee",
    alignItems: "center",
    justifyContent: "center",
  },
  homeHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  avatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 999,
    backgroundColor: "#dcf0ec",
    alignItems: "center",
    justifyContent: "center",
  },
  xpPill: {
    backgroundColor: "#fdf3e1",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  heroCard: {
    backgroundColor: "#136D47",
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  heroIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  heroEyebrow: {
    fontSize: 10,
    fontWeight: "700",
    color: "rgba(255,255,255,0.8)",
    letterSpacing: 0.7,
  },
  heroTitle: { fontSize: 16, fontWeight: "800", color: "#ffffff", marginTop: 2 },
  heroBarTrack: {
    height: 6,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.22)",
    overflow: "hidden",
  },
  heroBarFill: { height: "100%", backgroundColor: "#ffffff", borderRadius: 999 },
  heroFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  resumeBtn: {
    backgroundColor: "#ffffff",
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 999,
  },
  gridTwo: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  quickCard: {
    width: "48%",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7e1",
    borderRadius: 16,
    padding: 13,
    gap: 6,
  },
  quickBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  quickTitle: { fontSize: 14, fontWeight: "800", color: "#161e19" },
  quickSub: { fontSize: 12, color: "#6b726c" },
  sectionRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sectionHeading: { fontSize: 16, fontWeight: "800", color: "#161e19" },
  sectionLink: { fontSize: 13, fontWeight: "700", color: "#136d47" },
  labThumbCard: {
    width: "48%",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7e1",
    borderRadius: 16,
    padding: 12,
    gap: 6,
  },
  labThumbArt: {
    height: 62,
    borderRadius: 10,
    backgroundColor: "#dcf0ec",
    alignItems: "center",
    justifyContent: "center",
  },
  gridThree: { flexDirection: "row", gap: 10 },
  subjectCard: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7e1",
    borderRadius: 16,
    padding: 11,
    gap: 6,
  },
  subjectSquare: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  subjBarTrack: { height: 5, borderRadius: 999, backgroundColor: "#eceee8", overflow: "hidden" },
  subjBarFill: { height: "100%", borderRadius: 999 },
  bottomBar: {
    height: 62,
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e5e7e1",
    flexDirection: "row",
    alignItems: "center",
  },
  bottomTab: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2 },
  bottomLabel: { fontSize: 10, color: "#6b726c", fontWeight: "600" },
  bottomLabelActive: { color: "#136d47", fontWeight: "800" },
  tutorHeader: {
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7e1",
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tutorBody: { padding: 18, gap: 14, flexGrow: 1 },
  tutorPromptRow: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7e1",
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  tutorTag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  userBubble: {
    backgroundColor: "#2c302c",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    maxWidth: "82%",
  },
  tutorComposerWrap: { padding: 12, backgroundColor: "#F7F7F2" },
  tutorInputPill: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7e1",
    borderRadius: 999,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  tutorSendBtn: {
    width: 34,
    height: 34,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
  },
  labBanner: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  labBackBtn: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  labIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  labBannerTitle: { color: "#ffffff", fontSize: 16, fontWeight: "800" },
  labBannerSub: { color: "rgba(255,255,255,0.86)", fontSize: 12, marginTop: 2 },
  underlineTabs: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7e1",
  },
  underlineTabItem: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderBottomWidth: 2.5,
    borderBottomColor: "transparent",
  },
  underlineTabText: { fontSize: 13, fontWeight: "600", color: "#6b726c" },
  underlineTabTextActive: { color: "#161e19", fontWeight: "800" },
  magnetStage: { alignItems: "center", gap: 10, paddingVertical: 8 },
  magnetIconWrap: {
    width: 54,
    height: 54,
    borderRadius: 999,
    backgroundColor: "#f7f7f2",
    borderWidth: 1,
    borderColor: "#e5e7e1",
    alignItems: "center",
    justifyContent: "center",
  },
  trayBox: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    backgroundColor: "#efe5cf",
    borderWidth: 1,
    borderColor: "#d7c9a8",
    borderRadius: 12,
    padding: 10,
    justifyContent: "center",
  },
  trayChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7e1",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  trayDisc: { width: 12, height: 12, borderRadius: 999 },
  tubeStage: { alignItems: "center", gap: 10, paddingTop: 6 },
  tubeOuter: {
    width: 34,
    height: 112,
    borderWidth: 2,
    borderColor: "#334155",
    borderBottomLeftRadius: 17,
    borderBottomRightRadius: 17,
    justifyContent: "flex-end",
    overflow: "hidden",
    backgroundColor: "#f8fafc",
  },
  tubeFill: { width: "100%", height: "62%" },
  resultBox: {
    width: "100%",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7e1",
    borderRadius: 10,
    padding: 10,
  },
  pillIndigo: {
    alignSelf: "flex-start",
    backgroundColor: "#eef2ff",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  pillEmerald: {
    alignSelf: "flex-start",
    backgroundColor: "#e6f4ee",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  pillLavender: {
    alignSelf: "flex-start",
    backgroundColor: "#f1ecfa",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  chipBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7e1",
  },
  chipBtnActive: { backgroundColor: "#e6f4ee", borderColor: "#136d47" },
  dot: { width: 9, height: 9, borderRadius: 999 },
  floatingAskPill: {
    position: "absolute",
    right: 18,
    bottom: 20,
    backgroundColor: "#136d47",
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  parentCircle: {
    width: 118,
    height: 118,
    borderRadius: 999,
    borderWidth: 10,
    borderColor: "#136d47",
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 22, fontWeight: "800", color: "#161e19" },
  kicker: { fontSize: 11, fontWeight: "700", color: "#136d47", textTransform: "uppercase" },
  body: { fontSize: 14, color: "#161e19", marginTop: 2 },
  muted: { fontSize: 13, color: "#6b726c", marginTop: 2 },
  card: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7e1",
    borderRadius: 16,
    padding: 15,
    gap: 8,
  },
  cardTitle: { fontSize: 16, fontWeight: "800", color: "#161e19" },
  readoutCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7e1",
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  readoutVal: { fontSize: 22, fontWeight: "800", color: "#161e19", marginTop: 2 },
  input: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7e1",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#161e19",
  },
  rowWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  filterBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7e1",
  },
  filterBtnActive: { backgroundColor: "#136d47", borderColor: "#136d47" },
  filterText: { fontSize: 12, fontWeight: "700", color: "#161e19" },
  filterTextActive: { color: "#ffffff" },
  primaryBtn: {
    backgroundColor: "#136d47",
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  primaryBtnText: { color: "#ffffff", fontWeight: "700", fontSize: 13 },
  secondaryBtn: {
    backgroundColor: "#f1f1ec",
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  secondaryBtnText: { color: "#161e19", fontWeight: "700", fontSize: 13 },
  dangerBtn: {
    backgroundColor: "#fee2e2",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
  },
  dangerBtnText: { color: "#b91c1c", fontWeight: "700", fontSize: 12 },
  diagItem: {
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#fdf3e1",
    marginTop: 6,
  },
  trialRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7e1",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  optionRow: {
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e5e7e1",
    marginTop: 6,
  },
  optionRowActive: { backgroundColor: "#e6f4ee", borderColor: "#136d47" },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(22,30,25,0.45)",
    justifyContent: "center",
    padding: 16,
  },
  modalCard: {
    backgroundColor: "#F7F7F2",
    borderRadius: 18,
    padding: 16,
    gap: 10,
  },
  langDropdownBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7e1",
  },
  langDropdownBtnCompact: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 999,
  },
  langDropdownBtnLight: {
    backgroundColor: "rgba(255,255,255,0.18)",
    borderColor: "rgba(255,255,255,0.35)",
  },
  langDropdownText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#161e19",
  },
  langDropdownChevron: {
    fontSize: 11,
    fontWeight: "800",
    color: "#6b726c",
  },
});
