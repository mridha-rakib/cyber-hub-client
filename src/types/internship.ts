/**
 * Frontend-owned Internship contract types, hand-derived from the actual
 * backend implementation (`api/src/modules/internship`, verified against
 * API Contract v1.1 §9 and the Wave 0D-6 workflow registry) — not imported
 * cross-repo, not generated. Field names/shapes here must stay in sync with
 * the backend DTOs/response projections by hand.
 */

export type InternshipStatus = "DRAFT" | "PUBLISHED" | "CLOSED" | "ARCHIVED";
export type ApplicationStatus = "SUBMITTED" | "UNDER_REVIEW" | "ACCEPTED" | "REJECTED";
export type SubmissionStatus = "SUBMITTED" | "UNDER_REVIEW" | "APPROVED" | "REVISION_REQUIRED";
export type CompletionEligibility = "NOT_ELIGIBLE" | "ELIGIBLE";

export interface Internship {
  id: string;
  title: string;
  description: string;
  requirements: Record<string, unknown>;
  duration: Record<string, unknown>;
  status: InternshipStatus;
  stateVersion: number;
  completionCriteria: unknown[];
  publishedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  internshipId: string;
  title: string;
  description: string;
  orderNo: number;
  requirements: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface InternshipApplication {
  id: string;
  internshipId: string;
  userId: string;
  status: ApplicationStatus;
  stateVersion: number;
  applicationData: Record<string, unknown>;
  submittedAt: string;
  reviewStartedAt: string | null;
  reviewedAt: string | null;
  reviewerId: string | null;
  decisionReason: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface InternshipEnrollment {
  id: string;
  applicationId: string;
  internshipId: string;
  userId: string;
  completionEligibility: CompletionEligibility;
  eligibilityEvaluatedAt: string | null;
  eligibleAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskAssignment {
  id: string;
  enrollmentId: string;
  taskId: string;
  assignedByUserId: string;
  assignedAt: string;
  dueAt: string | null;
}

export interface Submission {
  id: string;
  taskId: string;
  taskAssignmentId: string;
  userId: string;
  status: SubmissionStatus;
  reviewerId: string | null;
  stateVersion: number;
  currentVersion: number;
  submittedAt: string;
  reviewStartedAt: string | null;
  approvedAt: string | null;
  reviewFeedback: string | null;
  createdAt: string;
  updatedAt: string;
}

/**
 * Wave 7Z: one evidence file attached to a submitted version (safe metadata
 * only; bytes come from API-FILE-002, which re-authorizes every download).
 */
export interface SubmissionAttachment {
  id: string;
  contentType: string;
  sizeBytes: number;
  fileName: string;
  createdAt: string;
}

export interface SubmissionVersion {
  id: string;
  submissionId: string;
  versionNo: number;
  evidenceText: string | null;
  evidenceMetadata: Record<string, unknown>;
  createdByUserId: string;
  createdAt: string;
  /** Wave 7Z: ATTACHED files of this version (absent from older API builds). */
  attachments?: SubmissionAttachment[];
}

/**
 * Wave 7Z Option B: a file uploaded before submission (API-FILE-001). It
 * stays private to the learner and is attached only when the submission or
 * resubmission that lists its id succeeds; unused uploads expire.
 */
export interface PendingEvidenceUpload {
  id: string;
  category: "LEARNER_EVIDENCE";
  attachmentStatus: "PENDING";
  parentType: "TASK_ASSIGNMENT";
  parentId: string;
  contentType: string;
  sizeBytes: number;
  fileName: string;
  createdAt: string;
  expiresAt: string;
}

/**
 * API-REV-002 (Wave 7P): the submission's existing fields plus its stored
 * versions, newest first. Same version rows as API-SUB-002.
 */
export interface SubmissionReviewRecord extends Submission {
  versions: SubmissionVersion[];
}

export interface SubmissionWithVersions {
  submission: Submission;
  versions: SubmissionVersion[];
}

export interface AcceptApplicationResult {
  application: InternshipApplication;
  enrollment: InternshipEnrollment;
}
