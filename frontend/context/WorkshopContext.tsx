import React, { createContext, useContext, useState, useEffect } from 'react';
import { JobCard, JobCardStatus, CompetencyItem, CompetencyLevel, LanguagePreference, TestReading, JobCardRevision, WorkshopBackupPayload } from '../types';
import { INITIAL_JOB_CARDS, INITIAL_COMPETENCIES, UI_TRANSLATIONS, validateReading } from '../constants';

interface WorkshopContextType {
  jobCards: JobCard[];
  competencies: CompetencyItem[];
  language: LanguagePreference;
  setLanguage: (lang: LanguagePreference) => void;
  isDark: boolean;
  setIsDark: (dark: boolean) => void;
  currentUser: {
    name: string;
    role: 'trainee' | 'technician' | 'supervisor';
    badge: string;
    id: string;
  };
  setCurrentUserRole: (role: 'trainee' | 'technician' | 'supervisor') => void;
  createJobCard: (jobCard: Omit<JobCard, 'id' | 'creationDate'>) => JobCard;
  updateJobCard: (id: string, updates: Partial<JobCard>) => void;
  updateStructuredJobCard: (params: {
    id: string;
    vehicleReg: string;
    suspectedFault: string;
    rootCause: string;
    recommendedActions: string[];
    partsRequired: string[];
    testReadings: TestReading[];
    changeSummary: string;
    changeType: 'DOCUMENTATION_CORRECTION' | 'PHYSICAL_RETEST';
  }) => void;
  resubmitJobCard: (id: string, traineeNotes: string) => void;
  supervisorSignOff: (params: {
    jobCardId: string;
    decision: JobCardStatus.APPROVED | JobCardStatus.REJECTED | JobCardStatus.CORRECTIONS_REQUESTED;
    feedback: string;
    supervisorName: string;
    supervisorId: string;
    physicalVerificationConfirmed: boolean;
  }) => { success: boolean; errorReason?: string };
  resetToDefaults: () => void;
  exportWorkshopBackup: () => void;
  importWorkshopBackup: (jsonContent: string) => { success: boolean; errorReason?: string; importedCount?: number };
  storageDiagnostics: {
    isUsingSeedData: boolean;
    jobCardsCount: number;
    competenciesCount: number;
    lastPersisted: string;
  };
  t: typeof UI_TRANSLATIONS['english'];
}

const WorkshopContext = createContext<WorkshopContextType | undefined>(undefined);

