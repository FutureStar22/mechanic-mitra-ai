import React, { useState, useRef } from 'react';
import {
  Settings,
  ShieldCheck,
  Server,
  RotateCcw,
  Sparkles,
  User,
  GraduationCap,
  Download,
  Upload,
  Database,
  CheckCircle2,
  AlertTriangle,
  Info,
  FileText
} from 'lucide-react';
import { useWorkshop } from '../context/WorkshopContext';
import { GEMINI_MODEL } from '../services/geminiService';

export const SettingsModal: React.FC = () => {
  const {
    resetToDefaults,
    exportWorkshopBackup,
    importWorkshopBackup,
    storageDiagnostics,
    jobCards,
    competencies
  } = useWorkshop();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importStatus, setImportStatus] = useState<{ type: 'idle' | 'success' | 'error'; message: string }>({
    type: 'idle',
    message: ''
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
      setImportStatus({
        type: 'error',
        message: 'Unsupported file format. Please provide a valid JSON workshop backup file (.json).'
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (!content) {
        setImportStatus({ type: 'error', message: 'The selected backup file was empty.' });
        return;
      }

      const confirmed = window.confirm(
        `Are you sure you want to restore workshop data from "${file.name}"?\n\nThis will replace currently loaded job cards and competency records with the verified backup dataset.`
      );

      if (!confirmed) {
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }

      const result = importWorkshopBackup(content);
      if (result.success) {
        setImportStatus({
          type: 'success',
          message: `Backup successfully restored! Verified ${result.importedCount} job cards with intact audit trails and competency matrices.`
        });
      } else {
        setImportStatus({
          type: 'error',
          message: result.errorReason || 'Backup file could not be verified.'
        });
      }

      if (fileInputRef.current) fileInputRef.current.value = '';
    };

    reader.onerror = () => {
      setImportStatus({ type: 'error', message: 'Failed to read the backup file from your disk.' });
    };

    reader.readAsText(file);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <div className="bg-navy-900 border border-steel-800 rounded-2xl p-5 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Settings className="w-5 h-5 text-electric-400" /> Platform Architecture &amp; Data Persistence
          </h1>
          <p className="text-xs text-steel-400 mt-1">
            Build with Google Gemini Hackathon (PS03 — Customer &amp; Frontline Voice Agents)
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-electric-500/20 text-electric-300 border border-electric-500/30 text-xs font-semibold hidden sm:flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" /> Built with Gemini Enterprise
        </span>
      </div>

      {/* PORTABLE DATA BACKUP & RESTORE SECTION */}
      <div className="bg-navy-900 border border-steel-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-steel-800">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-electric-400" />
            <div>
              <h2 className="text-sm font-bold text-white">Workshop Data Backup &amp; Portable Restore</h2>
              <p className="text-xs text-steel-400 mt-0.5">
                Download or restore your job cards, audit revisions, and supervisor decisions as a validated JSON archive.
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-navy-800 text-steel-300 border border-steel-700">
            Schema v2.0
          </span>
        </div>

        {/* Diagnostic Status Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-navy-800/80 border border-steel-700">
            <span className="text-[10px] text-steel-400 block">Authoritative Storage</span>
            <span className="text-white font-bold font-mono">browser localStorage</span>
          </div>
          <div className="p-3 rounded-xl bg-navy-800/80 border border-steel-700">
            <span className="text-[10px] text-steel-400 block">Job Cards in Memory</span>
            <span className="text-electric-300 font-bold font-mono">{jobCards.length} records</span>
          </div>
          <div className="p-3 rounded-xl bg-navy-800/80 border border-steel-700">
            <span className="text-[10px] text-steel-400 block">Competency Items</span>
            <span className="text-emerald-400 font-bold font-mono">{competencies.length} items</span>
          </div>
          <div className="p-3 rounded-xl bg-navy-800/80 border border-steel-700">
            <span className="text-[10px] text-steel-400 block">Cross-Origin Survival</span>
            <span className="text-amber-400 font-bold font-mono">Requires JSON Export</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
          <button
            onClick={exportWorkshopBackup}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-electric-500 hover:bg-electric-400 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-electric-500/20 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>Export Workshop Data (JSON)</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-steel-800 hover:bg-steel-700 text-white font-bold text-xs border border-steel-700 flex items-center justify-center gap-2 transition-all"
          >
            <Upload className="w-4 h-4 text-steel-300" />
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
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>{importStatus.message}</span>
          </div>
        )}

        {importStatus.type === 'error' && (
          <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
            <span>{importStatus.message}</span>
          </div>
        )}

        <div className="p-3 rounded-xl bg-navy-950/80 border border-steel-800 text-[11px] text-steel-400 leading-relaxed space-y-1">
          <p className="font-semibold text-slate-300 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-electric-400" />
            Prototype Persistence Architecture Disclosure:
          </p>
          <p>
            Mechanic Mitra AI is a client-side prototype. It securely stores records in your browser&apos;s origin-bound <code className="text-electric-300 font-mono">localStorage</code>. Data persists reliably across tab switches, page reloads, and browser restarts on the same origin. However, application rebuilds that provision a fresh preview container origin do not inherit previous client storage. Use <strong>Export Workshop Data</strong> before container rebuilds and <strong>Import Workshop Data</strong> to restore your verified state without losing audit trails.
          </p>
        </div>
      </div>

      {/* Creator & Developer Attribution Card */}
      <div className="bg-navy-900 border border-steel-800 rounded-2xl p-6 space-y-3">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <User className="w-4 h-4 text-electric-400" /> Creator &amp; Developer Attribution
        </h2>
        <div className="p-4 rounded-xl bg-navy-800/80 border border-steel-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div>
            <p className="text-sm font-bold text-white">Sudhir Chouhan</p>
            <p className="text-steel-300 mt-0.5">Solo Developer &amp; Creator of Mechanic Mitra AI</p>
            <p className="text-[11px] text-steel-400 mt-1">
              B.Tech in Mechanical Engineering • Pursuing CITS in Mechanic Motor Vehicle (MMV) at NSTI Jodhpur
            </p>
          </div>
          <div className="text-right sm:border-l sm:border-steel-700 sm:pl-4">
            <span className="text-[10px] uppercase font-bold text-steel-400 block">Technology Partner</span>
            <span className="text-xs text-electric-300 font-semibold">Built with Gemini Enterprise</span>
          </div>
        </div>
      </div>

      {/* Cloud Configuration Card */}
      <div className="bg-navy-900 border border-steel-800 rounded-2xl p-6 space-y-4">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Server className="w-4 h-4 text-electric-400" /> Google Cloud &amp; Model Configuration
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-3.5 rounded-xl bg-navy-800 border border-steel-700">
            <span className="text-[10px] text-steel-400 block font-sans">GCP Project ID</span>
            <span className="text-white font-bold text-sm">mechanic-mitra-ai</span>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-800 border border-steel-700">
            <span className="text-[10px] text-steel-400 block font-sans">Live Voice Model</span>
            <span className="text-emerald-400 font-bold text-sm">gemini-3.8-live</span>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-800 border border-steel-700">
            <span className="text-[10px] text-steel-400 block font-sans">Guided Diagnosis Engine</span>
            <span className="text-electric-300 font-bold text-sm">{GEMINI_MODEL}</span>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-800 border border-steel-700">
            <span className="text-[10px] text-steel-400 block font-sans">Multimodal Component Vision</span>
            <span className="text-amber-400 font-bold text-sm">{GEMINI_MODEL}</span>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-navy-950 border border-steel-800 text-xs text-steel-300 space-y-2">
          <div className="flex items-center gap-2 text-emerald-400 font-bold">
            <ShieldCheck className="w-4 h-4" /> Secure Key Management Principle
          </div>
          <p className="leading-relaxed">
            API keys are sourced exclusively via pre-configured environment runtime variables (<code className="text-electric-300">process.env.API_KEY</code>) with <code className="text-electric-300">vertexai: true</code> enabled. Frontend code never displays or leaks credentials.
          </p>
        </div>
      </div>

      {/* Demo Seed Reset */}
      <div className="bg-navy-900 border border-steel-800 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-white">Reset Demonstration Data</h2>
          <p className="text-xs text-steel-400 mt-1">
            Restore initial Tata Nexon cranks-no-start job card, initial MM-VOICE-774, and NCVT MMV skill matrices.
          </p>
        </div>

        <button
          onClick={() => {
            const confirmed = window.confirm('Reset all workshop records back to clean prototype seed state? This will clear locally recorded job cards.');
            if (confirmed) {
              resetToDefaults();
              alert('Workshop data reset to clean initial prototype state!');
            }
          }}
          className="px-4 py-2.5 rounded-xl bg-steel-800 hover:bg-steel-700 text-red-300 hover:text-white border border-steel-700 font-semibold text-xs flex items-center gap-2 self-start sm:self-auto transition-all"
        >
          <RotateCcw className="w-4 h-4 text-red-400" />
          <span>Reset Sample Records</span>
        </button>
      </div>
    </div>
  );
};
