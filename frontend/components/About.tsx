import React, { useState, useRef } from 'react';
import {
  Wrench,
  GraduationCap,
  ShieldCheck,
  Cpu,
  User,
  Sparkles,
  Award,
  ArrowLeft,
  Database,
  Download,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Info,
  X,
  FileText,
  AlertCircle,
  Clock,
  Layers,
  RotateCcw
} from 'lucide-react';
import { useWorkshop } from '../context/WorkshopContext';
import { WorkshopBackupPayload } from '../types';

interface AboutProps {
  setActiveTab: (tab: string) => void;
}

interface BackupPreviewData {
  fileName: string;
  appIdentifier: string;
  schemaVersion: string;
  exportTimestamp: string;
  exportedBy: string;
  jobCardsCount: number;
  competenciesCount: number;
  auditRevisionsCount: number;
}

export const About: React.FC<AboutProps> = ({ setActiveTab }) => {
  const { t, exportWorkshopBackup, importWorkshopBackup, jobCards, competencies } = useWorkshop();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Status feedback
  const [importStatus, setImportStatus] = useState<{
    type: 'idle' | 'success' | 'error' | 'info';
    message: string;
  }>({
    type: 'idle',
    message: ''
  });

  const [isProcessing, setIsProcessing] = useState(false);

  // In-app modal state
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingBackupContent, setPendingBackupContent] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<BackupPreviewData | null>(null);

  const resetFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file extension
    if (!file.name.toLowerCase().endsWith('.json')) {
      setImportStatus({
        type: 'error',
        message: 'Unsupported file format. Please select a valid JSON workshop backup file (.json).'
      });
      resetFileInput();
      return;
    }

    const reader = new FileReader();

    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (!content || !content.trim()) {
        setImportStatus({
          type: 'error',
          message: 'The selected backup file was empty or unreadable.'
        });
        resetFileInput();
        return;
      }

      // Pre-validate JSON without modifying any workshop state
      try {
        const parsed = JSON.parse(content) as WorkshopBackupPayload;

        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Invalid JSON root structure.');
        }

        if (parsed.appIdentifier !== 'mechanic-mitra-ai') {
          throw new Error(`Incompatible application identifier "${(parsed as any).appIdentifier || 'unknown'}". Expected "mechanic-mitra-ai".`);
        }

        if (!parsed.data || typeof parsed.data !== 'object' || !Array.isArray(parsed.data.jobCards)) {
          throw new Error('Malformed backup payload: missing data container or jobCards array.');
        }

        // Count total audit revisions across all job cards in the backup
        const totalRevisions = parsed.data.jobCards.reduce(
          (acc, card) => acc + (Array.isArray(card.revisions) ? card.revisions.length : 0),
          0
        );

        const preview: BackupPreviewData = {
          fileName: file.name,
          appIdentifier: parsed.appIdentifier,
          schemaVersion: parsed.schemaVersion || '1.0.0',
          exportTimestamp: parsed.exportTimestamp || 'Unknown',
          exportedBy: parsed.exportedBy || 'Workshop User',
          jobCardsCount: parsed.data.jobCards.length,
          competenciesCount: Array.isArray(parsed.data.competencies) ? parsed.data.competencies.length : 0,
          auditRevisionsCount: totalRevisions
        };

        setPreviewData(preview);
        setPendingBackupContent(content);
        setShowConfirmModal(true);
        setImportStatus({ type: 'idle', message: '' });
      } catch (err: any) {
        setImportStatus({
          type: 'error',
          message: `Backup inspection failed: ${err?.message || 'Invalid JSON syntax.'}`
        });
        resetFileInput();
      }
    };

    reader.onerror = () => {
      setImportStatus({
        type: 'error',
        message: 'Failed to read the backup file from your device.'
      });
      resetFileInput();
    };

    reader.readAsText(file);
  };

  const handleCancelModal = () => {
    setShowConfirmModal(false);
    setPendingBackupContent(null);
    setPreviewData(null);
    resetFileInput();
    setImportStatus({
      type: 'info',
      message: 'Backup restore was cancelled. Existing workshop records, job cards, and competencies were preserved.'
    });
  };

  const handleConfirmRestore = () => {
    if (!pendingBackupContent) {
      setShowConfirmModal(false);
      return;
    }

    setIsProcessing(true);

    try {
      const result = importWorkshopBackup(pendingBackupContent);

      if (result.success) {
        setImportStatus({
          type: 'success',
          message: `Backup successfully restored from "${previewData?.fileName || 'file'}"! Verified ${result.importedCount} job cards with intact audit trails and competency matrices.`
        });
      } else {
        setImportStatus({
          type: 'error',
          message: result.errorReason || 'Backup file could not be verified by workshop rules.'
        });
      }
    } catch (err: any) {
      setImportStatus({
        type: 'error',
        message: `Restore operation failed: ${err?.message || 'Unexpected error'}`
      });
    } finally {
      setIsProcessing(false);
      setShowConfirmModal(false);
      setPendingBackupContent(null);
      setPreviewData(null);
      resetFileInput();
    }
  };

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveTab('home')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-mitra-500" />
          <span>{t.home}</span>
        </button>

        <span className="text-xs font-bold text-mitra-600 dark:text-mitra-400">
          Built with Gemini Enterprise
        </span>
      </div>

      {/* Header */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-mitra-600 to-blue-700 text-white space-y-2 shadow-md">
        <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-white text-[11px] font-bold">
          PS03 — Customer &amp; Frontline Voice Agents
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Mechanic Mitra AI</h1>
        <p className="text-sm text-blue-100 font-medium">Tagline: Learn Smart. Repair Right.</p>
        <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed pt-1">
          Designed with an ELI15 (Explain Like I'm 15) approach so apprentice mechanics and ITI trainees can diagnose confidently without getting overwhelmed by jargon.
        </p>
      </div>

      {/* Creator Profile */}
      <div className="p-6 rounded-3xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="w-10 h-10 rounded-2xl bg-mitra-500/10 text-mitra-600 dark:text-mitra-400 flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Creator &amp; Developer</h2>
            <p className="text-xs text-slate-500">Solo Developer of Mechanic Mitra AI</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Developer</span>
            <p className="text-sm font-bold text-slate-900 dark:text-white">Sudhir Chouhan</p>
            <p className="text-slate-600 dark:text-slate-300">Creator &amp; Solo Developer</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Education &amp; Training</span>
            <p className="text-sm font-bold text-slate-900 dark:text-white">B.Tech in Mechanical Engineering</p>
            <p className="text-slate-600 dark:text-slate-300">Pursuing CITS in Mechanic Motor Vehicle at NSTI Jodhpur</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-workshop-800 text-xs text-slate-700 dark:text-slate-300 leading-relaxed space-y-1.5">
          <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <Wrench className="w-3.5 h-3.5 text-mitra-500" />
            Why Mechanic Mitra AI was created:
          </p>
          <p>
            "At NSTI Jodhpur and ITI workshops, trainees are eager to learn but often get stuck because vehicle manuals are dense and technical. Mechanic Mitra AI acts like a friendly senior mechanic standing right next to you — speaking your language, checking safety first, and helping you earn verified skill credits."
          </p>
        </div>
      </div>

      {/* Technology Attribution */}
      <div className="p-5 rounded-3xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
        <span className="text-[10px] uppercase font-bold text-slate-400">Technology Foundation</span>
        <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm">
          <Sparkles className="w-4 h-4 text-mitra-500" />
          <span>Built with Gemini Enterprise</span>
        </div>
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
          Powered by Gemini 3.8 Live (real-time voice conversation), Gemini 3.8 Flash (guided diagnostic reasoning &amp; component photo analysis).
        </p>
      </div>

      {/* DATA BACKUP & RESTORE SECTION */}
      <div className="p-6 rounded-3xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-mitra-500/10 text-mitra-600 dark:text-mitra-400 flex items-center justify-center">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Data Backup &amp; Restore
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Export or import workshop records, audit trails, and competencies as a portable JSON file.
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-workshop-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            Schema v2.0
          </span>
        </div>

        {/* Diagnostic Status Counts */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Job Cards Active</span>
            <span className="text-base font-extrabold text-slate-900 dark:text-white font-mono mt-0.5 block">
              {jobCards.length}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Competency Items</span>
            <span className="text-base font-extrabold text-slate-900 dark:text-white font-mono mt-0.5 block">
              {competencies.length}
            </span>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 col-span-2 sm:col-span-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Storage Engine</span>
            <span className="text-xs font-semibold text-mitra-600 dark:text-mitra-400 font-mono mt-0.5 block">
              localStorage
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
          <button
            onClick={exportWorkshopBackup}
            type="button"
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-mitra-500 hover:bg-mitra-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export Workshop Data (JSON)</span>
          </button>

          <button
            onClick={() => {
              setImportStatus({ type: 'idle', message: '' });
              fileInputRef.current?.click();
            }}
            type="button"
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-workshop-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-2 transition-all"
          >
            <Upload className="w-4 h-4 text-slate-500" />
            <span>Import Workshop Data (JSON)</span>
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".json,application/json"
            className="hidden"
            aria-label="Import workshop backup JSON"
          />
        </div>

        {/* Feedback Messages */}
        {importStatus.type === 'success' && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
            <span>{importStatus.message}</span>
          </div>
        )}

        {importStatus.type === 'error' && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-900 dark:text-red-200 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
            <span>{importStatus.message}</span>
          </div>
        )}

        {importStatus.type === 'info' && (
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200 text-xs flex items-start gap-2">
            <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
            <span>{importStatus.message}</span>
          </div>
        )}

        {/* Prototype Storage Disclosure */}
        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-workshop-800 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed space-y-1">
          <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-mitra-500" />
            Storage Architecture &amp; Data Safety:
          </p>
          <p>
            Mechanic Mitra AI stores records in your browser&apos;s origin-bound <code className="text-mitra-600 dark:text-mitra-300 font-mono">localStorage</code>. Data persists across tab switches, page reloads, and browser restarts on the same origin. When switching preview containers or rebuilding the app, browser storage partitions change. Use <strong>Export Workshop Data</strong> to download a backup file, and <strong>Import Workshop Data</strong> to restore your job cards and audit trails without data loss.
          </p>
        </div>
      </div>

      {/* REACT-BASED IN-APP CONFIRMATION MODAL */}
      {showConfirmModal && previewData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs transition-opacity"
          role="dialog"
          aria-modal="true"
          aria-labelledby="backup-confirm-title"
        >
          <div className="bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl space-y-5 animate-in fade-in duration-200">
            {/* Modal Title */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center flex-shrink-0">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h3 id="backup-confirm-title" className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    Confirm Workshop Data Restore
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Inspect backup metadata before applying changes
                  </p>
                </div>
              </div>
              <button
                onClick={handleCancelModal}
                disabled={isProcessing}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Clear Warning Banner */}
            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span>Warning: Replaces Active Workshop Records</span>
              </p>
              <p className="text-[11px] leading-relaxed">
                Confirming will replace currently loaded job cards and competency records with the contents of this backup file. Existing records in browser memory will be overwritten.
              </p>
            </div>

            {/* Metadata Preview Table */}
            <div className="space-y-2 text-xs">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Backup File Verification
              </span>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden bg-slate-50/50 dark:bg-workshop-800/40">
                <div className="p-2.5 flex items-center justify-between">
                  <span className="text-slate-500">Selected File</span>
                  <span className="font-semibold text-slate-900 dark:text-white font-mono truncate max-w-[220px]">
                    {previewData.fileName}
                  </span>
                </div>

                <div className="p-2.5 flex items-center justify-between">
                  <span className="text-slate-500">App Identifier</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                    {previewData.appIdentifier}
                  </span>
                </div>

                <div className="p-2.5 flex items-center justify-between">
                  <span className="text-slate-500">Schema Version</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                    v{previewData.schemaVersion}
                  </span>
                </div>

                <div className="p-2.5 flex items-center justify-between">
                  <span className="text-slate-500">Exported Timestamp</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300 text-[11px]">
                    {new Date(previewData.exportTimestamp).toLocaleString()}
                  </span>
                </div>

                <div className="p-2.5 flex items-center justify-between">
                  <span className="text-slate-500">Job Cards Contained</span>
                  <span className="font-bold text-mitra-600 dark:text-mitra-400 font-mono">
                    {previewData.jobCardsCount} records
                  </span>
                </div>

                <div className="p-2.5 flex items-center justify-between">
                  <span className="text-slate-500">Competency Items</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">
                    {previewData.competenciesCount} items
                  </span>
                </div>

                <div className="p-2.5 flex items-center justify-between">
                  <span className="text-slate-500">Audit Revisions Contained</span>
                  <span className="font-bold text-purple-600 dark:text-purple-400 font-mono">
                    {previewData.auditRevisionsCount} historical entries
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={handleCancelModal}
                disabled={isProcessing}
                type="button"
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-workshop-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors"
              >
                Cancel
              </button>

              <button
                onClick={handleConfirmRestore}
                disabled={isProcessing}
                type="button"
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-mitra-500 hover:bg-mitra-600 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all"
              >
                {isProcessing ? (
                  <>
                    <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                    <span>Restoring Records...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Confirm &amp; Restore</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
