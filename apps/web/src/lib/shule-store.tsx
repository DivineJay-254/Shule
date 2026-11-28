"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  aggregateReasoningGaps,
  buildLeaderboard,
  createFreshStudentAccount,
  DEMO_ACCOUNTS,
  evaluateNewBadges,
  EXPERIMENTS_CATALOG,
  getShuleTranslations,
  INITIAL_FLASHCARDS,
  INITIAL_MISTAKE_BANK,
  SEED_ASSIGNMENTS,
  type FlashcardItem,
  type LabReportSnapshot,
  type LeaderboardEntry,
  type MistakeItem,
  type OfflineQueueItem,
  type PracticalAssignment,
  type ReasoningGapSummary,
  type ShuleDictionary,
  type ShuleLanguage,
  type UserAccount,
} from "@shule/shared";
import { supabase } from "@/lib/supabase";

export type QuizResultBanner = {
  scorePercent: number;
  title: string;
  subject: string;
  markedAt: string;
};

type ShuleContextValue = {
  accounts: UserAccount[];
  activeAccount: UserAccount;
  isOnline: boolean;
  simulatedOffline: boolean;
  toggleSimulatedOffline: () => void;
  lowDataMode: boolean;
  toggleLowDataMode: () => void;
  reducedMotion: boolean;
  toggleReducedMotion: () => void;
  language: ShuleLanguage;
  setLanguage: (lang: ShuleLanguage) => void;
  t: ShuleDictionary;
  switchAccount: (accountId: string) => void;
  createStudentAccount: (name: string, curriculum: "CBC" | "8-4-4", gradeLabel: string) => void;
  resetActiveAccountProgress: () => void;
  submitLabReport: (report: LabReportSnapshot) => Promise<{ synced: boolean }>;
  recordQuizResult: (params: {
    xp: number;
    label: string;
    scorePercent: number;
    title: string;
    subject: string;
    newMistakes?: Omit<MistakeItem, "id" | "fixed" | "createdAt">[];
  }) => void;
  recordQuizXp: (xp: number, label: string) => void;
  syncOfflineQueue: () => Promise<number>;
  lastSyncedLabel: string;
  leaderboard: LeaderboardEntry[];
  allStudentReports: LabReportSnapshot[];
  assignments: PracticalAssignment[];
  createAssignment: (input: {
    experimentId: string;
    experimentCode: string;
    title: string;
    paperCode?: "231/3" | "232/3" | "233/3";
    dueLabel: string;
    instructions: string;
  }) => void;
  reasoningGaps: ReasoningGapSummary[];
  mistakeBank: MistakeItem[];
  toggleMistakeFixed: (id: string) => void;
  flashcards: FlashcardItem[];
  toggleFlashcardMastered: (id: string) => void;
  teacherQuizSent: boolean;
  setTeacherQuizSent: (sent: boolean) => void;
  lastQuizResult: QuizResultBanner | null;
  dismissQuizBanner: () => void;
};

const STORAGE_ACCOUNTS_KEY = "shule_v3_accounts";
const STORAGE_ACTIVE_KEY = "shule_v3_active_account";
const STORAGE_PREFS_KEY = "shule_v3_prefs";
const STORAGE_ASSIGNMENTS_KEY = "shule_v3_assignments";
const STORAGE_MISTAKES_KEY = "shule_v3_mistakes";
const STORAGE_FLASHCARDS_KEY = "shule_v3_flashcards";

const ShuleContext = createContext<ShuleContextValue | null>(null);

