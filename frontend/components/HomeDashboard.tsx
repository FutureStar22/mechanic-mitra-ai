import React from 'react';
import {
  Mic,
  Wrench,
  Camera,
  GraduationCap,
  FileText,
  Award,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Clock,
  Volume2
} from 'lucide-react';
import { useWorkshop } from '../context/WorkshopContext';
import { JobCardStatus } from '../types';

interface HomeDashboardProps {
  setActiveTab: (tab: string) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({ setActiveTab }) => {
  const { currentUser, jobCards, competencies, t, language } = useWorkshop();

  const pendingCount = jobCards.filter((c) => c.status === JobCardStatus.SUBMITTED).length;

  const cards = [
    {
      id: 'guided-diagnosis',
      title: t.cards.faultTitle,
      description: t.cards.faultDesc,
      icon: Wrench,
      bgColor: 'bg-blue-500',
      lightBg: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900/60',
      badge: 'Step-by-step',
      badgeColor: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300'
    },
    {
      id: 'component-analysis',
      title: t.cards.scanTitle,
      description: t.cards.scanDesc,
      icon: Camera,
      bgColor: 'bg-emerald-500',
      lightBg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900/60',
      badge: 'AI Camera',
      badgeColor: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
    },
    {
      id: 'learn-mode',
      title: t.cards.learnTitle,
      description: t.cards.learnDesc,
      icon: GraduationCap,
      bgColor: 'bg-purple-500',
      lightBg: 'bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-900/60',
      badge: 'Viva Quizzes',
      badgeColor: 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300'
    },
    {
      id: 'job-cards',
      title: t.cards.jobsTitle,
      description: t.cards.jobsDesc,
      icon: FileText,
      bgColor: 'bg-amber-500',
      lightBg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900/60',
      badge: `${jobCards.length} Cards`,
      badgeColor: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300'
    },
    {
      id: 'skill-progress',
      title: t.cards.skillsTitle,
      description: t.cards.skillsDesc,
      icon: Award,
      bgColor: 'bg-teal-500',
      lightBg: 'bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900/60',
      badge: 'NCVT MMV',
      badgeColor: 'bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300'
    },
    {
      id: 'supervisor-review',
      title: t.cards.supervisorTitle,
      description: t.cards.supervisorDesc,
      icon: ShieldCheck,
      bgColor: 'bg-indigo-500',
      lightBg: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900/60',
      badge: pendingCount > 0 ? `${pendingCount} Pending` : 'Verified',
      badgeColor: pendingCount > 0 ? 'bg-amber-100 text-amber-800 font-bold dark:bg-amber-900/60 dark:text-amber-300' : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
    }
  ];

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto space-y-6 sm:space-y-8">
      {/* Friendly ELI15 Greeting */}
      <div className="text-center space-y-2 pt-2 sm:pt-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-mitra-50 text-mitra-600 dark:bg-mitra-900/40 dark:text-mitra-300 border border-mitra-200 dark:border-mitra-800">
          <Sparkles className="w-3.5 h-3.5" /> Built with Gemini Enterprise
        </span>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {t.greeting}
        </h1>
        <p className="text-base sm:text-xl font-medium text-slate-600 dark:text-slate-300">
          {t.questionPrompt}
        </p>
      </div>

      {/* Hero Voice Action: TALK TO MITRA */}
      <div className="relative group">
        <button
          onClick={() => setActiveTab('live-assistant')}
          className="w-full p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-mitra-600 via-mitra-500 to-blue-600 text-white shadow-xl shadow-mitra-500/25 hover:shadow-2xl hover:shadow-mitra-500/35 transform hover:-translate-y-0.5 active:translate-y-0 transition-all flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left"
        >
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white ring-4 ring-white/30 animate-pulse">
              <Mic className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>
            <div>
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <span className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {t.talkToMitra}
                </span>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-white text-mitra-600">
                  Live Voice
                </span>
              </div>
              <p className="text-sm sm:text-base text-blue-100 font-medium mt-1">
                {t.talkToMitraSub}
              </p>
            </div>
          </div>

          <div className="px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm flex items-center gap-2 border border-white/20">
            <span>Start Voice</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </button>
      </div>

      {/* Six Simple Navigation Cards */}
      <div className="space-y-3">
        <h2 className="text-xs uppercase font-extrabold tracking-wider text-slate-500 dark:text-slate-400 px-1">
          Workshop Modules (Choose an action)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                onClick={() => setActiveTab(card.id)}
                className={`p-4 sm:p-5 rounded-2xl border ${card.lightBg} hover:scale-[1.01] hover:shadow-md cursor-pointer transition-all flex items-start gap-4`}
              >
                <div className={`w-12 h-12 rounded-xl ${card.bgColor} text-white flex items-center justify-center flex-shrink-0 shadow-md`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                      {card.title}
                    </h3>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${card.badgeColor}`}>
                      {card.badge}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subtle Apprentice / Supervisor Role Status */}
      <div className="p-4 rounded-2xl bg-white dark:bg-workshop-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-700 dark:text-slate-200">
            {currentUser.name[0]}
          </div>
          <div>
            <span className="text-slate-500 dark:text-slate-400">Current User: </span>
            <strong className="text-slate-900 dark:text-white">{currentUser.name}</strong>
            <span className="text-slate-400"> ({currentUser.badge})</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-slate-500 dark:text-slate-400">Need Supervisor mode?</span>
          <button
            onClick={() => setActiveTab('supervisor-review')}
            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
          >
            Open Supervisor
          </button>
        </div>
      </div>
    </div>
  );
};
