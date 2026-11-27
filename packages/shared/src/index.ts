export type Curriculum = "CBC" | "8-4-4";
export type LearnerLevel = "primary" | "junior_secondary" | "senior_secondary";
export type UserRole = "student" | "teacher" | "school_admin" | "guardian" | "sponsor" | "content_reviewer" | "admin";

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
  durationMinutes: number;
};
