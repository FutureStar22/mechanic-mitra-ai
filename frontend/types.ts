export type LanguagePreference = 'english' | 'hindi' | 'hinglish';

export enum JobCardStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
  CORRECTIONS_REQUESTED = 'CORRECTIONS_REQUESTED',
  REJECTED = 'REJECTED'
}

export enum CompetencyLevel {
  ATTEMPTED = 'ATTEMPTED',
  ASSESSED = 'ASSESSED',
  SUPERVISOR_VERIFIED = 'SUPERVISOR_VERIFIED'
}

export interface TestReading {
  parameter: string;
  measuredValue: string;
  standardValue: string;
  unit: string;
  isPass: boolean;
  status?: 'PASS' | 'FAIL' | 'FLAGGED_ABNORMAL' | 'SUPERSEDED' | 'PENDING_VERIFICATION';
  validationNote?: string;
  isWithdrawn?: boolean;
}

export interface JobCardRevision {
  revisionNumber: number;
  timestamp: string;
  authorName: string;
  authorRole: string;
  changeType: 'DOCUMENTATION_CORRECTION' | 'PHYSICAL_RETEST' | 'SUPERVISOR_RETURN' | 'SUPERVISOR_REVIEW' | 'SUPERVISOR_APPROVAL' | 'SUPERVISOR_REJECTION';
  summaryOfChanges: string;
  previousSnapshot: {
    vehicleReg: string;
    rootCause: string;
    suspectedFault?: string;
    recommendedActions: string[];
    partsRequired: string[];
    testReadings: TestReading[];
    diagnosticFindings: string[];
    status?: JobCardStatus;
  };
}

export interface JobCard {
  id: string;
  jobCardNumber: string;
  sessionId?: string;
  vehicleReg: string; // "Not Provided" if unknown
  vehicleModel: string;
  engineType: string;
  odometer: string;
  customerComplaint: string;
  assignedTechnician: string;
  technicianRole: string;
  creationDate: string;
  status: JobCardStatus;
  isSample?: boolean; // Distinguish demo/sample records from real AI sessions
  
  // Clear evidence separation
  userReportedObservations: string[];
  diagnosticFindings: string[]; // Structured observations and test results
  pendingChecks: string[];
  
  testReadings: TestReading[];
  
  suspectedFault: string; // e.g. "Suspected immobilizer transponder or power circuit fault"
  rootCause: string; // "Not Established" unless physically proven
  recommendedActions: string[];
  safetyCheckCompleted: boolean;
  partsRequired: string[]; // "Not Authorized" if fault unconfirmed
  
  revisions?: JobCardRevision[];
  
  supervisorSignOff?: {
    supervisorName: string;
    supervisorId: string;
    timestamp: string;
    decision: JobCardStatus;
    feedback: string;
    physicalVerificationConfirmed: boolean;
  };
  competencyMapped: string[];
}

export interface CompetencyItem {
  id: string;
  code: string;
  title: string;
  category: 'Electrical & Starting' | 'Fuel & Combustion' | 'Engine Mechanical' | 'Braking & Chassis' | 'Safety & Shop Protocol';
  level: CompetencyLevel;
  attemptsCount: number;
  lastJobCardId?: string;
  verifiedBy?: string;
  verifiedAt?: string;
  description: string;
  eli15Tip?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  latencyMs?: number;
}

export interface QuizQuestion {
  id: string;
  category: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  practicalTip: string;
  simpleExplanation: string;
}

export interface DiagnosticSessionState {
  sessionId: string;
  vehicle: {
    make?: string;
    model?: string;
    year?: string;
    variant?: string;
    fuelType?: string;
    engineDetails?: string;
    conflictingYears?: string[];
  };
  complaints: {
    primary?: string;
    secondary?: string[];
  };
  completedChecks: {
    check: string;
    observation: string;
    measurement?: string;
    status: 'pass' | 'fail' | 'inconclusive' | 'abnormal';
  }[];
  measurements: Record<string, string>;
  lastQuestionAsked?: string;
  pendingQuestion?: string;
  suspectedCauses: string[];
  safetyWarningsIssued: string[];
  supervisorEscalated: boolean;
  escalationReason?: string;
  isComplete: boolean;
  finalSummary?: string;
}

export interface WorkshopBackupPayload {
  schemaVersion: string;
  appIdentifier: 'mechanic-mitra-ai';
  exportTimestamp: string;
  exportedBy: string;
  data: {
    jobCards: JobCard[];
    competencies: CompetencyItem[];
  };
  checksumNotes: string;
}
