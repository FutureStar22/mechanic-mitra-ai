import React, { useState } from 'react';
import {
  FileText,
  Plus,
  CheckCircle,
  Clock,
  ArrowLeft,
  Send,
  Wrench,
  ShieldCheck,
  AlertCircle,
  XCircle,
  RotateCcw,
  Sparkles,
  Edit3,
  History,
  AlertTriangle,
  Info,
  CheckSquare,
  X
} from 'lucide-react';
import { useWorkshop } from '../context/WorkshopContext';
import { JobCard, JobCardStatus, TestReading } from '../types';

interface JobCardsProps {
  setActiveTab: (tab: string) => void;
}

export const JobCards: React.FC<JobCardsProps> = ({ setActiveTab }) => {
  const { jobCards, updateJobCard, updateStructuredJobCard, resubmitJobCard, t, currentUser } = useWorkshop();
  
  // Single authoritative state: track selected card ID and derive the active card directly from shared jobCards
  const [selectedCardId, setSelectedCardId] = useState<string>(jobCards[0]?.id || '');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Structured Edit Mode state
  const [isEditingStructured, setIsEditingStructured] = useState(false);
  const [editVehicleReg, setEditVehicleReg] = useState('');
  const [editSuspectedFault, setEditSuspectedFault] = useState('');
  const [editRootCause, setEditRootCause] = useState('');
  const [editRecommendedActions, setEditRecommendedActions] = useState('');
  const [editPartsRequired, setEditPartsRequired] = useState('');
  const [editChangeSummary, setEditChangeSummary] = useState('');
  const [editChangeType, setEditChangeType] = useState<'DOCUMENTATION_CORRECTION' | 'PHYSICAL_RETEST'>('DOCUMENTATION_CORRECTION');
  const [activeReadings, setActiveReadings] = useState<TestReading[]>([]);
  const [showRevisionHistory, setShowRevisionHistory] = useState(false);
  const [traineeQuickNote, setTraineeQuickNote] = useState('');

  const filteredCards = jobCards.filter((c) => {
    if (statusFilter === 'ALL') return true;
    return c.status === statusFilter;
  });

  // Derived selected card from authoritative shared state
  const selectedCard = jobCards.find((c) => c.id === selectedCardId) || filteredCards[0] || jobCards[0] || null;

  const handleOpenEdit = (card: JobCard) => {
    setEditVehicleReg(card.vehicleReg === 'Not Provided' ? '' : card.vehicleReg);
    setEditSuspectedFault(card.suspectedFault || '');
    setEditRootCause(card.rootCause || 'Not Established');
    setEditRecommendedActions(card.recommendedActions.join('\n'));
    setEditPartsRequired(card.partsRequired.join(', '));
    setEditChangeSummary('');
    setEditChangeType('DOCUMENTATION_CORRECTION');
    // Deep clone readings to avoid premature state mutation
    setActiveReadings(JSON.parse(JSON.stringify(card.testReadings || [])));
    setIsEditingStructured(true);
  };

  const handleToggleWithdrawReading = (index: number) => {
    setActiveReadings((prev) =>
      prev.map((r, i) => {
        if (i === index) {
          const nextWithdrawn = !r.isWithdrawn;
          return {
            ...r,
            isWithdrawn: nextWithdrawn,
            status: nextWithdrawn ? ('SUPERSEDED' as const) : ('PENDING_VERIFICATION' as const),
            isPass: false,
            validationNote: nextWithdrawn ? 'WITHDRAWN / SUPERSEDED: Withdrawn from active evidence.' : 'Requires physical multimeter / scanner verification.'
          };
        }
        return r;
      })
    );
  };

  const handleSaveStructuredCorrection = (cardId: string) => {
    if (!editChangeSummary.trim()) {
      alert('Please provide a brief summary of what corrections were made and why.');
      return;
    }

    updateStructuredJobCard({
      id: cardId,
      vehicleReg: editVehicleReg.trim() || 'Not Provided',
      suspectedFault: editSuspectedFault.trim() || 'Suspected fault under physical verification',
      rootCause: editRootCause.trim() || 'Not Established',
      recommendedActions: editRecommendedActions.split('\n').map(s => s.trim()).filter(Boolean),
      partsRequired: editPartsRequired.split(',').map(s => s.trim()).filter(Boolean),
      testReadings: activeReadings,
      changeSummary: editChangeSummary.trim(),
      changeType: editChangeType
    });

    setIsEditingStructured(false);
    alert('Structured Job Card corrections saved and resubmitted to Supervisor queue for verification!');
  };

  const handleSubmitForReview = (cardId: string) => {
    updateJobCard(cardId, { status: JobCardStatus.SUBMITTED });
    alert(t.supervisor.resubmitSuccess);
  };

  const handleTraineeResubmit = (cardId: string) => {
    if (!traineeQuickNote.trim()) {
      alert('Please enter your re-test observations or multimeter readings before resubmitting.');
      return;
    }

    resubmitJobCard(cardId, traineeQuickNote);
    setTraineeQuickNote('');
    alert(t.supervisor.resubmitSuccess);
  };

  return (
    <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-5">
      {/* Top back bar */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-mitra-500" />
          <span>{t.home}</span>
        </button>

        <button
          onClick={() => setActiveTab('guided-diagnosis')}
          className="px-3.5 py-1.5 rounded-xl bg-mitra-500 hover:bg-mitra-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>New Diagnosis</span>
        </button>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-amber-500" /> {t.cards.jobsTitle}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
            Diagnostic job cards with strict evidence separation, audit revision history, and supervisor verification.
          </p>
        </div>

        {/* Filter Dropdown */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500 font-semibold">Filter:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 rounded-xl px-2.5 py-1 text-slate-800 dark:text-slate-200 font-semibold text-xs"
          >
            <option value="ALL">All ({jobCards.length})</option>
            <option value={JobCardStatus.SUBMITTED}>Pending Supervisor</option>
            <option value={JobCardStatus.CORRECTIONS_REQUESTED}>Corrections Needed</option>
            <option value={JobCardStatus.APPROVED}>Approved</option>
            <option value={JobCardStatus.REJECTED}>Rejected</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Left: Cards List */}
        <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
          {filteredCards.map((card) => {
            const isSelected = selectedCard?.id === card.id;
            return (
              <div
                key={card.id}
                onClick={() => {
                  setSelectedCardId(card.id);
                  setIsEditingStructured(false);
                  setShowRevisionHistory(false);
                }}
                className={`p-4 rounded-2xl border cursor-pointer transition-all ${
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
                    {card.isSample ? (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-semibold border border-slate-200">
                        SAMPLE
                      </span>
                    ) : (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-purple-100 text-purple-700 font-bold border border-purple-200">
                        LIVE AI
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      card.status === JobCardStatus.APPROVED
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
                        : card.status === JobCardStatus.SUBMITTED
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
                        : card.status === JobCardStatus.CORRECTIONS_REQUESTED
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300'
                        : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300'
                    }`}
                  >
                    {card.status.replace('_', ' ')}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                  {card.vehicleModel}
                </p>
                <p className="text-xs text-slate-500 line-clamp-1 italic mt-0.5">
                  "{card.customerComplaint}"
                </p>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400">
                  <span>Reg: <strong className="text-slate-600 dark:text-slate-300">{card.vehicleReg}</strong></span>
                  <span>{new Date(card.creationDate).toLocaleDateString()}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Selected Card Details & Structured Editing */}
        <div className="md:col-span-2">
          {selectedCard ? (
            <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4 text-xs sm:text-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-mitra-600 dark:text-mitra-400">
                      {selectedCard.jobCardNumber}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        selectedCard.status === JobCardStatus.APPROVED
                          ? 'bg-emerald-100 text-emerald-800'
                          : selectedCard.status === JobCardStatus.SUBMITTED
                          ? 'bg-amber-100 text-amber-800'
                          : selectedCard.status === JobCardStatus.CORRECTIONS_REQUESTED
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {selectedCard.status.replace('_', ' ')}
                    </span>
                    {selectedCard.isSample && (
                      <span className="text-[10px] font-semibold text-slate-500">
                        (Sample Demo Record)
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                    {selectedCard.vehicleModel} — <span className="font-mono text-slate-600 dark:text-slate-300">{selectedCard.vehicleReg}</span>
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  {selectedCard.revisions && selectedCard.revisions.length > 0 && (
                    <button
                      onClick={() => setShowRevisionHistory(!showRevisionHistory)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-workshop-800 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center gap-1"
                    >
                      <History className="w-3.5 h-3.5 text-mitra-500" />
                      <span>{showRevisionHistory ? 'Hide Revisions' : `Audit Revisions (${selectedCard.revisions.length})`}</span>
                    </button>
                  )}

                  {selectedCard.status === JobCardStatus.CORRECTIONS_REQUESTED && !isEditingStructured && (
                    <button
                      onClick={() => handleOpenEdit(selectedCard)}
                      className="px-3.5 py-1.5 rounded-xl bg-mitra-500 hover:bg-mitra-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit Structured Fields</span>
                    </button>
                  )}

                  {selectedCard.status === JobCardStatus.DRAFT && (
                    <button
                      onClick={() => handleSubmitForReview(selectedCard.id)}
                      className="px-4 py-2 rounded-xl bg-mitra-500 hover:bg-mitra-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                    >
                      <Send className="w-3.5 h-3.5" /> Submit to Supervisor
                    </button>
                  )}
                </div>
              </div>

              {/* Revision History Drawer */}
              {showRevisionHistory && selectedCard.revisions && (
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div className="flex items-center justify-between font-bold text-xs text-slate-800 dark:text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <History className="w-4 h-4 text-mitra-500" />
                      Audit Trail &amp; Revision Snapshots
                    </span>
                    <button onClick={() => setShowRevisionHistory(false)} className="text-slate-400 hover:text-slate-600">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-2">
                    {selectedCard.revisions.map((rev) => (
                      <div key={rev.revisionNumber} className="p-3 rounded-xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-700 text-xs space-y-1">
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span className="font-bold text-mitra-600">Revision #{rev.revisionNumber} • {rev.changeType}</span>
                          <span>{new Date(rev.timestamp).toLocaleString()} by {rev.authorName}</span>
                        </div>
                        <p className="font-semibold text-slate-800 dark:text-slate-200">{rev.summaryOfChanges}</p>
                        <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800">
                          Previous State: Reg was "{rev.previousSnapshot.vehicleReg}", Root Cause was "{rev.previousSnapshot.rootCause}".
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Supervisor Feedback Banner if Corrections Requested */}
              {selectedCard.status === JobCardStatus.CORRECTIONS_REQUESTED && (
                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 space-y-2 text-xs text-amber-900 dark:text-amber-200">
                  <div className="flex items-center gap-1.5 font-bold">
                    <AlertCircle className="w-4 h-4 text-amber-600" />
                    <span>Supervisor Feedback &amp; Return Instructions:</span>
                  </div>
                  <p className="italic bg-white/80 dark:bg-workshop-900/80 p-2.5 rounded-xl border border-amber-200 dark:border-amber-800">
                    "{selectedCard.supervisorSignOff?.feedback}"
                  </p>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pt-1 border-t border-amber-200/60 dark:border-amber-800/60">
                    <p className="text-[11px] text-amber-800 dark:text-amber-300">
                      Use &quot;Edit Structured Fields&quot; to correct vehicle registration, withdraw unsupported readings, or update root cause before resubmitting.
                    </p>
                    {!isEditingStructured && (
                      <button
                        onClick={() => handleOpenEdit(selectedCard)}
                        className="px-3 py-1 rounded-lg bg-mitra-500 hover:bg-mitra-600 text-white font-bold text-xs flex-shrink-0"
                      >
                        Edit Structured Fields Now
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* STRUCTURED EDIT FORM (When trainee is correcting after return) */}
              {isEditingStructured ? (
                <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 space-y-3.5 text-xs">
                  <div className="flex items-center justify-between font-bold text-blue-900 dark:text-blue-200">
                    <span className="flex items-center gap-1.5">
                      <Edit3 className="w-4 h-4 text-mitra-500" />
                      Correcting Job Card Structured Fields
                    </span>
                    <button onClick={() => setIsEditingStructured(false)} className="text-slate-400 hover:text-slate-600">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Vehicle Registration Number
                      </label>
                      <input
                        type="text"
                        value={editVehicleReg}
                        onChange={(e) => setEditVehicleReg(e.target.value)}
                        placeholder="Leave blank if unknown (will show 'Not Provided')"
                        className="w-full bg-white dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 font-mono text-xs text-slate-800 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Correction Type
                      </label>
                      <select
                        value={editChangeType}
                        onChange={(e) => setEditChangeType(e.target.value as any)}
                        className="w-full bg-white dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100"
                      >
                        <option value="DOCUMENTATION_CORRECTION">Documentation Correction (No new tests)</option>
                        <option value="PHYSICAL_RETEST">Physical Re-test Performed with Multimeter/Scanner</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Suspected Fault Hypothesis
                    </label>
                    <input
                      type="text"
                      value={editSuspectedFault}
                      onChange={(e) => setEditSuspectedFault(e.target.value)}
                      placeholder="e.g. Suspected immobilizer transponder or power circuit fault"
                      className="w-full bg-white dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Confirmed Root Cause (Must be 'Not Established' until physically verified)
                    </label>
                    <input
                      type="text"
                      value={editRootCause}
                      onChange={(e) => setEditRootCause(e.target.value)}
                      placeholder="e.g. Not Established"
                      className="w-full bg-white dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-800 dark:text-slate-100"
                    />
                  </div>

                  {/* Active Readings & Withdraw Controls with Precedence Enforcement */}
                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700 dark:text-slate-300 block">
                      Manage Test Readings (Withdraw Unsupported or Invalid Readings):
                    </label>
                    <div className="space-y-1.5">
                      {activeReadings.map((r, i) => (
                        <div
                          key={i}
                          className={`p-2.5 rounded-xl border flex items-center justify-between text-xs ${
                            r.isWithdrawn
                              ? 'bg-red-50/60 dark:bg-red-950/20 border-red-200 text-red-800 dark:text-red-300'
                              : 'bg-white dark:bg-workshop-800 border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          <div>
                            <span className="font-semibold">{r.parameter}: </span>
                            <span className="font-mono font-bold">{r.measuredValue} {r.unit} </span>
                            {r.isWithdrawn && (
                              <span className="ml-1 text-[10px] font-bold px-1.5 py-0.2 rounded bg-red-100 text-red-700">
                                WITHDRAWN / SUPERSEDED
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleToggleWithdrawReading(i)}
                            className={`px-2 py-1 rounded-lg text-[11px] font-bold ${
                              r.isWithdrawn
                                ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                                : 'bg-red-100 text-red-700 hover:bg-red-200'
                            }`}
                          >
                            {r.isWithdrawn ? 'Restore Reading' : 'Withdraw Reading'}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                      Summary of Changes for Audit Trail
                    </label>
                    <textarea
                      value={editChangeSummary}
                      onChange={(e) => setEditChangeSummary(e.target.value)}
                      rows={2}
                      placeholder="e.g. Withdrew unsupported 23V reading and 250 RPM estimate; updated registration to Not Provided; set root cause to Not Established pending scanner test."
                      className="w-full bg-white dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsEditingStructured(false)}
                      className="px-3.5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 font-bold text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveStructuredCorrection(selectedCard.id)}
                      className="px-4 py-2 rounded-xl bg-mitra-500 hover:bg-mitra-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Save &amp; Resubmit to Supervisor</span>
                    </button>
                  </div>
                </div>
              ) : null}

              {/* READ-ONLY VIEW OF STRUCTURED EVIDENCE */}
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Customer Problem</span>
                <p className="text-slate-800 dark:text-slate-200 italic mt-0.5">"{selectedCard.customerComplaint}"</p>
              </div>

              {/* User Reported Observations */}
              {selectedCard.userReportedObservations && selectedCard.userReportedObservations.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-500">User-Reported Observations (Unverified)</span>
                  <ul className="list-disc list-inside space-y-0.5 text-slate-700 dark:text-slate-300 text-xs">
                    {selectedCard.userReportedObservations.map((obs, i) => (
                      <li key={i}>{obs}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Structured Test Readings Table */}
              <div className="space-y-1.5">
                <span className="text-[10px] uppercase font-bold text-slate-500">Measured Physical &amp; Electrical Readings</span>
                <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-workshop-800 text-[10px] uppercase text-slate-500 font-bold border-b border-slate-200 dark:border-slate-700">
                      <tr>
                        <th className="p-2.5">Parameter</th>
                        <th className="p-2.5">Measured</th>
                        <th className="p-2.5">Standard Spec</th>
                        <th className="p-2.5">Status</th>
                        <th className="p-2.5">Validation Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {selectedCard.testReadings.map((r, i) => (
                        <tr key={i} className={r.isWithdrawn ? 'bg-red-50/40 dark:bg-red-950/20 line-through text-red-700 dark:text-red-300' : ''}>
                          <td className="p-2.5 font-medium">{r.parameter}</td>
                          <td className="p-2.5 font-mono font-bold">{r.measuredValue} {r.unit}</td>
                          <td className="p-2.5 font-mono text-slate-500">{r.standardValue}</td>
                          <td className="p-2.5">
                            <span
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                r.isWithdrawn || r.status === 'SUPERSEDED' || r.status === 'FLAGGED_ABNORMAL'
                                  ? 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300'
                                  : r.status === 'PASS'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {r.isWithdrawn ? 'WITHDRAWN' : r.status || (r.isPass ? 'PASS' : 'FAIL')}
                            </span>
                          </td>
                          <td className="p-2.5 text-[11px] text-slate-500">{r.validationNote || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Pending Checks */}
              {selectedCard.pendingChecks && selectedCard.pendingChecks.length > 0 && (
                <div className="p-3 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs space-y-1">
                  <span className="text-[10px] uppercase font-bold text-amber-700 dark:text-amber-400">
                    Pending Physical Checks Before Approval ({selectedCard.pendingChecks.length})
                  </span>
                  <ul className="list-disc list-inside text-amber-900 dark:text-amber-200 space-y-0.5 text-[11px]">
                    {selectedCard.pendingChecks.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Root Cause & Suspected Fault */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] uppercase font-bold text-slate-500">Suspected Fault Hypothesis</span>
                  <p className="text-slate-800 dark:text-slate-200 font-semibold mt-1">{selectedCard.suspectedFault || 'Under investigation'}</p>
                </div>
                <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900">
                  <span className="text-[10px] uppercase font-bold text-blue-700 dark:text-blue-300">Confirmed Root Cause</span>
                  <p className={`font-bold mt-1 ${selectedCard.rootCause === 'Not Established' ? 'text-amber-600 dark:text-amber-400' : 'text-blue-950 dark:text-blue-100'}`}>
                    {selectedCard.rootCause}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-500">
                <span>Parts Required: <strong className="text-slate-800 dark:text-slate-200">{selectedCard.partsRequired.join(', ')}</strong></span>
                <span>Assigned: <strong className="text-slate-800 dark:text-slate-200">{selectedCard.assignedTechnician}</strong> ({selectedCard.technicianRole})</span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 text-center py-12">Select a job card on the left.</p>
          )}
        </div>
      </div>
    </div>
  );
};
