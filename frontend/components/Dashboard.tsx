import React from 'react';
import {
  Wrench,
  CheckCircle,
  Clock,
  Award,
  AlertTriangle,
  ArrowRight,
  Mic,
  Camera,
  FilePlus,
  ShieldCheck,
  TrendingUp,
  User,
  Sparkles
} from 'lucide-react';
import { useWorkshop } from '../context/WorkshopContext';
import { JobCardStatus, CompetencyLevel } from '../types';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export const Dashboard: React.FC<{ setActiveTab: (tab: string) => void }> = ({ setActiveTab }) => {
  const { jobCards, competencies, currentUser } = useWorkshop();

  const submittedCards = jobCards.filter((c) => c.status === JobCardStatus.SUBMITTED);
  const approvedCards = jobCards.filter((c) => c.status === JobCardStatus.APPROVED);
  const activeJobs = jobCards.filter((c) => c.status !== JobCardStatus.APPROVED && c.status !== JobCardStatus.REJECTED);

  const verifiedSkills = competencies.filter((c) => c.level === CompetencyLevel.SUPERVISOR_VERIFIED).length;
  const assessedSkills = competencies.filter((c) => c.level === CompetencyLevel.ASSESSED).length;
  const attemptedSkills = competencies.filter((c) => c.level === CompetencyLevel.ATTEMPTED).length;

  const chartData = [
    { name: 'Verified', value: verifiedSkills, color: '#10b981' },
    { name: 'Assessed', value: assessedSkills, color: '#0066ff' },
    { name: 'Attempted', value: attemptedSkills, color: '#f59e0b' }
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-navy-900 via-navy-800 to-steel-900 border border-steel-700/60 p-6 shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-electric-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-2.5 py-1 rounded-full bg-electric-500/20 text-electric-300 border border-electric-500/30 text-xs font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Built with Gemini Enterprise
              </span>
              <span className="px-2.5 py-1 rounded-full bg-steel-800/80 text-steel-300 border border-steel-700 text-xs font-medium flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Project: mechanic-mitra-ai
              </span>
              <button
                onClick={() => setActiveTab('about')}
                className="px-2.5 py-1 rounded-full bg-navy-950/80 hover:bg-navy-950 text-steel-200 border border-steel-700 text-xs font-medium flex items-center gap-1.5 transition-colors"
              >
                <User className="w-3.5 h-3.5 text-electric-400" /> Created by Sudhir Chouhan
              </button>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Namaste, {currentUser.name.split(' ')[0]}! 🔧
            </h1>
            <p className="text-sm text-steel-400 mt-1 max-w-2xl">
              Welcome to Mechanic Mitra AI workshop intelligence. Real-time voice diagnosis, step-by-step troubleshooting, and competency-linked job cards.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('live-assistant')}
              className="px-4 py-2.5 rounded-xl bg-electric-500 hover:bg-electric-400 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-electric-500/30 transition-all"
            >
              <Mic className="w-4 h-4" /> Start Voice Diagnosis
            </button>
            <button
              onClick={() => setActiveTab('guided-diagnosis')}
              className="px-4 py-2.5 rounded-xl bg-steel-800 hover:bg-steel-700 text-white font-semibold text-xs sm:text-sm border border-steel-700 transition-all flex items-center gap-2"
            >
              <Wrench className="w-4 h-4 text-electric-400" /> Crank Fault Demo
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-navy-900 border border-steel-800 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-steel-400 font-medium">Active Workshop Jobs</p>
            <p className="text-2xl font-bold text-white mt-1">{activeJobs.length}</p>
            <p className="text-[11px] text-electric-300 mt-1 flex items-center gap-1">
              <Clock className="w-3 h-3" /> In diagnosis & repair
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-electric-500/10 border border-electric-500/20 flex items-center justify-center text-electric-400">
            <Wrench className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-navy-900 border border-steel-800 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-steel-400 font-medium">Pending Approvals</p>
            <p className="text-2xl font-bold text-amber-400 mt-1">{submittedCards.length}</p>
            <p className="text-[11px] text-amber-300 mt-1 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Awaiting supervisor check
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-navy-900 border border-steel-800 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-steel-400 font-medium">Verified Competencies</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">{verifiedSkills} / {competencies.length}</p>
            <p className="text-[11px] text-emerald-300 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> ITI MMV Skill Standards
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Award className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-navy-900 border border-steel-800 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-steel-400 font-medium">Completed Jobs</p>
            <p className="text-2xl font-bold text-white mt-1">{approvedCards.length}</p>
            <p className="text-[11px] text-steel-400 mt-1">Supervisor signed-off</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-steel-800 border border-steel-700 flex items-center justify-center text-steel-300">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Section: Active Jobs + Competency Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Jobs Card (2 cols) */}
        <div className="lg:col-span-2 bg-navy-900 border border-steel-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wrench className="w-5 h-5 text-electric-400" />
              <h2 className="text-base font-bold text-white">Active Digital Job Cards</h2>
            </div>
            <button
              onClick={() => setActiveTab('job-cards')}
              className="text-xs text-electric-300 hover:text-white flex items-center gap-1"
            >
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-3">
            {jobCards.slice(0, 3).map((job) => (
              <div
                key={job.id}
                onClick={() => setActiveTab('job-cards')}
                className="p-4 rounded-xl bg-navy-800/80 border border-steel-700/60 hover:border-electric-500/50 cursor-pointer transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-electric-300">{job.jobCardNumber}</span>
                    <span className="text-xs font-semibold text-white">{job.vehicleReg}</span>
                    <span className="text-xs text-steel-400">• {job.vehicleModel}</span>
                  </div>
                  <p className="text-xs text-steel-300 line-clamp-1 italic">
                    "{job.customerComplaint}"
                  </p>
                  <p className="text-[11px] text-steel-400">
                    Tech: <span className="text-white">{job.assignedTechnician}</span> ({job.technicianRole})
                  </p>
                </div>

                <div className="flex items-center sm:flex-col sm:items-end justify-between gap-2">
                  <span
                    className={`text-[10px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wide border ${
                      job.status === JobCardStatus.APPROVED
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : job.status === JobCardStatus.SUBMITTED
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        : 'bg-steel-800 text-steel-300 border-steel-700'
                    }`}
                  >
                    {job.status.replace('_', ' ')}
                  </span>
                  <span className="text-[11px] text-steel-400">
                    {new Date(job.creationDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions Bar */}
          <div className="pt-2 border-t border-steel-800 grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              onClick={() => setActiveTab('live-assistant')}
              className="p-2.5 rounded-xl bg-navy-800 hover:bg-steel-800 border border-steel-700 text-xs font-medium text-slate-200 flex items-center justify-center gap-2 transition-all"
            >
              <Mic className="w-4 h-4 text-electric-400" /> Voice Assist
            </button>
            <button
              onClick={() => setActiveTab('component-analysis')}
              className="p-2.5 rounded-xl bg-navy-800 hover:bg-steel-800 border border-steel-700 text-xs font-medium text-slate-200 flex items-center justify-center gap-2 transition-all"
            >
              <Camera className="w-4 h-4 text-emerald-400" /> AI Camera Scan
            </button>
            <button
              onClick={() => setActiveTab('guided-diagnosis')}
              className="p-2.5 rounded-xl bg-navy-800 hover:bg-steel-800 border border-steel-700 text-xs font-medium text-slate-200 flex items-center justify-center gap-2 transition-all"
            >
              <Wrench className="w-4 h-4 text-amber-400" /> Guided Test
            </button>
            <button
              onClick={() => setActiveTab('job-cards')}
              className="p-2.5 rounded-xl bg-navy-800 hover:bg-steel-800 border border-steel-700 text-xs font-medium text-slate-200 flex items-center justify-center gap-2 transition-all"
            >
              <FilePlus className="w-4 h-4 text-purple-400" /> New Job Card
            </button>
          </div>
        </div>

        {/* Competency & Learning Intelligence Card */}
        <div className="bg-navy-900 border border-steel-800 rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-400" />
                <h2 className="text-base font-bold text-white">Work-to-Learn Skills</h2>
              </div>
              <button
                onClick={() => setActiveTab('skill-progress')}
                className="text-xs text-electric-300 hover:text-white"
              >
                Details
              </button>
            </div>
            <p className="text-xs text-steel-400">
              Approved workshop jobs automatically convert into verified ITI MMV competency records.
            </p>

            {/* Donut Chart */}
            <div className="h-44 w-full my-2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Legend */}
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between text-steel-300">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Supervisor Verified
                </span>
                <span className="font-bold text-white">{verifiedSkills}</span>
              </div>
              <div className="flex items-center justify-between text-steel-300">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-electric-500" /> Assessed in Work
                </span>
                <span className="font-bold text-white">{assessedSkills}</span>
              </div>
              <div className="flex items-center justify-between text-steel-300">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Attempted
                </span>
                <span className="font-bold text-white">{attemptedSkills}</span>
              </div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-navy-800/80 border border-steel-700/60">
            <p className="text-xs font-semibold text-white">Recommended Next Learning:</p>
            <p className="text-xs text-electric-300 mt-0.5">CRDi High-Pressure Common Rail Leak-Off Testing</p>
            <button
              onClick={() => setActiveTab('learn-mode')}
              className="mt-2 w-full py-1.5 rounded-lg bg-steel-700 hover:bg-steel-600 text-xs font-semibold text-white transition-colors"
            >
              Start MMV Viva Quiz
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