export const WorkshopProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<LanguagePreference>(() => {
    return (localStorage.getItem('mm_lang') as LanguagePreference) || 'english';
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    return localStorage.getItem('mm_theme') === 'dark';
  });

  // Track whether initial mount sourced state from localStorage or seed fallback
  const [isUsingSeedData, setIsUsingSeedData] = useState<boolean>(false);
  const [lastPersisted, setLastPersisted] = useState<string>(new Date().toISOString());

  // Safe Initialization: Treat valid existing localStorage as authoritative runtime state.
  // Use INITIAL_JOB_CARDS ONLY when no existing dataset is present or storage is empty.
  // Never perform job-specific overwrites that discard runtime revisions or supervisor feedback.
  const [jobCards, setJobCards] = useState<JobCard[]>(() => {
    try {
      const raw = localStorage.getItem('mm_job_cards');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Verify basic schema shape without destructive mutations
          const isValidArray = parsed.every(item => item && typeof item === 'object' && typeof item.id === 'string' && typeof item.jobCardNumber === 'string');
          if (isValidArray) {
            return parsed;
          }
        }
      }
      return INITIAL_JOB_CARDS;
    } catch (err) {
      console.warn('Malformed mm_job_cards in localStorage. Initializing with clean seed dataset.', err);
      return INITIAL_JOB_CARDS;
    }
  });

  const [competencies, setCompetencies] = useState<CompetencyItem[]>(() => {
    try {
      const raw = localStorage.getItem('mm_competencies');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const isValidArray = parsed.every(item => item && typeof item === 'object' && typeof item.id === 'string' && typeof item.code === 'string');
          if (isValidArray) {
            return parsed;
          }
        }
      }
      return INITIAL_COMPETENCIES;
    } catch (err) {
      console.warn('Malformed mm_competencies in localStorage. Initializing with clean seed dataset.', err);
      return INITIAL_COMPETENCIES;
    }
  });

  const [currentUser, setCurrentUser] = useState<{
    name: string;
    role: 'trainee' | 'technician' | 'supervisor';
    badge: string;
    id: string;
  }>({
    name: 'Rahul Verma',
    role: 'trainee',
    badge: 'ITI Trainee (MMV)',
    id: 'TRAINEE-MMV-402'
  });

  useEffect(() => {
    localStorage.setItem('mm_lang', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('mm_theme', isDark ? 'dark' : 'light');
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Synchronize state changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('mm_job_cards', JSON.stringify(jobCards));
      setLastPersisted(new Date().toISOString());
    } catch (e) {
      console.error('Failed to persist mm_job_cards to localStorage:', e);
    }
  }, [jobCards]);

  useEffect(() => {
    try {
      localStorage.setItem('mm_competencies', JSON.stringify(competencies));
    } catch (e) {
      console.error('Failed to persist mm_competencies to localStorage:', e);
    }
  }, [competencies]);

  const setCurrentUserRole = (role: 'trainee' | 'technician' | 'supervisor') => {
    if (role === 'supervisor') {
      setCurrentUser({
        name: 'Anil Kumar (Workshop Master)',
        role: 'supervisor',
        badge: 'Certified Master Technician & Supervisor',
        id: 'SUP-MM-004'
      });
    } else if (role === 'technician') {
      setCurrentUser({
        name: 'Priya Sharma',
        role: 'technician',
        badge: 'Junior Technician (Level 4)',
        id: 'TECH-MM-201'
      });
    } else {
      setCurrentUser({
        name: 'Rahul Verma',
        role: 'trainee',
        badge: 'ITI Trainee (MMV)',
        id: 'TRAINEE-MMV-402'
      });
    }
  };

  const createJobCard = (cardData: Omit<JobCard, 'id' | 'creationDate'>): JobCard => {
    const newCard: JobCard = {
      ...cardData,
      id: `jc-${Date.now().toString().slice(-4)}`,
      creationDate: new Date().toISOString(),
      userReportedObservations: cardData.userReportedObservations || [],
      pendingChecks: cardData.pendingChecks || [],
      revisions: cardData.revisions || []
    };
    setJobCards((prev) => [newCard, ...prev]);

    if (newCard.competencyMapped && newCard.competencyMapped.length > 0) {
      setCompetencies((prev) =>
        prev.map((c) => {
          if (newCard.competencyMapped.includes(c.code)) {
            return {
              ...c,
              attemptsCount: c.attemptsCount + 1,
              lastJobCardId: newCard.jobCardNumber,
              level: c.level === CompetencyLevel.SUPERVISOR_VERIFIED ? c.level : CompetencyLevel.ASSESSED
            };
          }
          return c;
        })
      );
    }

    return newCard;
  };

  const updateJobCard = (id: string, updates: Partial<JobCard>) => {
    setJobCards((prev) =>
      prev.map((card) => (card.id === id ? { ...card, ...updates } : card))
    );
  };

  const updateStructuredJobCard = (params: {
    id: string;
    vehicleReg: string;
    suspectedFault: string;
    rootCause: string;
    recommendedActions: string[];
    partsRequired: string[];
    testReadings: TestReading[];
    changeSummary: string;
    changeType: 'DOCUMENTATION_CORRECTION' | 'PHYSICAL_RETEST';
  }) => {
    setJobCards((prev) =>
      prev.map((card) => {
        if (card.id === params.id) {
          const previousSnapshot = {
            vehicleReg: card.vehicleReg,
            rootCause: card.rootCause,
            suspectedFault: card.suspectedFault,
            recommendedActions: [...card.recommendedActions],
            partsRequired: [...card.partsRequired],
            testReadings: JSON.parse(JSON.stringify(card.testReadings)),
            diagnosticFindings: [...card.diagnosticFindings],
            status: card.status
          };

          const newRevision: JobCardRevision = {
            revisionNumber: (card.revisions?.length || 0) + 1,
            timestamp: new Date().toISOString(),
            authorName: currentUser.name,
            authorRole: currentUser.role,
            changeType: params.changeType,
            summaryOfChanges: `Structured Fields Updated (Previous Status: ${card.status}): ${params.changeSummary}`,
            previousSnapshot
          };

          const validatedReadings = params.testReadings.map((r) => {
            if (r.isWithdrawn || r.status === 'SUPERSEDED') {
              return {
                ...r,
                isWithdrawn: true,
                status: 'SUPERSEDED' as const,
                isPass: false,
                validationNote: r.validationNote || 'WITHDRAWN / SUPERSEDED: Withdrawn from active diagnostic evidence.'
              };
            }

            if (r.status === 'PENDING_VERIFICATION' && (!r.measuredValue || r.measuredValue.trim() === '')) {
              return {
                ...r,
                isPass: false,
                status: 'PENDING_VERIFICATION' as const,
                validationNote: r.validationNote || 'Physical verification pending.'
              };
            }

            const val = validateReading(r.parameter, r.measuredValue, r.unit, r.status, r.isWithdrawn);
            return {
              ...r,
              isPass: val.isPass,
              status: val.status,
              validationNote: r.validationNote || val.validationNote
            };
          });

          return {
            ...card,
            vehicleReg: params.vehicleReg.trim() || 'Not Provided',
            suspectedFault: params.suspectedFault,
            rootCause: params.rootCause,
            recommendedActions: params.recommendedActions,
            partsRequired: params.partsRequired,
            testReadings: validatedReadings,
            status: JobCardStatus.SUBMITTED,
            revisions: [...(card.revisions || []), newRevision]
          };
        }
        return card;
      })
    );
  };

  const resubmitJobCard = (id: string, traineeNotes: string) => {
    setJobCards((prev) =>
      prev.map((card) => {
        if (card.id === id) {
          const timestamp = new Date().toISOString();
          const updatedFindings = [...card.diagnosticFindings];
          if (traineeNotes.trim()) {
            updatedFindings.push(`[Correction Note by ${currentUser.name} - ${new Date().toLocaleTimeString()}]: ${traineeNotes.trim()}`);
          }

          const previousSnapshot = {
            vehicleReg: card.vehicleReg,
            rootCause: card.rootCause,
            suspectedFault: card.suspectedFault,
            recommendedActions: [...card.recommendedActions],
            partsRequired: [...card.partsRequired],
            testReadings: JSON.parse(JSON.stringify(card.testReadings)),
            diagnosticFindings: [...card.diagnosticFindings],
            status: card.status
          };

          const newRevision: JobCardRevision = {
            revisionNumber: (card.revisions?.length || 0) + 1,
            timestamp,
            authorName: currentUser.name,
            authorRole: currentUser.role,
            changeType: 'DOCUMENTATION_CORRECTION',
            summaryOfChanges: `Trainee Resubmission (Previous Status: ${card.status}). Notes: ${traineeNotes.trim()}`,
            previousSnapshot
          };

          return {
            ...card,
            status: JobCardStatus.SUBMITTED,
            diagnosticFindings: updatedFindings,
            revisions: [...(card.revisions || []), newRevision]
          };
        }
        return card;
      })
    );
  };

  // Supervisor Sign-off
  const supervisorSignOff = (params: {
    jobCardId: string;
    decision: JobCardStatus.APPROVED | JobCardStatus.REJECTED | JobCardStatus.CORRECTIONS_REQUESTED;
    feedback: string;
    supervisorName: string;
    supervisorId: string;
    physicalVerificationConfirmed: boolean;
  }): { success: boolean; errorReason?: string } => {
    if (currentUser.role === 'trainee') {
      return {
        success: false,
        errorReason: 'Trainees are strictly prohibited from approving their own job cards. Please switch to the Supervisor account.'
      };
    }

    const targetCard = jobCards.find(c => c.id === params.jobCardId);
    if (!targetCard) {
      return { success: false, errorReason: 'Job Card not found.' };
    }

    const actionType: JobCardRevision['changeType'] =
      params.decision === JobCardStatus.APPROVED
        ? 'SUPERVISOR_APPROVAL'
        : params.decision === JobCardStatus.REJECTED
        ? 'SUPERVISOR_REJECTION'
        : 'SUPERVISOR_RETURN';

    const lastRev = targetCard.revisions?.[targetCard.revisions.length - 1];
    if (
      targetCard.status === params.decision &&
      lastRev &&
      lastRev.changeType === actionType &&
      lastRev.summaryOfChanges.includes(params.feedback)
    ) {
      return {
        success: false,
        errorReason: 'This exact supervisor action has already been recorded.'
      };
    }

    if (params.decision === JobCardStatus.APPROVED) {
      if (!params.physicalVerificationConfirmed) {
        return {
          success: false,
          errorReason: 'Approval denied: Physical verification checkbox must be confirmed by the supervisor.'
        };
      }

      if (!params.feedback.trim() || params.feedback.trim().length < 5) {
        return {
          success: false,
          errorReason: 'Approval denied: Meaningful supervisor evaluation remarks are mandatory.'
        };
      }

      if (/not established|unconfirmed|pending|unknown/i.test(targetCard.rootCause)) {
        return {
          success: false,
          errorReason: `Approval denied: The confirmed root cause is currently "${targetCard.rootCause}". You cannot approve a repair without a proven root cause. Please use "Return for Correction".`
        };
      }

      if (targetCard.pendingChecks && targetCard.pendingChecks.length > 0) {
        return {
          success: false,
          errorReason: `Approval denied: There are ${targetCard.pendingChecks.length} mandatory physical checks still pending. All physical checks must be verified before approval.`
        };
      }

      const hasAbnormalReading = targetCard.testReadings.some(r => !r.isWithdrawn && r.status === 'FLAGGED_ABNORMAL');
      if (hasAbnormalReading) {
        return {
          success: false,
          errorReason: 'Approval denied: There are flagged abnormal or invalid test readings in this job card. Withdrawing or re-testing is required before approval.'
        };
      }
    }

    if ((params.decision === JobCardStatus.CORRECTIONS_REQUESTED || params.decision === JobCardStatus.REJECTED) && !params.feedback.trim()) {
      return {
        success: false,
        errorReason: 'Supervisor remarks are mandatory when returning for correction or rejecting a diagnosis.'
      };
    }

    const timestamp = new Date().toISOString();

    setJobCards((prev) =>
      prev.map((card) => {
        if (card.id === params.jobCardId) {
          const previousSnapshot = {
            vehicleReg: card.vehicleReg,
            rootCause: card.rootCause,
            suspectedFault: card.suspectedFault,
            recommendedActions: [...card.recommendedActions],
            partsRequired: [...card.partsRequired],
            testReadings: JSON.parse(JSON.stringify(card.testReadings)),
            diagnosticFindings: [...card.diagnosticFindings],
            status: card.status
          };

          const newRevision: JobCardRevision = {
            revisionNumber: (card.revisions?.length || 0) + 1,
            timestamp,
            authorName: params.supervisorName,
            authorRole: 'supervisor',
            changeType: actionType,
            summaryOfChanges: `Supervisor Decision: ${params.decision} (Previous Status: ${card.status}, New Status: ${params.decision}). Remarks: ${params.feedback}`,
            previousSnapshot
          };

          const updatedCard: JobCard = {
            ...card,
            status: params.decision,
            revisions: [...(card.revisions || []), newRevision],
            supervisorSignOff: {
              supervisorName: params.supervisorName,
              supervisorId: params.supervisorId,
              timestamp,
              decision: params.decision,
              feedback: params.feedback,
              physicalVerificationConfirmed: params.physicalVerificationConfirmed
            }
          };

          if (params.decision === JobCardStatus.APPROVED && card.competencyMapped?.length > 0) {
            setCompetencies((compList) =>
              compList.map((comp) => {
                if (card.competencyMapped.includes(comp.code)) {
                  return {
                    ...comp,
                    level: CompetencyLevel.SUPERVISOR_VERIFIED,
                    verifiedBy: comp.verifiedBy || params.supervisorName,
                    verifiedAt: comp.verifiedAt || timestamp.split('T')[0]
                  };
                }
                return comp;
              })
            );
          }

          return updatedCard;
        }
        return card;
      })
    );

    return { success: true };
  };

  const resetToDefaults = () => {
    setJobCards(INITIAL_JOB_CARDS);
    setCompetencies(INITIAL_COMPETENCIES);
    localStorage.removeItem('mm_job_cards');
    localStorage.removeItem('mm_competencies');
    localStorage.removeItem('mm_live_diag_state');
    localStorage.removeItem('mm_live_transcripts');
  };

  // Portable Backup: Export verified workshop data as clean JSON file
  const exportWorkshopBackup = () => {
    try {
      const payload: WorkshopBackupPayload = {
        schemaVersion: '2.0.0',
        appIdentifier: 'mechanic-mitra-ai',
        exportTimestamp: new Date().toISOString(),
        exportedBy: `${currentUser.name} (${currentUser.role})`,
        data: {
          jobCards: jobCards.map(jc => ({
            ...jc,
            // Exclude transient/unnecessary attributes
          })),
          competencies
        },
        checksumNotes: 'Prototype JSON backup containing job cards, audit revisions, supervisor feedback, and competencies. Excludes tokens, API credentials, and transient voice buffers.'
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `mechanic-mitra-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export backup:', err);
      alert('Could not generate backup file. Please try again.');
    }
  };

  // Portable Backup: Import and validate JSON backup without bypassing safety gates
  const importWorkshopBackup = (jsonContent: string): { success: boolean; errorReason?: string; importedCount?: number } => {
    try {
      if (!jsonContent || typeof jsonContent !== 'string') {
        return { success: false, errorReason: 'File content is empty or unreadable.' };
      }

      const parsed = JSON.parse(jsonContent) as WorkshopBackupPayload;

      // 1. Validate envelope and schema version
      if (!parsed || typeof parsed !== 'object') {
        return { success: false, errorReason: 'Invalid JSON root structure.' };
      }
      if (parsed.appIdentifier !== 'mechanic-mitra-ai') {
        return { success: false, errorReason: 'Incompatible file: missing mechanic-mitra-ai application signature.' };
      }
      if (!parsed.data || typeof parsed.data !== 'object') {
        return { success: false, errorReason: 'Corrupted backup: missing internal "data" container.' };
      }
      if (!Array.isArray(parsed.data.jobCards)) {
        return { success: false, errorReason: 'Malformed backup: "jobCards" must be an array of service records.' };
      }

      // 2. Validate essential fields of each job card
      const isValidCards = parsed.data.jobCards.every(jc => (
        jc &&
        typeof jc.id === 'string' &&
        typeof jc.jobCardNumber === 'string' &&
        typeof jc.status === 'string' &&
        Array.isArray(jc.testReadings) &&
        Array.isArray(jc.diagnosticFindings)
      ));

      if (!isValidCards) {
        return { success: false, errorReason: 'Backup validation failed: One or more job card records do not conform to required workshop schema.' };
      }

      // 3. Safety Verification: Ensure imported data respects safety gates
      // Note: Backup import is data management and does NOT bypass supervisor sign-off requirements.
      const sanitizedCards: JobCard[] = parsed.data.jobCards.map(card => {
        // Enforce evidence precedence: unestablished root cause cannot masquerade as approved
        let status = card.status;
        if (/not established|unconfirmed|pending/i.test(card.rootCause) && status === JobCardStatus.APPROVED) {
          status = JobCardStatus.CORRECTIONS_REQUESTED;
        }
        return {
          ...card,
          status,
          userReportedObservations: card.userReportedObservations || [],
          pendingChecks: card.pendingChecks || [],
          testReadings: card.testReadings || [],
          revisions: card.revisions || []
        };
      });

      // 4. Validate competencies if provided
      let sanitizedCompetencies = competencies;
      if (Array.isArray(parsed.data.competencies) && parsed.data.competencies.length > 0) {
        const isValidCompetencies = parsed.data.competencies.every(cp => cp && typeof cp.id === 'string' && typeof cp.code === 'string');
        if (isValidCompetencies) {
          sanitizedCompetencies = parsed.data.competencies;
        }
      }

      // 5. Apply validated records atomically
      setJobCards(sanitizedCards);
      setCompetencies(sanitizedCompetencies);

      return {
        success: true,
        importedCount: sanitizedCards.length
      };
    } catch (err: any) {
      return {
        success: false,
        errorReason: `Backup parsing error: ${err?.message || 'Invalid JSON syntax.'}`
      };
    }
  };

  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.english;

  return (
    <WorkshopContext.Provider
      value={{
        jobCards,
        competencies,
        language,
        setLanguage,
        isDark,
        setIsDark,
        currentUser,
        setCurrentUserRole,
        createJobCard,
        updateJobCard,
        updateStructuredJobCard,
        resubmitJobCard,
        supervisorSignOff,
        resetToDefaults,
        exportWorkshopBackup,
        importWorkshopBackup,
        storageDiagnostics: {
          isUsingSeedData,
          jobCardsCount: jobCards.length,
          competenciesCount: competencies.length,
          lastPersisted
        },
        t
      }}
    >
      {children}
    </WorkshopContext.Provider>
  );
};

export const useWorkshop = () => {
  const context = useContext(WorkshopContext);
  if (!context) {
    throw new Error('useWorkshop must be used within WorkshopProvider');
  }
  return context;
};
