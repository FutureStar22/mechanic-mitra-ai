import React from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ShieldCheck,
  TrendingUp
} from 'lucide-react';
import { useWorkshop } from '../context/WorkshopContext';
import { CompetencyLevel } from '../types';

interface SkillProgressProps {
  setActiveTab?: (tab: string) => void;
}

export const SkillProgress: React.FC<SkillProgressProps> = ({ setActiveTab }) => {
  const { competencies, currentUser, t } = useWorkshop();

  const verified = competencies.filter((c) => c.level === CompetencyLevel.SUPERVISOR_VERIFIED).length;
  const percent = Math.round((verified / competencies.length) * 100);

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActiveTab && setActiveTab('home')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
        >
          <ArrowLeft className="w-4 h-4 text-mitra-500" />
          <span>{t.home}</span>
        </button>

        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
          {percent}% Verified Mastery
        </span>
      </div>

      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
          <Award className="w-6 h-6 text-teal-500" /> {t.cards.skillsTitle}
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
          Supervisor-approved practical tasks contribute to your MMV-aligned competency portfolio.
        </p>
      </div>

      {/* Progress Card */}
      <div className="p-5 rounded-3xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-700 dark:text-slate-300">Trainee: {currentUser.name}</span>
          <span className="font-mono font-bold text-mitra-600 dark:text-mitra-400">{verified} of {competencies.length} Skills Verified</span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div className="h-full bg-emerald-500 rounded-full transition-all duration-500" style={{ width: `${percent}%` }} />
        </div>
      </div>

      {/* Skills list */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {competencies.map((comp) => {
          const isVerified = comp.level === CompetencyLevel.SUPERVISOR_VERIFIED;
          return (
            <div
              key={comp.id}
              className={`p-4 rounded-2xl border space-y-2 ${
                isVerified
                  ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800'
                  : 'bg-white dark:bg-workshop-900 border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-slate-500">{comp.code}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    isVerified
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'
                  }`}
                >
                  {isVerified ? 'Supervisor Verified' : 'Practice In Progress'}
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{comp.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{comp.description}</p>

              {comp.eli15Tip && (
                <p className="text-[11px] text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 p-2 rounded-xl">
                  💡 <strong>Tip:</strong> {comp.eli15Tip}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