export function ShuleStoreProvider({ children }: { children: React.ReactNode }) {
  const [accounts, setAccounts] = useState<UserAccount[]>(DEMO_ACCOUNTS);
  const [activeId, setActiveId] = useState<string>(DEMO_ACCOUNTS[0].id);
  const [browserOnline, setBrowserOnline] = useState<boolean>(true);
  const [simulatedOffline, setSimulatedOffline] = useState<boolean>(false);
  const [lowDataMode, setLowDataMode] = useState<boolean>(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);
  const [language, setLanguageState] = useState<ShuleLanguage>("en");
  const [assignments, setAssignments] = useState<PracticalAssignment[]>(SEED_ASSIGNMENTS);
  const [mistakeBank, setMistakeBank] = useState<MistakeItem[]>(INITIAL_MISTAKE_BANK);
  const [flashcards, setFlashcards] = useState<FlashcardItem[]>(INITIAL_FLASHCARDS);
  const [teacherQuizSent, setTeacherQuizSent] = useState<boolean>(true);
  const [lastSyncedLabel, setLastSyncedLabel] = useState<string>("Synced 2 hours ago");
  const [lastQuizResult, setLastQuizResult] = useState<QuizResultBanner | null>({
    scorePercent: 86,
    title: "Food tests quiz",
    subject: "Biology",
    markedAt: "marked just now",
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedAccounts = localStorage.getItem(STORAGE_ACCOUNTS_KEY);
      const savedActive = localStorage.getItem(STORAGE_ACTIVE_KEY);
      const savedPrefs = localStorage.getItem(STORAGE_PREFS_KEY);
      const savedAssignments = localStorage.getItem(STORAGE_ASSIGNMENTS_KEY);
      const savedMistakes = localStorage.getItem(STORAGE_MISTAKES_KEY);
      const savedFlashcards = localStorage.getItem(STORAGE_FLASHCARDS_KEY);

      if (savedAccounts) {
        const parsed = JSON.parse(savedAccounts) as UserAccount[];
        if (Array.isArray(parsed) && parsed.length > 0) setAccounts(parsed);
      }
      if (savedActive) setActiveId(savedActive);
      if (savedPrefs) {
        const p = JSON.parse(savedPrefs) as {
          lowDataMode?: boolean;
          reducedMotion?: boolean;
          simulatedOffline?: boolean;
          teacherQuizSent?: boolean;
          language?: ShuleLanguage;
        };
        if (typeof p.lowDataMode === "boolean") setLowDataMode(p.lowDataMode);
        if (typeof p.reducedMotion === "boolean") setReducedMotion(p.reducedMotion);
        if (typeof p.simulatedOffline === "boolean") setSimulatedOffline(p.simulatedOffline);
        if (typeof p.teacherQuizSent === "boolean") setTeacherQuizSent(p.teacherQuizSent);
        if (p.language === "en" || p.language === "sw" || p.language === "ar") {
          setLanguageState(p.language);
        }
      } else if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
        setReducedMotion(true);
      }
      if (savedAssignments) {
        const parsedA = JSON.parse(savedAssignments) as PracticalAssignment[];
        if (Array.isArray(parsedA) && parsedA.length > 0) setAssignments(parsedA);
      }
      if (savedMistakes) {
        const parsedM = JSON.parse(savedMistakes) as MistakeItem[];
        if (Array.isArray(parsedM) && parsedM.length > 0) setMistakeBank(parsedM);
      }
      if (savedFlashcards) {
        const parsedF = JSON.parse(savedFlashcards) as FlashcardItem[];
        if (Array.isArray(parsedF) && parsedF.length > 0) setFlashcards(parsedF);
      }
    } catch {
      // ignore storage errors
    }
    setBrowserOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    setHydrated(true);

    const onOnline = () => setBrowserOnline(true);
    const onOffline = () => setBrowserOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
      localStorage.setItem(STORAGE_ACTIVE_KEY, activeId);
      localStorage.setItem(
        STORAGE_PREFS_KEY,
        JSON.stringify({ lowDataMode, reducedMotion, simulatedOffline, teacherQuizSent, language })
      );
      localStorage.setItem(STORAGE_ASSIGNMENTS_KEY, JSON.stringify(assignments));
      localStorage.setItem(STORAGE_MISTAKES_KEY, JSON.stringify(mistakeBank));
      localStorage.setItem(STORAGE_FLASHCARDS_KEY, JSON.stringify(flashcards));
    } catch {
      // ignore quota errors
    }
  }, [
    accounts,
    activeId,
    lowDataMode,
    reducedMotion,
    simulatedOffline,
    teacherQuizSent,
    language,
    assignments,
    mistakeBank,
    flashcards,
    hydrated,
  ]);

  useEffect(() => {
    if (!hydrated || typeof document === "undefined") return;
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language, hydrated]);

  const isOnline = browserOnline && !simulatedOffline;

  const activeAccount = useMemo(
    () => accounts.find((a) => a.id === activeId) ?? accounts[0],
    [accounts, activeId]
  );

  const toggleSimulatedOffline = useCallback(() => setSimulatedOffline((v) => !v), []);
  const toggleLowDataMode = useCallback(() => setLowDataMode((v) => !v), []);
  const toggleReducedMotion = useCallback(() => setReducedMotion((v) => !v), []);
  const setLanguage = useCallback((lang: ShuleLanguage) => setLanguageState(lang), []);
  const switchAccount = useCallback((accountId: string) => setActiveId(accountId), []);
  const t = useMemo(() => getShuleTranslations(language), [language]);

  const createStudentAccount = useCallback(
    (name: string, curriculum: "CBC" | "8-4-4", gradeLabel: string) => {
      const created = createFreshStudentAccount(name, curriculum, gradeLabel);
      setAccounts((prev) => [...prev, created]);
      setActiveId(created.id);
    },
    []
  );

  const resetActiveAccountProgress = useCallback(() => {
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === activeAccount.id
          ? {
              ...acc,
              xp: 0,
              streakDays: 0,
              completedExperimentIds: [],
              badges: [],
              reports: [],
              offlineQueue: [],
            }
          : acc
      )
    );
    setLastQuizResult(null);
  }, [activeAccount.id]);

  const tryRemoteSync = useCallback(
    async (report: LabReportSnapshot): Promise<boolean> => {
      if (!isOnline || !supabase) return false;
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const userId = sessionData.session?.user?.id;
        if (!userId) return false;
        const { error } = await supabase.from("lab_reports").insert({
          learner_id: userId,
          experiment_key: report.experimentId,
          observations: report.observations,
          results: {
            trials: report.trials,
            summary: report.summary,
            reasoningScore: report.reasoningScore,
            safetyIncidentsCount: report.safetyIncidentsCount,
            feedback: report.feedback,
          },
          is_simulated: true,
        });
        return !error;
      } catch {
        return false;
      }
    },
    [isOnline]
  );

  const submitLabReport = useCallback(
    async (report: LabReportSnapshot): Promise<{ synced: boolean }> => {
      const remoteOk = await tryRemoteSync(report);
      const finalReport: LabReportSnapshot = { ...report, synced: remoteOk };

      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id !== activeAccount.id) return acc;
          const completedSet = new Set(acc.completedExperimentIds);
          completedSet.add(report.experimentId);
          const completedIds = Array.from(completedSet);
          const nextBadges = evaluateNewBadges(acc.badges, finalReport, completedIds.length);
          const nextQueue: OfflineQueueItem[] = remoteOk
            ? acc.offlineQueue
            : [
                {
                  id: `q-${report.id}`,
                  kind: "lab_report",
                  payloadId: report.id,
                  label: `${report.experimentCode}: ${report.summary.validTrials} clean trials`,
                  createdAt: report.submittedAt,
                  attempts: 1,
                },
                ...acc.offlineQueue,
              ];

          return {
            ...acc,
            xp: acc.xp + report.xpEarned,
            streakDays: Math.max(1, acc.streakDays),
            completedExperimentIds: completedIds,
            badges: nextBadges,
            reports: [finalReport, ...acc.reports],
            offlineQueue: nextQueue,
          };
        })
      );

      return { synced: remoteOk };
    },
    [activeAccount.id, tryRemoteSync]
  );

  const recordQuizResult = useCallback(
    (params: {
      xp: number;
      label: string;
      scorePercent: number;
      title: string;
      subject: string;
      newMistakes?: Omit<MistakeItem, "id" | "fixed" | "createdAt">[];
    }) => {
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id !== activeAccount.id) return acc;
          const queueItem: OfflineQueueItem = {
            id: `q-quiz-${Date.now()}`,
            kind: "quiz_attempt",
            payloadId: `quiz-${Date.now()}`,
            label: params.label,
            createdAt: new Date().toISOString(),
            attempts: 0,
          };
          return {
            ...acc,
            xp: acc.xp + params.xp,
            streakDays: Math.max(1, acc.streakDays),
            offlineQueue: isOnline && supabase ? acc.offlineQueue : [queueItem, ...acc.offlineQueue],
          };
        })
      );
      setLastQuizResult({
        scorePercent: params.scorePercent,
        title: params.title,
        subject: params.subject,
        markedAt: "marked just now",
      });
      if (params.newMistakes && params.newMistakes.length > 0) {
        const additions: MistakeItem[] = params.newMistakes.map((m, idx) => ({
          ...m,
          id: `m-quiz-${Date.now()}-${idx}`,
          fixed: false,
          createdAt: new Date().toISOString(),
        }));
        setMistakeBank((prev) => [...additions, ...prev]);
      }
    },
    [activeAccount.id, isOnline]
  );

  const recordQuizXp = useCallback(
    (xp: number, label: string) => {
      recordQuizResult({
        xp,
        label,
        scorePercent: 86,
        title: label,
        subject: "Biology",
      });
    },
    [recordQuizResult]
  );

  const syncOfflineQueue = useCallback(async (): Promise<number> => {
    if (!isOnline) return 0;
    const targetAcc = activeAccount;
    let syncedCount = 0;
    const remaining: OfflineQueueItem[] = [];
    const syncedReportIds = new Set<string>();

    for (const item of targetAcc.offlineQueue) {
      if (item.kind === "lab_report") {
        const rep = targetAcc.reports.find((r) => r.id === item.payloadId);
        if (rep && supabase) {
          const ok = await tryRemoteSync(rep);
          if (ok) {
            syncedCount++;
            syncedReportIds.add(rep.id);
            continue;
          }
        }
        if (!supabase) {
          syncedCount++;
          if (rep) syncedReportIds.add(rep.id);
          continue;
        }
      } else if (!supabase) {
        syncedCount++;
        continue;
      }
      remaining.push({ ...item, attempts: item.attempts + 1 });
    }

    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === targetAcc.id
          ? {
              ...acc,
              reports: acc.reports.map((r) =>
                syncedReportIds.has(r.id) ? { ...r, synced: true } : r
              ),
              offlineQueue: remaining,
            }
          : acc
      )
    );
    setLastSyncedLabel("Synced just now");
    return syncedCount;
  }, [activeAccount, isOnline, tryRemoteSync]);

  const createAssignment = useCallback(
    (input: {
      experimentId: string;
      experimentCode: string;
      title: string;
      paperCode?: "231/3" | "232/3" | "233/3";
      dueLabel: string;
      instructions: string;
    }) => {
      const created: PracticalAssignment = {
        id: `assign-${Date.now().toString(36)}`,
        experimentId: input.experimentId,
        experimentCode: input.experimentCode,
        title: input.title,
        paperCode: input.paperCode,
        dueLabel: input.dueLabel.trim() || "This Week",
        instructions:
          input.instructions.trim() ||
          "Record 3 trials, flag any anomalies, and complete post-lab reasoning.",
        assignedBy: activeAccount.displayName,
        createdAt: new Date().toISOString(),
      };
      setAssignments((prev) => [created, ...prev]);
    },
    [activeAccount.displayName]
  );

  const toggleMistakeFixed = useCallback((id: string) => {
    setMistakeBank((prev) => prev.map((m) => (m.id === id ? { ...m, fixed: !m.fixed } : m)));
  }, []);

  const toggleFlashcardMastered = useCallback((id: string) => {
    setFlashcards((prev) =>
      prev.map((f) => (f.id === id ? { ...f, mastered: !f.mastered } : f))
    );
  }, []);

  const dismissQuizBanner = useCallback(() => setLastQuizResult(null), []);

  const leaderboard = useMemo(() => {
    const savedStudent = accounts.find((a) => a.id === "student-amani");
    return buildLeaderboard(activeAccount, savedStudent);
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

  const value: ShuleContextValue = {
    accounts,
    activeAccount,
    isOnline,
    simulatedOffline,
    toggleSimulatedOffline,
    lowDataMode,
    toggleLowDataMode,
    reducedMotion,
    toggleReducedMotion,
    language,
    setLanguage,
    t,
    switchAccount,
    createStudentAccount,
    resetActiveAccountProgress,
    submitLabReport,
    recordQuizResult,
    recordQuizXp,
    syncOfflineQueue,
    lastSyncedLabel,
    leaderboard,
    allStudentReports,
    assignments,
    createAssignment,
    reasoningGaps,
    mistakeBank,
    toggleMistakeFixed,
    flashcards,
    toggleFlashcardMastered,
    teacherQuizSent,
    setTeacherQuizSent,
    lastQuizResult,
    dismissQuizBanner,
  };

  return <ShuleContext.Provider value={value}>{children}</ShuleContext.Provider>;
}

export function useShuleStore(): ShuleContextValue {
  const ctx = useContext(ShuleContext);
  if (!ctx) throw new Error("useShuleStore must be used inside ShuleStoreProvider");
  return ctx;
}
