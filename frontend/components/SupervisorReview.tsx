import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Clock,
  ArrowLeft,
  UserCheck,
  FileCheck2,
  Award,
  Filter,
  CheckSquare,
  Square,
  AlertTriangle,
  Info,
  History,
  Lock,
  X
} from 'lucide-react';
import { useWorkshop } from '../context/WorkshopContext';
import { JobCardStatus } from '../types';

interface SupervisorReviewProps {
  setActiveTab?: (tab: string) => void;
}

export const SupervisorReview: React.FC<SupervisorReviewProps> = ({ setActiveTab }) => {
  const { jobCards, supervisorSignOff, currentUser, setCurrentUserRole, t } = useWorkshop();
  
  // Single authoritative state: track selected card ID and derive the active card directly from shared jobCards
  const [selectedCardId, setSelectedCardId] = useState<string>(jobCards[0]?.id || '');
  const [feedbackNote, setFeedbackNote] = useState('');
  const [evidenceConfirmed, setEvidenceConfirmed] = useState(false);
  const [filterTab, setFilterTab] = useState<'PENDING' | 'APPROVED' | 'CORRECTIONS' | 'REJECTED' | 'ALL'>('PENDING');
  const [showRevisionHistory, setShowRevisionHistory] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // In-app accessible feedback state replacing browser-native alert()
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'success' | 'error';
    title: string;
    message: string;
    jobCardNumber?: string;
    timestamp: string;
  } | null>(null);

  const filteredCards = jobCards.filter((c) => {
    if (filterTab === 'PENDING') return c.status === JobCardStatus.SUBMITTED;
    if (filterTab === 'APPROVED') return c.status === JobCardStatus.APPROVED;
    if (filterTab === 'CORRECTIONS') return c.status === JobCardStatus.CORRECTIONS_REQUESTED;
    if (filterTab === 'REJECTED') return c.status === JobCardStatus.REJECTED;
    return true;
  });

  // Derived authoritative active card
  const activeCard = jobCards.find((c) => c.id === selectedCardId) || filteredCards[0] || jobCards[0] || null;

  // Validation logic to explain why Approve & Sign Off is disabled or enabled
  const getApprovalBlockReason = (card: typeof activeCard): string | null => {
    if (!card) return 'No card selected';
    if (currentUser.role === 'trainee') return 'Trainees cannot approve job cards (Switch to Supervisor role)';
    if (!evidenceConfirmed) return 'Physical verification checkbox must be checked';
    if (!feedbackNote.trim() || feedbackNote.trim().length < 5) return 'Supervisor evaluation remarks must be entered';
    if (/not established|unconfirmed|pending/i.test(card.rootCause)) {
      return `Root cause is currently "${card.rootCause}". Diagnosis must be established before approval.`;
    }
    if (card.pendingChecks && card.pendingChecks.length > 0) {
      return `Mandatory physical checks (${card.pendingChecks.length}) are still pending. All checks must be verified before approval.`;
    }
    const hasAbnormal = card.testReadings?.some(r => !r.isWithdrawn && r.status === 'FLAGGED_ABNORMAL');
    if (hasAbnormal) return 'Card contains flagged abnormal readings that must be withdrawn or re-tested first';
    return null;
  };

  const approvalBlockReason = activeCard ? getApprovalBlockReason(activeCard) : null;
  const isApproveDisabled = approvalBlockReason !== null || isSubmitting;

  const handleDecision = (decision: JobCardStatus.APPROVED | JobCardStatus.REJECTED | JobCardStatus.CORRECTIONS_REQUESTED) => {
    if (!activeCard || isSubmitting) return;

    const targetCardNum = activeCard.jobCardNumber;
    const targetCardId = activeCard.id;
    const actionTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    setIsSubmitting(true);
    setActionFeedback(null);

    try {
      const result = supervisorSignOff({
        jobCardId: targetCardId,
        decision,
        feedback: feedbackNote.trim(),
        supervisorName: currentUser.name,
        supervisorId: currentUser.id,
        physicalVerificationConfirmed: evidenceConfirmed
      });

      if (!result.success) {
        // Display exact error reason visibly in UI; preserve entered remarks
        setActionFeedback({
          type: 'error',
          title: 'Action Could Not Be Completed',
          message: result.errorReason || 'The supervisor action was not accepted by workshop validation rules.',
          jobCardNumber: targetCardNum,
          timestamp: actionTimestamp
        });
        return;
      }

      // Clear remarks and reset physical verification ONLY after successful action
      setFeedbackNote('');
      setEvidenceConfirmed(false);

      // Distinct success messages per action
      let successTitle = '';
      let successMessage = '';
      if (decision === JobCardStatus.APPROVED) {
        successTitle = 'Diagnosis Approved & Signed Off';
        successMessage = t.supervisor.approvalSuccess;
      } else if (decision === JobCardStatus.CORRECTIONS_REQUESTED) {
        successTitle = 'Returned for Trainee Correction';
        successMessage = t.supervisor.returnSuccess;
      } else {
        successTitle = 'Diagnosis Rejected';
        successMessage = t.supervisor.rejectSuccess;
      }

      setActionFeedback({
        type: 'success',
        title: successTitle,
        message: successMessage,
        jobCardNumber: targetCardNum,
        timestamp: actionTimestamp
      });
    } catch (err: any) {
      // Visible feedback for unexpected exceptions without clearing remarks
      setActionFeedback({
        type: 'error',
        title: 'Unexpected Processing Error',
        message: err?.message || 'An unexpected error occurred while executing the supervisor decision.',
        jobCardNumber: targetCardNum,
        timestamp: actionTimestamp
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-5">
      {/* Top Bar with Home & Simulated Role Switch */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <button
          onClick={() => setActiveTab && setActiveTab('home')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-mitra-500" />
          <span>{t.home}</span>
        </button>

        <div className="flex items-center gap-2">
          {currentUser.role !== 'supervisor' ? (
            <button
              onClick={() => setCurrentUserRole('supervisor')}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
            >
              <UserCheck className="w-4 h-4" />
              <span>{t.supervisor.switchToSupervisor}</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 px-3 py-1.5 rounded-xl text-emerald-800 dark:text-emerald-200">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Supervisor Mode Active ({currentUser.name})</span>
            </div>
          )}
        </div>
      </div>

      {/* Header and Mission Notice */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-indigo-500" /> {t.cards.supervisorTitle}
          </h1>
          <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
            Strict Evidence Gating
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
          {t.supervisor.demoRoleNotice}
        </p>
      </div>

      {/* ACCESSIBLE ACTION FEEDBACK BANNER (Replaces browser-native alert) */}
      {actionFeedback && (
        <div
          role={actionFeedback.type === 'error' ? 'alert' : 'status'}
          aria-live={actionFeedback.type === 'error' ? 'assertive' : 'polite'}
          className={`p-4 rounded-2xl border text-xs flex items-start justify-between gap-3 shadow-xs animate-in fade-in duration-200 ${
            actionFeedback.type === 'error'
              ? 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-800 text-red-900 dark:text-red-200'
              : 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
          }`}
        >
          <div className="flex items-start gap-2.5">
            {actionFeedback.type === 'error' ? (
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-sm">{actionFeedback.title}</span>
                {actionFeedback.jobCardNumber && (
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-black/10 dark:bg-white/10">
                    {actionFeedback.jobCardNumber}
                  </span>
                )}
                <span className="text-[10px] opacity-75">
                  • {actionFeedback.timestamp}
                </span>
              </div>
              <p className="text-xs leading-relaxed">{actionFeedback.message}</p>
            </div>
          </div>
          <button
            onClick={() => setActionFeedback(null)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex-shrink-0"
            aria-label="Dismiss message"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Trainee Notice Banner if in Trainee Role */}
      {currentUser.role === 'trainee' && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-sm">{t.supervisor.roleWarning}</p>
              <p className="text-xs mt-0.5">{t.supervisor.traineeNotice}</p>
            </div>
          </div>
          <button
            onClick={() => setCurrentUserRole('supervisor')}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex-shrink-0"
          >
            {t.supervisor.switchToSupervisor}
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {[
          { id: 'PENDING', label: t.supervisor.pendingQueue, count: jobCards.filter((c) => c.status === JobCardStatus.SUBMITTED).length },
          { id: 'APPROVED', label: t.supervisor.approvedHistory, count: jobCards.filter((c) => c.status === JobCardStatus.APPROVED).length },
          { id: 'CORRECTIONS', label: t.supervisor.returnedQueue, count: jobCards.filter((c) => c.status === JobCardStatus.CORRECTIONS_REQUESTED).length },
          { id: 'REJECTED', label: t.supervisor.rejectedQueue, count: jobCards.filter((c) => c.status === JobCardStatus.REJECTED).length },
          { id: 'ALL', label: 'All Jobs', count: jobCards.length }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setFilterTab(tab.id as any);
            }}
            className={`px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap ${
              filterTab === tab.id
                ? 'bg-mitra-500 text-white shadow-xs'
                : 'bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
            }`}
          >
            <span>{tab.label}</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${filterTab === tab.id ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {filteredCards.length === 0 ? (
        <div className="p-10 text-center bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 rounded-3xl space-y-2">
          <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">Queue Empty</h2>
          <p className="text-xs text-slate-500">There are no job cards currently in this status category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Left Column: Job Cards List */}
          <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
            {filteredCards.map((card) => {
              const isSelected = activeCard?.id === card.id;
              return (
                <div
                  key={card.id}
                  onClick={() => setSelectedCardId(card.id)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-blue-50/80 dark:bg-blue-950/40 border-mitra-500 shadow-sm'
                      : 'bg-white dark:bg-workshop-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-mono font-bold text-mitra-600 dark:text-mitra-400">
                        {card.jobCardNumber}
                      </span>
                      {card.isSample && (
                        <span className="text-[9px] px-1 py-0.2 rounded bg-slate-100 text-slate-600 font-semibold border border-slate-200">
                          SAMPLE
                        </span>
                      )}
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        card.status === JobCardStatus.APPROVED
                          ? 'bg-emerald-100 text-emerald-800'
                          : card.status === JobCardStatus.SUBMITTED
                          ? 'bg-amber-100 text-amber-800'
                          : card.status === JobCardStatus.CORRECTIONS_REQUESTED
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {card.status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                    {card.vehicleModel} — <span className="font-mono text-slate-600 dark:text-slate-300">{card.vehicleReg}</span>
                  </p>
                  <p className="text-xs text-slate-500 line-clamp-1 italic mt-0.5">
                    "{card.customerComplaint}"
                  </p>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400">
                    <span>By: {card.assignedTechnician}</span>
                    <span>{new Date(card.creationDate).toLocaleDateString()}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Supervisor Verification Workspace */}
          {activeCard && (
            <div className="md:col-span-2 p-5 sm:p-6 rounded-3xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 text-xs sm:text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-mitra-600 dark:text-mitra-400">
                      {activeCard.jobCardNumber}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        activeCard.status === JobCardStatus.APPROVED
                          ? 'bg-emerald-100 text-emerald-800'
                          : activeCard.status === JobCardStatus.SUBMITTED
                          ? 'bg-amber-100 text-amber-800'
                          : activeCard.status === JobCardStatus.CORRECTIONS_REQUESTED
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {activeCard.status.replace('_', ' ')}
                    </span>
                    {activeCard.isSample && (
                      <span className="text-[10px] font-semibold text-slate-500">
                        (Sample Record)
                      </span>
                    )}
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    {activeCard.vehicleModel} ({activeCard.vehicleReg})
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  {activeCard.revisions && activeCard.revisions.length > 0 && (
                    <button
                      onClick={() => setShowRevisionHistory(!showRevisionHistory)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-workshop-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1"
                    >
                      <History className="w-3.5 h-3.5 text-mitra-500" />
                      <span>{showRevisionHistory ? 'Hide Revisions' : `Audit Revisions (${activeCard.revisions.length})`}</span>
                    </button>
                  )}
                  <div className="text-left sm:text-right text-xs">
                    <span className="text-slate-400 block">Assigned Trainee</span>
                    <strong className="text-slate-900 dark:text-white">{activeCard.assignedTechnician}</strong>
                    <span className="text-slate-400 text-[11px] block">{activeCard.technicianRole}</span>
                  </div>
                </div>
              </div>

              {/* Revision History Drawer in Supervisor Review */}
              {showRevisionHistory && activeCard.revisions && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex items-center justify-between font-bold text-xs text-slate-800 dark:text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <History className="w-4 h-4 text-mitra-500" />
                      Audit Trail &amp; Revision Snapshots ({activeCard.revisions.length})
                    </span>
                    <button onClick={() => setShowRevisionHistory(false)} className="text-slate-400 hover:text-slate-600">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {activeCard.revisions.map((rev) => (
                      <div key={rev.revisionNumber} className="p-3 rounded-xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span className="font-bold text-mitra-600">Revision #{rev.revisionNumber} • {rev.changeType}</span>
                          <span>{new Date(rev.timestamp).toLocaleString()} by {rev.authorName} ({rev.authorRole})</span>
                        </div>
                        <p className="font-semibold text-slate-800 dark:text-slate-200">{rev.summaryOfChanges}</p>
                        <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800">
                          Previous State: Status was "{rev.previousSnapshot.status || 'N/A'}", Reg was "{rev.previousSnapshot.vehicleReg}", Root Cause was "{rev.previousSnapshot.rootCause}".
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Customer Complaint */}
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Customer Complaint</span>
                <p className="text-slate-800 dark:text-slate-200 italic mt-0.5">"{activeCard.customerComplaint}"</p>
              </div>

              {/* User Reported Observations vs Measured Readings */}
              {activeCard.userReportedObservations && activeCard.userReportedObservations.length > 0 && (
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 space-y-1 text-xs">
                  <span className="text-[10px] uppercase font-bold text-slate-500">User-Reported Observations (Unverified)</span>
                  <ul className="list-disc list-inside text-slate-700 dark:text-slate-300 text-[11px]">
                    {activeCard.userReportedObservations.map((obs, i) => (
                      <li key={i}>{obs}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Test Readings with Status Badges */}
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-500">Test Readings &amp; Physical Evidence</span>
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-workshop-800 text-[10px] uppercase text-slate-500 font-bold border-b border-slate-200 dark:border-slate-700">
                      <tr>
                        <th className="p-2">Parameter</th>
                        <th className="p-2">Measured</th>
                        <th className="p-2">Standard</th>
                        <th className="p-2">Status</th>
                        <th className="p-2">Validation Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {activeCard.testReadings.map((r, i) => (
                        <tr key={i} className={r.isWithdrawn ? 'bg-red-50/40 dark:bg-red-950/20 line-through text-red-700' : ''}>
                          <td className="p-2 font-medium">{r.parameter}</td>
                          <td className="p-2 font-mono font-bold">{r.measuredValue} {r.unit}</td>
                          <td className="p-2 font-mono text-slate-500">{r.standardValue}</td>
                          <td className="p-2">
                            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${r.isWithdrawn ? 'bg-red-100 text-red-800' : r.isPass ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                              {r.isWithdrawn ? 'WITHDRAWN' : r.status || (r.isPass ? 'PASS' : 'FAIL')}
                            </span>
                          </td>
                          <td className="p-2 text-[11px] text-slate-500">{r.validationNote || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pending Checks Warning */}
              {activeCard.pendingChecks && activeCard.pendingChecks.length > 0 && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-amber-700 dark:text-amber-400">
                    Outstanding Checks Required Before Approval ({activeCard.pendingChecks.length}):
                  </span>
                  <ul className="list-disc list-inside text-[11px]">
                    {activeCard.pendingChecks.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Suspected Fault vs Confirmed Root Cause */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] uppercase font-bold text-slate-500">Suspected Fault Hypothesis</span>
                  <p className="text-slate-800 dark:text-slate-200 font-semibold mt-1">{activeCard.suspectedFault || 'Not Specified'}</p>
                </div>
                <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900">
                  <span className="text-[10px] uppercase font-bold text-blue-700 dark:text-blue-300">Confirmed Root Cause</span>
                  <p className={`font-bold mt-1 ${activeCard.rootCause === 'Not Established' ? 'text-amber-600 dark:text-amber-400' : 'text-blue-950 dark:text-blue-100'}`}>
                    {activeCard.rootCause}
                  </p>
                </div>
              </div>

              {/* SUPERVISOR DECISION CONTROLS */}
              <div className="space-y-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <FileCheck2 className="w-4 h-4 text-mitra-500" />
                    {t.supervisor.remarksLabel} <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={feedbackNote}
                    onChange={(e) => setFeedbackNote(e.target.value)}
                    rows={2}
                    placeholder={t.supervisor.remarksPlaceholder}
                    disabled={currentUser.role === 'trainee' || isSubmitting}
                    className="w-full bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-mitra-500 disabled:opacity-50"
                  />
                </div>

                {/* Evidence Confirmation Checkbox */}
                <div
                  onClick={() => {
                    if (currentUser.role !== 'trainee' && !isSubmitting) {
                      setEvidenceConfirmed(!evidenceConfirmed);
                    }
                  }}
                  className={`p-3 rounded-2xl border flex items-start gap-2.5 cursor-pointer transition-colors ${
                    evidenceConfirmed
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 text-emerald-900 dark:text-emerald-200'
                      : 'bg-slate-50 dark:bg-workshop-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <div className="mt-0.5 text-mitra-500">
                    {evidenceConfirmed ? <CheckSquare className="w-4 h-4 text-emerald-600" /> : <Square className="w-4 h-4 text-slate-400" />}
                  </div>
                  <p className="text-xs leading-snug select-none font-medium">
                    {t.supervisor.evidenceConfirmation}
                  </p>
                </div>

                {/* Clear explanation if approval is unavailable */}
                {isApproveDisabled && (
                  <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                    <span><strong>Approve &amp; Sign Off Disabled:</strong> {approvalBlockReason}</span>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  {/* Approve button disabled unless physical verification is confirmed, diagnosis established, & no pending checks */}
                  <button
                    onClick={() => handleDecision(JobCardStatus.APPROVED)}
                    disabled={isApproveDisabled}
                    className="p-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>{isSubmitting ? 'Recording...' : t.supervisor.approveBtn}</span>
                  </button>

                  {/* Return for Correction is ALWAYS available without physical verification */}
                  <button
                    onClick={() => handleDecision(JobCardStatus.CORRECTIONS_REQUESTED)}
                    disabled={currentUser.role === 'trainee' || isSubmitting}
                    className="p-3 rounded-2xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all"
                  >
                    <AlertCircle className="w-4 h-4" />
                    <span>{isSubmitting ? 'Recording...' : t.supervisor.returnBtn}</span>
                  </button>

                  {/* Reject Diagnosis is ALWAYS available without physical verification */}
                  <button
                    onClick={() => handleDecision(JobCardStatus.REJECTED)}
                    disabled={currentUser.role === 'trainee' || isSubmitting}
                    className="p-3 rounded-2xl bg-red-100 hover:bg-red-200 dark:bg-red-950/50 dark:hover:bg-red-900/60 text-red-800 dark:text-red-300 disabled:opacity-50 font-bold text-xs flex items-center justify-center gap-1.5 border border-red-200 dark:border-red-800 transition-all"
                  >
                    <XCircle className="w-4 h-4 text-red-600" />
                    <span>{isSubmitting ? 'Recording...' : t.supervisor.rejectBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
